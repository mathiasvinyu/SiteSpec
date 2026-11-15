<?php
/**
 * Register Custom Post Type: Office Location
 */
add_action('init', function() {
    register_post_type('sitespec_location', [
        'labels' => [
            'name' => __('Office Locations', 'sitespec'),
            'singular_name' => __('Office Location', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'OfficeLocation',
        'graphql_plural_name' => 'OfficeLocations',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
