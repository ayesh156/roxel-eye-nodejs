"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PageController = void 0;
const env_1 = require("../config/env");
const destination_model_1 = require("../models/destination.model");
const tour_model_1 = require("../models/tour.model");
const experience_model_1 = require("../models/experience.model");
const tailorMade_model_1 = require("../models/tailorMade.model");
const journal_model_1 = require("../models/journal.model");
const registry_1 = require("../gateway/registry");
function commonLocals(activePath, title, description) {
    return {
        title,
        description,
        activePath,
        enableGatewayLab: env_1.config.enableGatewayLab,
    };
}
exports.PageController = {
    home(_req, res) {
        const destinations = destination_model_1.DestinationModel.getAll();
        const featuredTours = tour_model_1.TourModel.getAll({ featured: true });
        const experiences = experience_model_1.ExperienceModel.getAll();
        const journalPosts = journal_model_1.JournalModel.getAll(3);
        res.render('pages/home', {
            ...commonLocals('/', 'Serendia Journeys — Private Luxury Travel in Sri Lanka', 'Handcrafted private journeys across Sri Lanka: Sigiriya, Kandy, Ella, Yala, Galle, and Mirissa.'),
            destinations,
            featuredTours,
            experiences,
            journalPosts,
        });
    },
    destinations(_req, res) {
        const destinations = destination_model_1.DestinationModel.getAll();
        res.render('pages/destinations', {
            ...commonLocals('/destinations', 'Destinations — Serendia Journeys', 'Six places, one island: Sigiriya, Kandy, Ella, Yala, Galle, and Mirissa.'),
            destinations,
        });
    },
    tours(req, res) {
        const category = typeof req.query.category === 'string' ? req.query.category : 'ALL';
        const tours = tour_model_1.TourModel.getAll({ category });
        res.render('pages/tours', {
            ...commonLocals('/tours', 'Tour Packages — Serendia Journeys', 'Curated private Sri Lanka tour itineraries designed by our Colombo desk.'),
            tours,
            activeCategory: category,
        });
    },
    tourDetail(req, res) {
        const slug = String(req.params.slug || '');
        const tour = tour_model_1.TourModel.getBySlug(slug);
        if (!tour) {
            res.status(404).render('pages/error', {
                ...commonLocals('/tours', 'Tour Not Found — Serendia Journeys', 'Requested tour was not found.'),
                statusCode: 404,
                message: 'We could not find that tour itinerary.',
            });
            return;
        }
        res.render('pages/tour-detail', {
            ...commonLocals('/tours', `${tour.title} — Serendia Journeys`, tour.summary),
            tour,
        });
    },
    experiences(_req, res) {
        const experiences = experience_model_1.ExperienceModel.getAll();
        res.render('pages/experiences', {
            ...commonLocals('/experiences', 'Experiences — Serendia Journeys', 'Six ways into Sri Lanka: wildlife, Ceylon tea, temple rituals, ocean sails, Ayurveda, and cuisine.'),
            experiences,
        });
    },
    tailorMade(_req, res) {
        const options = tailorMade_model_1.TailorMadeModel.getOptions();
        const initialEstimate = tailorMade_model_1.TailorMadeModel.calculateEstimate({
            days: 5,
            adults: 2,
            children: 0,
            rooms: 1,
            daySelections: [
                { day: 1, destination: 'Sigiriya', hotelId: 'sig-water' },
                { day: 2, destination: 'Kandy', hotelId: 'kan-hillside' },
                { day: 3, destination: 'Ella', hotelId: 'ell-ridge' },
                { day: 4, destination: 'Yala', hotelId: 'yal-leopard' },
            ],
            vehicleId: 'sedan',
            extraIds: [],
            paymentOption: 'advance',
        });
        res.render('pages/tailor-made', {
            ...commonLocals('/tailor-made', 'Tailor-Made Builder — Serendia Journeys', 'Design your private Sri Lanka route day by day with live transparent pricing.'),
            options,
            initialEstimate,
        });
    },
    ourStory(_req, res) {
        res.render('pages/our-story', {
            ...commonLocals('/our-story', 'Our Story — Serendia Journeys', 'Small by design: our Colombo travel desk and the standards we insist on.'),
        });
    },
    journal(_req, res) {
        const articles = journal_model_1.JournalModel.getAll();
        res.render('pages/journal', {
            ...commonLocals('/journal', 'Journal — Serendia Journeys', 'Notes from the road across Sri Lanka.'),
            featuredArticle: articles[0],
            articles: articles.slice(1),
        });
    },
    journalDetail(req, res) {
        const slug = String(req.params.slug || '');
        const article = journal_model_1.JournalModel.getBySlug(slug);
        if (!article) {
            res.status(404).render('pages/error', {
                ...commonLocals('/journal', 'Article Not Found — Serendia Journeys', 'Article not found.'),
                statusCode: 404,
                message: 'That journal note could not be found.',
            });
            return;
        }
        res.render('pages/journal-detail', {
            ...commonLocals('/journal', `${article.title} — Serendia Journeys`, article.excerpt),
            article,
        });
    },
    contact(_req, res) {
        res.render('pages/contact', {
            ...commonLocals('/contact', 'Contact — Serendia Journeys', 'Speak directly with a Colombo travel designer.'),
        });
    },
    gatewayLab(_req, res) {
        if (!env_1.config.enableGatewayLab) {
            res.status(404).render('pages/error', {
                ...commonLocals('/gateway-lab', 'Not Enabled — Serendia Journeys', 'Gateway Lab is disabled.'),
                statusCode: 404,
                message: 'The API Gateway Lab is currently disabled.',
            });
            return;
        }
        const registry = (0, registry_1.getGatewayRegistrySnapshot)();
        res.render('pages/gateway-lab', {
            ...commonLocals('/gateway-lab', 'API Gateway Lab — Serendia Journeys', 'Interactive Level-3 API Gateway visualizer and stateless fault-isolation tester.'),
            registry,
        });
    },
};
