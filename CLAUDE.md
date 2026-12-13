# REM Real Estate — public website

Public website for REM Real Estate (rem.mk, Skopje). Ported from a Figma Make design
(React 19 + Tailwind v4). The investor portal is out of scope.

- Full brief: `d:\Downloads\REM-website-prompt.md` (the source of truth for requirements).
- Design source: Figma Make file `AHdEC0ywQrHOPLurnxMIRG` (https://www.figma.com/make/AHdEC0ywQrHOPLurnxMIRG/Final-Website).
  Read it with the Figma MCP: `get_design_context` (fileKey above, nodeId `0:1`) lists resource links;
  read each with `ReadMcpResourceTool` (server "claude.ai Figma"). Binary files (images) are saved to disk by that tool.
- **`design-reference/`** holds an exact copy of the Make source files read so far. Port by copying a file from
  there and editing only what must change — never retype design code by hand (it caused corrupted SVG paths once).
  All source files are now in design-reference/. `public/favicon.png` is listed by the MCP but returns "not found".
- Visual check: the original Make can be served from design-reference/ with Vite (port 5180) and compared
  pixel-by-pixel against the port (shot.mjs + diff.php, transitions frozen so identical pages diff to 0%).

## Rule #1: port, don't redesign
Keep every Tailwind class, the `@theme` tokens, the custom classes (.display, .frame, .shadow-hard, .lift,
.reveal, .marquee …), animations, logo SVG and favicon exactly as in the design. Only change what the brief asks.
No Figma asset URLs in code — every image/SVG is local.

## Stack
- Laravel 12 (v12.77), PHP 8.2.12 locally (XAMPP at C:\xampp\php) — brief says 8.3+, see "Open issues"
- PostgreSQL (`DB_CONNECTION=pgsql`), `jsonb` for every translatable/list column, `ilike` for search
- Inertia.js (inertia-laravel + @inertiajs/react), React 19, TypeScript, Tailwind v4 via Vite, lucide-react
- Filament 5 (requires PHP 8.2+, Laravel 11.28+, Livewire 4, Tailwind 4.1+) at `/admin`
- No extra packages without asking the user first.

## Conventions
- Languages: EN at `/`, MK under `/mk/...`. Same slugs in both. `SetLocale` middleware reads the prefix,
  sets `app()->setLocale()` and shares `lang` with Inertia.
- Routes are declared once in a closure and registered twice (no prefix / `mk` prefix), names `en.*` / `mk.*`.
- Frontend i18n: `useLang()` returns `{ lang, t(en, mk), tx({en, mk}) }`; `lang` comes from Inertia shared props.
  Internal links go through `useHref()` / `<L to="/properties">` helper which adds `/mk` when needed.
- Translatable DB columns are `jsonb` `{ "en": "...", "mk": "..." }` cast to `array`; both languages are sent
  to the frontend so `tx()` works unchanged.
- Shapes sent to React are built in `app/Http/Resources/*`; matching TS types live in `resources/js/types/models.ts`.
- Saved/favourite properties: client-side only (localStorage `rem-saved`), as in the design.
- Commit only when the user asks. Work in phases and stop after each.

## Caching (returning visitors) — details and server config in docs/deployment.md
- Fonts are self-hosted: `resources/fonts/*.woff2` (Latin + Cyrillic subsets of the Google Fonts files, OFL) with
  `@font-face` at the top of `resources/css/app.css`, preloaded in `app.blade.php`. Do not add the Google Fonts
  `@import` back: its stylesheet is cached for one day only and blocks text on the first page of each visit.
- Pages: `app/Http/Middleware/RevalidatePages` (both language groups in routes/web.php) adds a weak ETag and
  `no-cache, private`, so a returning browser gets an empty 304. Tested in `tests/Feature/PageCacheTest.php`.
- Static files: `public/.htaccess` (Apache) / nginx block in docs: `/build/assets` 1 year immutable, photos, favicon
  and admin assets 30 days; gzip/brotli for text.
- Internal `Link` (lib/links.tsx) prefetches on hover and keeps the answer 1 minute. Because a click on a prefetched
  link fires no Inertia `start` event, SiteLayout listens to `before`/`navigate` and ignores prefetch visits.

## Data model (summary — see migrations for detail)
areas, amenities, amenity_property (with per-property sort_order), properties, services, faqs, reviews, inquiries,
site_settings (single row), users (+ is_admin). Enum columns are Postgres CHECK-constrained varchars mirroring app/Enums.
Images are paths on the public disk ("properties/hero.jpg"); `storage_url()` (app/Support/helpers.php) makes "/storage/..." URLs.
Enums in `app/Enums`: PropertyType, Deal, ServiceGroup, InquiryStatus, InquiryTopic.

## Phase checklist
- [x] 0. Read design source, write CLAUDE.md, plan (waiting for OK)
- [x] a. Inertia + Tailwind setup, layout, Home page ported (static data)
  - Inertia v3 (inertia-laravel 3.8, @inertiajs/react 3.11), @vitejs/plugin-react 5 (v6 needs Vite 8; Laravel's plugin is Vite 7)
  - `routes/web.php`: `$pages` closure registered for en (no prefix) and mk (`/mk`) with `locale:xx` middleware
  - Shared props: `lang`, `alternates` (HandleInertiaRequests); typed in `resources/js/types/inertia.d.ts`
  - `resources/js/lib/links.tsx` replaces the hash router: `Link to=…`, `useRoute()`, `useLocalize()`, `useNavigate()`
  - `layouts/SiteLayout.tsx` = design App.tsx, applied as persistent layout in `app.tsx`
  - Local dev server: port 8000 is taken by another app on this machine → use `php artisan serve --port=8010`
  - Screenshots: real-time CDP script (headless `--screenshot` misses the .reveal transitions)
- [x] b. Remaining pages, routing + EN/MK URLs
  - All 9 design pages ported; routes in `routes/web.php` (closures for now; slugs checked with `whereIn`
    against static lists until phase c)
  - 404s render `pages/NotFound.tsx` (design's not-found markup) via `bootstrap/app.php` exception handler,
    in the URL's language
  - Properties/Contact read the URL with `useRoute()`; `/contact?property=<slug>` preselects the property inquiry
  - Fixed design bug: `hidden md:inline-flex` on `<Button>` → `max-md:hidden` (Header, PropertyDetail)
  - SiteLayout turns off CSS smooth scrolling during Inertia visits so the scroll reset is instant, like the design
  - Verified: all 10 pages × EN/MK × 1440/390 diffed against the running Make (only expected diffs: footer logo,
    mobile header button, mobile "View all" on PropertyDetail); 12 CDP interaction checks pass
  - Note: Laravel reorders query params alphabetically in the reported URL (harmless)
- [x] c. Migrations, models, seeders; pages on DB data
  - Seed data: `database/seeders/data/design-data.json` = design-reference/src/data.ts exported by Node (never retyped):
    it JSON.stringifies CONTACT/AREAS/SERVICES/PROPERTIES/FAQS/REVIEWS (script: database/seeders/data/export-design-data.mts).
  - Seeders are re-runnable (updateOrCreate by slug / position); DesignData::storeImage copies public/images → public disk.
  - Admin user from ADMIN_EMAIL / ADMIN_PASSWORD via config/rem.php (AdminUserSeeder, sets is_admin).
  - Presentation data: `DemoSeeder` (NOT in DatabaseSeeder; `php artisan db:seed --class=DemoSeeder`). 15 listings
    (`demo-*` slugs, `is_sample` via MARK_AS_SAMPLE), 16 inquiries + 15 meetings recognised by `@example.com` emails
    (deleted and recreated on every run; dates relative to today, weekends moved to weekdays). Real rows are untouched.
  - Shared Inertia prop `site` = { contact, areas, services (summary) } → `resources/js/lib/site.ts` hooks
    (useContact, useServices, useServiceBySlug, useFaqs). Components define local CONTACT/SERVICES/AREAS from these
    hooks so the design JSX stays unchanged. `data.ts` keeps only TYPES, DEALS, priceLabel, ServiceSlug.
  - Controllers: PageController (home/services/management/pricing/about), PropertyController (index/show),
    ServiceController, ContactController. Unknown/unpublished slug → firstOrFail → 404 page.
  - Home gets the union of each deal tab's top 5 + server deal counts. /properties filters run in SQL
    (paginated by 12, pager only shown if >1 page); filter changes call router.get with only: ['properties'],
    preserveState, preserveScroll, replace; SiteLayout keeps the <main> key during preserveState visits.
    Saved view (saved=1) returns up to 200 matches and is filtered client-side (saved list is localStorage).
  - Reviews section hidden when no visible reviews (seeded reviews are placeholders → hidden). Sample badge = the
    design's existing "Sample content" tag. "Book on Airbnb" outline button when external_url is set.
  - Property "Reference" is REM-(100+id) (design used list index + 101; same numbers for the seed data).
- [x] d. Inquiry form backend
  - `POST /inquiries` and `/mk/inquiries` (inside the $pages group, so lang = URL prefix) → InquiryController@store,
    `throttle:inquiries` (AppServiceProvider: 3/min + 20/day per IP; over the limit → back with error key `form`).
  - Honeypot field `website`: filled → back() as if successful, nothing saved.
  - details: only the keys of InquiryTopic::fields() for the topic are kept (key => English label, mirrors TOPICS
    in InquiryForm.tsx — keep both in sync). property (slug) must be published; property_id saved only for topic property.
  - Mail NewInquiry (markdown view mail/new-inquiry) to SiteSetting email, replyTo the visitor, sent in `defer()`
    (after the response) inside try/report. Dates shown in config('rem.display_timezone') = Europe/Skopje; DB stays UTC.
  - InquiryForm: client checks as in the design, then router.post with preserveState/preserveScroll; success state
    on onSuccess; server errors → existing name/email messages, other keys → one error line (role=alert).
    "Prototype: no data was sent" removed. Submit button disabled while sending.
  - Local dev was slow (~7 s per submission) before OPcache was enabled in phase e.
- [x] e. Filament resources + dashboard
  - Filament 5.12 (Livewire 4) at /admin. `User implements FilamentUser`, `canAccessPanel()` = `is_admin`.
  - v5 layout: `app/Filament/Resources/<Plural>/<Model>Resource.php` + `Pages/`, `Schemas/`, `Tables/`.
    Areas, Amenities, FAQs, Reviews are "simple" resources (create/edit in a modal, `Manage*` page).
    Layout classes live in `Filament\Schemas\Components` (Section, Fieldset, Grid); inputs in `Filament\Forms\Components`.
  - `App\Filament\Support\Translatable`: `fields(column, label)` = EN/MK inputs side by side (`column.en`/`column.mk`),
    `column(column, label)` = table column with ilike search over both languages.
  - Enums implement Filament `HasLabel` (+ `HasColor` for Deal, InquiryStatus) → `->options(Enum::class)`, badges.
  - Property amenities: Select `relationship('amenities')` + `saveRelationshipsUsing` → pivot sort_order = selection order.
    Photos: FileUpload multiple/reorderable on the public disk, folder `properties/`.
  - Service `includes`: Repeater with `dehydrateStateUsing(array_values)` so it stays a JSON list. Service model
    `saving` hook: both price fields empty → price null ("Tailored proposal").
  - Inquiries: list + view only (`canCreate` false), `InquiryResource::statusAction()` in the table and on the view page,
    details shown with the labels of `InquiryTopic::fields()`, nav badge = count of new.
  - Site settings: `app/Filament/Pages/ManageSiteSettings.php` (form in `content()`, no Blade view).
  - Dashboard: AccountWidget, `Widgets/StatsOverview` (new inquiries, this month, published properties),
    `Widgets/LatestInquiries` (latest 5). Nav groups: Listings, Content, Settings.
  - Tables that can be dragged to reorder (`sort_order`): properties, services, areas, amenities, FAQs, reviews.
  - Verified: browser walkthrough of every admin page (guest → login, non-admin refused), Livewire save checks
    (amenity order, images, list repeater, null price, duplicate slug, status, settings).
- [x] f. Filament theme
  - `resources/css/filament/admin/theme.css` (made by `make:filament-theme`, in vite.config.js input; panel `->viteTheme()`).
    Only shape lives there: radius vars = 0, 2px ink frames + hard shadows (as box-shadow, since Filament draws
    borders with rings), mono uppercase labels, porcelain background, site-style buttons, square toggles/FilePond.
    Overrides are unlayered on purpose (Filament's CSS is in @layer components; unlayered always wins).
  - AdminPanelProvider: explicit primary scale (cardinal #c8102e = shade 600, the one Filament uses) and gray scale
    (porcelain 100, graphite 600, ink 900); Manrope + JetBrains Mono from Google Fonts (the public site now serves the same files itself, see Caching);
    brandLogo = resources/js/assets/logo.svg inlined (no copy); `darkMode(false)`;
    favicon = public/favicon.png once it exists (still missing).
  - Rebuild with `npm run build` after theme changes. Full-page CDP screenshots show FilePond previews black
    (canvas not captured); a viewport screenshot shows them correctly.
- [x] g. SEO (meta, hreflang, sitemap, robots, JSON-LD)
  - Every page render passes a `meta` prop built by `App\Support\Seo` (page(key) with texts from
    `lang/{en,mk}/seo.php`, or make(...) for property/service pages: own name, description, first image).
    404 and `/properties?saved=1` are `noindex, follow`. Canonical = path without query string.
  - Rendered twice with the same keys: `resources/views/partials/seo.blade.php` (server HTML, for crawlers) and
    `resources/js/components/Seo.tsx` (`<Head>` in SiteLayout, for Inertia visits). Inertia v3 matches tags by
    `data-inertia="<key>"` = `head-key`; keep both files in sync. `<Head>` writes prop names verbatim, so the JSX
    uses `hreflang` (via spread), not `hrefLang`.
  - JSON-LD RealEstateAgent (Seo::agentJsonLd, from site settings) on Home and Contact; encoded with JSON_HEX_TAG.
  - `/sitemap.xml` and `/robots.txt` from SitemapController (public/robots.txt deleted so the route answers).
    Sitemap: static pages + all services + published properties, each in EN and MK with xhtml:link alternates.
  - All SEO URLs are absolute from APP_URL → in production APP_URL must be the real https://rem.mk.
  - Properties filter reloads ask for `only: ['properties', 'meta']`.
- [ ] h. Tests + final visual check

## Feature: Google Calendar meetings in the admin (brief: c:\Users\Martina\Desktop\cal.txt)
Admin-only; the public site is untouched. Decisions (user-approved in phase 0): Google API through Laravel's
`Http` client (no google/apiclient); calendar page with `saade/filament-fullcalendar` v5 (approved, installed in
phase b); scheduling from an inquiry sets a New inquiry to Contacted; all admins see/edit all meetings, each
meeting syncs to its owner's calendar; nav group "Schedule" (Calendar, Meetings) right below Inquiries.
- [x] a. Data model + Meetings resource
  - Enums `MeetingStatus` (scheduled/done/cancelled/no_show), `MeetingLocation` (office/property/online),
    `GoogleSyncStatus` (pending/synced/failed; null on a meeting = owner has not connected Google).
  - `meetings` table: owner `user_id` (restrict on delete), optional `inquiry_id`/`property_id` (null on delete),
    client fields, `starts_at`/`ends_at` in UTC + CHECK `ends_at > starts_at`, location + address, notes, status,
    `add_meet_link`/`invite_client` (off by default), Google fields (`google_event_id`, `google_meet_url`,
    `sync_status`, `sync_error`, `synced_at`), which are not fillable: only the sync job (phase c) sets them.
  - `app/Filament/Resources/Meetings/`: `MeetingForm::components()` is the one meeting form, reused by the
    calendar modals and the inquiry action. Times are entered/shown in Europe/Skopje (`->timezone()`).
    New start → end = start + 1 h. Address prefilled from Site settings (office) or the property's location line
    (properties have no exact address). Meet toggle only for online; "Invite the client" requires an email.
  - Verified with Livewire checks (create/edit/validation/list/DB constraint) and in-process page renders.
- [x] b. Calendar page + inquiry action + dashboard widget
  - `saade/filament-fullcalendar` v5.0 (MIT, FullCalendar 7 bundled; standard views only, no premium license).
    Registered in AdminPanelProvider (selectable, editable, timezone = rem.display_timezone, locale en-gb).
    theme.css imports its CSS + `@source` for its views. Its assets are published by `filament:upgrade`
    (composer post-autoload-dump) into `public/js/saade` → gitignored like `public/js/filament`.
    The plugin also registers a public route `filament-fullcalendar/icalendar-feed`: it only proxies feed
    URLs encrypted with APP_KEY (we configure none), so it cannot be used to fetch arbitrary URLs.
  - `Resources/Meetings/Widgets/MeetingsCalendar` (not in app/Filament/Widgets, so it stays off the dashboard),
    shown by `Pages/Calendar` (Schedule group). No form() of its own: the plugin uses MeetingResource's form.
    Week view first (day view on phones: the list view squeezed times/titles), Monday first, 07–21, 24 h,
    no all-day row, 15-min snapping, `slotMinHeight` 44 px (room for ~3 title lines; a CSS height on the
    rows does not work, FullCalendar computes it), `contentHeight` 640 (default follows width → tiny on phones).
    Times in the form use Filament's picker (`native(false)`, d.m.Y H:i): the browser's own showed AM/PM.
    A single slot click (15 min) becomes a 1-hour meeting.
    Overrides: click a meeting → edit (plugin default is a read-only view); `getSelectionRecordAttributes()`
    fills the create form in Skopje time (plugin gives UTC, but our pickers hold Skopje time) and turns a
    whole-day click into 10:00–11:00. Drag/resize save at once (`$startAttribute`/`$endAttribute`).
    Styling: class hooks `rem-fc-*` set in `config()` and styled in theme.css (FullCalendar's own class
    names are not stable); cancelled meetings get `rem-cancelled` (faded, crossed out).
  - `InquiryResource::scheduleMeetingAction()` (inquiry table rows + view page): MeetingForm in a modal,
    `mountUsing` = `fill()` (keeps defaults) + `fillPartially()` with name/email/phone/property/inquiry; with a
    property → location "At the property" + title "Viewing: …". Saving sets a New inquiry to Contacted.
    MeetingForm works outside a Meeting record: the inquiry select uses options (not `relationship()`), the
    sync-status entry checks `$record instanceof Meeting`.
  - `Widgets/UpcomingMeetings` (scheduled, next 7 days) next to `LatestInquiries` (now half width).
  - Testing note: inside a widget, `fillForm()` fills the widget's own form, not the modal: set
    `mountedActions.0.data.*`. Table row actions: `mountAction(TestAction::make('x')->table($record))`.
- [ ] c. Google OAuth + sync (then bind a Google BusyTimes source and sync on confirm)
- [ ] d. Tests

## Feature: client meeting emails + AI scheduler (brief: c:\Users\Martina\Desktop\agent.txt)
Built in one go (user asked for speed). Decisions: Google parts off until calendar phase c (BusyTimes interface bound
to NoExternalBusyTimes in AppServiceProvider); attendance buttons included; rejected proposals kept as status `rejected`.
No packages added. **Needs a queue worker** (`php artisan queue:work`; `composer dev` runs queue:listen).
- Schema (migration 2026_12_14_000001): MeetingStatus + `proposed`/`rejected` (CHECK replaced); meetings: locale,
  notify_client, ics_sequence, mail_status/error/sent_at, client_response/responded_at, proposed_by_ai, ai_explanation,
  ai_alternatives (UTC), confirmed_by/at, changed_by/at, rejected_by/at/reason; inquiries.scheduling_status;
  site_settings.business_hours (jsonb; SiteSetting::businessHours() fills missing keys, saved empty values win);
  table ai_runs. Enums: MailStatus, MeetingEmailKind, ClientResponse, SchedulingStatus, AiRunOutcome.
- Emails: Meeting::booted() decides (created scheduled / proposed→scheduled = confirmed; time/place change on a
  scheduled meeting = updated, SEQUENCE+1; scheduled→cancelled = cancelled, SEQUENCE+1; never for proposed) and queues
  SendMeetingEmail after commit (3 tries; failed() → mail_status failed; an outdated sequence is skipped).
  MeetingEmail: markdown mail/meeting, theme resources/views/vendor/mail/html/themes/rem.css, header logo
  public/images/email-logo.png (a PNG of logo.svg: mail clients do not show SVG), locale = meeting locale,
  texts lang/{en,mk}/meeting.php, replyTo = owner. Public properties of a Mailable override its view data, so the
  kind property is called `emailKind`. Client/admin text goes through MailText::md() (markdown-escaped).
  Ics (hand-built RFC 5545) + GoogleCalendarLink.
- Attendance links: signed `meeting.respond` (expires when the meeting starts); GET shows a question, POST saves
  (mail scanners open links). Page resources/views/meeting-response.blade.php, in the meeting's language.
- Availability (app/Scheduling/Availability): business hours, lunch, holidays, grid, notice, scheduled+proposed
  meetings with buffer, external busy times. problem() for AI checks; clash() (overlap only) when an admin confirms.
- AI: config rem.ai (AI_SCHEDULER_ENABLED, AI_BASE_URL, AI_API_KEY, AI_MODEL=openai/gpt-oss-120b,
  AI_REASONING_EFFORT, AI_STRICT_SCHEMA). AiClient (Http, 3 attempts, retry-after, Sleep). MeetingAgent: tool loop
  (get_availability, get_property), then one tool-less strict json_schema request (Groq cannot combine both), checks,
  one retry with the error. Sends no client name/email/phone; the message is masked. ProposeMeeting job (unique per
  inquiry; skips Stay/RentACar unless started by hand) saves a `proposed` meeting or sets needs_manual; every run is
  logged in ai_runs. Dispatched by InquiryController when enabled, and by "Suggest a meeting" on inquiries.
- Admin: MeetingActions (confirm / change and confirm with the alternatives as quick picks / reject / resend) in the
  meetings table, edit page, MeetingsToConfirm dashboard widget and calendar; nav badge + Proposals tab; proposals
  amber and dashed in the calendar (.rem-proposed), rejected ones hidden; "AI scheduler runs" log under Settings.
- Tests: tests/Feature/Meetings (35; clock frozen Mon 4 Jan 2027 08:00 Skopje; Http::fake, Mail::fake, Sleep::fake).
- The browser check used a local OpenAI-compatible stand-in (no Groq key in .env); .env was restored afterwards.

## Local environment
- PostgreSQL 17 runs in Docker (`docker-compose.yml`, container `rem-postgres`), PHP stays on XAMPP.
  `docker compose up -d` to start (Docker Desktop must be running). Credentials come from `.env`.
- Host port is **5435** (`DB_PORT` in .env): 5432–5434 are used by other projects' containers on this machine.
- Databases: `rem` (dev) and `rem_test` (phpunit.xml; created by `docker/postgres/init/01-create-test-db.sh`
  on the container's first start only — after `docker compose down -v` it is recreated).
- `pdo_pgsql` + `pgsql` enabled in C:\xampp\php\php.ini (lines 947/949).
- OPcache enabled in the same php.ini (`zend_extension=opcache`, `opcache.enable=1`, revalidate_freq=0 so edits
  show at once; CLI stays off). Pages ~0.5 s instead of ~1.7 s. Backup: storage/php.ini.before-opcache.bak.
  Restart `php artisan serve` after php.ini changes.
- `.env` APP_URL must match the dev server (http://127.0.0.1:8010) or Filament image previews break.
- PHP is 8.2.12; brief says 8.3+. Filament 5 and Laravel 12 both run on 8.2.

## Open issues / decisions
- FIXED design bug: Footer passed `light` to `<Logo>` but `Logo` ignored it. `Logo` now accepts `light`.
- FIXED (user approved): `<Button className="hidden … md:inline-flex">` never hid, because Button's base classes
  contain `inline-flex` and Tailwind v4 emits `.inline-flex` after `.hidden`. Use `max-md:hidden` on Buttons.
- FIXED (user asked, after phase g): layout bugs inherited from the design: overflowing text, words broken
  mid-word, buttons/text covered by images. Deliberate deviations from Rule #1, marked `FIX (design …)` in code:
  - `resources/js/lib/fitText.ts` (run from SiteLayout: before paint, on resize/font load/DOM changes): every
    `.display` and `[data-fit]` element whose longest unbreakable run (across child elements, so "WORD<Dot/>"
    counts as one) is wider than its box gets a smaller inline font-size; others keep the design size.
    `data-fit-group` on a container gives all its fitted children the same size (About values, property specs).
    Card titles (uppercase extrabold h3s) and the property spec values carry `data-fit`.
  - Footer CTA span `min-w-0` (it could not shrink, pushed the arrow off-screen → MK pages scrolled sideways).
  - Button rows `flex-wrap` (Home hero, How-it-works, final CTA, service hero, empty saved list, inquiry form
    submit row): a button that does not fit wraps instead of running under the neighbouring image.
  - Ecosystem heading highlight: a 0.9em gradient band instead of a background (that covered the line above).
  - Checked with a layout audit (CDP script: broken words, punctuation-only heading lines, text outside its
    bordered/filled box, text/controls covered by images or text, sideways scroll) on every page × EN/MK ×
    360/390/768/1024/1280/1440, plus mobile menu, dropdowns, every inquiry topic and the filter panel.
  - Pixel diffs against the Make are no longer 0 where these fixes apply; that is expected.
- DESIGN CHANGE (user request, frpr.txt): new logo. `resources/js/assets/logo.svg` (black letters) and `logo-light.svg`
  (white letters) are byte copies of the supplied rem-logo.svg / rem-logo_invert.svg; the only edit is the viewBox,
  cropped to the getBBox of the artwork (`6.25 59.68 147.43 43.32`, ratio ≈ 3.403). `Logo` renders an `<img>` (the
  files carry generic `.cls-1/.cls-2` styles that would leak page-wide if inlined); `light` = white-letter file, used
  on the dark footer (the only dark background with a logo). Sizes keep the old heights: header `h-9 w-[122.5px]`,
  footer `h-14 w-[190.6px]`. `.logo-light` CSS removed. Admin brandLogo still inlines logo.svg (XML declaration
  stripped), sized by `.fi-logo svg { height: 100%; width: auto }` → 123×36.
- Favicon missing from the Make export — ask the user for the file. Candidate: the red building mark alone (see frpr).
- `laravel/pint` (dev, from the skeleton) has a medium advisory; `composer update laravel/pint` fixes it (>=1.32.2).
