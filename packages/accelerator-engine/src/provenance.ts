export interface ProvenanceRecord {
  sourceAcceleratorId: string;
  sourceVersion: string;
  composedAt: string;
  overrideApplied?: boolean;
}

export function tagProvenance<T extends object>(
  item: T,
  sourceAcceleratorId: string,
  sourceVersion: string,
  overrideApplied = false
): T & { _provenance: ProvenanceRecord } {
  return {
    ...item,
    _provenance: {
      sourceAcceleratorId,
      sourceVersion,
      composedAt: new Date().toISOString(),
      overrideApplied
    }
  };
}

