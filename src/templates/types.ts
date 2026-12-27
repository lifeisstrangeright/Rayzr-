export type TemplatePackageTier = 'basic' | 'professional' | 'premium';

export interface TemplateContactConfig {
  email: string;
  whatsappNumber: string; // Digits with country code, e.g., "919876543210"
  phoneDisplay: string;
  address: string;
  mapsUrl: string;
  enquiryEndpoint: string;
}

export interface SharedDemoProps {
  onBackToAgency: () => void;
  onGetSimilar: () => void;
}

export function buildTemplateWhatsAppUrl(number: string, message: string): string | null {
  const digits = number.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
