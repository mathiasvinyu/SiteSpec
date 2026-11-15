<?php
/**
 * Register Custom Post Type: Testimonial
 */
add_action('init', function() {
    register_post_type('sitespec_testimonial', [
        'labels' => [
            'name' => __('Testimonials', 'sitespec'),
            'singular_name' => __('Testimonial', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'Testimonial',
        'graphql_plural_name' => 'Testimonials',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
