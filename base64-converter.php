<?php
/**
 * Plugin Name: Base64 Converter
 * Description: Encode files to Base64 and decode Base64 strings back to downloadable files. Use [base64_converter] shortcode on any page/post, or access via the admin menu.
 * Version: 1.1.0
 * Author: Chen
 * License: GPL2
 */

if ( ! defined( 'ABSPATH' ) ) exit;

define( 'B64C_VERSION', '1.1.0' );
define( 'B64C_PATH', plugin_dir_path( __FILE__ ) );
define( 'B64C_URL', plugin_dir_url( __FILE__ ) );

require_once B64C_PATH . 'includes/renderer.php';
require_once B64C_PATH . 'includes/admin-page.php';
require_once B64C_PATH . 'includes/shortcode.php';
