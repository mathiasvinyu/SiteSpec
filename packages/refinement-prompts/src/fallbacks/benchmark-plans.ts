export interface FallbackOperation {
  id: string;
  target: string;
  action: 'add' | 'remove' | 'modify' | 'rename' | 'move';
  payload: any;
}

export function createCareersPlanFallback(): FallbackOperation[] {
  return [
    {
      id: 'op_page_careers',
      target: 'architecture.pages',
      action: 'add',
      payload: {
        id: 'careers',
        title: 'Careers',
        slug: '/careers',
        route: '/careers',
        template: 'careers-overview',
        meta: {
          title: 'Careers & Opportunities',
          description: 'Explore open positions and build your career with our team.'
        }
      }
    },
    {
      id: 'op_nav_careers',
      target: 'architecture.navigation.items',
      action: 'add',
      payload: {
        id: 'nav_careers',
        label: 'Careers',
        targetPageId: 'careers',
        location: 'header',
        order: 50
      }
    },
    {
      id: 'op_entity_job_listing',
      target: 'contentModel.entities',
      action: 'add',
      payload: {
        id: 'jobListing',
        name: 'Job Listing',
        pluralName: 'Job Listings',
        description: 'Open job position posting',
        fields: [
          { name: 'title', type: 'string', required: true },
          { name: 'department', type: 'taxonomyRef', taxonomy: 'jobDepartment', required: true },
          { name: 'location', type: 'string', required: true },
          { name: 'employmentType', type: 'enum', values: ['FULL_TIME', 'PART_TIME', 'CONTRACT'], required: true },
          { name: 'description', type: 'richText', required: true },
          { name: 'applyUrl', type: 'url', required: false }
        ]
      }
    },
    {
      id: 'op_taxonomy_job_department',
      target: 'contentModel.taxonomies',
      action: 'add',
      payload: {
        id: 'jobDepartment',
        name: 'Job Department',
        description: 'Functional department for job listings',
        terms: ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Operations']
      }
    }
  ];
}

export function createLocationsPlanFallback(): FallbackOperation[] {
  return [
    {
      id: 'op_page_locations',
      target: 'architecture.pages',
      action: 'add',
      payload: {
        id: 'locations',
        title: 'Locations',
        slug: '/locations',
        route: '/locations',
        template: 'locations-index'
      }
    },
    {
      id: 'op_entity_office_location',
      target: 'contentModel.entities',
      action: 'add',
      payload: {
        id: 'officeLocation',
        name: 'Office Location',
        pluralName: 'Office Locations',
        fields: [
          { name: 'city', type: 'string', required: true },
          { name: 'country', type: 'string', required: true },
          { name: 'address', type: 'string', required: true },
          { name: 'phone', type: 'string', required: false },
          { name: 'email', type: 'string', required: false }
        ]
      }
    }
  ];
}

export function createPremiumDesignPlanFallback(): FallbackOperation[] {
  return [
    {
      id: 'op_design_color_palette',
      target: 'designSystem.tokens.colors',
      action: 'modify',
      payload: {
        primary: '#0B132B',
        secondary: '#1C2541',
        accent: '#D4AF37', // Gold/premium accent
        background: '#070B19',
        surface: '#111A33',
        text: '#EAEBED'
      }
    },
    {
      id: 'op_design_typography',
      target: 'designSystem.tokens.typography',
      action: 'modify',
      payload: {
        fontFamilyHeading: 'Playfair Display, Georgia, serif',
        fontFamilyBody: 'Inter, system-ui, sans-serif',
        scaleRatio: 1.333
      }
    }
  ];
}

export function createFaqPlanFallback(): FallbackOperation[] {
  return [
    {
      id: 'op_entity_faq',
      target: 'contentModel.entities',
      action: 'add',
      payload: {
        id: 'faqItem',
        name: 'FAQ Item',
        pluralName: 'FAQ Items',
        fields: [
          { name: 'question', type: 'string', required: true },
          { name: 'answer', type: 'richText', required: true },
          { name: 'category', type: 'string', required: false }
        ]
      }
    }
  ];
}

export function createRemoveBlogPlanFallback(): FallbackOperation[] {
  return [
    {
      id: 'op_remove_page_blog',
      target: 'architecture.pages',
      action: 'remove',
      payload: {
        id: 'blog',
        slug: '/blog'
      }
    },
    {
      id: 'op_remove_nav_blog',
      target: 'architecture.navigation.items',
      action: 'remove',
      payload: {
        id: 'nav_blog',
        targetPageId: 'blog'
      }
    },
    {
      id: 'op_remove_entity_post',
      target: 'contentModel.entities',
      action: 'remove',
      payload: {
        id: 'post'
      }
    }
  ];
}
