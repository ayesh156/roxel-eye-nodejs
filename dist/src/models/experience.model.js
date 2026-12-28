"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExperienceModel = void 0;
const EXPERIENCES = [
    {
        index: '01',
        slug: 'wildlife',
        shortLabel: 'WILDLIFE',
        title: 'Wildlife at first light',
        subtitle: 'Quiet sectors, senior trackers, unhurried mornings',
        description: 'Enter Yala, Wilpattu, or Minneriya at dawn in a private 4x4 with a seasoned naturalist—far from convoy traffic, pausing for breakfast beside a forest lagoon.',
        location: 'Yala, Wilpattu & Minneriya',
        duration: 'Half or full day',
        image: '/images/yala.jpg',
    },
    {
        index: '02',
        slug: 'tea',
        shortLabel: 'TEA',
        title: 'Tea, from leaf to cup',
        subtitle: 'Heirloom estates and private tastings in the mist',
        description: 'Walk dew-drenched hillsides alongside estate pluckers, step inside century-old rolling rooms, and taste single-origin silver tips with a resident tea planter.',
        location: 'Nuwara Eliya, Hatton & Ella',
        duration: '3 – 4 hours',
        image: '/images/tea-estate.jpg',
    },
    {
        index: '03',
        slug: 'rituals',
        shortLabel: 'RITUALS',
        title: 'Rituals and temples',
        subtitle: 'Sacred drums, lotus offerings, quiet courtyards',
        description: 'Experience the evening Thevava drumming in Kandy or dawn almsgiving at a forest monastery, guided with deep cultural sensitivity and context.',
        location: 'Kandy, Anuradhapura & Dambulla',
        duration: '2 – 3 hours',
        image: '/images/kandy.jpg',
    },
    {
        index: '04',
        slug: 'sea',
        shortLabel: 'SEA',
        title: 'Slow days by the sea',
        subtitle: 'Private catamarans, coral coves, warm Indian Ocean',
        description: 'Set sail at sunrise from Mirissa or Weligama aboard a private catamaran in search of blue whales, returning for grilled reef fish beneath coconut palms.',
        location: 'Mirissa, Galle & Trincomalee',
        duration: 'Morning or full day',
        image: '/images/mirissa.jpg',
    },
    {
        index: '05',
        slug: 'ayurveda',
        shortLabel: 'AYURVEDA',
        title: 'Ayurveda and stillness',
        subtitle: 'Physician-led herbal therapies in forest sanctuaries',
        description: 'Restore rhythm with authentic dosha consultations, warm herbal oil treatments, and garden-to-table nourishment in quiet southern estates.',
        location: 'Koggala, Tangalle & Kandy',
        duration: 'Half day to multi-day',
        image: '/images/galle.jpg',
    },
    {
        index: '06',
        slug: 'table',
        shortLabel: 'TABLE',
        title: 'The Sri Lankan table',
        subtitle: 'Clay-pot curries, Jaffna spice, market mornings',
        description: 'Forage fresh curry leaves, jakfruit, and heirloom rice with a village cook—grinding spices on a granite miris gala over a wood-fired hearth.',
        location: 'Island-wide',
        duration: '3 hours',
        image: '/images/ella.jpg',
    },
];
exports.ExperienceModel = {
    getAll() {
        return EXPERIENCES;
    },
    getBySlug(slug) {
        return EXPERIENCES.find((e) => e.slug === slug);
    },
};
