<?php
declare(strict_types=1);

const WORK_PHOTOS = [
    'Handyman' => [
        ['fireplace', 'LED Fireplace TV Stand Assembly', 'Black TV stand with a built-in electric fireplace and multicolored lighting', 360],
        ['sofa', 'Sectional Sofa and Ottoman Assembly', 'Blue sectional sofa with a matching tufted ottoman', 360],
        ['dresser', 'Dresser Assembly', 'White dresser with three drawers pulled open', 360],
        ['island', 'Kitchen Island and Bar Table Assembly', 'Wood kitchen island with an adjoining bar table and white tops', 360],
        ['sideboard', 'Sideboard Cabinet Assembly', 'White sideboard cabinet with a dark wood top and black handles', 640],
    ],
    'Cleaning' => [
        ['bathroom', 'Bathroom Deep Cleaning: Before & After', 'Side-by-side photos of a toilet with visible stains before cleaning and a clean bowl and seat afterward', 600],
    ],
];

function renderWorkPhotos(array $photos, bool $preview = false): void
{
    ?>
    <ul class="work-gallery-grid">
        <?php foreach ($photos as [$name, $caption, $description, $height]):
            $photo = '/assets/images/our-work/' . $name;
        ?>
            <li>
                <a class="work-photo" href="<?= escape($photo) ?>-1440.webp" aria-label="View photo: <?= escape($caption) ?>">
                    <span class="photo-frame work-photo-frame<?= $name === 'bathroom' ? ' work-photo-frame--comparison' : '' ?>">
                        <?php if (!$preview): ?>
                            <span class="work-photo-loading" aria-hidden="true">Loading photo…</span>
                            <template data-work-thumbnail>
                        <?php endif; ?>
                        <?php renderWorkThumbnail($photo, $description, $height, $preview); ?>
                        <?php if (!$preview): ?></template><noscript>
                            <?php renderWorkThumbnail($photo, $description, $height, $preview); ?>
                        </noscript><?php endif; ?>
                    </span>
                    <span class="work-photo-label">
                        <span data-work-caption><?= escape($caption) ?></span>
                        <?= icon('magnifying-glass-plus') ?>
                    </span>
                </a>
            </li>
        <?php endforeach; ?>
    </ul>
    <?php
}

function renderWorkThumbnail(string $photo, string $description, int $height, bool $preview): void
{
    $sizes = $preview
        ? '(min-width: 1392px) 416px, (min-width: 600px) 31vw, 46vw'
        : '(min-width: 1392px) 416px, (min-width: 1024px) 31vw, (min-width: 600px) 46vw, 94vw';
    ?>
    <img class="photo-frame__media" src="<?= escape($photo) ?>-480.webp"
        srcset="<?= escape($photo) ?>-480.webp 480w, <?= escape($photo) ?>-960.webp 960w"
        sizes="<?= $sizes ?>" width="480" height="<?= $height ?>"
        alt="<?= escape($description) ?>" loading="lazy" decoding="async">
    <?php
}
