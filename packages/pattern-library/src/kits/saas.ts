import type { StarterKit } from '../types.js';
import { getBlockSampleData } from '../catalog.js';

export const b2bSaasStarterKit: StarterKit = {
  id: 'b2b-saas',
  name: 'B2B SaaS & Tech Venture',
  description: 'High-conversion, modern website kit designed for developer platforms, AI tools, and enterprise cloud software.',
  industry: 'Software / Technology',
  tags: ['saas', 'b2b', 'tech', 'software', 'cloud', 'developer-tools'],
  tokens: {
    colors: {
      primary: '#4f46e5',
      secondary: '#06b6d4',
      background: '#ffffff',
      text: '#0f172a',
      accent: '#f43f5e',
    },
    fonts: {
      heading: 'Plus Jakarta Sans, sans-serif',
      body: 'Inter, sans-serif',
    },
  },
  navigation: {
    header: [
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Company', href: '/about' },
      { label: 'Documentation', href: '/docs' },
    ],
    footer: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Security', href: '/security' },
      { label: 'Status', href: '/status' },
    ],
  },
  pages: [
    {
      title: 'Homepage',
      slug: 'home',
      description: 'High-impact landing page featuring split-screen hero, bento feature grid, social proof, and pricing overview.',
      blocks: [
        getBlockSampleData('hero', 'split')!,
        getBlockSampleData('social-proof', 'stats')!,
        getBlockSampleData('features', 'grid')!,
        getBlockSampleData('testimonials', 'grid')!,
        getBlockSampleData('pricing', 'cards')!,
        getBlockSampleData('faq', 'accordion')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Features Deep Dive',
      slug: 'features',
      description: 'Comprehensive capability overview with architectural diagrams and workflow steps.',
      blocks: [
        {
          id: 'blk-feat-hero',
          blockType: 'hero',
          variant: 'centered',
          badge: '⚡ Extreme Capabilities',
          heading: 'Engineered for Sub-Second Performance',
          subheading: 'Discover how SiteSpec empowers engineering teams to ship resilient web applications with zero runtime penalty.',
        },
        getBlockSampleData('features', 'grid')!,
        getBlockSampleData('process', 'steps')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Transparent Pricing',
      slug: 'pricing',
      description: 'Detailed tiers and interactive subscription plans.',
      blocks: [
        getBlockSampleData('pricing', 'cards')!,
        getBlockSampleData('faq', 'accordion')!,
        getBlockSampleData('cta', 'banner')!,
      ],
    },
    {
      title: 'Company & Mission',
      slug: 'about',
      description: 'Our origin story, leadership, and engineering principles.',
      blocks: [
        getBlockSampleData('rich-text', 'prose')!,
        getBlockSampleData('team', 'grid')!,
        getBlockSampleData('social-proof', 'stats')!,
      ],
    },
  ],
};
