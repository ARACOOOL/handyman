<?php
declare(strict_types=1);

const HOME_URL = 'https://lionhs.co/';
const HOME_TITLE = 'Handyman in Des Moines & Ankeny, IA | Lion Home Services';
const HOME_DESCRIPTION = 'Need a handyman in Des Moines, Ankeny, West Des Moines or Waukee? Request a quote for small home repairs, drywall repair, TV mounting or furniture assembly.';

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

function handymanSchema(string $profile, string $phone, string $email): string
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

    $service = [
        '@context' => 'https://schema.org',
        '@type' => 'Service',
        '@id' => HOME_URL . '#services',
        'name' => 'Handyman services in the Des Moines area',
        'serviceType' => 'Handyman',
        'url' => HOME_URL,
        'description' => HOME_DESCRIPTION,
        'image' => HOME_URL . 'assets/images/handyman-outdoor.webp',
        'provider' => array_filter([
            '@type' => 'Organization',
            '@id' => HOME_URL . '#business',
            'name' => 'Lion Home Services',
            'url' => HOME_URL,
            'logo' => HOME_URL . 'assets/images/lion-home-services-logo.webp',
            'sameAs' => $profile,
            'telephone' => $phone,
            'email' => $email,
        ]),
        'areaServed' => $areas,
    ];

    return json_encode($service, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
}
