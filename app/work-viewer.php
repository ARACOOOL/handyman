<dialog id="work-viewer" aria-labelledby="work-viewer-title">
    <div class="work-viewer-header">
        <h2 id="work-viewer-title"></h2>
        <button class="icon-button" type="button" aria-label="Close photo" autofocus><?= icon('x') ?></button>
    </div>
    <div class="work-viewer-body">
        <p class="work-viewer-status" role="status"></p>
    </div>
    <div class="work-viewer-actions">
        <button class="button button-dark work-retry" type="button" hidden>Retry photo</button>
        <button class="button button-outline work-zoom" type="button" aria-pressed="false" disabled>Zoom photo</button>
        <a class="text-link" href="#our-work" target="_blank" rel="noopener noreferrer" aria-label="Open full-size photo (opens in a new tab)">Open full-size photo <?= icon('arrow-up-right') ?></a>
        <p class="work-zoom-tip" hidden>Swipe, scroll, or use the arrow keys to see more.</p>
    </div>
</dialog>
