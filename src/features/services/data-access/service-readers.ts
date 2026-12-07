import { readEndpoint, readMeta } from '../../../lib/static-data';

export type ServiceFamily =
  | 'seo-hub'
  | 'package'
  | 'discipline'
  | 'location'
  | 'standard';

export interface ServiceProfile {
  family: ServiceFamily;
  badge: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  showWranker: boolean;
  storyVariant?: 'technical' | 'local' | 'ecommerce' | 'off-page' | 'on-page';
  trustPoints: string[];
}

export function classifyServiceFamily(slug: string, pagetype?: string): ServiceProfile {
  const s = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (s === 'seo/services') {
    return {
      family: 'seo-hub',
      badge: 'Certified Google Partner · 15+ Years Search Expertise',
      primaryLabel: 'Get a Free SEO Proposal',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'Explore SEO Packages',
      secondaryHref: '/seo/pricing/seo-packages/',
      showWranker: true,
      trustPoints: ['10,000+ Businesses Served', '50+ Countries Globally', '3X Average Client ROI'],
    };
  }
  if (pagetype === 'package' || s.includes('pricing') || s.includes('packages') || s.includes('package')) {
    return {
      family: 'package',
      badge: 'Transparent Pricing · Flexible Monthly Plans',
      primaryLabel: 'Compare Plans & Pricing',
      primaryHref: '#service-pricing',
      secondaryLabel: 'Request Custom Quote',
      secondaryHref: '/get-a-free-quote/',
      showWranker: s.includes('seo') || s.includes('cro'),
      trustPoints: ['No Hidden Fees or Lock-In', 'Dedicated Account Strategist', 'Live Monthly Reporting'],
    };
  }
  if (s.includes('technical-seo') || s.includes('speed-optimization') || s.includes('seo-audit')) {
    return {
      family: 'discipline',
      badge: 'Technical SEO & Core Web Vitals Engineering',
      primaryLabel: 'Request Technical Audit',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'Try Free SEO Analyzer',
      secondaryHref: '/seo-tools/website-seo-analyzer/',
      showWranker: true,
      storyVariant: 'technical',
      trustPoints: ['Crawlability & Indexation Fixes', 'Core Web Vitals (LCP / INP / CLS)', 'Schema & Architecture Optimization'],
    };
  }
  if (s.includes('local-seo') || s.includes('gmb-management')) {
    return {
      family: 'discipline',
      badge: 'Local Search & Google Business Profile Specialists',
      primaryLabel: 'Grow Local Visibility',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'View Local SEO Plans',
      secondaryHref: '/seo/pricing/local-seo-packages/',
      showWranker: true,
      storyVariant: 'local',
      trustPoints: ['Google Maps & Local Pack Growth', 'Verified Citation Management', 'Multi-Location Ready'],
    };
  }
  if (s.includes('ecommerce')) {
    return {
      family: 'discipline',
      badge: 'E-Commerce SEO · Revenue & Product Discovery',
      primaryLabel: 'Scale Organic Revenue',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'Explore Case Studies',
      secondaryHref: '/case-studies/',
      showWranker: true,
      storyVariant: 'ecommerce',
      trustPoints: ['Category & Product Page SEO', 'Merchant & Schema Alignment', '250%+ Proven Traffic Growth'],
    };
  }
  if (s.includes('link-building') || s.includes('guest-posting') || s.includes('off-page')) {
    return {
      family: 'discipline',
      badge: 'Ethical White-Hat Link Building & Digital PR',
      primaryLabel: 'Build Domain Authority',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'View SEO Plans',
      secondaryHref: '/seo/pricing/seo-packages/',
      showWranker: true,
      storyVariant: 'off-page',
      trustPoints: ['100% Manual Editorial Outreach', 'High-Authority Niche Placements', 'Transparent Live Link Tracking'],
    };
  }
  if (s.includes('on-page')) {
    return {
      family: 'discipline',
      badge: 'Search Intent & On-Page Architecture',
      primaryLabel: 'Optimize Your Pages',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'View SEO Plans',
      secondaryHref: '/seo/pricing/seo-packages/',
      showWranker: true,
      storyVariant: 'on-page',
      trustPoints: ['Intent-Driven Content & Meta', 'Semantic Heading Hierarchy', 'Strategic Internal Linking'],
    };
  }
  if (s.startsWith('seo/company') || s.startsWith('seo/services/')) {
    return {
      family: 'location',
      badge: 'Certified Google Partner · Regional & Specialized SEO',
      primaryLabel: 'Get a Free Proposal',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'Explore SEO Packages',
      secondaryHref: '/seo/pricing/seo-packages/',
      showWranker: true,
      trustPoints: ['10,000+ Businesses Served', '50+ Countries Globally', '3X Average Client ROI'],
    };
  }
  if (s.includes('sem') || s.includes('google-ads') || s.includes('performance-marketing')) {
    return {
      family: 'standard',
      badge: 'Certified Google Partner · Paid Search & ROI',
      primaryLabel: 'Get a Free PPC Audit',
      primaryHref: '#service-proposal-form',
      secondaryLabel: 'View PPC Packages',
      secondaryHref: '/sem/packages/',
      showWranker: false,
      trustPoints: ['$100M+ Ad Spend Managed', 'Lower CPA & Higher ROAS', 'Conversion Tracking & CRO'],
    };
  }
  return {
    family: 'standard',
    badge: 'Certified Google Partner · 15+ Years Expertise',
    primaryLabel: 'Get a Free Proposal',
    primaryHref: '#service-proposal-form',
    secondaryLabel: 'Explore Packages',
    secondaryHref: '/seo/pricing/seo-packages/',
    showWranker: s.includes('seo'),
    trustPoints: ['10,000+ Businesses Served', '50+ Countries Globally', '3X Average Client ROI'],
  };
}

export function getServiceBySlug(slug: string) {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  const raw = readEndpoint<Record<string, any>>(`service-package/${clean}/`);
  if (!raw) return null;

  const data = raw.data ?? raw;
  const pagetype = raw.pagetype ?? 'service';
  const profile = classifyServiceFamily(clean, pagetype);
  const meta = readMeta(clean);
  const clutch = readEndpoint<Record<string, any>>('clutch/');
  const quicklinks = readEndpoint<Record<string, any>>(`quick-link/slug/?slug=${clean}/`) ??
    readEndpoint<Record<string, any>>(`quick-link/${clean}/`);

  const isCompany = clean.includes('seo/company');
  const isServicesOrCompany = isCompany || clean.includes('seo/services');
  const locationPart = clean.split('/').pop();
  const locationData = isServicesOrCompany && locationPart
    ? readEndpoint<Record<string, any>>(`location/seo-${isCompany ? 'company' : 'services'}-${locationPart}/`)
    : null;
  const locationsRaw = ['seo/company', 'seo/services'].includes(clean)
    ? readEndpoint<Record<string, any>>('location/seo-company/')
    : null;

  return {
    slug: clean,
    pagetype,
    profile,
    data,
    meta,
    clutch,
    quicklinks,
    locationData,
    locations: Array.isArray(locationsRaw?.data) ? locationsRaw.data : [],
  };
}

export function getIndustryListing() {
  return {
    data: readEndpoint<Record<string, any>>('seo-industry/'),
    quicklinks: readEndpoint<Record<string, any>>('quick-link/seo-by-industry/'),
    meta: readMeta('seo-by-industry'),
  };
}

export function getIndustryBySlug(id: string) {
  const clean = id.replace(/^\/+|\/+$/g, '');
  const raw = readEndpoint<any>(`seo-industry/${clean}/`);
  if (!raw) return null;
  const record = Array.isArray(raw) ? raw[0] : raw;
  return {
    id: clean,
    data: record,
    meta: readMeta(`seo-by-industry/${clean}`),
  };
}
