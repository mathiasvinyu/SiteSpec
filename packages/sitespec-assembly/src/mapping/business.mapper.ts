import type { BusinessProfile } from '@sitespec/business-discovery';
import type { ProvenanceTracker } from '../provenance/provenance-tracker.js';

export function mapBusinessProfile(profile: any, tracker?: ProvenanceTracker) {
  const profileId = profile.id || profile.metadata?.id || 'business-profile';
  if (tracker) {
    tracker.record('site', 'business', profileId);
    tracker.record('business', 'business', profileId);
  }

  const overview = profile.overview || {};
  const name = overview.name || 'SiteSpec Project';
  const siteId = `site-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const audiences: any[] = [];
  if (profile.audience?.primaryPersona) {
    audiences.push({
      id: 'primary-audience',
      name: profile.audience.primaryPersona.name,
      needs: profile.audience.primaryPersona.painPoints?.length
        ? profile.audience.primaryPersona.painPoints
        : ['Core solutions and expertise'],
    });
  } else if (overview.targetAudiences?.length) {
    for (const aud of overview.targetAudiences) {
      audiences.push({
        id: aud.id || `aud-${aud.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        name: aud.name,
        needs: aud.painPoints?.length ? aud.painPoints : ['General information'],
      });
    }
  }

  if (audiences.length === 0) {
    audiences.push({
      id: 'general-public',
      name: 'General Public',
      needs: ['Information and consultation'],
    });
  }

  const primaryLocale = profile.locations?.primaryLocale || profile.operationalContext?.languages?.primary || 'en-GB';
  const locales = {
    default: primaryLocale,
    supported: [primaryLocale],
  };

  const seo = {
    titleTemplate: `{page.title} | ${name}`,
    defaultDescription: overview.tagline || overview.summary || overview.missionStatement || name,
    robotsDefault: {
      index: true,
      follow: true,
    },
    structuredDataTypes: ['Organization', 'WebSite'],
  };

  const compliance = {
    cookieConsentRequired: true,
    accessibilityTarget: 'WCAG-2.1-AA' as const,
  };

  const site = {
    id: siteId,
    name,
    tagline: overview.tagline || name,
    primaryDomain: `https://www.${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example.com`,
    locales,
    audiences,
    seo,
    compliance,
  };

  const primaryEmail = `contact@${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.example.com`;

  const business = {
    legalName: `${name} Ltd`,
    brandName: name,
    industry: overview.industry || 'Professional Services',
    summary: overview.summary || overview.missionStatement || overview.tagline || name,
    valueProposition: profile.positioning?.primaryDifferentiator || overview.tagline || name,
    brandVoice: {
      tone: profile.positioning?.toneOfVoice?.length
        ? profile.positioning.toneOfVoice
        : ['authoritative', 'reliable'],
      styleGuidelines: [
        profile.positioning?.coreMessage || 'Clear and concise professional tone.',
      ],
    },
    contacts: {
      primaryEmail,
      primaryPhone: '+1-555-0100',
    },
  };

  return { site, business };
}
