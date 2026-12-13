<?php

namespace App\Scheduling;

/** Still rate-limited (HTTP 429) after the retries. */
class AiRateLimited extends AiException {}
