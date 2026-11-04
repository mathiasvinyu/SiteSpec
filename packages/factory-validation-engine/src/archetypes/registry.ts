import { ArchetypeDefinition } from './base.js';
import { AccountingFirmArchetype, LawFirmArchetype, ConsultingFirmArchetype } from './professional-services.js';
import { VeterinaryPracticeArchetype, ConstructionCompanyArchetype, MedicalPracticeArchetype } from './local-business.js';
import { SaaSProductArchetype, MarketingAgencyArchetype, OnlineCourseArchetype } from './digital.js';
import { ComplexMultiLocationEnterpriseArchetype } from './complex-enterprise.js';

export class ArchetypeRegistry {
  private static archetypes: Map<string, ArchetypeDefinition> = new Map([
    // Professional Services
    [AccountingFirmArchetype.id, AccountingFirmArchetype],
    [LawFirmArchetype.id, LawFirmArchetype],
    [ConsultingFirmArchetype.id, ConsultingFirmArchetype],
    // Local Business
    [VeterinaryPracticeArchetype.id, VeterinaryPracticeArchetype],
    [ConstructionCompanyArchetype.id, ConstructionCompanyArchetype],
    [MedicalPracticeArchetype.id, MedicalPracticeArchetype],
    // Digital
    [SaaSProductArchetype.id, SaaSProductArchetype],
    [MarketingAgencyArchetype.id, MarketingAgencyArchetype],
    [OnlineCourseArchetype.id, OnlineCourseArchetype],
    // Complex
    [ComplexMultiLocationEnterpriseArchetype.id, ComplexMultiLocationEnterpriseArchetype]
  ]);

  public static getArchetype(id: string): ArchetypeDefinition | undefined {
    return this.archetypes.get(id);
  }

  public static getAllArchetypes(): ArchetypeDefinition[] {
    return Array.from(this.archetypes.values());
  }

  public static getBySector(sector: string): ArchetypeDefinition[] {
    return this.getAllArchetypes().filter(a => a.sector === sector);
  }
}
