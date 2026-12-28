"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JournalController = void 0;
const journal_model_1 = require("../models/journal.model");
exports.JournalController = {
    list(req, res) {
        const limit = req.query.limit ? Number(req.query.limit) : undefined;
        res.locals.sendGateway(journal_model_1.JournalModel.getAll(limit));
    },
    getOne(req, res) {
        const slug = String(req.params.slug || '');
        const article = journal_model_1.JournalModel.getBySlug(slug);
        if (!article) {
            res.locals.sendGatewayError('Article not found', 404);
            return;
        }
        res.locals.sendGateway(article);
    },
};
