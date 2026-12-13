<?php

if (! function_exists('storage_url')) {
    /**
     * Public URL of a file on the "public" disk, as a root-relative path ("/storage/properties/hero.jpg"),
     * so it works on any host and port. Full URLs (e.g. an external image) are returned unchanged.
     */
    function storage_url(string $path): string
    {
        if (preg_match('#^(https?:)?//#', $path)) {
            return $path;
        }

        return '/storage/'.ltrim($path, '/');
    }
}
