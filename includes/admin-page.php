<?php
if ( ! defined( 'ABSPATH' ) ) exit;

add_action( 'admin_menu', 'b64c_register_menu' );
function b64c_register_menu() {
    add_menu_page(
        'Base64 Converter',
        'Base64 Converter',
        'manage_options',
        'base64-converter',
        'b64c_render_admin_page',
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyTDIgN2wxMCA1IDEwLTV6TTIgMTdsOC40IDQuMkwxMiAyMmw4LjQtNC4yTDIyIDdsMTAtNXoiLz48L3N2Zz4=',
        81
    );
}

add_action( 'admin_enqueue_scripts', 'b64c_enqueue_admin_assets' );
function b64c_enqueue_admin_assets( $hook ) {
    if ( $hook !== 'toplevel_page_base64-converter' ) return;
    wp_enqueue_style( 'b64c-style', B64C_URL . 'assets/style.css', [], B64C_VERSION );
    wp_enqueue_script( 'b64c-script', B64C_URL . 'assets/converter.js', [], B64C_VERSION, true );
}

function b64c_render_admin_page() {
    b64c_render_html( 'admin' );
}
