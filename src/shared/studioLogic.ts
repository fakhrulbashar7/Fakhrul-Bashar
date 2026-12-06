import {
  PortfolioItem,
  ServiceCategoryKey,
  ServiceOffering,
} from './studioTypes';

export interface ContactFormInput {
  fullName: string;
  email: string;
  brandName: string;
  whatsappNumber: string;
  servicesInterested: string[];
  budgetRange: string;
  projectDescription: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactInquiry(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!input.email || !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.whatsappNumber || input.whatsappNumber.replace(/\D/g, '').length < 8) {
    errors.whatsappNumber = 'Please enter a valid WhatsApp or phone number.';
  }

  if (!Array.isArray(input.servicesInterested) || input.servicesInterested.length === 0) {
    errors.servicesInterested = 'Please select at least one service you are interested in.';
  }

  if (!input.budgetRange || input.budgetRange.trim().length === 0) {
    errors.budgetRange = 'Please select an estimated budget range.';
  }

  if (!input.projectDescription || input.projectDescription.trim().length < 10) {
    errors.projectDescription = 'Please describe your project in at least 10 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatContactMessageSummary(input: ContactFormInput): string {
  return [
    'Hello Bashar AI Studio, I would like to discuss a project:',
    `Name: ${input.fullName.trim()}`,
    input.brandName.trim() ? `Business/Brand: ${input.brandName.trim()}` : null,
    `Email: ${input.email.trim()}`,
    `WhatsApp: ${input.whatsappNumber.trim()}`,
    `Services: ${input.servicesInterested.join(', ')}`,
    `Budget: ${input.budgetRange}`,
    `Project Details: ${input.projectDescription.trim()}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppInquiryUrl(
  internationalPhone: string,
  input: ContactFormInput
): string {
  const digits = internationalPhone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(
    formatContactMessageSummary(input)
  )}`;
}

export function filterPortfolioItems(
  items: PortfolioItem[],
  category: string
): PortfolioItem[] {
  if (!category || category === 'All') {
    return items.filter((item) => !item.hideFromAll);
  }
  return items.filter((item) => item.category === category);
}

export function getServicesByCategory(
  services: ServiceOffering[],
  categoryKey: ServiceCategoryKey,
  includeDisabled = false
): ServiceOffering[] {
  return services.filter(
    (svc) => svc.categoryKey === categoryKey && (includeDisabled || svc.enabled)
  );
}

export function sanitizeExternalUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function formatBdtAmount(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}
