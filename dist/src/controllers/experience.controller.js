"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExperienceController = void 0;
const experience_model_1 = require("../models/experience.model");
exports.ExperienceController = {
    list(_req, res) {
        res.locals.sendGateway(experience_model_1.ExperienceModel.getAll());
    },
    getOne(req, res) {
        const slug = String(req.params.slug || '');
        const item = experience_model_1.ExperienceModel.getBySlug(slug);
        if (!item) {
            res.locals.sendGatewayError('Experience not found', 404);
            return;
        }
        res.locals.sendGateway(item);
    },
};
