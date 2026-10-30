<?php
/**
 * SiteSpec Global Settings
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
    // Register setting: sitespec_business_info
    register_setting('sitespec_settings', 'sitespec_business_info', [
        'type'              => 'object',
        'description'       => __('Site business and organization details', 'sitespec'),
        'sanitize_callback' => null,
        'show_in_rest'      => [
            'schema' => json_decode(<<<'JSON'
{
        "type": "object",
        "properties": {
                "legalName": {
                        "type": "string"
                },
                "foundingYear": {
                        "type": "integer"
                },
                "taxId": {
                        "type": "string"
                },
                "contact": {
                        "type": "object",
                        "properties": {
                                "email": {
                                        "type": "string"
                                },
                                "phone": {
                                        "type": "string"
                                }
                        }
                }
        }
}
JSON
            , true),
        ],
        'default'           => json_decode(<<<'JSON'
{
        "legalName": "Veridian Peak Advisory Ltd",
        "brandName": "Veridian Peak",
        "industry": "Industrial Sustainability & Energy Engineering Consultancy",
        "foundedYear": 2016,
        "summary": "Specialist engineering consultancy delivering industrial decarbonization, waste-heat recovery, and resilient microgrid architecture across Europe.",
        "valueProposition": "We cut industrial energy intensity by 25–42% within 18 months through capital-grade engineering rather than slide-deck theory.",
        "brandVoice": {
                "tone": [
                        "authoritative",
                        "evidence-driven",
                        "pragmatic"
                ],
                "styleGuidelines": [
                        "Lead with quantified engineering metrics (MWh saved, tonnage reduced, payback period).",
                        "Avoid vague greenwashing buzzwords; use precise technical terminology."
                ]
        },
        "contacts": {
                "primaryEmail": "enquiries@veridianpeak.example.com",
                "primaryPhone": "+44 20 7946 0192",
                "pressEmail": "media@veridianpeak.example.com"
        },
        "socialProfiles": [
                {
                        "platform": "linkedin",
                        "url": "https://www.linkedin.com/company/veridian-peak-example"
                }
        ],
        "trustSignals": [
                {
                        "id": "trust-iso-14001",
                        "label": "ISO 14001 & ISO 50001 Lead Auditors",
                        "category": "certification"
                },
                {
                        "id": "trust-chartered-engineers",
                        "label": "Chartered Energy Institute Practice",
                        "category": "accreditation"
                },
                {
                        "id": "trust-abated-carbon",
                        "label": "1.4M+ Tonnes CO2e Abated Across 85 Industrial Sites",
                        "category": "metric"
                }
        ]
}
JSON
        , true),
    ]);

    // Update core blog options if not set or during initial provisioning
    if (!empty('Veridian Peak Advisory')) {
        update_option('blogname', 'Veridian Peak Advisory');
    }
    if (!empty('Engineering Net-Zero Industrial Resilience')) {
        update_option('blogdescription', 'Engineering Net-Zero Industrial Resilience');
    }
    if (!empty('en_US')) {
        update_option('WPLANG', 'en_US');
    }
}, 10);
