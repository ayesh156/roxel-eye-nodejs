"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TourModel = void 0;
const TOURS = [
    {
        slug: 'the-classic-island-circuit',
        title: 'The Classic Island Circuit',
        category: 'CULTURAL & COAST',
        durationLabel: '10 DAYS / 9 NIGHTS',
        days: 10,
        nights: 9,
        priceFrom: 2450,
        route: 'Colombo → Sigiriya → Kandy → Ella → Galle',
        summary: 'Our signature private traverse linking ancient rock citadels, misty tea hills, and the coral ramparts of Galle Fort.',
        featured: true,
        heroImage: '/images/sigiriya-day.jpg',
        gallery: [
            { src: '/images/sigiriya-day.jpg', caption: 'First light breaking over Sigiriya Rock Fortress', location: 'Sigiriya' },
            { src: '/images/kandy.jpg', caption: 'Sacred lake and mist-wreathed hills of the royal capital', location: 'Kandy' },
            { src: '/images/ella.jpg', caption: 'Nine Arch Bridge emerging from morning cloud forest', location: 'Ella' },
            { src: '/images/tea-estate.jpg', caption: 'Highland tea ridges and silver cascades', location: 'Nuwara Eliya' },
            { src: '/images/galle.jpg', caption: 'Terracotta roofs and ocean bastions of Galle Fort', location: 'Galle' },
            { src: '/images/cta-beach.jpg', caption: 'Outrigger canoes resting at twilight on the south coast', location: 'Southern Coast' },
        ],
        overview: 'Designed for first-time visitors who refuse to be rushed, this ten-day arc balances Sri Lanka’s Cultural Triangle with highland tea country and two unhurried nights inside Galle Fort. Every transfer is private with your dedicated English-speaking chauffeur-guide.',
        included: [
            '9 nights in hand-picked boutique hotels and heritage villas with daily breakfast',
            'Private air-conditioned SUV or luxury sedan with dedicated chauffeur-guide throughout',
            'Reserved first-class or observation seats on the Kandy–Ella highland railway',
            'Private sunrise archaeologist walk at Sigiriya & Minneriya elephant jeep safari',
            'All entrance fees, local taxes, and 24/7 Colombo concierge support',
        ],
        excluded: [
            'International flights and Sri Lanka ETA visa fee',
            'Lunches and dinners not specified in the itinerary',
            'Personal gratuities and travel insurance',
        ],
        itinerary: [
            { day: 1, title: 'Arrival in Colombo & Quiet Settlement', location: 'Colombo', summary: 'Private airport meet-and-greet and transfer to a leafy Colombo residence to rest and dine.', stay: 'Colombo Heritage Residence' },
            { day: 2, title: 'North to the Cultural Triangle', location: 'Sigiriya', summary: 'Scenic drive inland to Sigiriya. Afternoon cycling along quiet village tank bunds.', stay: 'Water Garden Villas' },
            { day: 3, title: 'Sigiriya at Dawn & Wild Elephants', location: 'Sigiriya', summary: 'Early ascent of Lion Rock before the heat, followed by a private jeep safari in Minneriya.', stay: 'Water Garden Villas' },
            { day: 4, title: 'Spice Gardens & the Royal Capital', location: 'Kandy', summary: 'Visit Dambulla cave shrines en route to Kandy; evening ceremony at the Temple of the Tooth.', stay: 'Hillside Heritage House' },
            { day: 5, title: 'Botanical Walks & Artisans', location: 'Kandy', summary: 'Unhurried morning in Peradeniya Gardens and private studio visit with local ceramicists.', stay: 'Hillside Heritage House' },
            { day: 6, title: 'The Highland Railway to Ella', location: 'Ella', summary: 'Board the iconic mountain train through emerald tea plantations and cloud-wrapped valleys.', stay: 'Nine Arch Ridge Lodge' },
            { day: 7, title: 'Tea Ridges & Planter’s Table', location: 'Ella', summary: 'Morning walk to Little Adam’s Peak and private Ceylon tea tasting at an heirloom estate.', stay: 'Nine Arch Ridge Lodge' },
            { day: 8, title: 'Descent to Galle Fort', location: 'Galle', summary: 'Drive down to the southern coast and settle inside the seventeenth-century coral ramparts.', stay: 'Fort Courtyard Mansion' },
            { day: 9, title: 'Ramparts, Cinnamon & Indian Ocean', location: 'Galle', summary: 'Morning cinnamon estate visit and golden-hour historian walk along Galle’s sea wall.', stay: 'Fort Courtyard Mansion' },
            { day: 10, title: 'Departure via Colombo', location: 'Colombo', summary: 'Leisurely morning by the sea before your private expressway transfer to Bandaranaike Airport.', stay: 'Departure' },
        ],
        faq: [
            { q: 'Can we adjust the pace or swap hotels?', a: 'Yes. Every Serendia journey is private—we can add extra nights in Ella or Galle or upgrade any property.' },
            { q: 'When is the best time for this route?', a: 'December through April offers the driest weather across both the hills and the south coast.' },
        ],
        importantNotes: [
            'Modest attire covering shoulders and knees is required inside Buddhist and Hindu temples.',
            'Train tickets for the Kandy–Ella route open 30 days prior and are secured by our Colombo desk.',
        ],
    },
    {
        slug: 'hill-country-by-rail',
        title: 'Hill Country by Rail',
        category: 'HIGHLANDS & TEA',
        durationLabel: '7 DAYS / 6 NIGHTS',
        days: 7,
        nights: 6,
        priceFrom: 1680,
        route: 'Colombo → Kandy → Nuwara Eliya → Ella',
        summary: 'Cool mountain air, heirloom tea bungalows, and Sri Lanka’s most storied highland railway corridors.',
        featured: true,
        heroImage: '/images/tea-estate.jpg',
        gallery: [
            { src: '/images/tea-estate.jpg', caption: 'Misty tea terraces and cascading highland waterfalls', location: 'Nuwara Eliya' },
            { src: '/images/ella.jpg', caption: 'Stone railway viaduct tucked into the Ella valley', location: 'Ella' },
            { src: '/images/kandy.jpg', caption: 'Morning stillness over Kandy Lake', location: 'Kandy' },
            { src: '/images/sigiriya-day.jpg', caption: 'Lush tropical canopy of the central island', location: 'Central Highlands' },
            { src: '/images/galle.jpg', caption: 'Historic colonial verandas', location: 'Highlands' },
            { src: '/images/cta-beach.jpg', caption: 'Warm coastal light on departure', location: 'West Coast' },
        ],
        overview: 'An intimate seven-day immersion in Sri Lanka’s central highlands—staying in restored planters’ bungalows, walking mist-drenched ridges, and riding the railway’s finest stretches with your luggage handled ahead by private vehicle.',
        included: [
            '6 nights in heritage tea bungalows and boutique hill lodges',
            'Private chauffeur-driven vehicle for luggage and off-rail transfers',
            'First-class reserved rail segments between Kandy, Hatton, and Ella',
            'Private tea factory and tasting experience with a resident planter',
        ],
        excluded: [
            'International flights and visa',
            'Alcoholic beverages and personal expenses',
        ],
        itinerary: [
            { day: 1, title: 'Colombo to Kandy', location: 'Kandy', summary: 'Leave the coast for the cool foothills of Kandy.', stay: 'Hillside Heritage House' },
            { day: 2, title: 'Kandy’s Sacred Heart', location: 'Kandy', summary: 'Temple rituals, lakefront walk, and spice garden lunch.', stay: 'Hillside Heritage House' },
            { day: 3, title: 'Into Tea Country', location: 'Nuwara Eliya', summary: 'Ascend through waterfalls and terraced estates to Nuwara Eliya.', stay: 'Tea Planter’s Bungalow' },
            { day: 4, title: 'Horton Plains & Mist', location: 'Nuwara Eliya', summary: 'Dawn walk across cloud forest plains to World’s End.', stay: 'Tea Planter’s Bungalow' },
            { day: 5, title: 'Rail to Ella', location: 'Ella', summary: 'Board the highland train across stone bridges to Ella.', stay: 'Nine Arch Ridge Lodge' },
            { day: 6, title: 'Ella Ridge & Cooking', location: 'Ella', summary: 'Morning ridge walk and afternoon village clay-pot cooking lesson.', stay: 'Nine Arch Ridge Lodge' },
            { day: 7, title: 'Return to Colombo', location: 'Colombo', summary: 'Scenic descent back to Colombo for your onward flight.', stay: 'Departure' },
        ],
        faq: [
            { q: 'Do we carry our own bags on the train?', a: 'Never. Your chauffeur meets you at the destination station with your luggage waiting in the car.' },
        ],
        importantNotes: [
            'Pack a light cashmere or fleece layer—highland evenings drop to 12–15°C.',
        ],
    },
    {
        slug: 'wild-south-and-coast',
        title: 'Wild South and Coast',
        category: 'WILDLIFE & SEA',
        durationLabel: '8 DAYS / 7 NIGHTS',
        days: 8,
        nights: 7,
        priceFrom: 1920,
        route: 'Yala → Udawalawe → Mirissa → Galle',
        summary: 'Dawn leopard tracks in quiet park sectors followed by barefoot days along palm-fringed Indian Ocean coves.',
        featured: true,
        heroImage: '/images/yala.jpg',
        gallery: [
            { src: '/images/yala.jpg', caption: 'Golden-hour safari through Yala’s coastal scrubland', location: 'Yala' },
            { src: '/images/mirissa.jpg', caption: 'Calm crescent cove and palms at Mirissa', location: 'Mirissa' },
            { src: '/images/galle.jpg', caption: 'Sunset light over Galle Fort ramparts', location: 'Galle' },
            { src: '/images/cta-beach.jpg', caption: 'Traditional outrigger canoe at dusk', location: 'Southern Coast' },
            { src: '/images/cta-beach.jpg', caption: 'Coral-amber twilight over tropical water', location: 'South Lagoon' },
            { src: '/images/ella.jpg', caption: 'Southern escarpment views', location: 'Udawalawe' },
        ],
        overview: 'Crafted for wildlife lovers and ocean seekers alike: private 4x4 safaris in Udawalawe and Yala paired with slow coastal living in Mirissa and Galle Fort.',
        included: [
            '7 nights in tented safari camps and coastal boutique villas',
            'Private 4x4 safari jeeps with senior trackers in Udawalawe and Yala',
            'Private SUV transfers and coastal excursions',
            'Morning catamaran sail in Mirissa (seasonal)',
        ],
        excluded: [
            'International flights and visa',
            'Lunches and spa treatments',
        ],
        itinerary: [
            { day: 1, title: 'Southbound to Udawalawe', location: 'Udawalawe', summary: 'Expressway drive to the elephant plains of Udawalawe.', stay: 'Savanna Tented Pavilion' },
            { day: 2, title: 'Elephant Herds & Yala', location: 'Yala', summary: 'Morning game drive in Udawalawe before continuing to Yala’s coastal wilderness.', stay: 'Leopard Country Tented Camp' },
            { day: 3, title: 'Leopards at First Light', location: 'Yala', summary: 'Full-day private safari with bush breakfast beside a quiet lagoon.', stay: 'Leopard Country Tented Camp' },
            { day: 4, title: 'To the Palm Coves', location: 'Mirissa', summary: 'Trade safari dust for ocean salt in Mirissa.', stay: 'Palm Cove Villa' },
            { day: 5, title: 'Blue Whales & Stillness', location: 'Mirissa', summary: 'Early catamaran voyage offshore followed by a long afternoon by the pool.', stay: 'Palm Cove Villa' },
            { day: 6, title: 'Galle Fort Heritage', location: 'Galle', summary: 'Short coastal drive to the historic Dutch fort of Galle.', stay: 'Fort Courtyard Mansion' },
            { day: 7, title: 'Ramparts & Farewell Table', location: 'Galle', summary: 'Private fort walk and curated Sri Lankan seafood dinner.', stay: 'Fort Courtyard Mansion' },
            { day: 8, title: 'Departure', location: 'Colombo', summary: 'Direct expressway transfer to the airport.', stay: 'Departure' },
        ],
        faq: [
            { q: 'Are safaris shared with other guests?', a: 'No, your 4x4 jeep and tracker are 100% private to your party.' },
        ],
        importantNotes: [
            'Yala Block I typically closes for annual conservation maintenance in September–October; Block V remains open.',
        ],
    },
    {
        slug: 'northern-heritage-trail',
        title: 'Northern Heritage & Lagoons',
        category: 'HERITAGE & QUIET',
        durationLabel: '6 DAYS / 5 NIGHTS',
        days: 6,
        nights: 5,
        priceFrom: 1380,
        route: 'Anuradhapura → Jaffna → Trincomalee',
        summary: 'Sacred ancient stupas, palmyra-lined peninsulas, and empty eastern lagoons far from the usual tourist trail.',
        featured: false,
        heroImage: '/images/sigiriya-day.jpg',
        gallery: [
            { src: '/images/sigiriya-day.jpg', caption: 'Ancient reservoirs and sacred ruins of the north-central plains', location: 'Anuradhapura' },
            { src: '/images/mirissa.jpg', caption: 'Tranquil turquoise lagoons on the east coast', location: 'Trincomalee' },
            { src: '/images/cta-beach.jpg', caption: 'Warm evening light over quiet waters', location: 'Jaffna' },
            { src: '/images/kandy.jpg', caption: 'Sacred temple courtyards', location: 'Anuradhapura' },
            { src: '/images/galle.jpg', caption: 'Historic island architecture', location: 'Jaffna' },
            { src: '/images/cta-beach.jpg', caption: 'Empty northern sands at dusk', location: 'Trincomalee' },
        ],
        overview: 'For returning travelers or curious souls seeking Sri Lanka’s quieter northern half—ancient Buddhist capitals, vibrant Tamil kitchen traditions in Jaffna, and calm east-coast bays.',
        included: [
            '5 nights in curated heritage inns and coastal retreats',
            'Private vehicle and chauffeur-guide',
            'Guided archaeological tour of Anuradhapura',
        ],
        excluded: ['International flights', 'Personal expenses'],
        itinerary: [
            { day: 1, title: 'Colombo to Anuradhapura', location: 'Anuradhapura', summary: 'Journey north to Sri Lanka’s first ancient capital.', stay: 'Sacred City Manor' },
            { day: 2, title: 'Stupas & Bodhi Tree', location: 'Anuradhapura', summary: 'Dawn cycle through quiet monastic ruins.', stay: 'Sacred City Manor' },
            { day: 3, title: 'Palmyra & Jaffna', location: 'Jaffna', summary: 'Cross Elephant Pass to Jaffna Peninsula.', stay: 'Palmyra Courtyard' },
            { day: 4, title: 'Islands & Jaffna Kitchen', location: 'Jaffna', summary: 'Ferry to Delft Island and private Jaffna crab feast.', stay: 'Palmyra Courtyard' },
            { day: 5, title: 'East Coast Calm', location: 'Trincomalee', summary: 'Arrive at Trincomalee’s calm eastern bays.', stay: 'East Bay Retreat' },
            { day: 6, title: 'Return', location: 'Colombo', summary: 'Private transfer back to Colombo.', stay: 'Departure' },
        ],
        faq: [
            { q: 'When is the east and north best?', a: 'May through September offers sunshine and glass-calm seas on the northeast coast.' },
        ],
        importantNotes: ['Ideal as a summer-month alternative when the southwest monsoon arrives.'],
    },
];
exports.TourModel = {
    getAll(filters) {
        let result = TOURS;
        if (filters?.featured) {
            result = result.filter((t) => t.featured);
        }
        if (filters?.category && filters.category !== 'ALL') {
            result = result.filter((t) => t.category.toLowerCase().includes(filters.category.toLowerCase()));
        }
        return result;
    },
    getBySlug(slug) {
        return TOURS.find((t) => t.slug === slug);
    },
};
