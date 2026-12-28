"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalModel = void 0;
const ARTICLES = [
    {
        slug: 'when-to-visit-sri-lanka',
        title: "When to visit Sri Lanka: the island's two seasons, explained",
        category: 'PLANNING',
        publishedAt: 'Dec 4, 2026',
        readTime: '5 min read',
        author: 'Kavinda Perera · Colombo Desk',
        featured: true,
        excerpt: 'Because Sri Lanka is shaped by two distinct monsoons, there is almost always a sunlit coast and a clear mountain ridge waiting—if you know which side of the island to trace.',
        image: '/images/sigiriya-day.jpg',
        body: [
            'Most travelers ask us for the single best month to visit Sri Lanka. The honest answer is that the island’s weather splits neatly in two, governed by the Yala (southwest) and Maha (northeast) monsoons.',
            'From December through April, the Cultural Triangle, the central tea highlands around Kandy and Ella, and the southern beaches from Galle to Tangalle enjoy crisp mornings and calm seas. It is the classic window for first-time circuits and blue-whale sightings off Mirissa.',
            'Between May and September, while the southwest coast receives passing tropical showers, the Cultural Triangle remains dry and the northeast—Trincomalee, Passikudah, and Jaffna—enters its finest, glass-calm summer.',
            'Shoulder months like October and November bring lush emerald landscapes, quieter national parks, and dramatic afternoon skies that clear into golden evenings.',
        ],
    },
    {
        slug: 'six-small-hotels-we-keep-going-back-to',
        title: 'Six small hotels we keep going back to',
        category: 'STAYS',
        publishedAt: 'Nov 18, 2026',
        readTime: '4 min read',
        author: 'Nadeesha Silva · Curatorial Lead',
        featured: false,
        excerpt: 'From restored seventeenth-century fort houses in Galle to four-room tea bungalows above Hatton, the properties that feel like a private home.',
        image: '/images/galle.jpg',
        body: [
            'We have slept in more than eighty Sri Lankan villas, estate bungalows, and safari camps over the past decade. The ones we return to are rarely the largest or loudest.',
            'In Sigiriya, Water Garden Villas pairs wide-open paddy horizons with quiet water pavilions. In Kandy, Hillside Heritage House wakes to temple bells and mist over the valley.',
            'Further south, Galle Fort’s courtyard mansions trade infinity-pool spectacle for shaded colonnades, antique teak, and cooks who shop at the morning fish market.',
        ],
    },
    {
        slug: 'first-timers-guide-to-yala-safari',
        title: "A first-timer's guide to a Yala safari",
        category: 'WILDLIFE',
        publishedAt: 'Oct 29, 2026',
        readTime: '6 min read',
        author: 'Rohan De Alwis · Senior Naturalist',
        featured: false,
        excerpt: 'How to avoid crowded park gates, why Block V rewards patience, and what to pack for a 5:30 AM departure.',
        image: '/images/yala.jpg',
        body: [
            'Yala National Park holds one of the highest leopard densities on earth, yet the difference between a rushed convoy and a memorable morning comes down to timing and sector choice.',
            'Entering at first light—or choosing quieter sectors like Block V and adjacent Lunugamvehera—lets you read fresh pugmarks in the sand without a line of jeeps behind you.',
            'Bring a light windbreaker for the pre-dawn drive, neutral earth-toned layers, and patience: the island’s sloth bears, painted storks, and mugger crocodiles reward those who linger.',
        ],
    },
];
exports.JournalModel = {
    getAll(limit) {
        if (limit && limit > 0) {
            return ARTICLES.slice(0, limit);
        }
        return ARTICLES;
    },
    getBySlug(slug) {
        return ARTICLES.find((a) => a.slug === slug);
    },
};
