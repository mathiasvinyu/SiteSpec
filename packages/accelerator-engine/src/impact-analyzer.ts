import { Accelerator } from '@sitespec/accelerator-framework';

export interface BlueprintImpact {
  category: 'architecture' | 'content' | 'design' | 'discovery';
  action: 'added' | 'modified' | 'removed';
  targetId: string;
  summary: string;
}

export class BlueprintImpactAnalyzer {
  public analyzeImpact(accelerator: Accelerator): BlueprintImpact[] {
    const impacts: BlueprintImpact[] = [];

    // Discovery
    for (const q of accelerator.discovery.questions) {
      impacts.push({
        category: 'discovery',
        action: 'added',
        targetId: q.id,
        summary: `Added stakeholder discovery question: "${q.prompt}"`
      });
    }

    // Architecture Pages
    for (const page of accelerator.architecture.pages) {
      impacts.push({
        category: 'architecture',
        action: 'added',
        targetId: page.id,
        summary: `Added recommended page '${page.title}' (${page.slug}) with ${page.sections.length} sections`
      });
    }

    // Content Entities
    for (const entity of accelerator.content.entities) {
      impacts.push({
        category: 'content',
        action: 'added',
        targetId: entity.id,
        summary: `Added content model '${entity.name}' with ${entity.fields.length} fields`
      });
    }

    // Content Taxonomies
    for (const tax of accelerator.content.taxonomies) {
      impacts.push({
        category: 'content',
        action: 'added',
        targetId: tax.id,
        summary: `Added taxonomy '${tax.name}' (${tax.terms.length} terms)`
      });
    }

    // Design Tokens
    impacts.push({
      category: 'design',
      action: 'added',
      targetId: 'palette',
      summary: `Applied design color palette (Primary: ${accelerator.design.palette.primary}, Heading: ${accelerator.design.typography.headingFamily})`
    });

    return impacts;
  }
}

