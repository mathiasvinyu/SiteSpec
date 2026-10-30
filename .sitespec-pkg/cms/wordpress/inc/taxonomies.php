<?php
/**
 * SiteSpec Taxonomies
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
    // Register Custom Taxonomy: Industry Sectors (industry_sector)
    $labels_industry_sector = [
            'name' => __('Industry Sectors', 'sitespec'),
            'singular_name' => __('Industry Sector', 'sitespec'),
            'search_items' => __('Search Industry Sectors', 'sitespec'),
            'all_items' => __('All Industry Sectors', 'sitespec'),
            'edit_item' => __('Edit Industry Sector', 'sitespec'),
            'update_item' => __('Update Industry Sector', 'sitespec'),
            'add_new_item' => __('Add New Industry Sector', 'sitespec'),
            'new_item_name' => __('New Industry Sector Name', 'sitespec'),
            'menu_name' => __('Industry Sectors', 'sitespec'),
    ];

    $args_industry_sector = [
        'labels'            => $labels_industry_sector,
        'description'       => __('Industry Sectors taxonomy', 'sitespec'),
        'hierarchical'      => false,
        'public'            => true,
        'show_ui'           => true,
        'show_admin_column' => true,
        'show_in_rest'      => true,
        'rest_base'         => 'industry-sector',
        'rewrite'           => [
            'slug'         => 'industry-sector',
            'with_front'   => false,
            'hierarchical' => false,
        ],
    ];

    register_taxonomy('industry_sector', [], $args_industry_sector);

    // Register Custom Taxonomy: Practice Areas (practice_area)
    $labels_practice_area = [
            'name' => __('Practice Areas', 'sitespec'),
            'singular_name' => __('Practice Area', 'sitespec'),
            'search_items' => __('Search Practice Areas', 'sitespec'),
            'all_items' => __('All Practice Areas', 'sitespec'),
            'parent_item' => __('Parent Practice Area', 'sitespec'),
            'parent_item_colon' => __('Parent Practice Area:', 'sitespec'),
            'edit_item' => __('Edit Practice Area', 'sitespec'),
            'update_item' => __('Update Practice Area', 'sitespec'),
            'add_new_item' => __('Add New Practice Area', 'sitespec'),
            'new_item_name' => __('New Practice Area Name', 'sitespec'),
            'menu_name' => __('Practice Areas', 'sitespec'),
    ];

    $args_practice_area = [
        'labels'            => $labels_practice_area,
        'description'       => __('Practice Areas taxonomy', 'sitespec'),
        'hierarchical'      => true,
        'public'            => true,
        'show_ui'           => true,
        'show_admin_column' => true,
        'show_in_rest'      => true,
        'rest_base'         => 'practice-area',
        'rewrite'           => [
            'slug'         => 'practice-area',
            'with_front'   => false,
            'hierarchical' => true,
        ],
    ];

    register_taxonomy('practice_area', [], $args_practice_area);

}, 10);
