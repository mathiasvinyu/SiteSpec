import { ArchetypeDefinition } from './base.js';

export const ComplexMultiLocationEnterpriseArchetype: ArchetypeDefinition = {
  id: 'enterprise-omnicorp',
  name: 'OmniGlobal Logistics & Industrial Services',
  industry: 'Multi-location Enterprise',
  sector: 'complex',
  discoveryIntent: {
    businessName: 'OmniGlobal Logistics & Industrial Services',
    tagline: 'Multi-modal freight forwarding, localized warehousing, and cold-chain distribution across 45 worldwide hubs',
    coreOfferings: ['Global Air & Ocean Freight', 'Intermodal Drayage', 'Customs Brokerage', 'Cold Chain Warehousing', 'Supply Chain Analytics'],
    targetAudience: ['Global Supply Chain Directors', 'Import/Export Executives', 'Multinational Manufacturers'],
    keyDifferentiators: ['Operations in 18 countries across 45 regional logistics hubs', 'Direct customs integration in US, EU, and APAC']
  },
  sitemap: [
    { path: '/', title: 'OmniGlobal Home', type: 'landing', sections: ['global-tracker-hero', 'hub-network-map', 'freight-solutions', 'esg-sustainability', 'quote-cta'] },
    { path: '/solutions', title: 'Global Freight Solutions', type: 'static', sections: ['intermodal-grid', 'cold-chain-specs', 'customs-compliance'] },
    { path: '/network', title: 'Global Hubs Directory', type: 'dynamic', sections: ['interactive-world-map', 'hub-filter-by-continent', 'customs-port-list'] },
    { path: '/network/americas', title: 'Americas Hub Network', type: 'dynamic', sections: ['chicago-hub', 'dallas-gateway', 'santos-brazil-hub'] },
    { path: '/network/emea', title: 'EMEA Logistics Network', type: 'dynamic', sections: ['rotterdam-port', 'frankfurt-air-cargo', 'dubai-gateway'] },
    { path: '/network/apac', title: 'Asia-Pacific Hubs', type: 'dynamic', sections: ['singapore-hub', 'shanghai-bonded-zone', 'tokyo-air-hub'] },
    { path: '/track', title: 'Shipment Tracking Portal', type: 'dynamic', sections: ['bill-of-lading-search', 'telemetry-dashboard-demo'] },
    { path: '/sustainability', title: 'Net-Zero 2040 Commitment', type: 'static', sections: ['carbon-calculator', 'bio-fuel-fleet', 'reports'] },
    { path: '/investors', title: 'Investor Relations', type: 'dynamic', sections: ['financial-reports', 'sec-filings', 'stock-ticker'] },
    { path: '/governance', title: 'Corporate Compliance & ESG', type: 'static', sections: ['trade-compliance', 'anti-bribery-policy', 'whistleblower-portal'] },
    { path: '/press', title: 'Newsroom & Media', type: 'dynamic', sections: ['press-releases', 'executive-speeches', 'brand-assets'] },
    { path: '/contact', title: 'Global Contact Center', type: 'static', sections: ['regional-office-directory', 'emergency-customs-hotline', 'rfp-form'] }
  ],
  contentTypes: [
    {
      name: 'Regional Logistics Hub',
      slug: 'regional-logistics-hub',
      fields: [
        { name: 'hubName', type: 'text', required: true },
        { name: 'countryCode', type: 'text', required: true },
        { name: 'continent', type: 'enum', required: true },
        { name: 'squareMetersStorage', type: 'number', required: true },
        { name: 'customsBonded', type: 'boolean', required: true },
        { name: 'hubDirector', type: 'text', required: true },
        { name: 'contactEmail', type: 'text', required: true }
      ]
    },
    {
      name: 'Executive Leader',
      slug: 'executive-leader',
      fields: [
        { name: 'fullName', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'regionAssigned', type: 'text', required: true },
        { name: 'boardCommittee', type: 'text', required: false }
      ]
    },
    {
      name: 'ESG Report',
      slug: 'esg-report',
      fields: [
        { name: 'reportingYear', type: 'number', required: true },
        { name: 'emissionsReductionPercent', type: 'number', required: true },
        { name: 'pdfDocumentUrl', type: 'text', required: true }
      ]
    }
  ],
  designTokens: {
    primaryColor: '#002B49',
    secondaryColor: '#FF6200',
    fontFamily: 'Roboto, sans-serif',
    radius: '4px'
  },
  acceleratorKey: 'accelerator-enterprise-conglomerate',
  suggestedRefinement: 'add-location'
};
