import { TemplateContactConfig, TemplatePackageTier } from '../types';

export interface RestaurantMenuItem {
  id: string;
  name: string;
  category: 'Starters' | 'Wood Fire' | 'Sides' | 'Desserts' | 'Beverages';
  price: number;
  description: string;
  dietary: ('veg' | 'gluten-free' | 'signature')[];
}

export const emberOakConfig = {
  packageTier: 'premium' as TemplatePackageTier,
  isDemo: true,
  brand: {
    name: 'Ember & Oak',
    tagline: 'Seasonal dining over seasoned oak fire.',
    monogram: 'E&O',
    established: 'Concept Kitchen',
  },
  palette: {
    bg: '#0B0908',
    surface: '#14110F',
    ivory: '#F5EFE6',
    muted: '#B8AEA2',
    copper: '#C87D55',
    border: 'rgba(245, 239, 230, 0.12)',
  },
  typography: {
    display: 'Cormorant Garamond',
    body: 'Manrope',
  },
  seo: {
    title: 'Ember & Oak — Restaurant Concept Demo | Rayzr Digital',
    description: 'Fictional luxury wood-fired restaurant website concept demonstrating Rayzr Digital template capabilities.',
  },
  contact: {
    email: '',
    whatsappNumber: '',
    phoneDisplay: '',
    address: 'Sample Location · Configure your restaurant address',
    mapsUrl: '',
    enquiryEndpoint: '',
  } satisfies TemplateContactConfig,
  socialLinks: [
    { label: 'Instagram', url: '' },
    { label: 'Facebook', url: '' },
  ],
  hours: [
    { day: 'Tuesday – Friday', time: '6:30 PM – 11:00 PM' },
    { day: 'Saturday – Sunday', time: '12:30 PM – 3:30 PM · 6:30 PM – 11:30 PM' },
    { day: 'Monday', time: 'Closed for prep & curing' },
  ],
  images: {
    hero: '/src/assets/images/ember_oak_restaurant_1798324255283.jpg',
    signatureDish: '/src/assets/images/ember_oak_dish_1798324701502.jpg',
  },
  gallery: [
    {
      src: '/src/assets/images/ember_oak_restaurant_1798324255283.jpg',
      alt: 'Candlelit charred oak dining table inside Ember & Oak',
      caption: 'Main Dining Room · Evening Candlelight (Concept Image)',
    },
    {
      src: '/src/assets/images/ember_oak_dish_1798324701502.jpg',
      alt: 'Wood-fired octopus with heirloom tomatoes and copper cutlery',
      caption: 'Charred Coastal Plate · Matte Stoneware Presentation (Concept Image)',
    },
  ],
  storyChapters: [
    {
      index: '01',
      title: 'Ambience',
      body: 'Low candlelight, charred oak tables, and dark basalt stone create an unhurried evening setting centered around the hearth.',
    },
    {
      index: '02',
      title: 'Wood Fire',
      body: 'Every dish begins with local seasonal produce kissed by seasoned oak embers, balancing smoke, acidity, and restrained spice.',
    },
    {
      index: '03',
      title: 'The Table',
      body: 'Intimate counter seating, dining room tables, and a private chef’s room arranged for celebrations and slow conversations.',
    },
  ],
  menuCategories: ['All', 'Starters', 'Wood Fire', 'Sides', 'Desserts', 'Beverages'] as const,
  menu: [
    {
      id: 'beetroot',
      name: 'Charred Heirloom Beetroot',
      category: 'Starters',
      price: 540,
      description: 'Whipped mascarpone, smoked walnut oil, toasted fennel seed, thyme ash.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'octopus',
      name: 'Wood-Fired Octopus & Tomatoes',
      category: 'Starters',
      price: 890,
      description: 'Blistered heirloom tomatoes, green chilli oil, capers, charred lemon.',
      dietary: ['gluten-free', 'signature'],
    },
    {
      id: 'burrata',
      name: 'Smoked Burrata & Figs',
      category: 'Starters',
      price: 680,
      description: 'Roasted black figs, aged balsamic glaze, rosemary flatbread.',
      dietary: ['veg'],
    },
    {
      id: 'lamb',
      name: 'Slow-Braised Lamb Shank',
      category: 'Wood Fire',
      price: 1240,
      description: 'Tellicherry pepper jus, charred scallion mash, crisped rosemary.',
      dietary: ['gluten-free', 'signature'],
    },
    {
      id: 'prawns',
      name: 'Coal-Roasted Tiger Prawns',
      category: 'Wood Fire',
      price: 980,
      description: 'Burnt garlic butter, lemon confit, toasted sourdough crumb.',
      dietary: ['signature'],
    },
    {
      id: 'cauliflower',
      name: 'Oak-Roasted Cauliflower Steak',
      category: 'Wood Fire',
      price: 690,
      description: 'Saffron almond purée, golden raisins, crispy curry leaves.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'potatoes',
      name: 'Ember-Baked Baby Potatoes',
      category: 'Sides',
      price: 340,
      description: 'Sea salt crust, smoked garlic aioli, chives.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'greens',
      name: 'Charred Broccolini',
      category: 'Sides',
      price: 390,
      description: 'Toasted sesame dressing, lemon zest, chilli flakes.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'tart',
      name: 'Smoked Vanilla Bean Tart',
      category: 'Desserts',
      price: 480,
      description: 'Salted caramel, dark cocoa nib tuile, roasted hazelnut cream.',
      dietary: ['veg', 'signature'],
    },
    {
      id: 'sorbet',
      name: 'Kokum & Blood Orange Sorbet',
      category: 'Desserts',
      price: 360,
      description: 'Fresh mint oil and sea salt crystals.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'shrub',
      name: 'Smoked Plum & Rosemary Shrub',
      category: 'Beverages',
      price: 320,
      description: 'Zero-proof botanical infusion, crisp sparkling tonic.',
      dietary: ['veg', 'gluten-free'],
    },
    {
      id: 'espresso',
      name: 'Single-Estate Espresso Tonic',
      category: 'Beverages',
      price: 290,
      description: 'Double shot poured over chilled citrus tonic water.',
      dietary: ['veg', 'gluten-free'],
    },
  ] satisfies RestaurantMenuItem[],
};
