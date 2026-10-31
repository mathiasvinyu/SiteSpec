import type { ContentField, CanonicalFieldType } from '@sitespec/content-blueprint';

export class FieldPlanner {
  public planFieldsForEntity(entityName: string, customSectionFields?: string[]): ContentField[] {
    const fields: ContentField[] = [];

    // Base identity fields
    fields.push({
      key: 'title',
      label: 'Title',
      field_type: 'string',
      is_required: true,
    });

    fields.push({
      key: 'slug',
      label: 'Slug',
      field_type: 'string',
      is_required: true,
      is_unique: true,
    });

    // Content fields based on entity name heuristics
    if (['service', 'project', 'case_study', 'article', 'product'].includes(entityName)) {
      fields.push({
        key: 'summary',
        label: 'Summary',
        field_type: 'text',
        is_required: true,
      });

      fields.push({
        key: 'body',
        label: 'Detailed Content',
        field_type: 'rich_text',
        is_required: true,
      });

      fields.push({
        key: 'featured_image',
        label: 'Featured Image',
        field_type: 'media',
        is_required: false,
      });
    } else if (['team_member', 'practitioner', 'author'].includes(entityName)) {
      // Overwrite title with name for persons
      fields[0] = {
        key: 'name',
        label: 'Full Name',
        field_type: 'string',
        is_required: true,
      };

      fields.push({
        key: 'role',
        label: 'Role / Title',
        field_type: 'string',
        is_required: true,
      });

      fields.push({
        key: 'bio',
        label: 'Biography',
        field_type: 'rich_text',
        is_required: true,
      });

      fields.push({
        key: 'photo',
        label: 'Headshot Photo',
        field_type: 'media',
        is_required: true,
      });
    } else if (['testimonial', 'review'].includes(entityName)) {
      fields[0] = {
        key: 'author',
        label: 'Author Name',
        field_type: 'string',
        is_required: true,
      };

      fields.push({
        key: 'quote',
        label: 'Testimonial Quote',
        field_type: 'text',
        is_required: true,
      });

      fields.push({
        key: 'rating',
        label: 'Rating (1-5)',
        field_type: 'number',
        is_required: false,
      });
    } else if (entityName === 'faq') {
      fields[0] = {
        key: 'question',
        label: 'Question',
        field_type: 'string',
        is_required: true,
      };

      fields.push({
        key: 'answer',
        label: 'Answer',
        field_type: 'rich_text',
        is_required: true,
      });
    }

    // Add any customized extra fields requested
    if (customSectionFields) {
      for (const extra of customSectionFields) {
        if (!fields.some((f) => f.key === extra)) {
          fields.push({
            key: extra,
            label: extra.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            field_type: 'string',
            is_required: false,
          });
        }
      }
    }

    return fields;
  }
}

