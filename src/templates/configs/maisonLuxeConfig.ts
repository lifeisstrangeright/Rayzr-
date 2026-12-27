import { TemplateContactConfig, TemplatePackageTier } from '../types';

export interface SalonServiceItem {
  id: string;
  name: string;
  category: 'Haircare' | 'Grooming' | 'Skincare' | 'Styling';
  duration: string;
  price: string;
  description: string;
}

export const maisonLuxeConfig = {
  packageTier: 'premium' as TemplatePackageTier,
  isDemo: true,
  brand: {
    name: 'Maison Luxe',
    tagline: 'Thoughtful hair, skin & grooming rituals.',
    subtitle: 'Unisex Atelier Concept',
  },
  palette: {
    ivory: '#FAF6F0',
    surface: '#F1EAE0',
    champagne: '#D9C7A7',
    charcoal: '#191715',
    muted: '#61584E',
    border: 'rgba(25, 23, 21, 0.14)',
  },
  seo: {
    title: 'Maison Luxe — Unisex Salon Demo | Rayzr Digital',
    description: 'Fictional luxury unisex salon website concept built with Rayzr Digital.',
  },
  contact: {
    email: '',
    whatsappNumber: '',
    phoneDisplay: '',
    address: 'Sample Boulevard Suite · Replace with your salon address',
    mapsUrl: '',
    enquiryEndpoint: '',
  } satisfies TemplateContactConfig,
  hours: [
    { day: 'Tuesday – Sunday', time: '10:00 AM – 8:30 PM' },
    { day: 'Monday', time: 'Closed' },
  ],
  images: {
    hero: '/src/assets/images/maison_luxe_salon_1798324258330.jpg',
    ritual: '/src/assets/images/maison_luxe_ritual_1798324702826.jpg',
  },
  gallery: [
    {
      src: '/src/assets/images/maison_luxe_salon_1798324258330.jpg',
      alt: 'Champagne brass arched mirrors and ivory travertine counters inside Maison Luxe',
      caption: 'Styling Atelier · Champagne Brass & Travertine (Concept Image)',
    },
    {
      src: '/src/assets/images/maison_luxe_ritual_1798324702826.jpg',
      alt: 'Botanical amber haircare bottles beside brass combs and warm towel',
      caption: 'Botanical Treatment Rituals (Concept Image)',
    },
  ],
  serviceCategories: ['All', 'Haircare', 'Grooming', 'Skincare', 'Styling'] as const,
  services: [
    {
      id: 'sig-cut',
      name: 'Signature Cut & Finish',
      category: 'Haircare',
      duration: '60 min',
      price: '₹1,400',
      description: 'Personal consultation, relaxing cleanse, precision haircut, and blow-dry finish.',
    },
    {
      id: 'balayage',
      name: 'Lived-In Balayage',
      category: 'Haircare',
      duration: '150–180 min',
      price: '₹5,800+',
      description: 'Custom hand-painted dimension designed to grow out softly with gloss toning.',
    },
    {
      id: 'scalp-spa',
      name: 'Botanical Scalp & Gloss Ritual',
      category: 'Haircare',
      duration: '45 min',
      price: '₹2,600',
      description: 'Gentle exfoliation, warm steam therapy, and shine-enhancing treatment mask.',
    },
    {
      id: 'classic-groom',
      name: 'Tailored Men’s Cut & Hot Towel',
      category: 'Grooming',
      duration: '45 min',
      price: '₹950',
      description: 'Detailed clipper or scissor cut paired with eucalyptus hot-towel finish.',
    },
    {
      id: 'beard-ritual',
      name: 'Beard Sculpt & Oil Conditioning',
      category: 'Grooming',
      duration: '30 min',
      price: '₹650',
      description: 'Balanced linework, steam softening, and soothing botanical beard oil.',
    },
    {
      id: 'hydration-facial',
      name: 'Barrier Calm Facial',
      category: 'Skincare',
      duration: '60 min',
      price: '₹2,800',
      description: 'Non-invasive hydrating cleanse, gentle lymphatic massage, and restorative mask.',
    },
    {
      id: 'glow-ritual',
      name: 'Vitamin Brightening Care',
      category: 'Skincare',
      duration: '50 min',
      price: '₹2,400',
      description: 'Refreshing enzymatic polish and nourishing serum finish for dull skin.',
    },
    {
      id: 'blowout',
      name: 'Soft Movement Blow-Dry',
      category: 'Styling',
      duration: '40 min',
      price: '₹950',
      description: 'Heat-protected bouncy volume or sleek smooth finish for any occasion.',
    },
    {
      id: 'event-style',
      name: 'Occasion Hair Styling',
      category: 'Styling',
      duration: '60 min',
      price: '₹2,200',
      description: 'Modern updos, soft waves, or pinned textures tailored to your outfit.',
    },
  ] satisfies SalonServiceItem[],
  stylists: [
    {
      name: 'Ananya Verma (Demo Profile)',
      role: 'Creative Director',
      experience: 'Haircuts · Lived-In Colour · Bridal Styling',
    },
    {
      name: 'Devansh Mehta (Demo Profile)',
      role: 'Senior Grooming Specialist',
      experience: 'Precision Scissor Work · Beard Architecture',
    },
    {
      name: 'Rhea Kapoor (Demo Profile)',
      role: 'Skin & Ritual Therapist',
      experience: 'Barrier Care · Botanical Scalp Therapies',
    },
  ],
  occasionPackages: [
    {
      title: 'Bridal Consultation & Trial',
      price: '₹4,500',
      duration: '120 min',
      note: 'Adjusted toward full booking where agreed',
      details: 'Includes hair & styling reference mapping, drape considerations, and pre-event timeline.',
    },
    {
      title: 'Wedding Day Complete Styling',
      price: 'Custom Quote',
      duration: 'Half / Full Day',
      note: 'In-salon or venue travel scoped individually',
      details: 'Dedicated senior artist availability with touch-up planning.',
    },
    {
      title: 'Groom & Companion Suite',
      price: '₹3,200',
      duration: '90 min',
      note: 'Pre-event grooming package',
      details: 'Tailored haircut, beard sculpt, calming facial, and styling finish.',
    },
  ],
  membership: {
    name: 'Atelier Care Membership',
    price: '₹1,999 / month',
    description: 'An illustrative salon membership structure demonstrating recurring value without locking clients into unnecessary extras.',
    perks: [
      'One Signature Cut or Grooming session each month',
      '10% off botanical scalp & skincare rituals',
      'Priority weekend appointment requests',
      'Pause or cancel before next billing cycle',
    ],
  },
};
