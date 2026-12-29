<?php
declare(strict_types=1);

const HOME_URL = 'https://lionhs.co/';
const HOME_TITLE = 'Handyman & Residential Cleaning in Waukee & the Des Moines Metro | Lion Home Services';
const HOME_DESCRIPTION = 'Lion Home Services offers small home repairs, regular cleaning, and one-time cleanups in Waukee and the Des Moines metro. Request a quote.';
const HOME_SOCIAL_IMAGE = HOME_URL . 'assets/images/handyman-outdoor.webp';
const HOME_SOCIAL_IMAGE_ALT = 'Handyman in a black work shirt and tool belt outside a sage-green house';

// Owner-supplied handyman coverage. This is not a restriction on quote requests.
const HANDYMAN_AREAS = [
    'Adel' => ['50003'],
    'Ankeny' => ['50021', '50023'],
    'Clive' => ['50325'],
    'Des Moines' => ['50309', '50310', '50311', '50312', '50313', '50314', '50315', '50316', '50317', '50320', '50321'],
    'Johnston' => ['50131'],
    'Urbandale' => ['50322', '50323'],
    'Waukee' => ['50263'],
    'West Des Moines' => ['50265', '50266'],
];

function redirectLegacyPage(string $oldPath, string $newPath): void
{
    // REQUEST_URI keeps the visitor's path when Apache serves it from a PHP file.
    if (in_array($_SERVER['REQUEST_METHOD'], ['GET', 'HEAD'], true)
        && explode('?', $_SERVER['REQUEST_URI'], 2)[0] === $oldPath) {
        $query = $_SERVER['QUERY_STRING'] ?? '';
        header('Location: ' . $newPath . ($query === '' ? '' : '?' . $query), true, 301);
        exit;
    }
}

function homeSchema(string $profile, string $phone, string $email): string
{
    $areas = [];
    foreach (HANDYMAN_AREAS as $city => $zips) {
        $areas[] = [
            '@type' => 'City',
            'name' => $city,
            'containedInPlace' => ['@type' => 'State', 'name' => 'Iowa'],
            'geo' => ['@type' => 'GeoShape', 'postalCode' => $zips],
        ];
    }

    $businessId = HOME_URL . '#business';
    $serviceArea = 'Waukee and the Des Moines metro, Iowa';
    $schema = [
        '@context' => 'https://schema.org',
        '@graph' => [
            array_filter([
                '@type' => 'Organization',
                '@id' => $businessId,
                'name' => 'Lion Home Services',
                'url' => HOME_URL,
                'logo' => HOME_URL . 'assets/images/lion-home-services-logo.webp',
                'areaServed' => $serviceArea,
                'sameAs' => $profile,
                'telephone' => $phone,
                'email' => $email,
            ]),
            [
                '@type' => 'Service',
                '@id' => HOME_URL . '#handyman',
                'name' => 'Handyman Services',
                'serviceType' => 'Handyman',
                'url' => HOME_URL . '#services',
                'description' => 'Small home repairs, drywall repair, TV mounting, and furniture assembly.',
                'image' => HOME_SOCIAL_IMAGE,
                'provider' => ['@id' => $businessId],
                'areaServed' => $areas,
            ],
            [
                '@type' => 'Service',
                '@id' => HOME_URL . '#residential-cleaning',
                'name' => 'Residential Cleaning',
                'serviceType' => 'Residential Cleaning',
                'url' => HOME_URL . '#services',
                'description' => 'Standard cleaning, deep cleaning, move-out cleaning, and vacation rental cleaning.',
                'provider' => ['@id' => $businessId],
                'areaServed' => $serviceArea,
            ],
        ],
    ];

    return json_encode($schema, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
}
