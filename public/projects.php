<?php
declare(strict_types=1);

require dirname(__DIR__) . '/app/seo.php';
redirectLegacyPage('/projects.php', '/projects');
require dirname(__DIR__) . '/app/view.php';
require dirname(__DIR__) . '/app/work-gallery.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Projects | Lion Home Services</title>
    <meta name="description" content="See furniture assembly projects and a bathroom deep clean from Lion Home Services.">
    <link rel="canonical" href="<?= HOME_URL ?>projects">
    <meta name="theme-color" content="#f6f7f4">
    <link rel="icon" href="/assets/images/lion-home-services-icon.png" type="image/png" sizes="64x64">
    <link rel="stylesheet" href="/assets/icons/regular/style.css">
    <link rel="stylesheet" href="/assets/site.css?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.css'), 0, 12) ?>">
    <script src="/assets/site.js?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.js'), 0, 12) ?>" defer></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header projects-page-header">
    <div class="container nav-wrap">
        <a class="brand" href="/" aria-label="Lion Home Services home"><img src="/assets/images/lion-home-services-logo.webp" width="492" height="144" alt=""></a>
        <button class="icon-button theme-toggle" type="button" aria-label="Switch to dark mode"><?= icon('moon') ?></button>
    </div>
</header>
<main id="main" class="container projects-page" tabindex="-1">
    <div class="projects-intro">
        <a class="text-link projects-back" href="/#our-work"><?= icon('arrow-left') ?> Back to home</a>
        <h1>Projects</h1>
        <nav id="project-categories" class="work-gallery-nav" aria-label="Project categories" tabindex="-1">
            <?php foreach (array_keys(WORK_PHOTOS) as $category): ?>
                <a class="text-link" href="#work-<?= strtolower($category) ?>"><?= escape($category) ?> <?= icon('arrow-down') ?></a>
            <?php endforeach; ?>
        </nav>
    </div>
    <div id="our-work" class="work-gallery-layout">
        <?php foreach (WORK_PHOTOS as $category => $photos):
            $categoryId = 'work-' . strtolower($category);
        ?>
            <section class="work-gallery-group" id="<?= $categoryId ?>" aria-labelledby="<?= $categoryId ?>-title">
                <h2 id="<?= $categoryId ?>-title"><?= escape($category) ?></h2>
                <?php renderWorkPhotos($photos); ?>
                <?php if ($category === 'Handyman'): ?>
                    <a class="text-link projects-quote" href="/?service=assembly#quote">Request a furniture assembly quote <?= icon('arrow-right') ?></a>
                <?php elseif ($category === 'Cleaning'): ?>
                    <a class="text-link projects-quote" href="/?cleaning=deep#quote">Request a deep cleaning quote <?= icon('arrow-right') ?></a>
                <?php endif; ?>
            </section>
        <?php endforeach; ?>
    </div>
    <div class="projects-contact">
        <a class="text-link" href="#project-categories"><?= icon('arrow-up') ?> Back to categories</a>
        <a class="text-link" href="/privacy">Privacy Policy</a>
    </div>
</main>
<?php require dirname(__DIR__) . '/app/work-viewer.php'; ?>
</body>
</html>
