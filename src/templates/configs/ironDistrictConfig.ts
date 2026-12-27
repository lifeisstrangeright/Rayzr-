import { TemplateContactConfig, TemplatePackageTier } from '../types';

export interface GymClassSession {
  id: string;
  day: string;
  time: string;
  name: string;
  category: 'Strength' | 'Conditioning' | 'Mobility';
  duration: string;
  coach: string;
  level: string;
}

export const ironDistrictConfig = {
  packageTier: 'premium' as TemplatePackageTier,
  isDemo: true,
  brand: {
    name: 'Iron District',
    tagline: 'Train with purpose. Built for every level.',
    subtitle: 'Strength, Conditioning & Movement Club Concept',
  },
  palette: {
    bg: '#0A0B0D',
    surface: '#14161B',
    text: '#F3F5F8',
    muted: '#9AA2B2',
    lime: '#C6FF3D',
    limeText: '#0A0B0D',
    border: 'rgba(243, 245, 248, 0.12)',
  },
  seo: {
    title: 'Iron District — Gym & Fitness Studio Demo | Rayzr Digital',
    description: 'Fictional modern strength and conditioning gym template by Rayzr Digital.',
  },
  contact: {
    email: '',
    whatsappNumber: '',
    phoneDisplay: '',
    address: 'Sample Industrial Courtyard · Replace with your studio address',
    mapsUrl: '',
    enquiryEndpoint: '',
  } satisfies TemplateContactConfig,
  hours: [
    { day: 'Monday – Saturday', time: '5:30 AM – 10:30 PM' },
    { day: 'Sunday', time: '7:00 AM – 6:00 PM' },
  ],
  images: {
    hero: '/src/assets/images/iron_district_gym_1798324258366.jpg',
    weights: '/src/assets/images/iron_district_weights_1798324701820.jpg',
  },
  gallery: [
    {
      src: '/src/assets/images/iron_district_gym_1798324258366.jpg',
      alt: 'Architectural concrete strength floor with skylights and racks',
      caption: 'Main Strength Hall · Natural Skylight Floor (Concept Image)',
    },
    {
      src: '/src/assets/images/iron_district_weights_1798324701820.jpg',
      alt: 'Matte black bumper plates and cast iron kettlebells',
      caption: 'Free Weights & Kettlebell Zone (Concept Image)',
    },
  ],
  facilities: [
    {
      index: '01',
      title: 'Strength Floor',
      detail: 'Dedicated squat racks, calibrated bumper plates, deadlift platforms, and full dumbbell runs built for safe progressive training.',
    },
    {
      index: '02',
      title: 'Conditioning Turf',
      detail: 'Open sled lanes, kettlebells, rowing ergometers, and space for small-group heart-rate and stamina sessions.',
    },
    {
      index: '03',
      title: 'Mobility Corner',
      detail: 'Quiet mat zone stocked with bands, rollers, and foam blocks for warm-ups, joint care, and post-session recovery.',
    },
    {
      index: '04',
      title: 'Coaching Guidance',
      detail: 'Approachable floor coaches ready to help beginners learn safe movement patterns without pressure or intimidation.',
    },
  ],
  memberships: [
    {
      id: 'floor',
      name: 'Open Floor',
      price: '₹2,500',
      period: '/ month',
      summary: 'Independent access to strength racks, free weights, turf, and mobility area.',
      features: [
        'Full access during open hours',
        'Introductory movement orientation',
        'Locker & drinking water access',
        'Flexible month-to-month renewal',
      ],
      highlighted: false,
    },
    {
      id: 'club',
      name: 'All-Access Club',
      price: '₹4,200',
      period: '/ month',
      summary: 'Combine independent training with guided small-group classes every week.',
      features: [
        'Everything in Open Floor',
        'Unlimited Strength, Conditioning & Mobility classes',
        'Quarterly goal check-in with a coach',
        'Guest pass once per quarter',
      ],
      highlighted: true,
    },
    {
      id: 'coaching',
      name: 'Personal Coaching',
      price: 'Custom',
      period: 'per block',
      summary: 'Structured 1-on-1 programming designed around your schedule, experience, and health goals.',
      features: [
        'Individualized training plan',
        'Dedicated coach feedback on technique',
        'Adaptable pacing for beginners or returning athletes',
        'Scheduled around work and recovery',
      ],
      highlighted: false,
    },
  ],
  trainers: [
    {
      name: 'Rohan Kulkarni (Demo Profile)',
      role: 'Head Strength Coach',
      focus: 'Barbell mechanics, sustainable strength building, beginner onboarding',
    },
    {
      name: 'Meera Nair (Demo Profile)',
      role: 'Conditioning Coach',
      focus: 'Aerobic capacity, kettlebell foundations, interval pacing',
    },
    {
      name: 'Kabir Sen (Demo Profile)',
      role: 'Mobility & Recovery Lead',
      focus: 'Joint range, posture resilience, active recovery habits',
    },
  ],
  classCategories: ['All', 'Strength', 'Conditioning', 'Mobility'] as const,
  schedule: [
    { id: 'c1', day: 'Mon / Wed / Fri', time: '06:30 AM', name: 'Barbell Foundations', category: 'Strength', duration: '50 min', coach: 'Rohan', level: 'All Levels' },
    { id: 'c2', day: 'Mon / Wed', time: '07:30 PM', name: 'Lower Body Strength', category: 'Strength', duration: '55 min', coach: 'Rohan', level: 'Open' },
    { id: 'c3', day: 'Tue / Thu', time: '06:45 AM', name: 'Engine & Sled Work', category: 'Conditioning', duration: '45 min', coach: 'Meera', level: 'All Levels' },
    { id: 'c4', day: 'Tue / Thu / Sat', time: '06:00 PM', name: 'Kettlebell Flow', category: 'Conditioning', duration: '45 min', coach: 'Meera', level: 'Beginner Friendly' },
    { id: 'c5', day: 'Wed / Fri', time: '07:00 PM', name: 'Joint Mobility Lab', category: 'Mobility', duration: '40 min', coach: 'Kabir', level: 'All Levels' },
    { id: 'c6', day: 'Saturday', time: '09:30 AM', name: 'Weekend Reset & Stretch', category: 'Mobility', duration: '45 min', coach: 'Kabir', level: 'All Levels' },
  ] satisfies GymClassSession[],
  faqs: [
    {
      q: 'Is Iron District welcoming for beginners?',
      a: 'Yes. Every new member can book a calm orientation session covering equipment setup, warm-ups, and comfortable starting weights.',
    },
    {
      q: 'Can I try a session before joining?',
      a: 'Yes. Use the trial enquiry form to request a complimentary visit window (demo workflow only—no live booking is saved here).',
    },
    {
      q: 'Are there long-term lock-in contracts?',
      a: 'This demonstration highlights transparent month-to-month plans so prospective gyms can communicate terms clearly without hidden fees.',
    },
  ],
};
