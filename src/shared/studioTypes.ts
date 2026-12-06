export type ServiceCategoryKey =
  | 'ai-ugc-advertising'
  | 'website-development'
  | 'social-media-growth'
  | 'all-in-one-packages';

export interface ServiceOffering {
  id: string;
  categoryKey: ServiceCategoryKey;
  subGroup: string;
  name: string;
  priceDisplay: string;
  priceNumeric: number;
  unit: string;
  description: string;
  regularValueDisplay?: string;
  savingsDisplay?: string;
  renewalNote?: string;
  badgeText?: string;
  features: string[];
  enabled: boolean;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string;
  projectUrl?: string;
  featuredOnHome?: boolean;
  hideFromAll?: boolean;
  createdAt: string;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  roleOrCompany: string;
  quote: string;
  projectType: string;
  isSamplePlaceholder: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SiteContent {
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  trustHeadline: string;
  finalCtaHeadline: string;
  finalCtaText: string;
  finalCtaButton: string;
  servicesClosingText: string;
  aboutHeadline: string;
  founderName: string;
  founderIntro: string;
  founderPortraitUrl: string;
  aboutMeText: string;
  aboutVisionText: string;
  aboutWhatIDoText: string;
  aboutApproachText: string;
  contactHeadline: string;
  contactSubheadline: string;
  termsAndConditions: string[];
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  email: string;
  whatsappDisplay: string;
  whatsappInternational: string;
  facebookUrl: string;
  footerCopyright: string;
  currencySymbol: string;
}

export interface StudioPublicState {
  siteContent: SiteContent;
  settings: SiteSettings;
  services: ServiceOffering[];
  portfolioCategories: string[];
  portfolioItems: PortfolioItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export interface StudioDatabaseState extends StudioPublicState {
  adminAuth: {
    passwordHash?: string;
    passwordSalt?: string;
  };
}
