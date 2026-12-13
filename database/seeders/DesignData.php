<?php

namespace Database\Seeders;

use Illuminate\Support\Facades\Storage;
use RuntimeException;

/**
 * The content of the design's src/data.ts, exported to data/design-data.json so the seeders use
 * exactly the same text (see CLAUDE.md for how the file was produced).
 */
class DesignData
{
    /** @return array<string, mixed> */
    public static function get(string $key): array
    {
        static $data;
        $data ??= json_decode(file_get_contents(__DIR__.'/data/design-data.json'), true, flags: JSON_THROW_ON_ERROR);

        return $data[$key];
    }

    /**
     * Copies a design image (e.g. "/images/hero.jpg" from public/) to the public disk under $folder
     * and returns the stored path ("properties/hero.jpg"), which is what the database keeps.
     */
    public static function storeImage(string $designPath, string $folder): string
    {
        $source = public_path(ltrim($designPath, '/'));
        if (! is_file($source)) {
            throw new RuntimeException("Design image not found: {$source}");
        }

        $path = $folder.'/'.basename($source);
        $disk = Storage::disk('public');
        if (! $disk->exists($path)) {
            $disk->put($path, file_get_contents($source));
        }

        return $path;
    }
}
