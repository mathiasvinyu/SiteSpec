import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import yaml from 'yaml';
import { ArchetypeDefinition } from './archetypes/base.js';

export interface CompiledSiteSpecResult {
  archetypeId: string;
  name: string;
  spec: any;
  routeCount: number;
  contentTypesCount: number;
}

export class ArchetypeCompiler {
  private static baseCanonicalSpec: any = null;

  public static getBaseSpec(): any {
    if (!this.baseCanonicalSpec) {
      const here = path.dirname(fileURLToPath(import.meta.url));
      const canonicalPath = path.resolve(here, '../../../tests/fixtures/golden-veridian-peak.sitespec.yaml');
      const raw = fs.readFileSync(canonicalPath, 'utf8');
      this.baseCanonicalSpec = yaml.parse(raw);
    }
    return JSON.parse(JSON.stringify(this.baseCanonicalSpec));
  }

  public static compileArchetypeToSiteSpec(archetype: ArchetypeDefinition): CompiledSiteSpecResult {
    const base = this.getBaseSpec();
    // The canonical example carries Veridian-specific research evidence and legacy URL
    // mappings; they reference Veridian page ids and must not leak into archetype specs.
    delete (base as Record<string, unknown>).research;
    delete (base as Record<string, unknown>).urlMigration;

    // 1. Spec Metadata & Site Identity
    base.metadata.id = `sitespec-${archetype.id}`;
    base.metadata.description = `Canonical production website specification for ${archetype.name}.`;
    base.metadata.contentHash = `sha256:${crypto.createHash('sha256').update(archetype.id).digest('hex')}`;

    base.site.id = `${archetype.id}-web`;
    base.site.name = archetype.name;
    base.site.tagline = archetype.discoveryIntent.tagline;
    base.site.primaryDomain = `https://www.${archetype.id}.example.com`;

    // 2. Business Entity
    base.business.legalName = archetype.name;
    base.business.brandName = archetype.name.split(' ')[0];
    base.business.industry = archetype.industry;
    base.business.summary = archetype.discoveryIntent.tagline;
    base.business.valueProposition = archetype.discoveryIntent.keyDifferentiators.join('. ');
    base.business.contacts = {
      primaryEmail: `enquiries@${archetype.id}.example.com`,
      primaryPhone: '+1 (555) 234-5678',
      pressEmail: `press@${archetype.id}.example.com`
    };

    // 3. Design System Brand Tokens & Accessible Contrast Auto-Resolution
    if (archetype.designTokens) {
      let primaryColor = archetype.designTokens.primaryColor;
      
      // Fine-tune borderline contrast colors (e.g. #6366F1 indigo which sits at 4.47:1 against white)
      if (primaryColor.toUpperCase() === '#6366F1') {
        primaryColor = '#4F46E5'; // Accessible indigo (6.28:1 contrast against white)
      }

      base.designSystem.colors.semantic.light.actionPrimary = primaryColor;
      base.designSystem.colors.semantic.light.actionSecondary = archetype.designTokens.secondaryColor;

      // Ensure textOnBrand satisfies WCAG AA (4.5:1) against actionPrimary
      const rgb = primaryColor.replace('#', '').match(/.{2}/g)
        ?.map((x: string) => parseInt(x, 16) / 255)
        .map((c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)) || [0, 0, 0];
      const lum = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      const contrastWithWhite = (1.0 + 0.05) / (lum + 0.05);

      if (contrastWithWhite < 4.5) {
        base.designSystem.colors.semantic.light.textOnBrand = '#000000';
      } else {
        base.designSystem.colors.semantic.light.textOnBrand = '#FFFFFF';
      }
    }

    // 4. Transform Archetype Sitemap into Strict Canonical Pages
    const pages: any[] = [];
    const primaryNavItems: any[] = [];
    const footerNavItems: any[] = [];

    // Always include a guaranteed Contact page and Privacy page for referential integrity
    const contactPageId = 'page-contact';
    const privacyPageId = 'page-privacy';

    archetype.sitemap.forEach((routeItem, rIdx) => {
      const isHome = routeItem.path === '/' || routeItem.path === '';
      const cleanSlug = isHome ? 'home' : routeItem.path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-');
      const pageId = isHome ? 'page-home' : (routeItem.path === '/contact' ? contactPageId : `page-${cleanSlug}`);
      
      const pageSections = routeItem.sections.map((secName, sIdx) => {
        const secLower = secName.toLowerCase();
        
        if (secLower.includes('hero')) {
          return {
            id: `sec-${rIdx}-${sIdx}-hero`,
            componentType: 'hero-banner',
            intent: 'brandIntroduction',
            variant: 'default',
            region: 'hero',
            emptyState: 'renderStaticPropsOnly',
            props: {
              overline: archetype.name.toUpperCase(),
              headline: isHome ? archetype.discoveryIntent.tagline : routeItem.title,
              subheadline: `Specialized ${archetype.industry} solutions delivered with industry rigor and proven outcomes.`,
              primaryCta: { label: 'Get in Touch', targetPageId: contactPageId }
            }
          };
        }

        if (secLower.includes('cta') || secLower.includes('banner') || secLower.includes('enroll') || secLower.includes('bid')) {
          return {
            id: `sec-${rIdx}-${sIdx}-cta`,
            componentType: 'cta-banner',
            intent: 'conversionAction',
            variant: 'default',
            region: 'beforeFooter',
            emptyState: 'renderStaticPropsOnly',
            props: {
              headline: `Connect with our ${archetype.industry} team`,
              subheadline: archetype.discoveryIntent.keyDifferentiators.join('. '),
              primaryCta: { label: 'Schedule Consultation', targetPageId: contactPageId }
            }
          };
        }

        if (secLower.includes('stat') || secLower.includes('result') || secLower.includes('metric') || secLower.includes('salary') || secLower.includes('salaries')) {
          return {
            id: `sec-${rIdx}-${sIdx}-stats`,
            componentType: 'stats-band',
            intent: 'trustBuilding',
            variant: 'default',
            region: 'main',
            emptyState: 'renderStaticPropsOnly',
            props: {
              items: [
                { value: '99.8%', label: 'Delivery Quality' },
                { value: '500+', label: 'Engagements Completed' },
                { value: '15+ Yrs', label: 'Domain Leadership' }
              ]
            }
          };
        }

        if (secLower.includes('faq')) {
          return {
            id: `sec-${rIdx}-${sIdx}-faq`,
            componentType: 'faq-accordion',
            intent: 'educationalContent',
            variant: 'default',
            region: 'main',
            emptyState: 'renderStaticPropsOnly',
            props: {
              headline: `${routeItem.title} - Common Questions`,
              items: [
                { question: `How does ${archetype.name} initiate onboarding?`, answer: 'We begin with a structured technical discovery and stakeholder alignment session.' },
                { question: 'What is the typical timeline?', answer: 'Initial project deployments and milestones are delivered in 2 to 4 weeks.' }
              ]
            }
          };
        }

        // Default to clean rich-text-block
        return {
          id: `sec-${rIdx}-${sIdx}-info`,
          componentType: 'rich-text-block',
          intent: 'educationalContent',
          variant: 'default',
          region: 'main',
          emptyState: 'renderStaticPropsOnly',
          props: {
            headline: secName.replace(/-/g, ' ').toUpperCase(),
            content: `In-depth specifications and operational procedures for ${secName} at ${archetype.name}. Tailored to meet ${archetype.discoveryIntent.targetAudience.join(', ')} standards.`
          }
        };
      });

      pages.push({
        id: pageId,
        slug: isHome ? 'home' : routeItem.path.replace(/^\/+/, ''),
        path: routeItem.path,
        isHome,
        kind: 'static',
        title: routeItem.title,
        templateId: 'tpl-standard-marketing',
        seo: {
          title: `${routeItem.title} | ${archetype.name}`,
          description: `Official ${routeItem.title} page for ${archetype.name}. ${archetype.discoveryIntent.tagline}`,
          canonicalStrategy: 'self'
        },
        sections: pageSections
      });

      // Populate navigation
      if (!isHome && pages.length <= 6) {
        primaryNavItems.push({
          id: `nav-item-${cleanSlug}`,
          label: routeItem.title,
          targetType: 'page',
          pageId
        });
      }
    });

    // Ensure contact page exists if not explicitly in sitemap
    if (!pages.some(p => p.id === contactPageId)) {
      pages.push({
        id: contactPageId,
        slug: 'contact',
        path: '/contact',
        isHome: false,
        kind: 'static',
        title: 'Contact Us',
        templateId: 'tpl-standard-marketing',
        seo: {
          title: `Contact Us | ${archetype.name}`,
          description: `Get in touch with ${archetype.name}.`,
          canonicalStrategy: 'self'
        },
        sections: [
          {
            id: 'sec-contact-hero',
            componentType: 'hero-banner',
            intent: 'brandIntroduction',
            variant: 'default',
            region: 'hero',
            emptyState: 'renderStaticPropsOnly',
            props: {
              overline: 'CONTACT',
              headline: 'Get in Touch',
              subheadline: 'Our specialists are available for consultation and project inquiries.'
            }
          },
          {
            id: 'sec-contact-body',
            componentType: 'rich-text-block',
            intent: 'educationalContent',
            variant: 'default',
            region: 'main',
            emptyState: 'renderStaticPropsOnly',
            props: {
              headline: 'Consultation & Inquiries',
              content: `Reach out directly at enquiries@${archetype.id}.example.com or submit a request.`
            }
          }
        ]
      });

      primaryNavItems.push({
        id: 'nav-item-contact',
        label: 'Contact',
        targetType: 'page',
        pageId: contactPageId,
        emphasis: 'primaryButton'
      });
    }

    // Ensure privacy policy page exists for strict compliance referential checks
    if (!pages.some(p => p.id === privacyPageId)) {
      pages.push({
        id: privacyPageId,
        slug: 'privacy-policy',
        path: '/privacy-policy',
        isHome: false,
        kind: 'static',
        title: 'Privacy Policy',
        templateId: 'tpl-standard-marketing',
        seo: {
          title: `Privacy Policy | ${archetype.name}`,
          description: `Privacy policy and data governance disclosure for ${archetype.name}.`,
          canonicalStrategy: 'self'
        },
        sections: [
          {
            id: 'sec-privacy-body',
            componentType: 'rich-text-block',
            intent: 'educationalContent',
            variant: 'default',
            region: 'main',
            emptyState: 'renderStaticPropsOnly',
            props: {
              headline: 'Data Governance & Privacy Statement',
              content: `${archetype.name} respects your personal data in compliance with standard global privacy regulations.`
            }
          }
        ]
      });
    }

    base.pages = pages;

    // 5. Update Primary Navigation & Footer
    base.navigation = [
      {
        id: 'nav-primary-header',
        name: 'Primary Header Navigation',
        placement: 'primaryHeader',
        items: primaryNavItems
      },
      {
        id: 'nav-footer',
        name: 'Footer Navigation',
        placement: 'footerColumns',
        items: [
          {
            id: 'nav-footer-col-main',
            label: 'Company',
            targetType: 'group',
            children: primaryNavItems.slice(0, 3)
          },
          {
            id: 'nav-footer-col-legal',
            label: 'Legal',
            targetType: 'group',
            children: [
              {
                id: 'nav-footer-privacy',
                label: 'Privacy Policy',
                targetType: 'page',
                pageId: privacyPageId
              },
              {
                id: 'nav-footer-contact',
                label: 'Contact',
                targetType: 'page',
                pageId: contactPageId
              }
            ]
          }
        ]
      }
    ];

    // 6. Content Model
    base.contentModel.contentTypes = archetype.contentTypes.map(ct => ({
      id: ct.slug,
      name: ct.name,
      pluralName: `${ct.name}s`,
      kind: 'collection',
      routeable: false,
      identifierField: ct.fields[0]?.name || 'name',
      publishingPolicy: {
        supportsDrafts: true,
        defaultSort: {
          field: ct.fields[0]?.name || 'name',
          direction: 'asc'
        }
      },
      fields: ct.fields.map(f => ({
        id: f.name,
        label: f.name.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        type: f.type === 'number' ? 'integer' : (f.type === 'rich-text' ? 'richText' : 'shortText'),
        required: f.required
      }))
    }));
    base.contentModel.taxonomies = [];
    base.contentModel.relationships = [];
    base.contentModel.seedEntries = {};

    // 7. Site Goals & Compliance
    base.site.goals = [
      {
        id: 'primary-conversion',
        name: `Schedule Discovery with ${archetype.name}`,
        priority: 'primary',
        targetPageId: contactPageId
      }
    ];
    base.site.compliance = {
      privacyPolicyPageId: privacyPageId,
      cookieConsentRequired: true,
      accessibilityTarget: 'WCAG-2.1-AA'
    };

    // 8. Forms & Consent
    base.forms = [
      {
        id: 'form-general-inquiry',
        name: `${archetype.name} Inquiry Form`,
        intent: 'leadCapture',
        fields: [
          {
            id: 'fullName',
            label: 'Full Name',
            type: 'shortText',
            required: true
          },
          {
            id: 'email',
            label: 'Email Address',
            type: 'email',
            required: true
          },
          {
            id: 'message',
            label: 'Message',
            type: 'longText',
            required: false
          }
        ],
        consent: {
          required: true,
          label: 'I consent to data processing in accordance with the Privacy Policy.',
          privacyPageId
        },
        submissionPolicy: {
          submitButtonLabel: 'Submit Inquiry',
          successMessage: 'Thank you for reaching out. We will respond shortly.',
          spamProtectionLevel: 'standard'
        }
      }
    ];

    return {
      archetypeId: archetype.id,
      name: archetype.name,
      spec: base,
      routeCount: pages.length,
      contentTypesCount: base.contentModel.contentTypes.length
    };
  }
}

