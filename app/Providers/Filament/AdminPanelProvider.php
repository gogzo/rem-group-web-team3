<?php

namespace App\Providers\Filament;

use Filament\FontProviders\GoogleFontProvider;
use Filament\FontProviders\LocalFontProvider;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\HtmlString;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Saade\FilamentFullCalendar\FilamentFullCalendarPlugin;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->login()
            ->brandName('REM Admin')
            // The site's logo file, inlined (one source: resources/js/assets/logo.svg; viewBox cropped to the artwork).
            // Its XML declaration (first line) is dropped: it does not belong inside HTML.
            ->brandLogo(fn () => new HtmlString(
                '<span role="img" aria-label="REM Real Estate" class="rem-logo">'
                .preg_replace('/^\s*<\?xml[^>]*\?>\s*/', '', file_get_contents(resource_path('js/assets/logo.svg')))
                .'</span>'
            ))
            ->brandLogoHeight('2.25rem')
            // No favicon in the design export yet: used as soon as public/favicon.png exists.
            ->favicon(file_exists(public_path('favicon.png')) ? asset('favicon.png') : null)
            ->darkMode(false)
            // Same fonts and Google Fonts URL as the site (resources/css/app.css).
            ->font('Manrope', url: 'https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap', provider: GoogleFontProvider::class)
            ->monoFont('JetBrains Mono', provider: LocalFontProvider::class)
            ->navigationGroups(['Schedule', 'Listings', 'Content', 'Settings'])
            ->colors([
                // Cardinal #c8102e is shade 600, the shade Filament uses for buttons, links and active states.
                'primary' => [
                    50 => '#fdf2f4', 100 => '#fbe3e7', 200 => '#f6c3cb', 300 => '#ee93a1', 400 => '#e2566c',
                    500 => '#d82843', 600 => '#c8102e', 700 => '#a50d26', 800 => '#850b1f', 900 => '#6b0a1a', 950 => '#3d050f',
                ],
                // Neutral greys built around the site's tokens: porcelain #ededed (100), graphite #5a5a5a (600), ink #222222 (900).
                'gray' => [
                    50 => '#f6f6f6', 100 => '#ededed', 200 => '#dedede', 300 => '#c8c8c8', 400 => '#a0a0a0',
                    500 => '#7c7c7c', 600 => '#5a5a5a', 700 => '#444444', 800 => '#333333', 900 => '#222222', 950 => '#161616',
                ],
            ])
            // Calendar page (Schedule → Calendar): click to create, drag to move, all in Skopje time.
            ->plugin(
                FilamentFullCalendarPlugin::make()
                    ->selectable()
                    ->editable()
                    ->timezone(config('rem.display_timezone'))
                    ->locale('en-gb')
            )
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\Filament\Widgets')
            ->widgets([
                AccountWidget::class,
            ])
            ->middleware([
                DisableBladeIconComponents::class,
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                AuthenticateSession::class,
                SubstituteBindings::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
