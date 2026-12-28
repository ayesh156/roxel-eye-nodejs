"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TourController = void 0;
const tour_model_1 = require("../models/tour.model");
exports.TourController = {
    list(req, res) {
        const featured = req.query.featured === 'true';
        const category = typeof req.query.category === 'string' ? req.query.category : undefined;
        const data = tour_model_1.TourModel.getAll({ featured, category });
        res.locals.sendGateway(data);
    },
    getOne(req, res) {
        const slug = String(req.params.slug || '');
        const tour = tour_model_1.TourModel.getBySlug(slug);
        if (!tour) {
            res.locals.sendGatewayError('Tour not found', 404);
            return;
        }
        res.locals.sendGateway(tour);
    },
};
