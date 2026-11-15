<?php
/**
 * Register Custom Post Type: Team Member
 */
add_action('init', function() {
    register_post_type('sitespec_team_member', [
        'labels' => [
            'name' => __('Team Members', 'sitespec'),
            'singular_name' => __('Team Member', 'sitespec'),
        ],
        'public' => true,
        'has_archive' => true,
        'show_in_rest' => true,
        'show_in_graphql' => true,
        'graphql_single_name' => 'TeamMember',
        'graphql_plural_name' => 'TeamMembers',
        'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields']
    ]);
});
