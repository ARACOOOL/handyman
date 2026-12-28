<?php
declare(strict_types=1);

const QUOTE_CONTACT_METHODS = ['email' => 'Email', 'text' => 'Text message'];
const QUOTE_MAX_UPLOAD_MB = 25;
const QUOTE_MAX_STORED_BYTES = QUOTE_MAX_UPLOAD_MB * 1_000_000;
const QUOTE_UPLOAD_COUNT = 5;
const QUOTE_POST_LIMIT = 27 * 1024 * 1024;
const QUOTE_IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
const QUOTE_HEIF_TYPES = ['image/heic', 'image/heif'];
const CLEANING_TYPES = [
    'standard' => 'Standard Cleaning',
    'deep' => 'Deep Cleaning',
    'move-out' => 'Move-Out Cleaning',
    'vacation-rental' => 'Vacation Rental Cleaning',
];
const CLEANING_FREQUENCY_GROUPS = [
    'standard' => 'home',
    'deep' => 'home',
    'vacation-rental' => 'rental',
];
const CLEANING_FREQUENCIES = [
    'home' => [
        'one-time' => 'One-time',
        'weekly' => 'Weekly',
        'every-two-weeks' => 'Every two weeks',
        'every-four-weeks' => 'Every four weeks',
    ],
    'rental' => [
        'after-each-guest' => 'After each guest',
        'on-demand' => 'On demand',
        'one-time' => 'One-time',
    ],
];
const SERVICE_AREA_WARNING = 'This ZIP code is outside our usual service area. You can still request a quote. We’ll confirm coverage when we follow up.';
const SERVICE_AREA_FOLLOW_UP = 'We’ll confirm whether we can serve your address when we follow up.';
const CLEANING_ADDONS = [
    'laundry' => 'Laundry',
    'fridge' => 'Fridge cleaning',
    'oven' => 'Oven cleaning',
    'windows' => 'Interior window cleaning',
    'pets' => 'Cleaning a home with pets',
    'baseboards' => 'Baseboard cleaning',
    'cabinets' => 'Interior cabinet cleaning',
    'basement' => 'Basement cleaning',
];
const BEDROOM_COUNTS = ['0' => 'Studio / no bedrooms', '1' => '1', '2' => '2', '3' => '3', '4' => '4', '5' => '5', '6+' => '6 or more'];
const BATHROOM_COUNTS = ['0' => '0', '0.5' => '½', '1' => '1', '1.5' => '1½', '2' => '2', '2.5' => '2½', '3' => '3', '3.5' => '3½', '4' => '4', '4.5' => '4½', '5+' => '5 or more'];

$services = [
    'repairs' => ['General repairs', 'For a door repair, tell us whether the door sticks, swings open or won’t latch. A photo of the hinges or handle helps.', 'door-open', ['Doors, handles & hinges', 'Caulking & sealing', 'Everyday household fixes']],
    'assembly' => ['Furniture assembly', 'Skip the instructions. Enjoy the finished piece.', 'armchair', ['Flat-pack furniture', 'Shelving & storage', 'Desks, beds & wardrobes']],
    'mounting' => ['Mounting & installation', 'Everything level, secure, and in the right place.', 'frame-corners', ['TV & picture mounting', 'Curtain rods & blinds', 'Mirrors & floating shelves']],
    'painting' => ['Painting & drywall', 'For small drywall repairs, send a photo and the approximate size of the hole. Let us know if you have matching paint for the touch-up.', 'paint-roller', ['Interior paint touch-ups', 'Drywall patches', 'Trim & finish painting']],
    'carpentry' => ['Carpentry & finishing', 'Thoughtful details that pull a room together.', 'ruler', ['Trim & molding', 'Shelving & storage solutions', 'Cabinet adjustments']],
    'maintenance' => ['Home maintenance', 'Stay ahead of the little things.', 'toolbox', ['Seasonal maintenance', 'Weatherstripping', 'Home to-do lists']],
];

function validCleaningDate(string $value): bool
{
    return preg_match('/^([0-9]{4})-([0-9]{2})-([0-9]{2})$/D', $value, $parts) === 1
        && checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1]);
}

function cleaningDetails(array $input, string $type, array &$errors): array
{
    $validators = [
        'home_square_feet' => [
            static fn (string $value): bool => preg_match('/^(?:[1-9][0-9]{0,8}|[1-9][0-9]{0,2}(?:,[0-9]{3}){1,2})$/D', $value) === 1,
            'Enter the approximate home size as a positive whole number.',
        ],
        'preferred_cleaning_date' => [validCleaningDate(...), 'Enter a valid preferred cleaning date.'],
        'cleaning_date_flexible' => [static fn (string $value): bool => $value === '1', 'Select the checkbox if your date is flexible.'],
    ];
    if ($type === 'vacation-rental') {
        $validTime = static fn (string $value): bool => preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D', $value) === 1;
        $validators['rental_checkout_time'] = [$validTime, 'Enter a valid check-out time.'];
        $validators['rental_checkin_time'] = [$validTime, 'Enter a valid check-in time.'];
    }

    $details = [];
    foreach ($validators as $field => [$validate, $error]) {
        $raw = $input[$field] ?? '';
        $value = is_string($raw) ? trim($raw) : '';
        if (!is_string($raw) || ($value !== '' && !$validate($value))) {
            $errors[$field] = $error;
        } elseif ($field === 'home_square_feet') {
            $value = str_replace(',', '', $value);
        }
        if ($value !== '') $details[$field] = $value;
    }
    return $details;
}

function quoteZipNeedsConfirmation(string $zip): bool
{
    return preg_match('/^[0-9]{5}(-[0-9]{4})?$/D', $zip) === 1
        && !in_array(substr($zip, 0, 5), array_merge(...array_values(HANDYMAN_AREAS)), true);
}

function quoteStorage(): string
{
    return getenv('REQUEST_STORAGE') ?: '/var/lib/lion/requests';
}

function quoteRecipient(): string
{
    return filter_var(getenv('QUOTE_EMAIL_TO'), FILTER_VALIDATE_EMAIL) ?: '';
}

function quoteUploadMegabytes(): int
{
    return filter_var(getenv('QUOTE_UPLOAD_LIMIT_MB'), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => QUOTE_MAX_UPLOAD_MB],
    ]) ?: 10;
}

function quoteUploadSizeError(): string
{
    return 'Choose photos that total ' . quoteUploadMegabytes() . ' MB or less.';
}

function quoteConvertHeif(string $source): string
{
    $directory = sys_get_temp_dir() . '/lion-heif-' . bin2hex(random_bytes(16));
    if (!@mkdir($directory, 0700)) {
        throw new InvalidArgumentException('We couldn’t prepare your photo. Please try again or choose a JPG.');
    }
    register_shutdown_function(static function () use ($directory): void {
        foreach (glob($directory . '/*') ?: [] as $file) {
            @unlink($file);
        }
        @rmdir($directory);
    });

    $output = $directory . '/photo.jpg';
    // Bound decoding time, memory and output with the library's security limits still on.
    // Use literal arguments and an empty environment to keep secrets out of the decoder.
    $process = @proc_open([
        '/usr/bin/timeout', '--signal=KILL', '4s',
        '/usr/bin/prlimit', '--as=536870912', '--fsize=' . QUOTE_MAX_STORED_BYTES, '--core=0', '--',
        '/usr/bin/heif-dec', '--strict', '--quiet', '--codec-threads', '1', '--tile-threads', '1',
        '--quality', '85', $source, $output,
    ], [
        0 => ['file', '/dev/null', 'r'],
        1 => ['file', '/dev/null', 'w'],
        2 => ['file', '/dev/null', 'w'],
    ], $pipes, $directory, []);
    if (!is_resource($process) || proc_close($process) !== 0
        || !is_file($output) || (@getimagesize($output)['mime'] ?? '') !== 'image/jpeg') {
        throw new InvalidArgumentException('We couldn’t read that HEIC or HEIF photo. Try a different photo or export it as a JPG.');
    }
    return $output;
}

function quoteUploads(?array $files): array
{
    if ($files === null) return [];
    if (!is_array($files['error'] ?? null) || count($files['error']) > QUOTE_UPLOAD_COUNT) {
        throw new InvalidArgumentException('Choose up to ' . QUOTE_UPLOAD_COUNT . ' photos.');
    }
    $limit = quoteUploadMegabytes() * 1_000_000;
    $total = 0;
    $uploads = [];
    $fileTypes = new finfo(FILEINFO_MIME_TYPE);
    foreach ($files['error'] as $index => $error) {
        if ($error === UPLOAD_ERR_NO_FILE) continue;
        if (in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)) {
            throw new InvalidArgumentException(quoteUploadSizeError());
        }
        $path = $files['tmp_name'][$index] ?? null;
        if ($error !== UPLOAD_ERR_OK || !is_string($path) || !is_uploaded_file($path)) {
            throw new InvalidArgumentException('A photo didn’t finish uploading. Please choose it again.');
        }
        $size = filesize($path);
        if ($size === false || $size === 0) throw new InvalidArgumentException('That photo is empty. Choose another photo.');
        $total += $size;
        if ($total > $limit) throw new InvalidArgumentException(quoteUploadSizeError());

        $mime = $fileTypes->file($path);
        $heif = in_array($mime, QUOTE_HEIF_TYPES, true);
        if (!$heif && (!isset(QUOTE_IMAGE_TYPES[$mime]) || (@getimagesize($path)['mime'] ?? '') !== $mime)) {
            throw new InvalidArgumentException('Choose a readable JPG, PNG, WebP, HEIC, or HEIF photo.');
        }
        $uploads[] = ['path' => $path, 'mime' => $mime, 'heif' => $heif];
    }

    return $uploads;
}

function quotePrepareUploads(array $uploads): array
{
    $limit = quoteUploadMegabytes() * 1_000_000;
    $storedTotal = 0;
    foreach ($uploads as $index => &$upload) {
        if ($upload['heif']) {
            $upload['original_hash'] = hash_file('sha256', $upload['path']);
            $upload['path'] = quoteConvertHeif($upload['path']);
            $upload['mime'] = 'image/jpeg';
        }
        $upload['filename'] = 'image-' . ($index + 1) . '.' . QUOTE_IMAGE_TYPES[$upload['mime']];
        $upload['size'] = filesize($upload['path']);
        $storedTotal += $upload['size'];
        if ($storedTotal > $limit) {
            throw new InvalidArgumentException('These photos exceed the ' . quoteUploadMegabytes() . ' MB limit after conversion. Try fewer or smaller photos.');
        }
        $upload['sha256'] = hash_file('sha256', $upload['path']);
        unset($upload['mime']);
    }
    unset($upload);
    return $uploads;
}
