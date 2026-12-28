"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DestinationController = void 0;
const destination_model_1 = require("../models/destination.model");
exports.DestinationController = {
    list(req, res) {
        const data = destination_model_1.DestinationModel.getAll();
        res.locals.sendGateway(data);
    },
    getOne(req, res) {
        const slug = String(req.params.slug || '');
        const item = destination_model_1.DestinationModel.getBySlug(slug);
        if (!item) {
            res.locals.sendGatewayError('Destination not found', 404);
            return;
        }
        res.locals.sendGateway(item);
    },
};
