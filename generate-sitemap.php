<?php
/**
 * Generate sitemap.xml for GitHub Trending Hub
 * Usage: php generate-sitemap.php > sitemap.xml
 */

$domain = 'gebidh.github.io/github-trending-hub';

$languages = ['', 'python', 'javascript', 'typescript', 'go', 'rust', 'java', 'cpp', 'c', 'ruby', 'swift', 'kotlin', 'php', 'vue', 'html', 'css', 'shell'];
$periods = ['daily', 'weekly', 'monthly'];
$locales = ['zh', 'en'];

$urls = [];

// Homepage
$urls[] = [
    'loc' => "https://{$domain}/",
    'changefreq' => 'hourly',
    'priority' => '1.0'
];

// Language pages
foreach ($locales as $locale) {
    $urls[] = [
        'loc' => "https://{$domain}/?lang={$locale}",
        'changefreq' => 'hourly',
        'priority' => '0.9'
    ];
}

// Period + language + language filter pages
foreach ($periods as $period) {
    foreach ($locales as $locale) {
        // Base period pages
        $urls[] = [
            'loc' => "https://{$domain}/?lang={$locale}&since={$period}",
            'changefreq' => 'hourly',
            'priority' => '0.8'
        ];

        // Period + programming language pages (only top languages for sitemap sanity)
        foreach (array_slice($languages, 0, 10) as $lang) {
            if (empty($lang)) continue;
            $urls[] = [
                'loc' => "https://{$domain}/?lang={$locale}&since={$period}&language={$lang}",
                'changefreq' => 'daily',
                'priority' => '0.6'
            ];
        }
    }
}

// Output XML
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $url) {
    echo "  <url>\n";
    echo "    <loc>{$url['loc']}</loc>\n";
    echo "    <changefreq>{$url['changefreq']}</changefreq>\n";
    echo "    <priority>{$url['priority']}</priority>\n";
    echo "  </url>\n";
}
echo '</urlset>' . "\n";