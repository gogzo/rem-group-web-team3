<?php

namespace App\Enums;

/** Which client email a meeting change triggers. */
enum MeetingEmailKind: string
{
    case Confirmed = 'confirmed';
    case Updated = 'updated';
    case Cancelled = 'cancelled';
}
