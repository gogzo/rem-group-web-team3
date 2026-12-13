# Deployment and caching

How to put the site on a server so it loads fast, above all for visitors who have been on it before.

## What a returning visitor downloads

| What | Where it is cached | How long | Set by |
| --- | --- | --- | --- |
| JS, CSS and fonts built by Vite (`/build/assets/*`, hashed names) | visitor's browser | 1 year, never re-checked (`immutable`) | web server (rules below) |
| Fonts Manrope and JetBrains Mono | the same, they are part of `/build/assets` | 1 year | `resources/css/app.css` (`@font-face`, files in `resources/fonts`) |
| Photos (`/storage/*` uploads, `/images/*`), favicon, admin panel files | visitor's browser | 30 days, then a cheap re-check (304) | web server |
| Pages (HTML) and Inertia visits (JSON) | visitor's browser | re-checked on every visit: `304 Not Modified` with no body when nothing changed | `app/Http/Middleware/RevalidatePages.php` (ETag) |
| Pages the visitor points at a link to | memory of the open tab | 1 minute | `resources/js/lib/links.tsx` (Inertia prefetch on hover) |

So on a second visit the browser asks only for the page itself and usually gets an empty 304; everything
else comes from its own cache. A new deploy changes the hashed file names, so nobody is left with old JS or CSS.

The fonts used to come from Google Fonts, whose stylesheet browsers keep for one day only: after that, every
first page of a visit waited for Google before showing text. They are now served from this site.

## Apache

Nothing to do: `public/.htaccess` already sets the cache headers and compression. It needs these modules,
which most hosts enable: `mod_rewrite`, `mod_headers`, `mod_deflate` (and `mod_brotli` if available), and
`AllowOverride All` for the `public` folder.

## nginx

The same rules for nginx. `root` must point at the project's `public` folder; adjust the PHP-FPM socket and
add TLS (for example with certbot).

```nginx
server {
    listen 80;
    server_name rem.mk www.rem.mk;
    root /var/www/rem/public;
    index index.php;
    charset utf-8;

    # Compress text responses (pages, Inertia JSON, CSS, JS, SVG).
    gzip on;
    gzip_comp_level 5;
    gzip_min_length 1024;
    gzip_vary on;
    gzip_proxied any;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json application/xml image/svg+xml;

    # Vite output: the content hash is in each name, so keep for a year and never ask again.
    # ^~ so the regex location below does not take these files.
    location ^~ /build/assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        access_log off;
        try_files $uri =404;
    }

    # Photos (/storage uploads, /images), favicon, admin panel files: 30 days, then a 304 check.
    location ~* \.(?:jpe?g|png|gif|webp|avif|svg|ico|woff2?|css|js)$ {
        add_header Cache-Control "public, max-age=2592000";
        access_log off;
        try_files $uri /index.php?$query_string;
    }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

## Steps for each deploy

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build          # new hashed files in public/build
php artisan migrate --force
php artisan storage:link         # once: makes /storage/... photos reachable
php artisan optimize             # caches config, routes, events and views (rerun after every deploy)
```

- `.env`: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://rem.mk` (SEO links are built from it).
- PHP OPcache on (`opcache.enable=1`); it keeps PHP files compiled in memory between requests.
- Do not put a shared cache (CDN, Varnish) in front of the pages without changing `RevalidatePages`: the
  pages set session cookies and are marked `private` on purpose. Static files (`/build`, `/storage`,
  `/images`) are `public` and safe for a CDN.

## Checking it

```bash
curl -sI https://rem.mk/build/assets/<any file>.js | grep -i cache-control   # public, max-age=31536000, immutable
curl -sI https://rem.mk/ | grep -i 'etag\|cache-control'                     # ETag: W/"..." and no-cache, private
curl -s -o /dev/null -w '%{http_code}\n' -H 'If-None-Match: <that ETag>' https://rem.mk/   # 304
```
