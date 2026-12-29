<?php
declare(strict_types=1);

function escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function icon(string $name, string $extra = ''): string
{
    return '<i class="ph ph-' . escape($name) . ' ' . escape($extra) . '" aria-hidden="true"></i>';
}
