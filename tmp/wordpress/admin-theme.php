<?php
/**
 * Plugin Name: SiteSpec WordPress Branding & Theme
 * Description: Automatically generated admin and login branding for Veridian Peak Advisory.
 * Version: 1.0.0
 * Author: SiteSpec Engine
 */

if (!defined('ABSPATH')) {
    exit;
}

// 1. Custom Login Screen Styling
add_action('login_enqueue_scripts', function () {
    ?>
    <style type="text/css">
        body.login {
            background-color: #0f172a;
        }
        body.login div#login h1 a {
            background-image: none !important;
            text-indent: 0 !important;
            width: auto !important;
            height: auto !important;
            font-size: 26px;
            font-weight: 700;
            color: #ffffff !important;
            letter-spacing: -0.02em;
            margin-bottom: 24px;
        }
        body.login #loginform {
            border-radius: 8px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border-top: 4px solid #0D3328;
        }
        .wp-core-ui .button-primary {
            background: #0D3328 !important;
            border-color: #0D3328 !important;
            color: #ffffff !important;
            text-shadow: none !important;
            box-shadow: none !important;
            border-radius: 4px !important;
            font-weight: 600 !important;
        }
        .wp-core-ui .button-primary:hover,
        .wp-core-ui .button-primary:focus {
            background: #144D3C !important;
            border-color: #144D3C !important;
        }
    </style>
    <?php
});

// Custom Login Logo Text
add_filter('login_headertext', function () {
    return 'Veridian Peak Advisory';
});

// 2. Custom Admin Dashboard Bar & Branding
add_action('admin_head', function () {
    ?>
    <style type="text/css">
        #wpadminbar {
            border-bottom: 2px solid #0D3328;
        }
        .wp-core-ui .button-primary {
            background: #0D3328 !important;
            border-color: #0D3328 !important;
            color: #ffffff !important;
        }
        .wp-core-ui .button-primary:hover {
            background: #144D3C !important;
            border-color: #144D3C !important;
        }
        #adminmenu .wp-has-current-submenu .wp-submenu .wp-submenu-head,
        #adminmenu .wp-menu-arrow,
        #adminmenu li.current a.menu-top,
        #adminmenu li.wp-has-current-submenu a.wp-has-current-submenu {
            background: #0D3328 !important;
            color: #ffffff !important;
        }
    </style>
    <?php
});
