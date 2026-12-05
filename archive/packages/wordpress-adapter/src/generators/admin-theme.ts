import { CMSThemeTokenSet, CMSBrandIdentity } from '@sitespec/adapter-framework';

/**
 * Generates admin-theme.php for custom WordPress login screen and admin dashboard branding
 */
export function generateWordPressAdminTheme(identity: CMSBrandIdentity, tokens: CMSThemeTokenSet): string {
  const primary = tokens.primary;
  const primaryHover = tokens.primaryHover;
  const contrastText = tokens.primaryContrastText;

  return `<?php
/**
 * Plugin Name: SiteSpec WordPress Branding & Theme
 * Description: Automatically generated admin and login branding for ${identity.brandName}.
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
            background-color: ${tokens.backgroundDark || '#0f172a'};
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
            border-top: 4px solid ${primary};
        }
        .wp-core-ui .button-primary {
            background: ${primary} !important;
            border-color: ${primary} !important;
            color: ${contrastText} !important;
            text-shadow: none !important;
            box-shadow: none !important;
            border-radius: 4px !important;
            font-weight: 600 !important;
        }
        .wp-core-ui .button-primary:hover,
        .wp-core-ui .button-primary:focus {
            background: ${primaryHover} !important;
            border-color: ${primaryHover} !important;
        }
    </style>
    <?php
});

// Custom Login Logo Text
add_filter('login_headertext', function () {
    return '${identity.brandName}';
});

// 2. Custom Admin Dashboard Bar & Branding
add_action('admin_head', function () {
    ?>
    <style type="text/css">
        #wpadminbar {
            border-bottom: 2px solid ${primary};
        }
        .wp-core-ui .button-primary {
            background: ${primary} !important;
            border-color: ${primary} !important;
            color: ${contrastText} !important;
        }
        .wp-core-ui .button-primary:hover {
            background: ${primaryHover} !important;
            border-color: ${primaryHover} !important;
        }
        #adminmenu .wp-has-current-submenu .wp-submenu .wp-submenu-head,
        #adminmenu .wp-menu-arrow,
        #adminmenu li.current a.menu-top,
        #adminmenu li.wp-has-current-submenu a.wp-has-current-submenu {
            background: ${primary} !important;
            color: ${contrastText} !important;
        }
    </style>
    <?php
});
`;
}
