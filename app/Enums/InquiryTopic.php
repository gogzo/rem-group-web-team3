<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

/** The TopicId values from the design's InquiryForm.tsx. */
enum InquiryTopic: string implements HasLabel
{
    case Buy = 'buy';
    case Rent = 'rent';
    case Stay = 'stay';
    case Submit = 'submit';
    case ShortTerm = 'short-term';
    case LongTerm = 'long-term';
    case Unoccupied = 'unoccupied';
    case BuySell = 'buy-sell';
    case Furnishing = 'furnishing';
    case Visualization = 'visualization';
    case Cleaning = 'cleaning';
    case RentACar = 'rent-a-car';
    case Property = 'property';

    public function label(): string
    {
        return match ($this) {
            self::Buy => 'Buy a property',
            self::Rent => 'Rent long-term',
            self::Stay => 'Short stay',
            self::Submit => 'Submit my property',
            self::ShortTerm => 'Short-term rental management',
            self::LongTerm => 'Long-term rental management',
            self::Unoccupied => 'Unoccupied property care',
            self::BuySell => 'Sell a property',
            self::Furnishing => 'Furnishing & renovation',
            self::Visualization => '3D visualization',
            self::Cleaning => 'Professional cleaning',
            self::RentACar => 'Rent a car (waitlist)',
            self::Property => 'Property inquiry',
        };
    }

    /**
     * The topic-specific fields of the form (InquiryForm.tsx TOPICS), key => English label.
     * Only these keys are kept in an inquiry's `details`; the admin shows them with these labels.
     *
     * @return array<string, string>
     */
    public function fields(): array
    {
        $location = ['area' => 'Location'];
        $type = ['ptype' => 'Property type'];
        $size = ['size' => 'Size (m²)'];
        $abroad = ['abroad' => 'I currently live abroad'];
        $management = $location + $type + $size + ['furnished' => 'Is the property furnished?'] + $abroad;

        return match ($this) {
            self::Buy => $location + $type + ['budget' => 'Max budget (€)', 'beds' => 'Bedrooms'],
            self::Rent => $location + ['budget' => 'Monthly budget (€)', 'movein' => 'Move-in date', 'duration' => 'Duration'],
            self::Stay => ['checkin' => 'Check-in', 'checkout' => 'Check-out', 'guests' => 'Guests'] + $location,
            self::Submit => ['goal' => 'What would you like to do?'] + $management,
            self::ShortTerm, self::LongTerm => $management,
            self::Unoccupied => $location + $type + ['visits' => 'Visit frequency'] + $abroad,
            self::BuySell => $location + $type + $size + ['expected' => 'Expected price (€, optional)'],
            self::Furnishing => ['scope' => 'Scope of work'] + $size + ['timeline' => 'Timeline'],
            self::Visualization => $size + ['rooms' => 'Rooms to visualize', 'plans' => 'I have floor plans available'],
            self::Cleaning => ['ctype' => 'Cleaning type'] + $size + ['date' => 'Preferred date'],
            self::RentACar, self::Property => [],
        };
    }

    /** Label in the admin (Filament). */
    public function getLabel(): string
    {
        return $this->label();
    }
}
