export interface ProvenanceRecord {
  sourceBlueprint: 'business' | 'architecture' | 'content' | 'design';
  sourceId: string;
  synthesizedAt: string;
}

export class ProvenanceTracker {
  private records: Map<string, ProvenanceRecord> = new Map();

  record(path: string, sourceBlueprint: 'business' | 'architecture' | 'content' | 'design', sourceId: string): void {
    this.records.set(path, {
      sourceBlueprint,
      sourceId,
      synthesizedAt: new Date().toISOString(),
    });
  }

  get(path: string): ProvenanceRecord | undefined {
    return this.records.get(path);
  }

  getAll(): Record<string, ProvenanceRecord> {
    const result: Record<string, ProvenanceRecord> = {};
    for (const [key, value] of this.records.entries()) {
      result[key] = value;
    }
    return result;
  }

  getSummary(): Record<string, { source: string; count: number }> {
    const counts: Record<string, number> = {
      business: 0,
      architecture: 0,
      content: 0,
      design: 0,
    };

    for (const rec of this.records.values()) {
      counts[rec.sourceBlueprint] = (counts[rec.sourceBlueprint] || 0) + 1;
    }

    return {
      business: { source: 'Business Profile', count: counts.business },
      architecture: { source: 'Architecture Blueprint', count: counts.architecture },
      content: { source: 'Content Model Blueprint', count: counts.content },
      design: { source: 'Design System Blueprint', count: counts.design },
    };
  }
}

