<?php

namespace Database\Seeders;

use App\Enums\InquiryTopic;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Models\Amenity;
use App\Models\Area;
use App\Models\Inquiry;
use App\Models\Meeting;
use App\Models\Property;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Presentation data: extra listings, mock inquiries and meetings, so the site and the admin look busy.
 *
 * NOT called by DatabaseSeeder: run it on purpose with `php artisan db:seed --class=DemoSeeder`.
 * Safe to run again: listings are matched by their `demo-` slug; inquiries and meetings are recognised by their
 * `@example.com` client emails, deleted and created again (dates are relative to today). Real data is never touched.
 */
class DemoSeeder extends Seeder
{
    /** Listings show the design's "Sample content" tag. Set to false to hide it for a presentation. */
    private const MARK_AS_SAMPLE = true;

    private const DEMO_EMAIL_DOMAIN = '@example.com';

    public function run(): void
    {
        $admins = User::query()->where('is_admin', true)->orderBy('id')->pluck('id');
        if ($admins->isEmpty()) {
            throw new RuntimeException('No admin user: run the AdminUserSeeder first.');
        }

        DB::transaction(function () use ($admins) {
            $properties = $this->properties();
            $this->clearInquiriesAndMeetings();
            $inquiries = $this->inquiries($properties);
            $this->meetings($inquiries, $properties, $admins->all());
        });
    }

    /** @return array<string, Property> keyed by slug */
    private function properties(): array
    {
        $areas = Area::pluck('id', 'slug');
        $images = ['living.jpg', 'kitchen.jpg', 'bedroom.jpg', 'bath.jpg', 'terrace.jpg', 'facade.jpg', 'hero.jpg', 'dark.jpg'];
        $out = [];

        foreach (self::PROPERTIES as $i => $p) {
            // Rotate through the design photos so neighbouring cards do not start with the same image.
            $set = array_map(fn ($k) => $images[($i * 3 + $k) % count($images)], range(0, 3));

            $property = Property::updateOrCreate(['slug' => $p['slug']], [
                'name' => $p['name'],
                'location' => $p['location'],
                'description' => $p['description'],
                'area_id' => $areas[$p['area']] ?? throw new RuntimeException("Unknown area {$p['area']}: run AreaSeeder first."),
                'type' => $p['type'],
                'deal' => $p['deal'],
                'beds' => $p['beds'],
                'baths' => $p['baths'],
                'size' => $p['size'],
                'price' => $p['price'],
                'floor' => $p['floor'],
                'year' => $p['year'],
                'is_sample' => self::MARK_AS_SAMPLE,
                'is_featured' => false,
                'is_managed' => $p['managed'],
                'is_published' => true,
                'sort_order' => 100 + $i,
                'images' => array_map(fn ($img) => DesignData::storeImage('/images/'.$img, 'properties'), $set),
            ]);

            $sync = [];
            foreach ($p['amenities'] as $j => $label) {
                $amenity = Amenity::query()->where('label->en', $label)->first();
                if ($amenity) {
                    $sync[$amenity->id] = ['sort_order' => $j + 1];
                }
            }
            $property->amenities()->sync($sync);
            $out[$p['slug']] = $property;
        }

        return $out;
    }

    private function clearInquiriesAndMeetings(): void
    {
        $like = '%'.self::DEMO_EMAIL_DOMAIN;
        $demoInquiries = Inquiry::query()->where('email', 'like', $like)->pluck('id');

        Meeting::query()
            ->where(fn ($q) => $q->where('client_email', 'like', $like)->orWhereIn('inquiry_id', $demoInquiries))
            ->delete();
        Inquiry::query()->whereIn('id', $demoInquiries)->delete();
    }

    /**
     * @param  array<string, Property>  $properties
     * @return array<string, Inquiry> keyed by the key in INQUIRIES
     */
    private function inquiries(array $properties): array
    {
        $out = [];
        foreach (self::INQUIRIES as $key => $q) {
            $inquiry = new Inquiry([
                'topic' => $q['topic'],
                'property_id' => isset($q['property']) ? $properties[$q['property']]->id : null,
                'lang' => $q['lang'],
                'name' => $q['name'],
                'email' => $q['email'],
                'phone' => $q['phone'],
                'message' => $q['message'],
                // Only the keys the form has for this topic, as InquiryController keeps them.
                'details' => array_intersect_key($q['details'] ?? [], InquiryTopic::from($q['topic'])->fields()),
                'status' => $q['status'],
            ]);
            $inquiry->created_at = $inquiry->updated_at = now()->subDays($q['days_ago'])->setTime($q['hour'], $q['minute']);
            $inquiry->save();
            $out[$key] = $inquiry;
        }

        return $out;
    }

    /**
     * @param  array<string, Inquiry>  $inquiries
     * @param  array<string, Property>  $properties
     * @param  list<int>  $admins
     */
    private function meetings(array $inquiries, array $properties, array $admins): void
    {
        $tz = config('rem.display_timezone');
        $today = Carbon::now($tz)->startOfDay();
        $office = SiteSetting::query()->first()?->address['en'] ?? null;

        foreach (self::MEETINGS as $i => $m) {
            $inquiry = isset($m['inquiry']) ? $inquiries[$m['inquiry']] : null;
            $property = isset($m['property']) ? $properties[$m['property']] : $inquiry?->property;
            $start = $today->copy()->addDays($m['day'])->setTimeFromTimeString($m['time']);
            // Office days only: a weekend date moves to the nearest weekday on the same side of today.
            while ($start->isWeekend()) {
                $start->addDays($m['day'] < 0 ? -1 : 1);
            }
            // A meeting that has already happened cannot still be 'scheduled'.
            $status = $m['status'] === MeetingStatus::Scheduled->value && $start->isPast() ? MeetingStatus::Done->value : $m['status'];

            Meeting::create([
                'user_id' => $admins[$i % count($admins)],
                'inquiry_id' => $inquiry?->id,
                'property_id' => $property?->id,
                'title' => $m['title'],
                'client_name' => $inquiry->name ?? $m['client_name'],
                'client_email' => $inquiry->email ?? $m['client_email'],
                'client_phone' => $inquiry->phone ?? ($m['client_phone'] ?? null),
                'starts_at' => $start->copy()->utc(),
                'ends_at' => $start->copy()->addMinutes($m['minutes'])->utc(),
                'location' => $m['location'],
                'address' => match ($m['location']) {
                    MeetingLocation::Office->value => $office,
                    MeetingLocation::Property->value => $property?->location['en'],
                    default => null,
                },
                'notes' => $m['notes'] ?? null,
                'status' => $status,
                'add_meet_link' => $m['location'] === MeetingLocation::Online->value,
                'invite_client' => false,
            ]);
        }
    }

    private const PROPERTIES = [
        // For sale
        [
            'slug' => 'demo-centar-river-view', 'area' => 'centar', 'type' => 'apartment', 'deal' => 'sale',
            'beds' => 2, 'baths' => 1, 'size' => 74, 'price' => 168000, 'floor' => '6 / 9', 'year' => 2021, 'managed' => false,
            'name' => ['en' => 'River View Apartment', 'mk' => 'Стан со поглед на реката'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => 'A bright two-bedroom apartment on the sixth floor with an open view over the Vardar and the city centre, five minutes on foot from the main square.', 'mk' => 'Светол двособен стан на шестиот кат со отворен поглед кон Вардар и центарот на градот, на пет минути пешки од плоштадот.'],
            'amenities' => ['Panoramic views', 'Elevator', 'Air conditioning', 'Central heating'],
        ],
        [
            'slug' => 'demo-karpos-family-apartment', 'area' => 'karpos', 'type' => 'apartment', 'deal' => 'sale',
            'beds' => 3, 'baths' => 2, 'size' => 112, 'price' => 235000, 'floor' => '3 / 6', 'year' => 2018, 'managed' => false,
            'name' => ['en' => 'Karpoš Family Apartment', 'mk' => 'Семеен стан во Карпош'],
            'location' => ['en' => 'Karpoš, Skopje', 'mk' => 'Карпош, Скопје'],
            'description' => ['en' => 'Three bedrooms, two bathrooms and a large living room with a terrace, in a quiet street close to schools, parks and the city park.', 'mk' => 'Три спални, две бањи и голема дневна соба со тераса, во мирна улица блиску до училишта и Градскиот парк.'],
            'amenities' => ['Terrace', 'Private parking', 'Elevator', 'Central heating'],
        ],
        [
            'slug' => 'demo-aerodrom-new-build', 'area' => 'aerodrom', 'type' => 'apartment', 'deal' => 'sale',
            'beds' => 2, 'baths' => 1, 'size' => 68, 'price' => 119000, 'floor' => '2 / 8', 'year' => 2024, 'managed' => false,
            'name' => ['en' => 'New-Build Apartment in Aerodrom', 'mk' => 'Стан во нова градба, Аеродром'],
            'location' => ['en' => 'Aerodrom, Skopje', 'mk' => 'Аеродром, Скопје'],
            'description' => ['en' => 'A never-lived-in apartment in a 2024 building with underfloor heating, a storage room and an underground garage space.', 'mk' => 'Никогаш користен стан во зграда од 2024 година, со подно греење, остава и гаражно место.'],
            'amenities' => ['Private parking', 'Elevator', 'Air conditioning'],
        ],
        [
            'slug' => 'demo-vodno-villa', 'area' => 'skopje-suburbs', 'type' => 'house', 'deal' => 'sale',
            'beds' => 4, 'baths' => 3, 'size' => 290, 'price' => 590000, 'floor' => null, 'year' => 2015, 'managed' => false,
            'name' => ['en' => 'Villa under Vodno', 'mk' => 'Вила под Водно'],
            'location' => ['en' => 'Vodno, Skopje', 'mk' => 'Водно, Скопје'],
            'description' => ['en' => 'A detached family villa on the slopes of Vodno with a heated pool, a landscaped garden and parking for three cars.', 'mk' => 'Самостојна семејна вила на падините на Водно, со загреан базен, уреден двор и паркинг за три возила.'],
            'amenities' => ['Swimming pool', 'Garden', 'Private parking', 'Panoramic views'],
        ],
        [
            'slug' => 'demo-centar-penthouse', 'area' => 'centar', 'type' => 'penthouse', 'deal' => 'sale',
            'beds' => 3, 'baths' => 2, 'size' => 156, 'price' => 410000, 'floor' => '11 / 11', 'year' => 2022, 'managed' => false,
            'name' => ['en' => 'Skyline Penthouse', 'mk' => 'Пентхаус со поглед на градот'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => 'The top floor of a new residence: a wrap-around terrace, floor-to-ceiling windows and a view from Vodno to the Fortress.', 'mk' => 'Последниот кат на нова резиденција: тераса околу целиот стан, високи прозорци и поглед од Водно до Тврдината.'],
            'amenities' => ['Terrace', 'Panoramic views', 'Elevator', 'Private parking'],
        ],
        [
            'slug' => 'demo-ohrid-lakeside-house', 'area' => 'ohrid', 'type' => 'house', 'deal' => 'sale',
            'beds' => 3, 'baths' => 2, 'size' => 180, 'price' => 265000, 'floor' => null, 'year' => 2010, 'managed' => false,
            'name' => ['en' => 'Lakeside House in Ohrid', 'mk' => 'Куќа покрај езерото, Охрид'],
            'location' => ['en' => 'Ohrid', 'mk' => 'Охрид'],
            'description' => ['en' => 'A stone house two hundred metres from the shore, with a garden, a summer kitchen and room for a guest apartment.', 'mk' => 'Камена куќа на двесте метри од брегот, со двор, летна кујна и простор за апартман за гости.'],
            'amenities' => ['Garden', 'Panoramic views', 'Private parking'],
        ],
        [
            'slug' => 'demo-karpos-studio', 'area' => 'karpos', 'type' => 'studio', 'deal' => 'sale',
            'beds' => 1, 'baths' => 1, 'size' => 38, 'price' => 72000, 'floor' => '4 / 7', 'year' => 2020, 'managed' => true,
            'name' => ['en' => 'Investment Studio, Karpoš', 'mk' => 'Студио за инвестиција, Карпош'],
            'location' => ['en' => 'Karpoš, Skopje', 'mk' => 'Карпош, Скопје'],
            'description' => ['en' => 'A furnished studio already rented through REM: a ready income from day one, with management included if you wish.', 'mk' => 'Опремено студио кое веќе се издава преку REM: приход од првиот ден, со можност за продолжување на менаџирањето.'],
            'amenities' => ['Fully furnished', 'Air conditioning', 'Washing machine', 'Elevator'],
        ],
        // For rent (per month)
        [
            'slug' => 'demo-centar-business-flat', 'area' => 'centar', 'type' => 'apartment', 'deal' => 'rent',
            'beds' => 1, 'baths' => 1, 'size' => 52, 'price' => 550, 'floor' => '5 / 8', 'year' => 2019, 'managed' => true,
            'name' => ['en' => 'City Centre Business Flat', 'mk' => 'Деловен стан во центар'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => 'A furnished one-bedroom flat with a work corner and fast internet, ideal for professionals on a longer stay.', 'mk' => 'Опремен еднособен стан со работен простор и брз интернет, идеален за професионалци на подолг престој.'],
            'amenities' => ['Fully furnished', 'Dedicated workspace', 'High-speed Wi-Fi', 'Air conditioning'],
        ],
        [
            'slug' => 'demo-aerodrom-family-rent', 'area' => 'aerodrom', 'type' => 'apartment', 'deal' => 'rent',
            'beds' => 3, 'baths' => 1, 'size' => 96, 'price' => 750, 'floor' => '1 / 5', 'year' => 2016, 'managed' => true,
            'name' => ['en' => 'Family Home in Aerodrom', 'mk' => 'Семеен дом во Аеродром'],
            'location' => ['en' => 'Aerodrom, Skopje', 'mk' => 'Аеродром, Скопје'],
            'description' => ['en' => 'Three bedrooms near a kindergarten, a school and the Aerodrom park. Long-term tenants preferred.', 'mk' => 'Три спални во близина на градинка, училиште и паркот во Аеродром. Предност за долгорочни закупци.'],
            'amenities' => ['Fully equipped kitchen', 'Washing machine', 'Central heating', 'Private parking'],
        ],
        [
            'slug' => 'demo-karpos-modern-rent', 'area' => 'karpos', 'type' => 'apartment', 'deal' => 'rent',
            'beds' => 2, 'baths' => 1, 'size' => 70, 'price' => 600, 'floor' => '2 / 4', 'year' => 2021, 'managed' => true,
            'name' => ['en' => 'Modern Two-Bedroom, Karpoš', 'mk' => 'Модерен двособен стан, Карпош'],
            'location' => ['en' => 'Karpoš, Skopje', 'mk' => 'Карпош, Скопје'],
            'description' => ['en' => 'A newly furnished apartment with a balcony and a parking space, ten minutes from the centre.', 'mk' => 'Ново опремен стан со балкон и паркинг место, на десет минути од центарот.'],
            'amenities' => ['Fully furnished', 'Terrace', 'Private parking', 'Air conditioning'],
        ],
        [
            'slug' => 'demo-suburb-house-rent', 'area' => 'skopje-suburbs', 'type' => 'house', 'deal' => 'rent',
            'beds' => 4, 'baths' => 2, 'size' => 210, 'price' => 1400, 'floor' => null, 'year' => 2012, 'managed' => true,
            'name' => ['en' => 'House with Garden, Kisela Voda', 'mk' => 'Куќа со двор, Кисела Вода'],
            'location' => ['en' => 'Kisela Voda, Skopje', 'mk' => 'Кисела Вода, Скопје'],
            'description' => ['en' => 'A two-storey house with a large garden and garage, suited to a family or a diplomatic residence.', 'mk' => 'Двокатна куќа со голем двор и гаража, погодна за семејство или дипломатска резиденција.'],
            'amenities' => ['Garden', 'Private parking', 'Central heating', 'Fully furnished'],
        ],
        [
            'slug' => 'demo-centar-studio-rent', 'area' => 'centar', 'type' => 'studio', 'deal' => 'rent',
            'beds' => 1, 'baths' => 1, 'size' => 34, 'price' => 380, 'floor' => '3 / 6', 'year' => 2017, 'managed' => true,
            'name' => ['en' => 'Compact Studio near the Square', 'mk' => 'Студио во близина на плоштадот'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => 'A compact furnished studio with everything included except electricity. Available from next month.', 'mk' => 'Мало опремено студио со сè вклучено освен струја. Слободно од следниот месец.'],
            'amenities' => ['Fully furnished', 'High-speed Wi-Fi', 'Air conditioning'],
        ],
        // Short stays (per night)
        [
            'slug' => 'demo-ohrid-old-town', 'area' => 'ohrid', 'type' => 'apartment', 'deal' => 'short',
            'beds' => 2, 'baths' => 1, 'size' => 65, 'price' => 85, 'floor' => '1 / 2', 'year' => 2008, 'managed' => true,
            'name' => ['en' => 'Old Town Apartment, Ohrid', 'mk' => 'Апартман во Стариот град, Охрид'],
            'location' => ['en' => 'Ohrid', 'mk' => 'Охрид'],
            'description' => ['en' => 'Stay in a restored house in the old town, a short walk from Kaneo and the lake promenade.', 'mk' => 'Престој во реновирана куќа во стариот дел на градот, на кратка прошетка од Канео и кејот.'],
            'amenities' => ['Panoramic views', 'Self check-in', 'High-speed Wi-Fi', 'Air conditioning'],
        ],
        [
            'slug' => 'demo-centar-loft', 'area' => 'centar', 'type' => 'apartment', 'deal' => 'short',
            'beds' => 1, 'baths' => 1, 'size' => 48, 'price' => 60, 'floor' => '7 / 7', 'year' => 2020, 'managed' => true,
            'name' => ['en' => 'Loft by the Stone Bridge', 'mk' => 'Лофт до Камениот мост'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => 'A loft with a work desk and self check-in, steps away from the Old Bazaar and the Stone Bridge.', 'mk' => 'Лофт со работна маса и самостојно пријавување, на неколку чекори од Старата чаршија и Камениот мост.'],
            'amenities' => ['Self check-in', 'Dedicated workspace', 'High-speed Wi-Fi', 'Fully equipped kitchen'],
        ],
        [
            'slug' => 'demo-matka-retreat', 'area' => 'skopje-suburbs', 'type' => 'house', 'deal' => 'short',
            'beds' => 3, 'baths' => 2, 'size' => 140, 'price' => 140, 'floor' => null, 'year' => 2019, 'managed' => true,
            'name' => ['en' => 'Matka Canyon Retreat', 'mk' => 'Куќа за одмор кај Матка'],
            'location' => ['en' => 'Matka, Skopje', 'mk' => 'Матка, Скопје'],
            'description' => ['en' => 'A quiet house with a garden and a barbecue terrace, twenty minutes from the city and close to Matka Canyon.', 'mk' => 'Мирна куќа со двор и тераса со скара, на дваесет минути од градот и блиску до кањонот Матка.'],
            'amenities' => ['Garden', 'Terrace', 'Private parking', 'Self check-in'],
        ],
    ];

    private const INQUIRIES = [
        'ana' => [
            'topic' => 'property', 'property' => 'demo-centar-river-view', 'lang' => 'mk', 'status' => 'contacted',
            'name' => 'Ана Трајковска', 'email' => 'ana.trajkovska@example.com', 'phone' => '070 111 201',
            'message' => 'Добар ден, дали станот е сè уште достапен? Би сакала да го видам оваа недела.',
            'days_ago' => 6, 'hour' => 9, 'minute' => 42,
        ],
        'daniel' => [
            'topic' => 'buy', 'lang' => 'en', 'status' => 'contacted',
            'name' => 'Daniel Petrov', 'email' => 'daniel.petrov@example.com', 'phone' => '+49 151 2345 6789',
            'message' => 'We live in Munich and plan to buy a family apartment in Skopje next year. Could we start with a video call?',
            'details' => ['area' => 'karpos', 'ptype' => 'apartment', 'budget' => '250000', 'beds' => '3'],
            'days_ago' => 9, 'hour' => 20, 'minute' => 15,
        ],
        'marija' => [
            'topic' => 'short-term', 'lang' => 'mk', 'status' => 'contacted',
            'name' => 'Марија Стојанова', 'email' => 'marija.stojanova@example.com', 'phone' => '071 333 404',
            'message' => 'Имам стан во Центар кој стои празен. Ме интересира менаџирање за краткорочно издавање.',
            'details' => ['area' => 'centar', 'ptype' => 'apartment', 'size' => '58', 'furnished' => 'yes'],
            'days_ago' => 4, 'hour' => 11, 'minute' => 5,
        ],
        'luka' => [
            'topic' => 'property', 'property' => 'demo-vodno-villa', 'lang' => 'en', 'status' => 'contacted',
            'name' => 'Luka Novak', 'email' => 'luka.novak@example.com', 'phone' => '+386 41 222 333',
            'message' => 'Interested in the villa. Is the price negotiable and when can we see it?',
            'days_ago' => 3, 'hour' => 16, 'minute' => 30,
        ],
        'elena' => [
            'topic' => 'rent', 'lang' => 'mk', 'status' => 'contacted',
            'name' => 'Елена Николовска', 'email' => 'elena.nikolovska@example.com', 'phone' => '075 555 606',
            'message' => 'Бараме стан за двајца со домашно милениче, по можност во Карпош.',
            'details' => ['area' => 'karpos', 'budget' => '600', 'movein' => '2027-01-15', 'duration' => '12'],
            'days_ago' => 8, 'hour' => 13, 'minute' => 20,
        ],
        'sophie' => [
            'topic' => 'stay', 'lang' => 'en', 'status' => 'closed',
            'name' => 'Sophie Laurent', 'email' => 'sophie.laurent@example.com', 'phone' => '+33 6 12 34 56 78',
            'message' => 'Looking for a place in Ohrid for a week in the summer, two adults.',
            'details' => ['checkin' => '2027-07-10', 'checkout' => '2027-07-17', 'guests' => '2', 'area' => 'ohrid'],
            'days_ago' => 18, 'hour' => 10, 'minute' => 0,
        ],
        'goran' => [
            'topic' => 'buy-sell', 'lang' => 'mk', 'status' => 'contacted',
            'name' => 'Горан Илиевски', 'email' => 'goran.ilievski@example.com', 'phone' => '078 777 808',
            'message' => 'Сакам да го продадам станот на родителите во Аеродром. Ве молам за проценка.',
            'details' => ['area' => 'aerodrom', 'ptype' => 'apartment', 'size' => '82', 'expected' => '125000'],
            'days_ago' => 12, 'hour' => 18, 'minute' => 45,
        ],
        'james' => [
            'topic' => 'property', 'property' => 'demo-centar-penthouse', 'lang' => 'en', 'status' => 'contacted',
            'name' => 'James Whitfield', 'email' => 'james.whitfield@example.com', 'phone' => '+44 7700 900123',
            'message' => 'Relocating to Skopje for work. The penthouse looks great; I am in town next week.',
            'days_ago' => 2, 'hour' => 8, 'minute' => 55,
        ],
        'ivana' => [
            'topic' => 'furnishing', 'lang' => 'mk', 'status' => 'contacted',
            'name' => 'Ивана Јованова', 'email' => 'ivana.jovanova@example.com', 'phone' => '076 909 010',
            'message' => 'Ни треба целосно опремување на нов стан пред да го издаваме.',
            'details' => ['scope' => 'furnish', 'size' => '64', 'timeline' => '3m'],
            'days_ago' => 5, 'hour' => 14, 'minute' => 10,
        ],
        'aleksandar' => [
            'topic' => 'unoccupied', 'lang' => 'en', 'status' => 'contacted',
            'name' => 'Aleksandar Ristov', 'email' => 'aleksandar.ristov@example.com', 'phone' => '+1 416 555 0182',
            'message' => 'I live in Toronto and my house in Skopje is empty most of the year. I need someone to check on it.',
            'details' => ['area' => 'skopje-suburbs', 'ptype' => 'house', 'visits' => 'biweekly', 'abroad' => '1'],
            'days_ago' => 10, 'hour' => 2, 'minute' => 30,
        ],
        'bojana' => [
            'topic' => 'property', 'property' => 'demo-karpos-modern-rent', 'lang' => 'mk', 'status' => 'new',
            'name' => 'Бојана Петковска', 'email' => 'bojana.petkovska@example.com', 'phone' => '070 121 314',
            'message' => 'Дали е дозволено мало куче во станот?',
            'days_ago' => 0, 'hour' => 9, 'minute' => 12,
        ],
        'stefan' => [
            'topic' => 'submit', 'lang' => 'mk', 'status' => 'new',
            'name' => 'Стефан Митревски', 'email' => 'stefan.mitrevski@example.com', 'phone' => '071 456 789',
            'message' => 'Имам куќа во Охрид која би сакал да ја понудам за краткорочно издавање.',
            'details' => ['goal' => 'rent', 'area' => 'ohrid', 'ptype' => 'house', 'size' => '150', 'furnished' => 'partly'],
            'days_ago' => 1, 'hour' => 19, 'minute' => 40,
        ],
        'emma' => [
            'topic' => 'stay', 'lang' => 'en', 'status' => 'new',
            'name' => 'Emma Schulz', 'email' => 'emma.schulz@example.com', 'phone' => null,
            'message' => 'Business trip to Skopje, need a quiet apartment with a desk for ten nights.',
            'details' => ['checkin' => '2027-02-02', 'checkout' => '2027-02-12', 'guests' => '1', 'area' => 'centar'],
            'days_ago' => 0, 'hour' => 7, 'minute' => 50,
        ],
        'nikola' => [
            'topic' => 'cleaning', 'lang' => 'mk', 'status' => 'new',
            'name' => 'Никола Ангелов', 'email' => 'nikola.angelov@example.com', 'phone' => '072 246 810',
            'message' => 'Генерално чистење по реновирање.',
            'details' => ['ctype' => 'reno', 'size' => '90', 'date' => '2027-01-08'],
            'days_ago' => 1, 'hour' => 12, 'minute' => 25,
        ],
        'sara' => [
            'topic' => 'visualization', 'lang' => 'en', 'status' => 'closed',
            'name' => 'Sara Kostić', 'email' => 'sara.kostic@example.com', 'phone' => '+381 64 123 4567',
            'message' => 'We need 3D renders of a two-bedroom apartment before construction starts.',
            'details' => ['size' => '75', 'rooms' => 'Living room, kitchen, two bedrooms', 'plans' => '1'],
            'days_ago' => 20, 'hour' => 15, 'minute' => 0,
        ],
        'petar' => [
            'topic' => 'long-term', 'lang' => 'mk', 'status' => 'new',
            'name' => 'Петар Димитров', 'email' => 'petar.dimitrov@example.com', 'phone' => '077 135 791',
            'message' => 'Сакам некој да се грижи за закупците во мојот стан во Карпош.',
            'details' => ['area' => 'karpos', 'ptype' => 'apartment', 'size' => '71', 'furnished' => 'yes', 'abroad' => '1'],
            'days_ago' => 2, 'hour' => 21, 'minute' => 5,
        ],
    ];

    /** day = days from today (negative = past), time in Skopje time. Weekends move to a weekday. */
    private const MEETINGS = [
        // Past
        ['inquiry' => 'sophie', 'title' => 'Short stay: Sophie Laurent', 'day' => -12, 'time' => '10:00', 'minutes' => 30, 'location' => 'online', 'status' => 'done', 'notes' => 'Booked the Ohrid old town apartment for July.', 'property' => 'demo-ohrid-old-town'],
        ['inquiry' => 'goran', 'title' => 'Valuation: Goran Ilievski', 'day' => -8, 'time' => '12:00', 'minutes' => 60, 'location' => 'office', 'status' => 'done', 'notes' => 'Brought the title deed. Valuation sent by email.'],
        ['inquiry' => 'elena', 'title' => 'Viewing: Modern Two-Bedroom, Karpoš', 'day' => -5, 'time' => '17:30', 'minutes' => 45, 'location' => 'property', 'status' => 'no_show', 'property' => 'demo-karpos-modern-rent', 'notes' => 'Did not come; called twice. Try again.'],
        // Coming days
        ['inquiry' => 'daniel', 'title' => 'Buy a property: Daniel Petrov', 'day' => -3, 'time' => '18:00', 'minutes' => 45, 'location' => 'online', 'status' => 'done', 'notes' => 'Shortlist of three Karpoš apartments to send.'],
        ['inquiry' => 'ana', 'title' => 'Viewing: River View Apartment', 'day' => 1, 'time' => '10:00', 'minutes' => 60, 'location' => 'property', 'status' => 'scheduled'],
        ['inquiry' => 'marija', 'title' => 'Short-term rental management: Марија Стојанова', 'day' => 1, 'time' => '13:30', 'minutes' => 60, 'location' => 'office', 'status' => 'scheduled', 'notes' => 'Bring the management contract and the pricing sheet.'],
        ['inquiry' => 'ivana', 'title' => 'Furnishing & renovation: Ивана Јованова', 'day' => 2, 'time' => '11:00', 'minutes' => 90, 'location' => 'office', 'status' => 'scheduled'],
        ['inquiry' => 'luka', 'title' => 'Viewing: Villa under Vodno', 'day' => 2, 'time' => '16:00', 'minutes' => 60, 'location' => 'property', 'status' => 'scheduled', 'notes' => 'Owner will be present.'],
        ['inquiry' => 'elena', 'title' => 'Viewing (2nd try): Modern Two-Bedroom, Karpoš', 'day' => 3, 'time' => '17:30', 'minutes' => 45, 'location' => 'property', 'status' => 'scheduled', 'property' => 'demo-karpos-modern-rent'],
        ['client_name' => 'Owner, Karpoš studio', 'client_email' => 'owner.karpos@example.com', 'title' => 'Key handover: Investment Studio', 'day' => 3, 'time' => '09:00', 'minutes' => 30, 'location' => 'property', 'status' => 'cancelled', 'property' => 'demo-karpos-studio', 'notes' => 'Moved to next week by the owner.'],
        ['inquiry' => 'aleksandar', 'title' => 'Unoccupied property care: Aleksandar Ristov', 'day' => 4, 'time' => '15:00', 'minutes' => 30, 'location' => 'online', 'status' => 'scheduled'],
        // Next week and after
        ['inquiry' => 'james', 'title' => 'Viewing: Skyline Penthouse', 'day' => 6, 'time' => '14:30', 'minutes' => 60, 'location' => 'property', 'status' => 'scheduled'],
        ['client_name' => 'Owner, Karpoš studio', 'client_email' => 'owner.karpos@example.com', 'title' => 'Key handover: Investment Studio', 'day' => 7, 'time' => '09:00', 'minutes' => 30, 'location' => 'property', 'status' => 'scheduled', 'property' => 'demo-karpos-studio'],
        ['inquiry' => 'daniel', 'title' => 'Viewings in Karpoš: Daniel Petrov', 'day' => 8, 'time' => '10:00', 'minutes' => 120, 'location' => 'property', 'status' => 'scheduled', 'property' => 'demo-karpos-family-apartment', 'notes' => 'In Skopje for three days. Three apartments back to back.'],
        ['inquiry' => 'marija', 'title' => 'Photo shoot + check-in setup', 'day' => 9, 'time' => '14:00', 'minutes' => 120, 'location' => 'office', 'status' => 'scheduled'],
    ];
}
