import { Accelerator, AcceleratorScope } from '@sitespec/accelerator-framework';

export interface SiteSpecExtractInput {
  meta?: {
    name?: string;
    description?: string;
    organization?: string;
  };
  site?: {
    name?: string;
    identity?: {
      tagline?: string;
      primaryAudience?: string[];
    };
  };
  pages?: Array<{
    id?: string;
    name?: string;
    slug?: string;
    layout?: string;
    sections?: Array<{ id: string; name: string; type: string }>;
  }>;
  content?: {
    types?: Array<{
      id: string;
      name: string;
      singularName?: string;
      pluralName?: string;
      slug?: string;
      fields?: Array<{ name: string; label?: string; type?: string; required?: boolean }>;
    }>;
    taxonomies?: Array<{
      id: string;
      name: string;
      slug?: string;
      terms?: string[];
    }>;
  };
  design?: {
    tokens?: {
      color?: {
        brand?: {
          primary?: string;
          secondary?: string;
        };
      };
      typography?: {
        fonts?: {
          heading?: string;
          body?: string;
        };
      };
    };
  };
}

export class SiteSpecAcceleratorExtractor {
  public extract(
    spec: SiteSpecExtractInput,
    options: {
      id: string;
      name: string;
      version?: string;
      industry?: string[];
      scope?: AcceleratorScope;
      author?: string;
    }
  ): Accelerator {
    const pages = (spec.pages || []).map((p, idx) => ({
      id: p.id || `p-${idx}`,
      title: p.name || `Page ${idx}`,
      slug: p.slug || `/${idx === 0 ? '' : p.id}`,
      type: (p.slug === '/' ? 'standard' : 'standard') as const,
      sections: (p.sections || []).map(s => ({
        id: s.id,
        name: s.name,
        type: s.type
      }))
    }));

    const entities = (spec.content?.types || []).map(t => ({
      id: t.id,
      name: t.name,
      singularName: t.singularName || t.name,
      pluralName: t.pluralName || `${t.name}s`,
      slug: t.slug || t.id,
      fields: (t.fields || []).map(f => ({
        name: f.name,
        label: f.label || f.name,
        type: (f.type as any) || 'string',
        required: f.required
      }))
    }));

    const taxonomies = (spec.content?.taxonomies || []).map(tax => ({
      id: tax.id,
      name: tax.name,
      slug: tax.slug || tax.id,
      hierarchical: false,
      terms: tax.terms || []
    }));

    return {
      id: options.id,
      name: options.name,
      version: options.version || '1.0.0',
      description: spec.meta?.description || `Custom accelerator extracted from ${spec.meta?.name || 'project'}`,
      industry: options.industry || ['custom'],
      scope: options.scope || 'organization',
      discovery: {
        questions: [
          {
            id: 'q-custom-target',
            category: 'business',
            prompt: `What are your core goals for this ${options.name} project?`,
            required: true
          }
        ],
        targetAudience: spec.site?.identity?.primaryAudience || ['General Audience'],
        primaryGoals: ['Custom Project Inquiries'],
        kpis: ['Conversion Rate']
      },
      architecture: {
        pages,
        navigation: [
          {
            id: 'nav-header',
            location: 'header',
            items: pages.map(p => ({ label: p.title, pageSlug: p.slug }))
          }
        ],
        routes: []
      },
      content: {
        entities,
        taxonomies,
        relationships: []
      },
      design: {
        traits: [{ name: 'Aesthetic', category: 'vibe', value: 'Extracted Design Baseline' }],
        palette: {
          primary: spec.design?.tokens?.color?.brand?.primary || '#1E40AF',
          secondary: spec.design?.tokens?.color?.brand?.secondary || '#0F172A',
          neutralLight: '#F8FAFC',
          neutralDark: '#0F172A',
          background: '#FFFFFF'
        },
        typography: {
          headingFamily: spec.design?.tokens?.typography?.fonts?.heading || 'Inter',
          bodyFamily: spec.design?.tokens?.typography?.fonts?.body || 'Inter',
          scaleRatio: 1.25
        },
        spacing: {
          baseUnit: 4,
          scale: { sm: '8px', md: '16px' }
        }
      },
      metadata: {
        author: options.author || 'Organization Author',
        tags: options.industry || ['custom', 'organization'],
        license: 'Proprietary',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    };
  }
}

