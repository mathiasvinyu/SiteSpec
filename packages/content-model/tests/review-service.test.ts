import { describe, it, expect } from 'vitest';
import { ReviewService } from '../src/review/review-service.js';
import type { ContentModelBlueprint } from '@sitespec/content-blueprint';

describe('ReviewService', () => {
  const service = new ReviewService();

  const draftBlueprint: ContentModelBlueprint = {
    blueprint_version: '1.0.0',
    metadata: {
      site_id: 'site-1',
      business_profile_id: 'bp-1',
      architecture_blueprint_id: 'ab-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      engine_version: '1.0.0',
    },
    status: 'draft',
    entities: [
      {
        name: 'service',
        display_name: 'Service',
        plural_name: 'Services',
        description: 'Services',
        is_reusable: true,
        primary_field: 'title',
        fields: [{ key: 'title', label: 'Title', field_type: 'string', is_required: true }],
        derived_from: 'business_profile',
      },
    ],
    relationships: [],
    taxonomies: [],
    global_settings: {
      company_profile: { legal_name: 'Corp' },
      contact_channels: { primary_email: 'hello@corp.com', primary_phone: '123' },
      social_profiles: [],
      operating_locations: [],
      seo_defaults: { meta_title_template: '%s', meta_description: 'desc' },
    },
    reusable_content: [],
    review_history: [],
  };

  it('progresses through draft -> in_review -> approved lifecycle', () => {
    const inReview = service.submitForReview(draftBlueprint, 'user-strategist');
    expect(inReview.status).toBe('in_review');
    expect(inReview.review_history).toHaveLength(1);

    const approved = service.approve(inReview, 'client-owner', 'Looks excellent');
    expect(approved.status).toBe('approved');
    expect(approved.metadata.spec_hash).toBeDefined();
    expect(approved.metadata.spec_hash?.length).toBe(64);
  });

  it('allows requesting changes and returning to in_review', () => {
    const inReview = service.submitForReview(draftBlueprint, 'user-strategist');
    const changesRequested = service.requestChanges(inReview, 'reviewer-1', 'Need team entity');
    expect(changesRequested.status).toBe('changes_requested');
  });
});

