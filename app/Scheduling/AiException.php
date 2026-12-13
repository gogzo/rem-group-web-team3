<?php

namespace App\Scheduling;

use RuntimeException;

/** The AI API could not be used (network, 4xx/5xx, malformed response). */
class AiException extends RuntimeException {}
