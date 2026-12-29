<?php
declare(strict_types=1);

require dirname(__DIR__) . '/app/seo.php';
redirectLegacyPage('/privacy.php', '/privacy');
$privacyEmail = 'levhomeservices@gmail.com';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Privacy Policy | Lion Home Services</title>
    <meta name="description" content="How Lion Home Services handles quote requests, photos, emails, and analytics cookies on lionhs.co.">
    <link rel="canonical" href="<?= HOME_URL ?>privacy">
    <meta name="theme-color" content="#f6f7f4">
    <link rel="icon" href="/assets/images/lion-home-services-icon.png" type="image/png" sizes="64x64">
    <link rel="stylesheet" href="/assets/icons/regular/style.css">
    <link rel="stylesheet" href="/assets/site.css?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.css'), 0, 12) ?>">
    <script src="/assets/site.js?v=<?= substr(hash_file('sha256', __DIR__ . '/assets/site.js'), 0, 12) ?>" defer></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header privacy-page-header">
    <div class="container nav-wrap">
        <a class="brand" href="/" aria-label="Lion Home Services home"><img src="/assets/images/lion-home-services-logo.webp" width="492" height="144" alt=""></a>
        <button class="icon-button theme-toggle" type="button" aria-label="Switch to dark mode"><i class="ph ph-moon" aria-hidden="true"></i></button>
    </div>
</header>
<main id="main" class="container privacy-page" tabindex="-1">
    <article class="privacy-content">
        <h1>Privacy Policy</h1>
        <p>This policy explains how Lion Home Services handles information you share on lionhs.co and through email about your project.</p>
        <a class="privacy-cookie-link" href="#privacy-cookies">Cookies and analytics</a>

        <section aria-labelledby="privacy-quote">
            <h2 id="privacy-quote">Quote requests</h2>
            <p>When you request a quote, we collect your name, ZIP code, type of work, and preferred contact method. Choose email and provide an email address, or choose text message and provide a mobile number. Older requests may include an email address and an optional phone number. You can also include optional photos or screenshots. We record your permission to contact you about the request.</p>
            <ul>
                <li>Handyman requests include your selected service and a job description.</li>
                <li>For cleaning requests, we collect the cleaning type, frequency when applicable, bedroom and bathroom counts, and any extras or notes you provide. Depending on the form and service, you can also share optional details such as approximate home size, your preferred date and whether it is flexible, and vacation rental check-out and check-in times.</li>
            </ul>
            <p>We use these details to check whether we serve your ZIP code, understand the work, prepare your quote, and follow up. Share only what we need to understand the job. Leave out payment details, access codes, and unrelated personal information.</p>
        </section>

        <section aria-labelledby="privacy-storage">
            <h2 id="privacy-storage">Requests and email</h2>
            <p>We save submitted requests and images on our server, outside the part of the site visitors can access. Each saved request has a reference number and submission time. The form uses technical identifiers to detect duplicate submissions and limit repeated requests.</p>
            <p>When quote email delivery is enabled, Resend processes the submitted contact and project details and any attached images to deliver a notification to our business inbox. If you provide an email address, we use it as the reply address. If you email us directly, we use your address and the information you send to respond and follow up on your project.</p>
        </section>

        <section aria-labelledby="privacy-cookies">
            <h2 id="privacy-cookies">Cookies and Google Analytics</h2>
            <p>The quote form uses a session cookie to help protect submissions, limit repeat requests, and let the site restore text and selections if the form reloads after an error. Your theme preference and analytics choice are saved in your browser’s local storage.</p>
            <p>The homepage loads Google Analytics only if you choose <strong>Allow analytics</strong>. It helps us understand visits and how people use the site, such as which pages they view. Google Analytics can set cookies to distinguish visits and recognize a returning browser. The site does not send quote form fields or uploaded photos to Google Analytics. <a href="https://policies.google.com/technologies/partner-sites">How Google uses data from sites that use its services</a>.</p>
            <p>You can request a quote whether you allow or decline analytics. When analytics is enabled, you can change your choice in <a href="/#site-privacy-controls">the homepage footer</a>. Select <strong>Cookie settings</strong>, and choose <strong>Allow analytics</strong> or <strong>Decline</strong>. Declining disables the site’s analytics and clears the Google Analytics cookies that this site sets.</p>
        </section>

        <section aria-labelledby="privacy-contact">
            <h2 id="privacy-contact">Contact us</h2>
            <p>For privacy questions or questions about a quote you submitted, email <a href="mailto:<?= $privacyEmail ?>"><?= $privacyEmail ?></a>. If you have a quote reference number, include it so we can find your request.</p>
        </section>
        <a class="privacy-home-link" href="/">Back to the homepage</a>
    </article>
</main>
</body>
</html>
