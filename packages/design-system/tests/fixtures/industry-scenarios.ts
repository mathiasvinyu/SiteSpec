export interface IndustryScenarioInput {
  industry: string;
  businessName: string;
  targetAudience: string;
  pageTypes: string[];
}

export const INDUSTRY_SCENARIOS: IndustryScenarioInput[] = [
  {
    industry: "accounting",
    businessName: "Sterling & Croft CPAs",
    targetAudience: "Small to mid-sized business owners and high net worth individuals",
    pageTypes: ["Home", "Tax Advisory", "Audit Services", "About Us", "Contact"],
  },
  {
    industry: "legal",
    businessName: "Vanguard Legal Chambers",
    targetAudience: "General counsels, corporate executives, institutional investors",
    pageTypes: ["Home", "Corporate Governance", "Litigation", "Partners", "Contact"],
  },
  {
    industry: "healthcare",
    businessName: "Meadowbrook Dental Clinic",
    targetAudience: "Families, children, and preventative dental care patients",
    pageTypes: ["Home", "Pediatric Dentistry", "Orthodontics", "Patient Portal", "Book Appointment"],
  },
  {
    industry: "agency",
    businessName: "Kinetic Digital Lab",
    targetAudience: "Founders, CMOs, and venture-backed tech brands",
    pageTypes: ["Home", "Selected Works", "Brand Strategy", "Case Studies", "Start a Project"],
  },
  {
    industry: "saas",
    businessName: "CloudScale Observability",
    targetAudience: "DevOps leads, Site Reliability Engineers, CTOs",
    pageTypes: ["Home", "Platform", "Integrations", "Documentation", "Pricing"],
  },
];

