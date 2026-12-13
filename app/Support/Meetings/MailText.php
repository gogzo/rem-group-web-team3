<?php

namespace App\Support\Meetings;

/**
 * Values typed by clients or admins, made safe for a markdown email. Blade's {{ }} only escapes HTML; markdown
 * syntax would still turn "[click](http://…)" into a link or "**" into bold. Every markdown character is
 * backslash-escaped, so the text shows exactly as typed.
 */
class MailText
{
    public static function md(?string $value): string
    {
        $value = preg_replace('/\s+/u', ' ', (string) $value);

        return preg_replace('/([\\\\`*_{}\[\]()#+\-.!|<>~])/', '\\\\$1', trim($value));
    }
}
