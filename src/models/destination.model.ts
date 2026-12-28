export interface Destination {
  index: string;
  slug: string;
  name: string;
  region: string;
  tagline: string;
  description: string;
  bestFor: string;
  stay: string;
  bestMonths: string;
  fromColombo: string;
  image: string;
  highlights: string[];
}

const DESTINATIONS: Destination[] = [
  {
    index: '01',
    slug: 'sigiriya',
    name: 'Sigiriya',
    region: 'CULTURAL TRIANGLE',
    tagline: 'Fifth-century sky citadel',
    description:
      'A sheer granite monolith rising from emerald forest, crowned with water gardens, frescoes, and misty dawn horizons.',
    bestFor: 'Ancient citadels, cycling quiet tank bunds, elephant gatherings at Minneriya',
    stay: '2 – 3 nights',
    bestMonths: 'January – April & July – September',
    fromColombo: '4 hrs by private car',
    image: '/images/sigiriya-day.jpg',
    highlights: [
      'Private sunrise ascent of Lion Rock or Pidurangala',
      'Late-afternoon elephant gathering by Minneriya Tank',
      'Lantern-lit dinner overlooking lotus-filled reservoirs',
    ],
  },
  {
    index: '02',
    slug: 'kandy',
    name: 'Kandy',
    region: 'CENTRAL HIGHLANDS',
    tagline: 'The last royal capital',
    description:
      'Tucked into a bowl of misty hills around a tranquil lake, where temple drums echo at dusk and spice gardens scent the air.',
    bestFor: 'Sacred Temple of the Tooth rituals, botanical walks, colonial hill estates',
    stay: '2 nights',
    bestMonths: 'December – April',
    fromColombo: '3.5 hrs by private car',
    image: '/images/kandy.jpg',
    highlights: [
      'Evening puja ceremony at Sri Dalada Maligawa',
      'Private walk through Peradeniya Royal Botanic Gardens',
      'Artisan brass, lacquer, and Kandyan dance heritage',
    ],
  },
  {
    index: '03',
    slug: 'ella',
    name: 'Ella',
    region: 'UVA PROVINCE',
    tagline: 'Cloud forests & tea ridges',
    description:
      'Emerald tea carpets, stone railway viaducts, and cool mountain mornings above the southern plains.',
    bestFor: 'Scenic rail journeys, ridge hikes, small-batch Ceylon tea tastings',
    stay: '2 – 3 nights',
    bestMonths: 'January – May',
    fromColombo: '6 hrs by car or scenic rail from Kandy',
    image: '/images/ella.jpg',
    highlights: [
      'First-class observation carriage from Kandy to Ella',
      'Dawn walk along Nine Arch Bridge & Little Adam’s Peak',
      'Private tea planter’s bungalow lunch in Demodara',
    ],
  },
  {
    index: '04',
    slug: 'yala',
    name: 'Yala',
    region: 'DEEP SOUTH',
    tagline: 'Leopard & lagoon wilderness',
    description:
      'Dry-zone scrub, coastal dunes, and granite outcrops where leopards sun themselves at first light.',
    bestFor: 'Private dawn game drives, sloth bears, coastal tented camps',
    stay: '2 nights',
    bestMonths: 'February – July',
    fromColombo: '5.5 hrs via Southern Expressway',
    image: '/images/yala.jpg',
    highlights: [
      'Quiet Block V & Block I morning safari with naturalist',
      'Bush breakfast beside a remote forest tank',
      'Stargazing from a luxury canvas veranda',
    ],
  },
  {
    index: '05',
    slug: 'galle',
    name: 'Galle',
    region: 'SOUTHERN COAST',
    tagline: 'Coral ramparts & living history',
    description:
      'A seventeenth-century Dutch fort jutting into the Indian Ocean—all terracotta roofs, quiet courtyards, and salt breeze.',
    bestFor: 'Boutique fort mansions, sunset rampart walks, contemporary Sri Lankan dining',
    stay: '2 – 3 nights',
    bestMonths: 'December – April',
    fromColombo: '2 hrs via Southern Expressway',
    image: '/images/galle.jpg',
    highlights: [
      'Historian-led twilight walk along the coral ramparts',
      'Morning cinnamon estate visit in nearby Koggala',
      'Curated courtyard shopping and oceanfront sundowners',
    ],
  },
  {
    index: '06',
    slug: 'mirissa',
    name: 'Mirissa',
    region: 'INDIAN OCEAN',
    tagline: 'Palm coves & blue whales',
    description:
      'Crescent bays, coconut groves, and deep offshore trenches visited by blue whales between monsoons.',
    bestFor: 'Private catamaran charters, quiet beach villas, Ayurvedic stillness',
    stay: '2 – 4 nights',
    bestMonths: 'December – April',
    fromColombo: '2.5 hrs via Southern Expressway',
    image: '/images/mirissa.jpg',
    highlights: [
      'Ethical dawn whale-watching aboard a private catamaran',
      'Stilt fishermen at Weligama Bay in golden hour',
      'Long barefoot lunches under frangipani trees',
    ],
  },
];

export const DestinationModel = {
  getAll(): Destination[] {
    return DESTINATIONS;
  },
  getBySlug(slug: string): Destination | undefined {
    return DESTINATIONS.find((d) => d.slug === slug.toLowerCase());
  },
};
