import type { StarterKit } from '../types.js';
import { getBlockSampleData } from '../catalog.js';

export const professionalServicesStarterKit: StarterKit = {
  id: 'professional-services',
  name: 'Professional Services & Advisory',
  description: 'Authoritative, editorial blueprint tailored for legal practices, management consultancies, architecture firms, and financial advisors.',
  industry: 'Professional Services / Legal / Advisory',
  tags: ['consulting', 'legal', 'finance', 'agency', 'advisory', 'architecture'],
  tokens: {
    colors: {
      primary: '#0f172a',
      secondary: '#334155',
      background: '#f8fafc',
      text: '#1e293b',
      accent: '#d97706',
    },
    fonts: {
      heading: 'Merriweather, Georgia, serif',
      body: 'Inter, sans-serif',
    },
  },
  navigation: {
    header: [
      { label: 'Practice Areas', href: '/services' },
      { label: 'Methodology', href: '/process' },
      { label: 'Leadership', href: '/team' },
      { label: 'Contact', href: '/contact' },
    ],
    footer: [
      { label: 'Client Disclosures', href: '/disclosures' },
      { label: 'Regulatory Compliance', href: '/compliance' },
      { label: 'Privacy', href: '/privacy' },
    ],
  },
  pages: [
    {
      title: 'Homepage',
      slug: 'home',
      description: 'Authority homepage establishing deep industry trust, leadership presence, and clear consultation callouts.',
      blocks: [
        {
          id: 'blk-prof-hero',
          blockType: 'hero',
          variant: 'split',
          badge: '🏛️ Trusted Enterprise Counsel',
          heading: 'Strategic Advisory for High-Stakes Transformation',
          subheading: 'We partner with global boards, venture funds, and executive teams to solve complex structural challenges.',
          ctaText: 'Schedule Executive Discovery',
          ctaUrl: '/contact',
          secondaryCtaText: 'Review Practice Areas',
          secondaryCtaUrl: '/services',
        },
        getBlockSampleData('social-proof', 'stats')!,
        getBlockSampleData('features', 'grid')!,
        getBlockSampleData('testimonials', 'grid')!,
        getBlockSampleData('process', 'steps')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Practice Areas',
      slug: 'services',
      description: 'Overview of legal, financial, and strategic disciplines.',
      blocks: [
        {
          id: 'blk-serv-hero',
          blockType: 'hero',
          variant: 'centered',
          heading: 'Our Specialized Practice Areas',
          subheading: 'Precision advisory services tailored to volatile market environments.',
        },
        getBlockSampleData('features', 'grid')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Our Methodology',
      slug: 'process',
      description: 'Rigorous diagnostic and execution framework.',
      blocks: [
        getBlockSampleData('process', 'steps')!,
        getBlockSampleData('rich-text', 'prose')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Client Discovery & Contact',
      slug: 'contact',
      description: 'Consultation scheduling and office locations.',
      blocks: [
        getBlockSampleData('team', 'grid')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
  ],
};
