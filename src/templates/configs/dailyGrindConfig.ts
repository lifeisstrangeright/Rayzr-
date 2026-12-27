import { TemplateContactConfig, TemplatePackageTier } from '../types';

export interface CafeMenuItem {
  id: string;
  name: string;
  category: 'Coffee' | 'Cold Beverages' | 'Food & Bakery';
  price: number;
  size: string;
  notes: string;
  description: string;
  seasonal?: boolean;
}

export const dailyGrindConfig = {
  packageTier: 'premium' as TemplatePackageTier,
  isDemo: true,
  brand: {
    name: 'The Daily Grind',
    tagline: 'Single-estate roasts poured with patience.',
    subtitle: 'Speciality Coffee & Bakehouse Concept',
  },
  palette: {
    bg: '#F6F0E4',
    forest: '#10241C',
    forestSoft: '#19352A',
    cream: '#F6F0E4',
    brown: '#5C3B28',
    text: '#161B18',
    muted: '#536058',
    border: 'rgba(16, 36, 28, 0.14)',
  },
  seo: {
    title: 'The Daily Grind — Speciality Café Demo | Rayzr Digital',
    description: 'Fictional speciality café website concept demonstrating Rayzr Digital template design and interactive menu capabilities.',
  },
  contact: {
    email: '',
    whatsappNumber: '',
    phoneDisplay: '',
    address: 'Sample High Street · Replace with your café address',
    mapsUrl: '',
    enquiryEndpoint: '',
  } satisfies TemplateContactConfig,
  brewCrmIntegration: {
    enabled: false,
    statusLabel: 'Optional BrewCRM Integration · Not Connected',
    note: 'This template includes clean configuration hooks for café loyalty and operations tools. No production BrewCRM connection is active in this demonstration.',
  },
  socialLinks: [{ label: 'Instagram', url: '' }],
  hours: [
    { day: 'Monday – Friday', time: '7:30 AM – 9:00 PM' },
    { day: 'Saturday – Sunday', time: '8:00 AM – 10:30 PM' },
  ],
  images: {
    hero: '/src/assets/images/daily_grind_cafe_1798324257247.jpg',
    pourover: '/src/assets/images/daily_grind_pourover_1798324700536.jpg',
    espressoBar: '/src/assets/images/brewcrm_espresso_bar_1798324258900.jpg',
  },
  gallery: [
    {
      src: '/src/assets/images/daily_grind_cafe_1798324257247.jpg',
      alt: 'Forest green fluted wall panels and ceramic latte at The Daily Grind',
      caption: 'Morning Light at the Espresso Bar (Concept Image)',
    },
    {
      src: '/src/assets/images/daily_grind_pourover_1798324700536.jpg',
      alt: 'Gooseneck kettle pouring hot water into ceramic pour-over dripper',
      caption: 'Hand-Poured Single-Estate Filter (Concept Image)',
    },
    {
      src: '/src/assets/images/brewcrm_espresso_bar_1798324258900.jpg',
      alt: 'Matte black espresso machine and coffee beans on travertine stone',
      caption: 'Golden Hour Counter Setup (Concept Image)',
    },
  ],
  storySequence: [
    {
      step: '01',
      stage: 'Beans',
      title: 'High-altitude harvests.',
      body: 'Seasonal lots inspired by Indian estates in Chikmagalur and Coorg, roasted gently to protect natural sweetness.',
    },
    {
      step: '02',
      stage: 'Brewing',
      title: 'Measured water & temperature.',
      body: 'Hand-poured filter rituals alongside dialled-in espresso shots brewed fresh for every cup.',
    },
    {
      step: '03',
      stage: 'The Cup',
      title: 'Balanced clarity & texture.',
      body: 'Clean tasting notes from dark cocoa and roasted almond to bright citrus aromatics.',
    },
    {
      step: '04',
      stage: 'The Space',
      title: 'Unhurried mornings.',
      body: 'A calm forest-green and cream room designed for quick counter pours, slow reading, and weekend cuppings.',
    },
  ],
  menuCategories: ['All', 'Coffee', 'Cold Beverages', 'Food & Bakery'] as const,
  menu: [
    {
      id: 'pourover',
      name: 'Chikmagalur Washed Pour-Over',
      category: 'Coffee',
      price: 240,
      size: '250 ml',
      notes: 'Orange peel · Dark cocoa · Sweet finish',
      description: 'Slow hand-poured filter coffee highlighting clean estate aromatics.',
    },
    {
      id: 'cortado',
      name: 'Brown Sugar Cortado',
      category: 'Coffee',
      price: 220,
      size: '120 ml',
      notes: 'Caramelized sugar · Velvety milk',
      description: 'Equal parts double ristretto and silky microfoam with demerara warmth.',
    },
    {
      id: 'flatwhite',
      name: 'House Flat White',
      category: 'Coffee',
      price: 230,
      size: '180 ml',
      notes: 'Toasted hazelnut · Milk chocolate',
      description: 'Double espresso shot poured tight with thin glossy steamed milk.',
    },
    {
      id: 'cardamom-cb',
      name: 'Cardamom Cold Brew',
      category: 'Cold Beverages',
      price: 260,
      size: '300 ml',
      notes: '16-hour steep · Cracked green cardamom',
      description: 'Smooth immersion cold brew lightly spiced for warm afternoons.',
      seasonal: true,
    },
    {
      id: 'orange-tonic',
      name: 'Espresso Orange Tonic',
      category: 'Cold Beverages',
      price: 280,
      size: '280 ml',
      notes: 'Crisp tonic · Fresh citrus zest',
      description: 'Bright chilled espresso layered over tonic water and expressed orange oil.',
      seasonal: true,
    },
    {
      id: 'matcha',
      name: 'Iced Ceremonial Matcha',
      category: 'Cold Beverages',
      price: 290,
      size: '280 ml',
      notes: 'Earthy umami · Silky oat or dairy',
      description: 'Hand-whisked matcha served over clear ice with lightly sweetened milk.',
    },
    {
      id: 'croissant',
      name: 'Almond Butter Croissant',
      category: 'Food & Bakery',
      price: 210,
      size: 'Single Bake',
      notes: 'Flaky laminated pastry · Toasted almond',
      description: 'Twice-baked croissant filled with lightly roasted almond frangipane.',
    },
    {
      id: 'tartine',
      name: 'Avocado & Chilli Sourdough',
      category: 'Food & Bakery',
      price: 340,
      size: '2 Slices',
      notes: 'Lime · Pickled shallot · Micro herbs',
      description: 'Country sourdough toast topped with smashed avocado and toasted seeds.',
    },
    {
      id: 'tiramisu',
      name: 'Espresso Bean Tiramisu Jar',
      category: 'Food & Bakery',
      price: 310,
      size: 'Dessert Cup',
      notes: 'Mascarpone · House espresso soak',
      description: 'Layered sponge soaked in freshly pulled house blend espresso.',
      seasonal: true,
    },
  ] satisfies CafeMenuItem[],
  eventsAndOffers: [
    {
      title: 'Saturday Morning Cupping',
      schedule: 'Every Saturday · 10:00 AM',
      detail: 'Guided tasting of two seasonal single-estate harvests. Small group seating.',
    },
    {
      title: 'Weekday Morning Pair',
      schedule: 'Mon – Fri · Until 11:00 AM',
      detail: 'Pair any espresso beverage with a freshly baked croissant at a bundle price.',
    },
    {
      title: 'Bean Refill Discount',
      schedule: 'All Days',
      detail: 'Bring back your clean coffee jar or tin for a discount on whole-bean packs.',
    },
  ],
  loyaltyTiers: [
    { stamps: '5 Cups', reward: 'Complimentary filter pour or pastry upgrade' },
    { stamps: '10 Cups', reward: 'Any signature espresso or cold brew on the house' },
    { stamps: 'Monthly Bag', reward: 'Early tasting access to limited seasonal micro-lots' },
  ],
};
