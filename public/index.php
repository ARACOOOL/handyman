<?php
require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/quote.php';
require dirname(__DIR__) . '/app/seo.php';
$email = getenv('BUSINESS_EMAIL') ?: '';
$phone = getenv('BUSINESS_PHONE') ?: '';
$area = getenv('SERVICE_AREA') ?: '';
$thumbtackProfile = 'https://www.thumbtack.com/ia/waukee/furniture-assembly/lion-home-services/service/592235481551003652';
$thumbtackReviewsUrl = $thumbtackProfile . '#ServicePageReviewsSection';
$socialProfiles = [
    ['Facebook', 'facebook-logo', getenv('FACEBOOK_URL') ?: '', 'facebook.com'],
    ['Instagram', 'instagram-logo', getenv('INSTAGRAM_URL') ?: '', 'instagram.com'],
];
$flash = $_SESSION['flash'] ?? null;
unset($_SESSION['flash']);
$old = $flash['old'] ?? [];
$errors = $flash['errors'] ?? [];
$linkedService = $_GET['service'] ?? '';
if (!is_string($linkedService) || !isset($services[$linkedService])) $linkedService = '';
$linkedCleaningType = $_GET['cleaning'] ?? '';
if (!is_string($linkedCleaningType) || !isset(CLEANING_TYPES[$linkedCleaningType])) $linkedCleaningType = '';
$selectedWork = $old['work_type'] ?? ($linkedCleaningType !== '' ? 'cleaning' : ($linkedService !== '' ? 'handyman' : ''));
$selectedService = $old['service'] ?? $linkedService;
$selectedCleaning = $old['cleaning_type'] ?? $linkedCleaningType;
$selectedFrequencyGroup = CLEANING_FREQUENCY_GROUPS[$selectedCleaning] ?? null;
$serviceCities = implode(', ', array_slice(array_keys(HANDYMAN_AREAS), 0, -1)) . ', and ' . array_key_last(HANDYMAN_AREAS);
$analyticsId = getenv('GA4_MEASUREMENT_ID') ?: '';
$analyticsEnabled = preg_match('/^G-[A-Z0-9]+$/D', $analyticsId);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= escape(HOME_TITLE) ?></title>
    <meta name="description" content="<?= escape(HOME_DESCRIPTION) ?>">
    <link rel="canonical" href="<?= escape(HOME_URL) ?>">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Lion Home Services">
    <meta property="og:title" content="<?= escape(HOME_TITLE) ?>">
    <meta property="og:description" content="<?= escape(HOME_DESCRIPTION) ?>">
    <meta property="og:url" content="<?= escape(HOME_URL) ?>">
    <meta property="og:image" content="<?= escape(HOME_URL) ?>assets/images/handyman-outdoor.webp">
    <meta property="og:image:alt" content="Handyman in a black work shirt and tool belt outside a sage-green house">
    <script type="application/ld+json"><?= handymanSchema($thumbtackProfile, $phone, $email) ?></script>
    <meta name="theme-color" content="#f6f7f4">
    <link rel="icon" href="/assets/images/lion-home-services-icon.png" type="image/png" sizes="64x64">
    <link rel="preload" href="/assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/assets/images/handyman-outdoor.webp" as="image" fetchpriority="high">
    <link rel="stylesheet" href="/assets/icons/regular/style.css">
    <link rel="stylesheet" href="/assets/icons/fill/style.css">
    <link rel="stylesheet" href="/assets/site.css?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.css'), 0, 12) ?>">
    <script src="/assets/site.js?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.js'), 0, 12) ?>" defer></script>
    <?php if ($analyticsEnabled): ?>
    <script id="analytics-script" src="/assets/analytics.js?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/analytics.js'), 0, 12) ?>" defer></script>
    <?php endif; ?>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
    <div class="container nav-wrap">
        <a class="brand" href="/" aria-label="Lion Home Services home"><img src="/assets/images/lion-home-services-logo.webp" width="492" height="144" alt=""></a>
        <nav id="navigation" class="navigation" aria-label="Main navigation">
            <a href="#services">Our services</a><a href="#approach">The Lion approach</a><a href="#questions">FAQs</a>
        </nav>
        <div class="nav-actions">
            <button class="icon-button theme-toggle" type="button" aria-label="Switch to dark mode"><?= icon('moon') ?></button>
            <a class="button button-dark nav-quote" href="#quote">Request a quote <?= icon('arrow-up-right') ?></a>
            <button class="icon-button menu-toggle" type="button" aria-label="Open navigation" aria-controls="navigation" aria-expanded="false"><?= icon('list') ?></button>
        </div>
    </div>
</header>
<?php if ($analyticsEnabled): ?>
<aside id="analytics-notice" aria-labelledby="analytics-title" data-measurement-id="<?= escape($analyticsId) ?>" hidden>
    <div class="container analytics-notice-inner">
        <div><h2 id="analytics-title">Analytics cookies</h2><p>Allow Google Analytics to help us understand how people use this site. You can change your choice in Cookie settings.</p></div>
        <div class="analytics-actions">
            <button class="button button-outline" type="button" id="analytics-decline">Decline</button>
            <button class="button button-dark" type="button" id="analytics-allow">Allow analytics</button>
        </div>
    </div>
</aside>
<?php endif; ?>
<main id="main">
    <section class="hero container" aria-labelledby="hero-title">
        <div class="hero-copy">
            <h1 id="hero-title">Handyman &amp; Residential Cleaning <a class="hero-location" href="#service-areas">in Waukee and the Des Moines Metro</a></h1>
            <p class="hero-description">Get help with home repairs, regular cleaning, and one-time cleanups.</p>
            <div class="hero-actions"><a class="button button-accent" href="#quote">Request a quote <?= icon('arrow-up-right') ?></a><a class="text-link" href="#services">Explore services <?= icon('arrow-down') ?></a></div>
        </div>
        <div class="hero-visual"><div class="photo-frame photo-frame--hero"><img class="photo-frame__media hero-photo" src="/assets/images/handyman-outdoor.webp" width="1200" height="1200" alt="Handyman in a black work shirt and tool belt, standing outside a sage-green house" fetchpriority="high"></div></div>
    </section>

    <section class="care-strip container" aria-label="Our commitments">
        <h2 class="care-strip-title">A little less on your list. <strong>A lot more peace of mind.</strong></h2>
        <ul class="care-strip-list" role="list">
            <li><?= icon('chat-circle-text') ?>Clear communication</li>
            <li><?= icon('ruler') ?>Careful work</li>
            <li><?= icon('broom') ?>Respect for your home</li>
        </ul>
    </section>

    <section id="stats" class="stats-section container" aria-labelledby="stats-title">
        <div class="stats-shell reveal">
            <h2 id="stats-title">Good work, from the start.</h2>
            <?php // The first three business figures were supplied by the owner. ?>
            <dl class="stats-list">
                <div class="stat">
                    <dt>Happy Customers<span class="stat-note">Trusted by local homeowners</span></dt>
                    <dd>20<span class="stat-unit">+</span></dd>
                </div>
                <div class="stat">
                    <dt>Average Small Repair<span class="stat-note">Quick and professional service</span></dt>
                    <dd><span class="stat-unit">~</span>25 <span class="stat-unit">min</span></dd>
                </div>
                <div class="stat">
                    <dt>Owner-Operated<span class="stat-note">Personal attention on every job</span></dt>
                    <dd>100<span class="stat-unit">%</span></dd>
                </div>
                <div class="stat">
                    <dt>Thumbtack Rating<span class="stat-note">Based on 13 reviews</span></dt>
                    <dd aria-label="4.9 out of 5 stars">4.9 <?= icon('star', 'stat-rating-icon') ?></dd>
                </div>
            </dl>
        </div>
    </section>

    <section id="services" class="section services-section container" aria-labelledby="services-title">
        <div class="section-heading reveal"><h2 id="services-title">Our services</h2><p>Find the right help for your home and request a quote.</p></div>
        <div class="services-layout">
            <div class="service-photo reveal"><div class="photo-frame"><img class="photo-frame__media" src="/assets/images/carpentry.webp" width="900" height="1200" loading="lazy" alt="Craftsperson carefully finishing a natural oak shelf"></div><div class="photo-caption"><span>Good work starts with<br>the little details.</span><?= icon('arrow-up-right') ?></div></div>
            <div class="service-groups">
                <h3>Residential Cleaning</h3>
                <ul class="cleaning-services">
                    <?php foreach (CLEANING_TYPES as $key => $label): ?>
                    <li>
                        <span><?= escape($label) ?></span>
                        <a href="/?cleaning=<?= escape($key) ?>#quote" class="service-select text-link" data-cleaning="<?= escape($key) ?>" aria-label="Request a quote for <?= escape($label) ?>">Request a quote <?= icon('arrow-up-right') ?></a>
                    </li>
                    <?php endforeach; ?>
                </ul>
                <h3>Handyman</h3>
                <div class="service-list">
                <?php foreach ($services as $key => [$title, $description, $glyph, $items]): ?>
                <details class="service-item reveal" <?= $key === 'repairs' ? 'open' : '' ?>>
                    <summary><span class="service-icon"><?= icon($glyph) ?></span><span><?= escape($title) ?></span><span class="detail-toggle"><?= icon('plus') ?></span></summary>
                    <div class="service-content"><p><?= escape($description) ?></p><ul><?php foreach ($items as $item): ?><li><?= escape($item) ?></li><?php endforeach; ?></ul><a href="/?service=<?= escape($key) ?>#quote" class="service-select text-link" data-service="<?= escape($key) ?>">Request a quote <?= icon('arrow-up-right') ?></a></div>
                </details>
                <?php endforeach; ?>
                </div>
            </div>
        </div>
    </section>

    <section id="service-areas" class="section container service-areas" aria-labelledby="areas-title">
        <div class="section-heading">
            <h2 id="areas-title">Service Area</h2>
            <p>We serve <?= escape($area ?: 'Waukee and the Des Moines metro') ?>. ZIP codes can cross city boundaries, so we confirm coverage for your address.</p>
            <a class="text-link" href="#quote">Request a quote <?= icon('arrow-up-right') ?></a>
        </div>
        <dl class="area-list">
            <?php foreach (HANDYMAN_AREAS as $city => $zips): ?>
            <div><dt><?= escape($city) ?></dt><dd><?= escape(implode(', ', $zips)) ?></dd></div>
            <?php endforeach; ?>
        </dl>
    </section>

    <section id="approach" class="section approach-section" aria-labelledby="approach-title">
        <div class="container approach-grid">
            <div class="approach-copy reveal"><p class="eyebrow">The Lion approach</p><h2 id="approach-title">More care.<br>Less hassle.</h2><p>Inviting someone into your home is personal. We believe the experience should feel as good as the finished work.</p><div class="approach-points"><div><?= icon('handshake') ?><h3>Agree before we begin.</h3><p>Talk through the job, the scope, and the cost before any work starts.</p></div><div><?= icon('house-heart') ?><h3>It’s your home. We treat it that way.</h3><p>Careful preparation, thoughtful work, and a tidy space when we’re done.</p></div></div></div>
            <div class="approach-image reveal"><div class="photo-frame"><img class="photo-frame__media" src="/assets/images/handyman-repair.webp" width="1600" height="900" loading="lazy" alt="Handyman repairing a wall outlet in a living room"></div></div>
        </div>
    </section>

    <section class="section process-section container" aria-labelledby="process-title">
        <h2 id="process-title" class="reveal">From to-do to done.</h2>
        <ol class="process-list">
            <li class="reveal"><span class="process-symbol"><?= icon('chat-teardrop-text') ?></span><h3>Tell us what you need.</h3><p>A single repair or a whole list. Share a few details to get the conversation started.</p></li>
            <li class="reveal"><span class="process-symbol"><?= icon('clipboard-text') ?></span><h3>Make a clear plan.</h3><p>We’ll discuss the details, confirm what’s involved, and find a time that works.</p></li>
            <li class="reveal"><span class="process-symbol"><?= icon('check') ?></span><h3>Enjoy your space.</h3><p>We take care of the work. You get back to feeling at home.</p></li>
        </ol>
    </section>

    <section id="testimonials" class="section testimonials-section container" aria-labelledby="testimonials-title" aria-describedby="testimonials-notice">
        <div class="testimonials-shell">
        <div class="testimonials-heading reveal">
            <h2 id="testimonials-title">Good work. Happy homes.</h2>
            <p id="testimonials-notice">Selected reviews from customers who hired us on Thumbtack, summarized below.</p>
            <a class="text-link" href="<?= escape($thumbtackReviewsUrl) ?>" target="_blank" rel="noopener noreferrer" aria-label="Read all reviews on Thumbtack (opens in a new tab)">Read all reviews on Thumbtack <?= icon('arrow-up-right') ?></a>
        </div>
        <div class="testimonials-carousel reveal" role="region" aria-roledescription="carousel" aria-label="Customer testimonials from Thumbtack">
            <div id="testimonials-track" class="testimonials-track" tabindex="0" aria-label="Testimonial cards. Use the left and right arrow keys to browse.">
                <?php
                $testimonials = [
                    ['Lev replied promptly, worked around Aspen’s schedule, and explained the problem and the repair.', 'Aspen j.', 'Handyman repair', 5],
                    ['Lisa appreciated the clear communication and fair, accurate quote for replacing a range hood and a kitchen light.', 'Lisa M.', 'Range hood and light replacement', 5],
                    ['Paula praised the quality and speed of Lev’s work assembling her dining room set.', 'Paula B.', 'Dining room furniture assembly', 5],
                    ['Kirsten appreciated the next-day availability, early arrival, quality work, and easy communication.', 'Kirsten G.', 'Furniture assembly', 5],
                    ['Lev arrived on time with his tools and assembled Karen’s outdoor furniture in under an hour.', 'Karen K.', 'Outdoor furniture assembly', 5],
                ]; foreach ($testimonials as $index => [$summary, $name, $project, $rating]): ?>
                <figure class="testimonial" role="group" aria-roledescription="slide" aria-label="<?= $index + 1 ?> of <?= count($testimonials) ?>">
                    <span class="testimonial-rating" role="img" aria-label="<?= $rating ?> out of 5 stars"><?php for ($star = 0; $star < $rating; $star++): ?><?= icon('star', 'ph-fill') ?><?php endfor; ?></span>
                    <p class="testimonial-summary"><?= escape($summary) ?></p>
                    <figcaption><strong><?= escape($name) ?></strong><span><?= escape($project) ?></span><a class="testimonial-link" href="<?= escape($thumbtackReviewsUrl) ?>" target="_blank" rel="noopener noreferrer" aria-label="View Thumbtack reviews for <?= escape($name) ?>'s testimonial (opens in a new tab)">View reviews on Thumbtack <?= icon('arrow-up-right') ?></a></figcaption>
                </figure>
                <?php endforeach; ?>
            </div>
            <div class="testimonials-controls" hidden>
                <p class="testimonials-status" role="status" aria-live="polite" aria-atomic="true"></p>
                <div class="testimonials-arrows">
                    <button class="carousel-button" type="button" data-direction="-1" aria-label="Previous testimonial" aria-controls="testimonials-track"><?= icon('arrow-left') ?></button>
                    <button class="carousel-button" type="button" data-direction="1" aria-label="Next testimonial" aria-controls="testimonials-track"><?= icon('arrow-right') ?></button>
                </div>
            </div>
        </div>
        </div>
    </section>

    <section id="questions" class="section faq-section container" aria-labelledby="faq-title">
        <div class="faq-heading reveal"><h2 id="faq-title">A few things<br>you might be wondering.</h2><p>Good questions make for a good start.</p></div>
        <div class="faq-list">
            <?php $faqs = [
                ['Can I bundle several small jobs?', 'Absolutely. Include your to-do list in the request, and we can discuss tackling several jobs during one visit.'],
                ['How do I get a quote?', 'Use the project form below. Describe the work and include your ZIP code. We’ll follow up to discuss the details before confirming the scope and cost.'],
                ['Do I need to supply materials?', 'It depends on the project. Tell us what you already have, and we’ll work out the materials needed before the visit.'],
                ['What if my project isn’t listed?', 'Tell us about it. We’ll let you know whether it’s a fit. Work that requires a licensed specialist should be handled by the appropriate professional.'],
                ['How do I get a quote to assemble furniture?', 'Include a link to the product or a photo of the box, the number of pieces and the room where you want them assembled.'],
            ]; foreach ($faqs as [$question, $answer]): ?>
            <details class="faq-item reveal"><summary><?= escape($question) ?><span class="detail-toggle"><?= icon('plus') ?></span></summary><p><?= escape($answer) ?></p></details>
            <?php endforeach; ?>
            <details class="faq-item reveal">
                <summary>What areas do you serve?<span class="detail-toggle"><?= icon('plus') ?></span></summary>
                <p>We serve <?= escape($serviceCities) ?>. You can still request a quote if your ZIP code is outside our listed area. We’ll confirm whether we can serve your address. <a href="#service-areas">See the ZIP codes we serve</a>.</p>
            </details>
        </div>
    </section>

    <section id="quote" class="section quote-section" aria-labelledby="quote-title">
        <div class="container quote-grid">
            <div class="quote-copy reveal"><p class="eyebrow">Let’s get it off your list</p><h2 id="quote-title">What can we<br>take care of?</h2><p>Tell us a little about your project. We’ll work out the next steps together.</p><div class="quote-note"><?= icon('notepad') ?><p>Not sure exactly what you need?<br>Start with what you’d like to change.</p></div>
                <?php if ($email !== '' || $phone !== ''): ?><div class="contact-details"><?php if ($email !== ''): ?><a href="mailto:<?= escape($email) ?>"><?= escape($email) ?></a><?php endif; ?><?php if ($phone !== ''): ?><a href="tel:<?= escape(preg_replace('/[^+0-9]/', '', $phone)) ?>"><?= escape($phone) ?></a><?php endif; ?></div><?php endif; ?>
            </div>
            <div class="quote-form-wrap" id="quote-form-home">
              <div id="quote-content">
                <div id="form-success" class="form-success" role="status" <?= isset($flash['success']) ? '' : 'hidden' ?>><?= icon('check-circle') ?><h3>One less thing to think about.</h3><p>Your project request has been saved. Thank you for telling us what your home needs.</p><p id="zip-success-warning" <?= !empty($flash['zip_needs_confirmation']) ? '' : 'hidden' ?>><?= escape(SERVICE_AREA_FOLLOW_UP) ?></p><p class="reference"><?= isset($flash['reference']) ? 'Reference: ' . escape($flash['reference']) : '' ?></p><a class="text-link" id="another-request" href="/#quote">Send another request <?= icon('arrow-up-right') ?></a></div>
                <form id="quote-form" method="post" action="/request.php" enctype="multipart/form-data" <?= isset($flash['success']) ? 'hidden' : '' ?>>
                    <input type="hidden" name="csrf" value="<?= escape($_SESSION['csrf']) ?>">
                    <div class="honeypot" aria-hidden="true"><label for="website">Leave this blank</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
                    <div id="form-error" class="form-error" role="alert" tabindex="-1" <?= isset($errors['_form']) ? '' : 'hidden' ?>><?= escape($errors['_form'] ?? '') ?></div>
                    <p class="quote-help quote-required-note">Fields are required unless marked optional.</p>
                    <div class="form-grid">
                        <fieldset class="quote-fields field-wide" aria-describedby="work_type-error">
                            <legend>What kind of work do you need?</legend>
                            <div class="work-choices">
                                <?php foreach (['cleaning' => ['Cleaning', 'sparkle'], 'handyman' => ['Handyman', 'wrench']] as $key => [$label, $glyph]): ?>
                                <label class="work-choice"><input type="radio" name="work_type" value="<?= $key ?>" required <?= $selectedWork === $key ? 'checked' : '' ?> <?= isset($errors['work_type']) ? 'aria-invalid="true"' : '' ?>><?= icon($glyph) ?><span><?= $label ?></span></label>
                                <?php endforeach; ?>
                            </div>
                            <span class="field-error" id="work_type-error"><?= escape($errors['work_type'] ?? '') ?></span>
                        </fieldset>
                        <div class="field field-wide">
                            <label for="zip">ZIP code</label>
                            <input id="zip" name="zip" type="text" inputmode="numeric" autocomplete="postal-code" placeholder="Your ZIP code" value="<?= escape($old['zip'] ?? '') ?>" maxlength="10" pattern="[0-9]{5}(-[0-9]{4})?" required aria-describedby="zip-error zip-warning" <?= isset($errors['zip']) ? 'aria-invalid="true"' : '' ?>>
                            <span class="field-error" id="zip-error"><?= escape($errors['zip'] ?? '') ?></span>
                            <div id="zip-warning" role="status" data-service-zips="<?= escape(implode(' ', array_merge(...array_values(HANDYMAN_AREAS)))) ?>"><p class="quote-help" <?= quoteZipNeedsConfirmation($old['zip'] ?? '') ? '' : 'hidden' ?>><?= escape(SERVICE_AREA_WARNING) ?></p></div>
                        </div>
                        <noscript><p class="field-wide quote-help">Fill in the details for the type of work you selected.</p></noscript>
                        <div class="field field-wide cleaning-type-field" data-work-fields="cleaning">
                            <label for="cleaning_type">What type of cleaning do you need? <span class="quote-required" aria-hidden="true">(required)</span></label>
                            <select id="cleaning_type" name="cleaning_type" data-required aria-required="true" aria-describedby="cleaning-type-help cleaning_type-error" <?= isset($errors['cleaning_type']) ? 'aria-invalid="true"' : '' ?>>
                                <option value="">Choose a cleaning type</option>
                                <?php foreach (CLEANING_TYPES as $key => $label): ?>
                                <option value="<?= escape($key) ?>" data-frequency-group="<?= escape(CLEANING_FREQUENCY_GROUPS[$key] ?? '') ?>" <?= $selectedCleaning === $key ? 'selected' : '' ?>><?= escape($label) ?></option>
                                <?php endforeach; ?>
                            </select>
                            <p class="quote-help" id="cleaning-type-help">Unsure? Choose the closest match and add a note below.</p>
                            <span class="field-error" id="cleaning_type-error"><?= escape($errors['cleaning_type'] ?? '') ?></span>
                        </div>
                        <div class="field field-wide cleaning-frequency-field" data-work-fields="cleaning">
                            <?php foreach (CLEANING_FREQUENCIES as $group => $frequencies): ?>
                            <div class="field" data-frequency-options="<?= escape($group) ?>">
                                <label for="cleaning-frequency-<?= escape($group) ?>">How often do you need cleaning? <span class="quote-required" aria-hidden="true">(required)</span></label>
                                <select id="cleaning-frequency-<?= escape($group) ?>" name="cleaning_frequency[<?= escape($group) ?>]" aria-required="true" aria-describedby="cleaning_frequency-error" <?= $selectedFrequencyGroup === $group && isset($errors['cleaning_frequency']) ? 'aria-invalid="true"' : '' ?>>
                                    <option value="">Choose a frequency</option>
                                    <?php foreach ($frequencies as $key => $label): ?>
                                    <option value="<?= escape($key) ?>" <?= $selectedFrequencyGroup === $group && ($old['cleaning_frequency'] ?? '') === $key ? 'selected' : '' ?>><?= escape($label) ?></option>
                                    <?php endforeach; ?>
                                </select>
                            </div>
                            <?php endforeach; ?>
                            <span class="field-error" id="cleaning_frequency-error"><?= escape($errors['cleaning_frequency'] ?? '') ?></span>
                        </div>
                        <fieldset class="quote-fields field-wide" data-work-fields="cleaning">
                            <legend>Cleaning details</legend>
                            <div class="form-grid">
                            <?php foreach (['bedrooms' => BEDROOM_COUNTS, 'bathrooms' => BATHROOM_COUNTS] as $field => $counts): ?>
                            <div class="field">
                                <label for="<?= $field ?>"><?= ucfirst($field) ?></label>
                                <select id="<?= $field ?>" name="<?= $field ?>" data-required aria-describedby="<?= $field ?>-error" <?= isset($errors[$field]) ? 'aria-invalid="true"' : '' ?>>
                                    <option value="">Select</option>
                                    <?php foreach ($counts as $count => $label): ?>
                                    <option value="<?= $count ?>" <?= ($old[$field] ?? '') === (string) $count ? 'selected' : '' ?>><?= escape($field === 'bedrooms' && $count === 0 ? '0 (studio)' : $label) ?></option>
                                    <?php endforeach; ?>
                                </select>
                                <span class="field-error" id="<?= $field ?>-error"><?= escape($errors[$field] ?? '') ?></span>
                            </div>
                            <?php endforeach; ?>
                            <fieldset class="quote-fields field-wide" aria-describedby="addons-error">
                                <legend>Cleaning extras <span class="quote-optional">(optional)</span></legend>
                                <div class="addon-choices">
                                    <?php foreach (CLEANING_ADDONS as $key => $label): ?>
                                    <label class="addon-choice">
                                        <input type="checkbox" name="addons[]" value="<?= $key ?>" <?= in_array($key, $old['addons'] ?? [], true) ? 'checked' : '' ?> <?= isset($errors['addons']) ? 'aria-invalid="true"' : '' ?>>
                                        <span><?= escape($label) ?></span>
                                    </label>
                                    <?php endforeach; ?>
                                </div>
                                <span class="field-error" id="addons-error"><?= escape($errors['addons'] ?? '') ?></span>
                            </fieldset>
                            </div>
                        </fieldset>
                        <div class="field field-wide" data-work-fields="handyman"><label for="service">Handyman service</label><select id="service" name="service" data-required aria-describedby="service-error" <?= isset($errors['service']) ? 'aria-invalid="true"' : '' ?>><option value="">Choose a service</option><?php foreach ($services as $key => $service): ?><option value="<?= $key ?>" <?= $selectedService === $key ? 'selected' : '' ?>><?= escape($service[0]) ?></option><?php endforeach; ?><option value="other" <?= $selectedService === 'other' ? 'selected' : '' ?>>A few things / something else</option></select><span class="field-error" id="service-error"><?= escape($errors['service'] ?? '') ?></span></div>
                        <div class="field field-wide"><label for="message">Anything else we should know? <span id="message-optional" class="quote-optional">(optional for cleaning)</span></label><textarea id="message" name="message" rows="3" maxlength="3000" aria-describedby="message-error" <?= isset($errors['message']) ? 'aria-invalid="true"' : '' ?>><?= escape($old['message'] ?? '') ?></textarea><span class="field-error" id="message-error"><?= escape($errors['message'] ?? '') ?></span></div>
                        <div class="field field-wide">
                            <label for="attachments">Photos or screenshots <span class="quote-optional">(optional)</span></label>
                            <input id="attachments" name="attachments[]" type="file" accept="<?= escape(implode(',', array_keys(QUOTE_IMAGE_TYPES))) ?>" multiple data-max-files="<?= QUOTE_UPLOAD_COUNT ?>" data-max-bytes="<?= QUOTE_UPLOAD_LIMIT ?>" aria-describedby="attachments-help attachments-error" <?= isset($errors['attachments']) ? 'aria-invalid="true"' : '' ?>>
                            <p class="quote-help" id="attachments-help">Up to <?= QUOTE_UPLOAD_COUNT ?> JPG, PNG, or WebP images, 10 MB total.<?php if (!empty($flash['reattach'])): ?> Please select your images again.<?php endif; ?></p>
                            <span class="field-error" id="attachments-error"><?= escape($errors['attachments'] ?? '') ?></span>
                        </div>
                        <h3 class="quote-contact-title field-wide">Contact details</h3>
                    <?php foreach ([['name', 'Your name', 'text', 'name', 'Your full name'], ['email', 'Email address', 'email', 'email', 'you@example.com'], ['phone', 'Phone number', 'tel', 'tel', '(555) 000-0000']] as [$field, $label, $type, $autocomplete, $placeholder]): ?>
                        <div class="field">
                            <label for="<?= $field ?>"><?= $label ?><?php if ($field === 'phone'): ?> <span class="quote-optional">(optional)</span><?php endif; ?></label>
                            <input id="<?= $field ?>" name="<?= $field ?>" type="<?= $type ?>" autocomplete="<?= $autocomplete ?>" placeholder="<?= $placeholder ?>" value="<?= escape($old[$field] ?? '') ?>" maxlength="<?= $field === 'email' ? '254' : '100' ?>" <?= $field !== 'phone' ? 'required' : '' ?> aria-describedby="<?= $field ?>-error" <?= isset($errors[$field]) ? 'aria-invalid="true"' : '' ?>>
                            <span class="field-error" id="<?= $field ?>-error"><?= escape($errors[$field] ?? '') ?></span>
                        </div>
                    <?php endforeach; ?>
                    </div>
                    <label class="consent"><input type="checkbox" name="consent" value="1" required <?= ($old['consent'] ?? '') === '1' ? 'checked' : '' ?> aria-describedby="consent-error"><span>You may contact me about this request. My details will only be used to respond to my project.</span></label><span class="field-error" id="consent-error"><?= escape($errors['consent'] ?? '') ?></span>
                    <button class="button button-dark form-submit" type="submit"><span>Request a quote</span><?= icon('arrow-up-right') ?></button>
                    <p class="form-footnote">No commitment. Just a conversation about your home.</p>
                </form>
              </div>
            </div>
        </div>
    </section>
</main>
<dialog id="quote-dialog" aria-labelledby="quote-dialog-title">
    <div class="quote-dialog-header"><h2 id="quote-dialog-title" tabindex="-1">Request a quote</h2><button class="icon-button" id="quote-dialog-close" type="button" aria-label="Close quote form"><?= icon('x') ?></button></div>
    <div id="quote-dialog-body" class="quote-dialog-body"></div>
</dialog>
<footer class="site-footer container">
    <a class="brand" href="/" aria-label="Lion Home Services home"><img src="/assets/images/lion-home-services-logo.webp" width="492" height="144" alt=""></a>
    <p>A little help goes a long way.</p>
    <div class="social-links" role="group" aria-label="Social media">
        <?php foreach ($socialProfiles as [$platform, $glyph, $url, $domain]):
            $host = strtolower(parse_url($url, PHP_URL_HOST) ?: '');
            $validProfile = filter_var($url, FILTER_VALIDATE_URL) && parse_url($url, PHP_URL_SCHEME) === 'https' && ($host === $domain || str_ends_with($host, '.' . $domain));
        ?>
            <?php if ($validProfile): ?>
            <a class="social-icon" href="<?= escape($url) ?>" target="_blank" rel="noopener noreferrer" aria-label="Lion Home Services on <?= $platform ?> (opens in a new tab)" title="<?= $platform ?>"><?= icon($glyph) ?></a>
            <?php else: ?>
            <span class="social-icon social-icon--pending" role="img" aria-label="<?= $platform ?> profile link coming soon" title="<?= $platform ?> profile link coming soon"><?= icon($glyph) ?></span>
            <?php endif; ?>
        <?php endforeach; ?>
    </div>
    <span>&copy; <?= date('Y') ?> Lion Home Services<?php if ($analyticsEnabled): ?><br><button id="analytics-settings" type="button" aria-controls="analytics-notice" hidden>Cookie settings</button><?php endif; ?></span>
</footer>
</body>
</html>
