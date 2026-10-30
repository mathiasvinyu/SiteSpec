<?php
/**
 * SiteSpec Custom Post Types
 *
 * Generator: @sitespec/wordpress-adapter v1.0.0
 * Spec ID: Veridian Peak Advisory
 * Spec Hash: 1b99ddb4c2a02a1cb1651121a12eb8b45a26f84df616c90f1259560931ca74fb
 * Generated: 2026-10-30T03:43:11.957Z
 *
 * DO NOT EDIT DIRECTLY. This file is deterministically compiled from SiteSpec. Manual changes will be overwritten upon regeneration.
 */

declare(strict_types=1);

if (!defined('ABSPATH')) {
    exit;
}

add_action('init', function () {
    // Register Post Type: Services (service)
    $labels_service = [
            'name' => __('Services', 'sitespec'),
            'singular_name' => __('Service', 'sitespec'),
            'menu_name' => __('Services', 'sitespec'),
            'name_admin_bar' => __('Service', 'sitespec'),
            'add_new' => __('Add New', 'sitespec'),
            'add_new_item' => __('Add New Service', 'sitespec'),
            'new_item' => __('New Service', 'sitespec'),
            'edit_item' => __('Edit Service', 'sitespec'),
            'view_item' => __('View Service', 'sitespec'),
            'all_items' => __('All Services', 'sitespec'),
            'search_items' => __('Search Services', 'sitespec'),
            'not_found' => __('No services found', 'sitespec'),
            'not_found_in_trash' => __('No services found in Trash', 'sitespec'),
    ];

    $args_service = [
        'labels'              => $labels_service,
        'description'         => __('Services custom post type', 'sitespec'),
        'public'              => true,
        'hierarchical'        => false,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => true,
        'rest_base'           => 'services',
        'has_archive'         => 'services',
        'rewrite'             => [
            'slug'         => 'services',
            'with_front'   => false,
            'hierarchical' => false,
        ],
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'],
        'menu_icon'           => 'dashicons-admin-post',
    ];

    register_post_type('service', $args_service);

    // Register Post Type: Case Studies (case_study)
    $labels_case_study = [
            'name' => __('Case Studies', 'sitespec'),
            'singular_name' => __('Case Study', 'sitespec'),
            'menu_name' => __('Case Studies', 'sitespec'),
            'name_admin_bar' => __('Case Study', 'sitespec'),
            'add_new' => __('Add New', 'sitespec'),
            'add_new_item' => __('Add New Case Study', 'sitespec'),
            'new_item' => __('New Case Study', 'sitespec'),
            'edit_item' => __('Edit Case Study', 'sitespec'),
            'view_item' => __('View Case Study', 'sitespec'),
            'all_items' => __('All Case Studies', 'sitespec'),
            'search_items' => __('Search Case Studies', 'sitespec'),
            'not_found' => __('No case studies found', 'sitespec'),
            'not_found_in_trash' => __('No case studies found in Trash', 'sitespec'),
    ];

    $args_case_study = [
        'labels'              => $labels_case_study,
        'description'         => __('Case Studies custom post type', 'sitespec'),
        'public'              => true,
        'hierarchical'        => false,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => true,
        'rest_base'           => 'case-studies',
        'has_archive'         => 'case-studies',
        'rewrite'             => [
            'slug'         => 'case-studies',
            'with_front'   => false,
            'hierarchical' => false,
        ],
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'],
        'menu_icon'           => 'dashicons-admin-post',
    ];

    register_post_type('case_study', $args_case_study);

    // Register Post Type: Team Members (team_member)
    $labels_team_member = [
            'name' => __('Team Members', 'sitespec'),
            'singular_name' => __('Team Member', 'sitespec'),
            'menu_name' => __('Team Members', 'sitespec'),
            'name_admin_bar' => __('Team Member', 'sitespec'),
            'add_new' => __('Add New', 'sitespec'),
            'add_new_item' => __('Add New Team Member', 'sitespec'),
            'new_item' => __('New Team Member', 'sitespec'),
            'edit_item' => __('Edit Team Member', 'sitespec'),
            'view_item' => __('View Team Member', 'sitespec'),
            'all_items' => __('All Team Members', 'sitespec'),
            'search_items' => __('Search Team Members', 'sitespec'),
            'not_found' => __('No team members found', 'sitespec'),
            'not_found_in_trash' => __('No team members found in Trash', 'sitespec'),
    ];

    $args_team_member = [
        'labels'              => $labels_team_member,
        'description'         => __('Team Members custom post type', 'sitespec'),
        'public'              => true,
        'hierarchical'        => false,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => true,
        'rest_base'           => 'team-members',
        'has_archive'         => 'team-members',
        'rewrite'             => [
            'slug'         => 'team-members',
            'with_front'   => false,
            'hierarchical' => false,
        ],
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'],
        'menu_icon'           => 'dashicons-admin-post',
    ];

    register_post_type('team_member', $args_team_member);

    // Register Post Type: Testimonials (testimonial)
    $labels_testimonial = [
            'name' => __('Testimonials', 'sitespec'),
            'singular_name' => __('Testimonial', 'sitespec'),
            'menu_name' => __('Testimonials', 'sitespec'),
            'name_admin_bar' => __('Testimonial', 'sitespec'),
            'add_new' => __('Add New', 'sitespec'),
            'add_new_item' => __('Add New Testimonial', 'sitespec'),
            'new_item' => __('New Testimonial', 'sitespec'),
            'edit_item' => __('Edit Testimonial', 'sitespec'),
            'view_item' => __('View Testimonial', 'sitespec'),
            'all_items' => __('All Testimonials', 'sitespec'),
            'search_items' => __('Search Testimonials', 'sitespec'),
            'not_found' => __('No testimonials found', 'sitespec'),
            'not_found_in_trash' => __('No testimonials found in Trash', 'sitespec'),
    ];

    $args_testimonial = [
        'labels'              => $labels_testimonial,
        'description'         => __('Testimonials custom post type', 'sitespec'),
        'public'              => true,
        'hierarchical'        => false,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => true,
        'rest_base'           => 'testimonials',
        'has_archive'         => 'testimonials',
        'rewrite'             => [
            'slug'         => 'testimonials',
            'with_front'   => false,
            'hierarchical' => false,
        ],
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'],
        'menu_icon'           => 'dashicons-admin-post',
    ];

    register_post_type('testimonial', $args_testimonial);

    // Register Post Type: Office Locations (office_location)
    $labels_office_location = [
            'name' => __('Office Locations', 'sitespec'),
            'singular_name' => __('Office Location', 'sitespec'),
            'menu_name' => __('Office Locations', 'sitespec'),
            'name_admin_bar' => __('Office Location', 'sitespec'),
            'add_new' => __('Add New', 'sitespec'),
            'add_new_item' => __('Add New Office Location', 'sitespec'),
            'new_item' => __('New Office Location', 'sitespec'),
            'edit_item' => __('Edit Office Location', 'sitespec'),
            'view_item' => __('View Office Location', 'sitespec'),
            'all_items' => __('All Office Locations', 'sitespec'),
            'search_items' => __('Search Office Locations', 'sitespec'),
            'not_found' => __('No office locations found', 'sitespec'),
            'not_found_in_trash' => __('No office locations found in Trash', 'sitespec'),
    ];

    $args_office_location = [
        'labels'              => $labels_office_location,
        'description'         => __('Office Locations custom post type', 'sitespec'),
        'public'              => true,
        'hierarchical'        => false,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'show_in_rest'        => true,
        'rest_base'           => 'office-locations',
        'has_archive'         => 'office-locations',
        'rewrite'             => [
            'slug'         => 'office-locations',
            'with_front'   => false,
            'hierarchical' => false,
        ],
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'revisions'],
        'menu_icon'           => 'dashicons-admin-post',
    ];

    register_post_type('office_location', $args_office_location);
}, 10);
