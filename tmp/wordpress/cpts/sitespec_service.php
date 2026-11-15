<?php
/**
 * Register Custom Post Type: Service
 */
add_action('init', function() {
    register_post_type('sitespec_service', [
        'labels' => [
            'name' => __('Services', 'sitespec'),
            'singular_name' => __('Service', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'Service',
        'graphql_plural_name' => 'Services',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
