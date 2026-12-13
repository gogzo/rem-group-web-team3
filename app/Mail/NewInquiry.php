<?php

namespace App\Mail;

use App\Enums\PropertyType;
use App\Models\Area;
use App\Models\Inquiry;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Sent to the site settings email when someone submits the inquiry form. */
class NewInquiry extends Mailable
{
    public function __construct(public Inquiry $inquiry) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            // Replying to the email answers the visitor directly.
            replyTo: [new Address($this->inquiry->email, $this->inquiry->name)],
            subject: 'New inquiry: '.$this->inquiry->topic->label().' — '.$this->inquiry->name,
        );
    }

    public function content(): Content
    {
        $inquiry = $this->inquiry->loadMissing('property');
        $labels = $inquiry->topic->fields();

        return new Content(markdown: 'mail.new-inquiry', with: [
            'inquiry' => $inquiry,
            'details' => collect($inquiry->details)->mapWithKeys(fn ($value, $key) => [$labels[$key] ?? $key => $this->readable($key, $value)]),
            'language' => $inquiry->lang === 'mk' ? 'Macedonian' : 'English',
        ]);
    }

    /** Area slugs and property types as their English names; other values as sent ("1" for a ticked box = Yes). */
    private function readable(string $key, string $value): string
    {
        return match ($key) {
            'area' => Area::where('slug', $value)->first()?->label['en'] ?? $value,
            'ptype' => PropertyType::tryFrom($value)?->label() ?? $value,
            'abroad', 'plans' => $value === '1' ? 'Yes' : $value,
            default => $value,
        };
    }
}
