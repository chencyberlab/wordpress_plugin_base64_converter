<?php
if ( ! defined( 'ABSPATH' ) ) exit;

/**
 * Shortcode: [base64_converter]
 *
 * Optional attributes:
 *   tab="decode|encode"   — which tab opens by default (default: decode)
 *
 * Usage examples:
 *   [base64_converter]
 *   [base64_converter tab="encode"]
 */
add_shortcode( 'base64_converter', 'b64c_shortcode_render' );

function b64c_shortcode_render( $atts ) {
    $atts = shortcode_atts( [
        'tab' => 'decode',
    ], $atts, 'base64_converter' );

    // Enqueue assets — safe to call here; WP deduplicates
    b64c_enqueue_frontend_assets();

    // Pass the default tab to JS
    $default_tab = in_array( $atts['tab'], ['decode', 'encode'], true ) ? $atts['tab'] : 'decode';

    ob_start();
    echo '<div class="b64c-shortcode-wrapper" data-default-tab="' . esc_attr( $default_tab ) . '">';
    b64c_render_html( 'frontend' );
    echo '</div>';

    return ob_get_clean();
}

function b64c_enqueue_frontend_assets() {
    static $enqueued = false;
    if ( $enqueued ) return;
    $enqueued = true;

    wp_enqueue_style(
        'b64c-style',
        B64C_URL . 'assets/style.css',
        [],
        B64C_VERSION
    );
    wp_enqueue_script(
        'b64c-script',
        B64C_URL . 'assets/converter.js',
        [],
        B64C_VERSION,
        true  // footer
    );
}
