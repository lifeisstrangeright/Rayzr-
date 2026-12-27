export type IndustryId = 'restaurants' | 'cafes' | 'gyms' | 'salons';
export type PackageId = 'basic' | 'professional' | 'premium';

export interface SiteContactConfig {
  /** Real agency email address (leave blank until configured) */
  email: string;
  /** WhatsApp number in international digits only, e.g., "919876543210" */
  whatsappNumber: string;
  /** Optional formatted display number shown in contact/footer */
  phoneDisplay: string;
  /** Optional HTTPS form submission endpoint (Formspree, Cloudflare Worker, Supabase Edge Function, etc.) */
  enquiryEndpoint: string;
  location: string;
}

export interface IndustryShowcaseItem {
  id: IndustryId;
  name: string;
  conceptName: string;
  headline: string;
  subcopy: string;
  theme: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentText: string;
    border: string;
  };
  image: string;
  imageAlt: string;
  features: string[];
  ctaLabel: string;
  previewTabs: {
    id: string;
    label: string;
    heading: string;
    items: { name: string; meta: string; detail: string }[];
  }[];
  previewActionLabel: string;
}

export interface PortfolioProject {
  id: string;
  industry: IndustryId | 'software';
  title: string;
  subtitle: string;
  statusLabel: string;
  isConcept: boolean;
  demoUrl: string; // Leave empty when no external live URL exists
  image: string;
  imageAlt: string;
  description: string;
  highlights: string[];
  palette: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    border: string;
  };
  previewSections: {
    heroTag: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaLabel: string;
    itemsTitle: string;
    items: { title: string; meta: string; price?: string }[];
  };
}

export interface PricingPackage {
  id: PackageId;
  name: string;
  price: number;
  priceFormatted: string;
  billingNote: string;
  tagline: string;
  recommended: boolean;
  pagesIncluded: number;
  revisions: string;
  features: string[];
  ctaLabel: string;
}

export const siteConfig = {
  brand: {
    name: 'Rayzr Digital',
    tagline: 'Design Beyond Ordinary.',
    founder: 'Sankalpa Chattopadhyay',
    region: 'India',
    startingPrice: '₹2,999',
  },

  /**
   * Configure your real contact details and optional backend form endpoint here.
   * No placeholder phone numbers or fake emails are used by default.
   */
  contact: {
    email: '',
    whatsappNumber: '',
    phoneDisplay: '',
    enquiryEndpoint: '',
    location: 'India',
  } satisfies SiteContactConfig,

  socialLinks: [
    { label: 'Instagram', url: '' },
    { label: 'LinkedIn', url: '' },
    { label: 'X', url: '' },
  ],

  navLinks: [
    { label: 'Industries', href: '#industries' },
    { label: 'Work', href: '#work' },
    { label: 'Services', href: '#services' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],

  hero: {
    headline: 'Your Business Deserves More Than an Ordinary Website.',
    supportingText:
      'We build stunning, high-performance websites that help restaurants, cafés, gyms and salons turn visitors into customers.',
    priceNote: 'Websites starting at ₹2,999',
    primaryCta: 'Get Your Website',
    secondaryCta: 'Explore Our Work',
  },

  industries: [
    {
      id: 'restaurants',
      name: 'Restaurants',
      conceptName: 'Ember & Oak',
      headline: 'Turn Hungry Visitors Into Loyal Diners.',
      subcopy:
        'Moody dark editorial storytelling paired with clear interactive menus, table reservation enquiries, WhatsApp ordering flows, and high-resolution dining galleries.',
      theme: {
        bg: '#0C0A09',
        surface: '#161311',
        text: '#F5EFE7',
        muted: '#B6ACA0',
        accent: '#D4A373',
        accentText: '#140F0B',
        border: 'rgba(245, 239, 231, 0.12)',
      },
      image: '/src/assets/images/ember_oak_restaurant_1798324255283.jpg',
      imageAlt: 'Candlelit wood-fired fine dining table inside Ember & Oak concept restaurant',
      features: [
        'Luxury dark editorial design',
        'Cinematic food photography',
        'Interactive menus',
        'Reservation enquiries',
        'WhatsApp ordering',
        'Restaurant galleries',
      ],
      ctaLabel: 'Build a Restaurant Website',
      previewActionLabel: 'Reserve a Table',
      previewTabs: [
        {
          id: 'tasting',
          label: 'Evening Menu',
          heading: 'From the Wood Fire',
          items: [
            { name: 'Charred Heirloom Beetroot', meta: '₹540', detail: 'Whipped mascarpone, smoked walnut oil, thyme ash' },
            { name: 'Coal-Roasted Tiger Prawns', meta: '₹890', detail: 'Burnt garlic butter, lemon confit, sourdough crumb' },
            { name: 'Slow-Braised Lamb Shank', meta: '₹1,240', detail: 'Black pepper jus, charred scallion mash, rosemary' },
          ],
        },
        {
          id: 'reserve',
          label: 'Reservations',
          heading: 'Table Enquiries',
          items: [
            { name: 'Dinner Seating', meta: '6:30 PM – 11:00 PM', detail: 'Main dining room & intimate chef counter' },
            { name: 'Private Dining Table', meta: '8–14 Guests', detail: 'Custom tasting course coordinated via WhatsApp' },
            { name: 'Weekend Lunch', meta: '12:30 PM – 3:30 PM', detail: 'Small plates and wood-fired flatbreads' },
          ],
        },
      ],
    },
    {
      id: 'cafes',
      name: 'Cafés',
      conceptName: 'The Daily Grind',
      headline: 'Brew a Better Digital Experience.',
      subcopy:
        'Warm cream and deep forest-green aesthetics tailored for speciality coffee shops—combining digital menus, seasonal drops, event listings, loyalty highlights, and optional BrewCRM integration.',
      theme: {
        bg: '#10211A',
        surface: '#172E25',
        text: '#F4EFE4',
        muted: '#B5C5BC',
        accent: '#E2D4B7',
        accentText: '#10211A',
        border: 'rgba(244, 239, 228, 0.14)',
      },
      image: '/src/assets/images/daily_grind_cafe_1798324257247.jpg',
      imageAlt: 'Forest green fluted café bar and marble counter with ceramic latte cup',
      features: [
        'Forest green and cream aesthetic',
        'Animated coffee visuals',
        'Digital menus',
        'Offers and events',
        'Customer loyalty highlights',
        'Optional BrewCRM integration',
      ],
      ctaLabel: 'Build a Café Website',
      previewActionLabel: 'View Seasonal Menu',
      previewTabs: [
        {
          id: 'coffee',
          label: 'Espresso Bar',
          heading: 'House Roasts & Pours',
          items: [
            { name: 'Chikmagalur Pour-Over', meta: '₹240', detail: 'Single estate washed lot · dark cocoa & orange peel' },
            { name: 'Brown Sugar Cortado', meta: '₹220', detail: 'Double ristretto with silky steamed microfoam' },
            { name: 'Cardamom Cold Brew', meta: '₹260', detail: '16-hour steep infused with cracked green pods' },
          ],
        },
        {
          id: 'events',
          label: 'Events & Offers',
          heading: 'Community Board',
          items: [
            { name: 'Saturday Cupping Session', meta: '10:00 AM', detail: 'Guided single-origin tasting · limited seating' },
            { name: 'Morning Pair Offer', meta: 'Until 11 AM', detail: 'Any espresso drink with freshly baked croissant' },
            { name: 'Loyalty Integration', meta: 'Optional', detail: 'Connects with BrewCRM where applicable' },
          ],
        },
      ],
    },
    {
      id: 'gyms',
      name: 'Gyms',
      conceptName: 'Iron District',
      headline: 'Turn Website Visitors Into Members.',
      subcopy:
        'Bold industrial typography and sharp visual pacing engineered for strength clubs and fitness studios—presenting memberships, trainers, class schedules, and free trial enquiries clearly on mobile.',
      theme: {
        bg: '#0E0F12',
        surface: '#17191F',
        text: '#F2F4F7',
        muted: '#9CA3B2',
        accent: '#C9CDD6',
        accentText: '#0E0F12',
        border: 'rgba(242, 244, 247, 0.13)',
      },
      image: '/src/assets/images/iron_district_gym_1798324258366.jpg',
      imageAlt: 'Raw concrete luxury gym interior with matte black racks and natural skylight beams',
      features: [
        'Bold industrial typography',
        'Energetic visual transitions',
        'Membership plans',
        'Trainer profiles',
        'Class schedules',
        'Free trial enquiries',
      ],
      ctaLabel: 'Build a Gym Website',
      previewActionLabel: 'Book Free Trial',
      previewTabs: [
        {
          id: 'plans',
          label: 'Memberships',
          heading: 'Training Access',
          items: [
            { name: 'Strength Floor', meta: '₹2,500 / mo', detail: 'Full rack, free-weight, and turf zone access' },
            { name: 'All-Access Club', meta: '₹4,200 / mo', detail: 'Includes small-group conditioning classes' },
            { name: 'Personal Coaching', meta: 'Custom Pack', detail: 'Structured blocks with dedicated coach check-ins' },
          ],
        },
        {
          id: 'schedule',
          label: 'Schedule',
          heading: 'Daily Sessions',
          items: [
            { name: '06:30 AM · Barbell Foundations', meta: '50 min', detail: 'Technical compound lift coaching' },
            { name: '05:30 PM · Engine & Turf', meta: '45 min', detail: 'Sled pushes, kettlebells, aerobic pacing' },
            { name: '07:00 PM · Mobility Lab', meta: '40 min', detail: 'Joint prep and recovery work' },
          ],
        },
      ],
    },
    {
      id: 'salons',
      name: 'Salons',
      conceptName: 'Maison Luxe',
      headline: 'Beautiful Experiences Begin Online.',
      subcopy:
        'Champagne, ivory, and obsidian calm that reflects high-end hair and beauty craftsmanship—making service discovery, stylist browsing, portfolio viewing, and appointment enquiries effortless.',
      theme: {
        bg: '#F4EFE6',
        surface: '#EAE2D5',
        text: '#161412',
        muted: '#5D554B',
        accent: '#161412',
        accentText: '#F4EFE6',
        border: 'rgba(22, 20, 18, 0.14)',
      },
      image: '/src/assets/images/maison_luxe_salon_1798324258330.jpg',
      imageAlt: 'Champagne brass arched mirrors and ivory travertine counters inside Maison Luxe concept salon',
      features: [
        'Champagne, ivory and black aesthetic',
        'Elegant editorial photography',
        'Service catalogues',
        'Appointment booking',
        'Stylist profiles',
        'Portfolio galleries',
      ],
      ctaLabel: 'Build a Salon Website',
      previewActionLabel: 'Book Appointment',
      previewTabs: [
        {
          id: 'services',
          label: 'Service Menu',
          heading: 'Hair & Rituals',
          items: [
            { name: 'Signature Cut & Finish', meta: '₹1,400', detail: 'Consultation, wash ritual, bespoke styling' },
            { name: 'Lived-In Balayage', meta: '₹5,800+', detail: 'Hand-painted dimension tailored to tone' },
            { name: 'Scalp & Gloss Treatment', meta: '₹2,600', detail: 'Restorative steam therapy and shine glaze' },
          ],
        },
        {
          id: 'stylists',
          label: 'Booking',
          heading: 'Appointment Flow',
          items: [
            { name: 'Preferred Stylist', meta: 'Select Senior / Director', detail: 'Profiles with specialties and lookbooks' },
            { name: 'Bridal & Editorial', meta: 'By Enquiry', detail: 'Trial scheduling and custom date coordination' },
            { name: 'Direct Confirmation', meta: 'WhatsApp / Form', detail: 'Simple request flow with time preference' },
          ],
        },
      ],
    },
  ] satisfies IndustryShowcaseItem[],

  portfolio: [
    {
      id: 'ember-and-oak',
      industry: 'restaurants',
      title: 'Ember & Oak',
      subtitle: 'Concept Website · Luxury Restaurant',
      statusLabel: 'Concept Website · Not a client project',
      isConcept: true,
      demoUrl: '',
      image: '/src/assets/images/ember_oak_restaurant_1798324255283.jpg',
      imageAlt: 'Ember & Oak concept restaurant dining atmosphere',
      description:
        'A dark editorial restaurant website concept demonstrating how independent dining rooms can present seasonal tasting menus, dining photography, table enquiries, and WhatsApp orders clearly.',
      highlights: [
        'Interactive course & drinks menu layout',
        'Direct table reservation enquiry flow',
        'WhatsApp takeaway ordering shortcut',
        'Mobile-first typography for quick table browsing',
      ],
      palette: {
        bg: '#0C0A09',
        surface: '#171310',
        text: '#F5EFE7',
        muted: '#B6ACA0',
        accent: '#D4A373',
        border: 'rgba(245, 239, 231, 0.14)',
      },
      previewSections: {
        heroTag: 'Concept Demo · Wood-Fired Kitchen',
        heroTitle: 'Fire, Craft & Evening Table.',
        heroSubtitle: 'Seasonal Indian produce cooked slowly over seasoned oak embers.',
        ctaLabel: 'Request Reservation',
        itemsTitle: 'Selected Evening Courses',
        items: [
          { title: 'Charred Heirloom Beetroot', meta: 'Starter · Vegetarian', price: '₹540' },
          { title: 'Coal-Roasted Tiger Prawns', meta: 'Small Plate · Coastal', price: '₹890' },
          { title: 'Slow-Braised Lamb Shank', meta: 'Main · Wood Fire', price: '₹1,240' },
          { title: 'Smoked Vanilla Bean Tart', meta: 'Dessert', price: '₹480' },
        ],
      },
    },
    {
      id: 'the-daily-grind',
      industry: 'cafes',
      title: 'The Daily Grind',
      subtitle: 'Concept Website · Speciality Café',
      statusLabel: 'Concept Website · Not a client project',
      isConcept: true,
      demoUrl: '',
      image: '/src/assets/images/daily_grind_cafe_1798324257247.jpg',
      imageAlt: 'The Daily Grind concept café interior',
      description:
        'A calm forest-green and cream concept for speciality coffee roasters and independent cafés, highlighting digital menus, community cupping events, seasonal offers, and optional BrewCRM readiness.',
      highlights: [
        'Fast QR-friendly mobile menu layout',
        'Events & weekly specials showcase',
        'Direct location & directions prominence',
        'Structured for optional BrewCRM integration',
      ],
      palette: {
        bg: '#10211A',
        surface: '#172E25',
        text: '#F4EFE4',
        muted: '#B5C5BC',
        accent: '#E2D4B7',
        border: 'rgba(244, 239, 228, 0.16)',
      },
      previewSections: {
        heroTag: 'Concept Demo · Speciality Coffee Bar',
        heroTitle: 'Small-Batch Roasts, Poured Slowly.',
        heroSubtitle: 'Freshly brewed single-origin coffee, laminated bakes, and weekend cuppings.',
        ctaLabel: 'Explore Today’s Menu',
        itemsTitle: 'Pour-Over & Espresso Bar',
        items: [
          { title: 'Chikmagalur Washed Pour-Over', meta: 'Filter · 250ml', price: '₹240' },
          { title: 'Brown Sugar Cortado', meta: 'Espresso · 120ml', price: '₹220' },
          { title: 'Cardamom Cold Brew', meta: 'Cold · 16hr Steep', price: '₹260' },
          { title: 'Almond Butter Croissant', meta: 'Bakery · Baked Daily', price: '₹210' },
        ],
      },
    },
    {
      id: 'iron-district',
      industry: 'gyms',
      title: 'Iron District',
      subtitle: 'Concept Website · Premium Gym',
      statusLabel: 'Concept Website · Not a client project',
      isConcept: true,
      demoUrl: '',
      image: '/src/assets/images/iron_district_gym_1798324258366.jpg',
      imageAlt: 'Iron District brutalist luxury gym concept',
      description:
        'An architectural, high-contrast gym website concept designed to remove friction from membership discovery, showcase training schedules and coaches, and capture free trial enquiries.',
      highlights: [
        'Clear membership tier comparisons',
        'Compact class timetable view',
        'Dedicated coach biography layout',
        'High-visibility free trial request flow',
      ],
      palette: {
        bg: '#0E0F12',
        surface: '#17191F',
        text: '#F2F4F7',
        muted: '#9CA3B2',
        accent: '#E5E7EB',
        border: 'rgba(242, 244, 247, 0.15)',
      },
      previewSections: {
        heroTag: 'Concept Demo · Strength & Conditioning',
        heroTitle: 'Built For Serious Training.',
        heroSubtitle: 'Olympic lifting platforms, turf conditioning lanes, and small-group coaching.',
        ctaLabel: 'Claim Free Trial Visit',
        itemsTitle: 'Membership Plans & Access',
        items: [
          { title: 'Strength Floor', meta: 'Full gym & open racks', price: '₹2,500/mo' },
          { title: 'All-Access Club', meta: 'Gym + daily group classes', price: '₹4,200/mo' },
          { title: '1-on-1 Coaching', meta: 'Custom strength blocks', price: 'On Enquiry' },
          { title: 'Drop-In Session', meta: 'Single day visitor pass', price: '₹600' },
        ],
      },
    },
    {
      id: 'maison-luxe',
      industry: 'salons',
      title: 'Maison Luxe',
      subtitle: 'Concept Website · Luxury Salon',
      statusLabel: 'Concept Website · Not a client project',
      isConcept: true,
      demoUrl: '',
      image: '/src/assets/images/maison_luxe_salon_1798324258330.jpg',
      imageAlt: 'Maison Luxe champagne and ivory salon concept',
      description:
        'An ivory, champagne, and obsidian editorial concept created for hair studios and beauty salons, balancing refined visual photography with clear pricing and straightforward appointment booking.',
      highlights: [
        'Categorized hair & beauty service menu',
        'Stylist portfolio showcase cards',
        'Bridal & editorial enquiry section',
        'Mobile-friendly appointment request flow',
      ],
      palette: {
        bg: '#F4EFE6',
        surface: '#EAE2D5',
        text: '#161412',
        muted: '#5D554B',
        accent: '#161412',
        border: 'rgba(22, 20, 18, 0.14)',
      },
      previewSections: {
        heroTag: 'Concept Demo · Hair & Beauty Atelier',
        heroTitle: 'Quiet Luxury, Tailored To You.',
        heroSubtitle: 'Bespoke cuts, dimensional colour, and restorative rituals in an unhurried setting.',
        ctaLabel: 'Request Appointment',
        itemsTitle: 'Signature Service Menu',
        items: [
          { title: 'Signature Cut & Finish', meta: '60 min · Consultation included', price: '₹1,400' },
          { title: 'Lived-In Balayage', meta: '150+ min · Custom tone', price: '₹5,800+' },
          { title: 'Scalp & Gloss Ritual', meta: '45 min · Steam therapy', price: '₹2,600' },
          { title: 'Bridal Consultation', meta: 'By prior appointment', price: 'Enquire' },
        ],
      },
    },
  ] satisfies PortfolioProject[],

  brewCrmCaseStudy: {
    title: 'BrewCRM',
    label: 'Founder-Built Software Case Study',
    creator: 'Created by Sankalpa Chattopadhyay',
    image: '/src/assets/images/brewcrm_espresso_bar_1798324258900.jpg',
    imageAlt: 'Specialty coffee bar counter representing BrewCRM independent software project',
    summary:
      'BrewCRM is a separate café-focused software project created by Sankalpa Chattopadhyay to help independent cafés move beyond disconnected spreadsheets and manual tracking. This agency website operates independently from BrewCRM production infrastructure.',
    transparencyNote:
      'Note: Only verified product positioning is published here while this agency repository is standalone from BrewCRM source files. Optional BrewCRM integration for café websites is scoped individually based on your requirements and current BrewCRM capabilities.',
    capabilities: [
      'Built specifically around independent café workflows',
      'Separate, standalone software codebase from Rayzr Digital agency site',
      'Available as an optional integration path for café website clients where compatible',
      'Direct collaboration with the creator for tailored café digital setups',
    ],
  },

  services: [
    {
      index: '01',
      title: 'Custom Website Development',
      benefit: 'Stand out from generic templates with a site shaped around how your customers discover, evaluate, and contact your business.',
      span: 'wide' as const,
    },
    {
      index: '02',
      title: 'Responsive Mobile-First Design',
      benefit: 'Most local diners, coffee lovers, gym seekers, and salon clients check you on their phones first. Every screen stays crisp and effortless to tap.',
      span: 'normal' as const,
    },
    {
      index: '03',
      title: 'Premium Animations & Interactions',
      benefit: 'Purposeful motion guides attention toward your menus, memberships, and booking buttons without slowing down your site.',
      span: 'normal' as const,
    },
    {
      index: '04',
      title: 'Digital Menus',
      benefit: 'Replace blurry PDF menus with fast, searchable, readable food, drink, and service menus ideal for QR codes and mobile visits.',
      span: 'normal' as const,
    },
    {
      index: '05',
      title: 'Appointment & Reservation Systems',
      benefit: 'Capture table requests, salon bookings, or free gym trials directly through clear enquiry or booking flows within agreed project scope.',
      span: 'wide' as const,
    },
    {
      index: '06',
      title: 'Business Enquiry Forms',
      benefit: 'Collect structured customer details—party size, preferred service, timings, or event briefs—instead of scattered messages.',
      span: 'normal' as const,
    },
    {
      index: '07',
      title: 'WhatsApp Integration',
      benefit: 'Let visitors start an instant chat with your business pre-filled with the menu item, plan, or booking they viewed.',
      span: 'normal' as const,
    },
    {
      index: '08',
      title: 'Search Engine Optimization',
      benefit: 'Clean semantic structure, metadata, Open Graph tags, and local business readiness help nearby customers find you more easily.',
      span: 'normal' as const,
    },
    {
      index: '09',
      title: 'Website Hosting & Maintenance',
      benefit: 'Keep your site running smoothly with optional monthly assistance for minor updates, checks, and hosting guidance—never mandatory.',
      span: 'normal' as const,
    },
    {
      index: '10',
      title: 'Custom Business Software',
      benefit: 'When a standard site is not enough, we discuss lightweight custom tools or workflows tailored to your daily operations.',
      span: 'normal' as const,
    },
    {
      index: '11',
      title: 'Optional BrewCRM Integration for Cafés',
      benefit: 'Independent cafés seeking deeper operational tooling can explore optional integration with BrewCRM as part of their digital setup.',
      span: 'wide' as const,
    },
  ],

  pricing: [
    {
      id: 'basic',
      name: 'Basic',
      price: 2999,
      priceFormatted: '₹2,999',
      billingNote: 'one-time',
      tagline: 'A clean, mobile-ready online presence built to turn local searches into enquiries.',
      recommended: false,
      pagesIncluded: 1,
      revisions: 'One revision round',
      features: [
        'Single-page website',
        'Mobile-responsive design',
        'Business information',
        'Services or menu display',
        'WhatsApp contact',
        'Google Maps integration',
        'Basic SEO',
        'One revision round',
      ],
      ctaLabel: 'Choose Basic',
    },
    {
      id: 'professional',
      name: 'Professional',
      price: 5999,
      priceFormatted: '₹5,999',
      billingNote: 'one-time',
      tagline: 'Balanced design depth, richer storytelling, and interactive catalogues for growing brands.',
      recommended: true,
      pagesIncluded: 5,
      revisions: 'Two revision rounds',
      features: [
        'Everything in Basic',
        'Up to five pages',
        'Premium custom styling',
        'Smooth animations',
        'Interactive menu or service catalogue',
        'Enquiry forms',
        'Enhanced on-page SEO',
        'Two revision rounds',
      ],
      ctaLabel: 'Choose Professional',
    },
    {
      id: 'premium',
      name: 'Premium',
      price: 9999,
      priceFormatted: '₹9,999',
      billingNote: 'one-time',
      tagline: 'Bespoke scroll-driven presentation, booking workflows, and deeper integrations within scope.',
      recommended: false,
      pagesIncluded: 8,
      revisions: 'Three revision rounds',
      features: [
        'Everything in Professional',
        'Advanced custom design',
        'Premium scroll-driven experiences',
        'Booking or appointment functionality within agreed scope',
        'Basic admin dashboard where required',
        'Advanced integrations within agreed scope',
        'Three revision rounds',
      ],
      ctaLabel: 'Choose Premium',
    },
  ] satisfies PricingPackage[],

  maintenance: {
    name: 'Optional Maintenance',
    priceFormatted: '₹499/month',
    note: 'Starting at · Never compulsory',
    features: [
      'Minor content updates',
      'Technical maintenance',
      'Website health checks',
      'Hosting assistance',
      'Basic technical support',
    ],
  },

  pricingDisclaimer:
    'Domain registration, paid third-party integrations, extensive revisions outside included rounds, copywriting shoots, and additional custom development are charged separately.',

  calculatorOptions: {
    industries: [
      { id: 'restaurants' as IndustryId, label: 'Restaurant' },
      { id: 'cafes' as IndustryId, label: 'Café' },
      { id: 'gyms' as IndustryId, label: 'Gym / Fitness Studio' },
      { id: 'salons' as IndustryId, label: 'Salon / Beauty Studio' },
      { id: 'other' as const, label: 'Other Business' },
    ],
    extraPagePrice: 700,
    addons: {
      booking: { label: 'Booking / appointment flow', price: 2000, note: 'Within agreed scope' },
      admin: { label: 'Basic admin dashboard', price: 3000, note: 'Simple content/menu edits' },
      animations: { label: 'Custom scroll animations', price: 1500, note: 'Bespoke motion choreography' },
    },
    maintenanceMonthly: 499,
  },

  whyChoose: [
    {
      title: 'Industry-Specific Design',
      description: 'Layouts shaped specifically for restaurants, cafés, gyms, and salons—not generic corporate templates repurposed for food or beauty.',
    },
    {
      title: 'Affordable & Transparent Pricing',
      description: 'Clear one-time packages starting at ₹2,999 with exclusions explained upfront before any work begins.',
    },
    {
      title: 'Premium Visual Quality',
      description: 'Strong typography, disciplined spacing, and thoughtful visual hierarchy crafted to earn customer trust quickly.',
    },
    {
      title: 'Mobile-First Development',
      description: 'Designed around thumb navigation, comfortable tap targets, and crisp legibility on everyday smartphones.',
    },
    {
      title: 'Fast-Loading Websites',
      description: 'Lightweight code, optimized media loading, and restrained animations keep pages responsive across mobile networks.',
    },
    {
      title: 'Direct Communication',
      description: 'Work directly with the founder and developer—clear decisions without agency layers or slowed handoffs.',
    },
    {
      title: 'Flexible Customization',
      description: 'Start with a straightforward package and add booking flows, extra pages, or integrations only when you actually need them.',
    },
    {
      title: 'No Compulsory Retainer',
      description: 'Pay once for your build. Monthly maintenance starting at ₹499 is completely optional.',
    },
  ],

  process: [
    {
      step: '01',
      title: 'Understand',
      description: 'We discuss your business, customers, services or menu, reference preferences, and exact project scope.',
    },
    {
      step: '02',
      title: 'Design',
      description: 'We prepare a clear visual direction—colors, typography, and layout flow—tailored to your industry.',
    },
    {
      step: '03',
      title: 'Develop',
      description: 'We build the responsive website, connect agreed forms or WhatsApp links, and structure SEO fundamentals.',
    },
    {
      step: '04',
      title: 'Refine',
      description: 'You review the live preview on desktop and mobile while we complete your included revision rounds.',
    },
    {
      step: '05',
      title: 'Launch',
      description: 'After your final approval and settlement, the website goes live on your domain and hosting setup.',
    },
  ],

  founder: {
    name: 'Sankalpa Chattopadhyay',
    role: 'Founder, Rayzr Digital & Creator of BrewCRM',
    bio: [
      'Rayzr Digital was founded by Sankalpa Chattopadhyay with a straightforward goal: help independent restaurants, cafés, gyms, and salons present themselves online with the polish of major brands—without inflated agency retainers.',
      'Driven by a passion for technology and entrepreneurship, Sankalpa also builds business management software, including BrewCRM for independent cafés. That blend of software practicality and modern design thinking guides every website built at Rayzr Digital.',
    ],
    principles: [
      'Modern development tools combined with thoughtful visual craft',
      'Practical software mindset focused on everyday business needs',
      'Honest scope, accessible pricing, and direct accountability',
    ],
  },

  faqs: [
    {
      q: 'How much does a website cost?',
      a: 'Packages start at ₹2,999 one-time for a single-page Basic website, ₹5,999 for Professional (up to 5 pages), and ₹9,999 for Premium (custom design, scroll-driven experience, and scoped booking/integrations). Domain registration, paid third-party tools, and extra custom development are quoted separately.',
    },
    {
      q: 'How long does development take?',
      a: 'Timelines depend on package complexity, number of pages, and how quickly content (text, photos, menu items, logo) is shared. A realistic delivery window is confirmed after discussing your scope before work starts.',
    },
    {
      q: 'Are there monthly charges?',
      a: 'No compulsory monthly fees are required for development. Optional maintenance starts at ₹499/month if you want help with minor updates, health checks, and ongoing technical support. Third-party domain renewals or paid hosting services are billed by their respective providers.',
    },
    {
      q: 'Can I update my website later?',
      a: 'Yes. You can either request updates ad hoc, opt into monthly maintenance for minor content changes, or—when included in your agreed scope—manage selected items such as menu listings through a basic admin dashboard.',
    },
    {
      q: 'Will my website work on mobile phones?',
      a: 'Yes. Every Rayzr Digital website is designed and checked mobile-first so menus, galleries, pricing, forms, and WhatsApp links remain comfortable to use on phones, tablets, and desktops.',
    },
    {
      q: 'Can you integrate WhatsApp?',
      a: 'Yes. Every package includes direct WhatsApp contact integration, and higher tiers can configure pre-filled enquiry or ordering prompts using your business WhatsApp number.',
    },
    {
      q: 'Can you build an appointment or reservation system?',
      a: 'Appointment, reservation, or free trial enquiry flows can be included within the agreed scope—ranging from structured WhatsApp/email request forms to third-party booking embeds or scoped custom workflows in the Premium package.',
    },
    {
      q: 'Who owns the website and domain?',
      a: 'You retain ownership of your business content, branding, and any domain registered in your name. Final source handoff or hosting ownership terms are confirmed clearly in your project agreement upon full settlement.',
    },
    {
      q: 'How many revisions are included?',
      a: 'Basic includes one revision round, Professional includes two revision rounds, and Premium includes three revision rounds covering agreed scope adjustments. Additional or major structural changes outside agreed scope are estimated separately.',
    },
    {
      q: 'What happens after delivery?',
      a: 'Once launched, your site is yours to run with no mandatory lock-in. You can reach out anytime for future upgrades, extra pages, or optional maintenance starting at ₹499/month.',
    },
  ],
};

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function buildWhatsAppUrl(message: string): string | null {
  const digits = siteConfig.contact.whatsappNumber.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string | null {
  const email = siteConfig.contact.email.trim();
  if (!email) return null;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
