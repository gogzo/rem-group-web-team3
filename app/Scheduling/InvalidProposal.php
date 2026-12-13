<?php

namespace App\Scheduling;

use RuntimeException;

/** The model's answer failed the schema or the server-side checks, also after the one retry. */
class InvalidProposal extends RuntimeException {}
