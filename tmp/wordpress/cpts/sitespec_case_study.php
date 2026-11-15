<?php
/**
 * Register Custom Post Type: Case Study
 */
add_action('init', function() {
    register_post_type('sitespec_case_study', [
        'labels' => [
            'name' => __('Case Studies', 'sitespec'),
            'singular_name' => __('Case Study', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'CaseStudy',
        'graphql_plural_name' => 'CaseStudies',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
