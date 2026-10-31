import type { ContentEntity, ContentField } from '@sitespec/content-blueprint';

export interface ArchetypeTemplate {
  industry: string;
  defaultEntities: Array<Omit<ContentEntity, 'derived_from'>>;
}

export const ProfessionalServicesArchetype: ArchetypeTemplate = {
  industry: 'professional_services',
  defaultEntities: [
    {
      name: 'service',
      display_name: 'Service',
      plural_name: 'Services',
      description: 'Professional client services and consulting offerings',
      is_reusable: true,
      primary_field: 'title',
      fields: [
        { key: 'title', label: 'Service Title', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'summary', label: 'Short Summary', field_type: 'text', is_required: true },
        { key: 'body', label: 'Detailed Description', field_type: 'rich_text', is_required: true },
        { key: 'icon', label: 'Icon Asset', field_type: 'media', is_required: false },
        { key: 'featured_image', label: 'Featured Image', field_type: 'media', is_required: false },
      ],
    },
    {
      name: 'team_member',
      display_name: 'Team Member',
      plural_name: 'Team Members',
      description: 'Partners, consultants, and senior staff profiles',
      is_reusable: true,
      primary_field: 'name',
      fields: [
        { key: 'name', label: 'Full Name', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'role', label: 'Job Title / Role', field_type: 'string', is_required: true },
        { key: 'bio', label: 'Biography', field_type: 'rich_text', is_required: true },
        { key: 'email', label: 'Contact Email', field_type: 'email', is_required: false },
        { key: 'photo', label: 'Headshot Photo', field_type: 'media', is_required: true },
      ],
    },
    {
      name: 'testimonial',
      display_name: 'Testimonial',
      plural_name: 'Testimonials',
      description: 'Client endorsements, reviews, and trust quotes',
      is_reusable: true,
      primary_field: 'author',
      fields: [
        { key: 'author', label: 'Author Name', field_type: 'string', is_required: true },
        { key: 'author_role', label: 'Author Title / Company', field_type: 'string', is_required: false },
        { key: 'quote', label: 'Quote', field_type: 'text', is_required: true },
        { key: 'rating', label: 'Rating (1-5)', field_type: 'number', is_required: false },
        { key: 'avatar', label: 'Client Avatar / Logo', field_type: 'media', is_required: false },
      ],
    },
    {
      name: 'case_study',
      display_name: 'Case Study',
      plural_name: 'Case Studies',
      description: 'Client success stories and project outcomes',
      is_reusable: true,
      primary_field: 'title',
      fields: [
        { key: 'title', label: 'Case Study Title', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'client_name', label: 'Client Name', field_type: 'string', is_required: true },
        { key: 'challenge', label: 'Challenge Summary', field_type: 'text', is_required: true },
        { key: 'solution', label: 'Solution Delivered', field_type: 'rich_text', is_required: true },
        { key: 'results', label: 'Results & Impact', field_type: 'text', is_required: false },
        { key: 'featured_image', label: 'Hero Image', field_type: 'media', is_required: false },
      ],
    },
    {
      name: 'faq',
      display_name: 'FAQ',
      plural_name: 'FAQs',
      description: 'Frequently asked questions and answers',
      is_reusable: true,
      primary_field: 'question',
      fields: [
        { key: 'question', label: 'Question', field_type: 'string', is_required: true },
        { key: 'answer', label: 'Answer', field_type: 'rich_text', is_required: true },
      ],
    },
  ],
};

export const HealthcareArchetype: ArchetypeTemplate = {
  industry: 'healthcare',
  defaultEntities: [
    {
      name: 'service',
      display_name: 'Treatment & Service',
      plural_name: 'Treatments & Services',
      description: 'Medical and therapeutic care services',
      is_reusable: true,
      primary_field: 'title',
      fields: [
        { key: 'title', label: 'Treatment Name', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'summary', label: 'Summary Overview', field_type: 'text', is_required: true },
        { key: 'procedure_details', label: 'Procedure Details', field_type: 'rich_text', is_required: true },
        { key: 'recovery_time', label: 'Expected Recovery Time', field_type: 'string', is_required: false },
      ],
    },
    {
      name: 'practitioner',
      display_name: 'Practitioner',
      plural_name: 'Practitioners',
      description: 'Physicians, specialists, and care providers',
      is_reusable: true,
      primary_field: 'name',
      fields: [
        { key: 'name', label: 'Practitioner Name', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'qualifications', label: 'Medical Degrees & Certifications', field_type: 'string', is_required: true },
        { key: 'specialty', label: 'Primary Specialty', field_type: 'string', is_required: true },
        { key: 'bio', label: 'Biography', field_type: 'rich_text', is_required: true },
        { key: 'photo', label: 'Profile Photo', field_type: 'media', is_required: true },
      ],
    },
    {
      name: 'location',
      display_name: 'Clinic Location',
      plural_name: 'Clinic Locations',
      description: 'Physical clinics and treatment centers',
      is_reusable: true,
      primary_field: 'name',
      fields: [
        { key: 'name', label: 'Clinic Name', field_type: 'string', is_required: true },
        { key: 'slug', label: 'Slug', field_type: 'string', is_required: true, is_unique: true },
        { key: 'address', label: 'Address', field_type: 'string', is_required: true },
        { key: 'phone', label: 'Clinic Phone', field_type: 'phone', is_required: true },
        { key: 'emergency_info', label: 'Emergency Notice', field_type: 'text', is_required: false },
      ],
    },
    {
      name: 'patient_story',
      display_name: 'Patient Story',
      plural_name: 'Patient Stories',
      description: 'Patient experiences and outcomes',
      is_reusable: true,
      primary_field: 'title',
      fields: [
        { key: 'title', label: 'Headline', field_type: 'string', is_required: true },
        { key: 'patient_alias', label: 'Patient Name/Alias', field_type: 'string', is_required: true },
        { key: 'story', label: 'Patient Story', field_type: 'rich_text', is_required: true },
      ],
    },
    {
      name: 'faq',
      display_name: 'Medical FAQ',
      plural_name: 'Medical FAQs',
      description: 'Pre-op and clinical patient guidance',
      is_reusable: true,
      primary_field: 'question',
      fields: [
        { key: 'question', label: 'Question', field_type: 'string', is_required: true },
        { key: 'answer', label: 'Answer', field_type: 'rich_text', is_required: true },
      ],
    },
  ],
};

export const ArchetypeRegistry: Record<string, ArchetypeTemplate> = {
  professional_services: ProfessionalServicesArchetype,
  legal: ProfessionalServicesArchetype,
  consulting: ProfessionalServicesArchetype,
  healthcare: HealthcareArchetype,
  medical: HealthcareArchetype,
  clinic: HealthcareArchetype,
};

