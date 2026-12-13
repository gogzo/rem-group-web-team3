<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\MeetingResponseController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SitemapController;
use App\Http\Middleware\RevalidatePages;
use Illuminate\Support\Facades\Route;

/*
| Public pages are declared once and registered twice:
| English without a prefix (route names en.*), Macedonian under /mk (mk.*).
| Unknown or unpublished slugs end in firstOrFail(), i.e. a 404 (rendered by bootstrap/app.php).
*/
$pages = function () {
    Route::get('/', [PageController::class, 'home'])->name('home');
    Route::get('/properties', [PropertyController::class, 'index'])->name('properties');
    Route::get('/property/{slug}', [PropertyController::class, 'show'])->name('property');
    Route::get('/services', [PageController::class, 'services'])->name('services');
    Route::get('/services/{slug}', [ServiceController::class, 'show'])->name('service');
    Route::get('/management', [PageController::class, 'management'])->name('management');
    Route::get('/pricing', [PageController::class, 'pricing'])->name('pricing');
    Route::get('/about', [PageController::class, 'about'])->name('about');
    Route::get('/contact', [ContactController::class, 'show'])->name('contact');
    // The form posts to its own language prefix, so the saved inquiry knows which language it was sent in.
    Route::post('/inquiries', [InquiryController::class, 'store'])->middleware('throttle:inquiries')->name('inquiries.store');
};

// RevalidatePages: an ETag on every page, so a returning visitor's browser gets "304 Not Modified" and reuses
// its copy when nothing changed (see the class).
Route::middleware(['locale:en', RevalidatePages::class])->name('en.')->group($pages);
Route::prefix('mk')->middleware(['locale:mk', RevalidatePages::class])->name('mk.')->group($pages);

// Attendance answer from the client meeting email: signed link that expires when the meeting starts.
// The page is in the meeting's language, so it is not registered per language.
Route::middleware(['signed', 'throttle:20,1'])->group(function () {
    Route::get('/meetings/{meeting}/respond', [MeetingResponseController::class, 'show'])->name('meeting.respond');
    Route::post('/meetings/{meeting}/respond', [MeetingResponseController::class, 'store']);
});

// Not per language: one sitemap lists both. (public/robots.txt was removed so this route answers.)
Route::get('/sitemap.xml', [SitemapController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', [SitemapController::class, 'robots'])->name('robots');
