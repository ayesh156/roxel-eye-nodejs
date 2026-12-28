"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactController = void 0;
const zod_1 = require("zod");
const contact_model_1 = require("../models/contact.model");
const contactSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, 'Please enter your name'),
    email: zod_1.z.string().trim().email('Please enter a valid email address'),
    phone: zod_1.z.string().trim().optional(),
    travelWindow: zod_1.z.string().trim().optional(),
    guests: zod_1.z.string().trim().optional(),
    message: zod_1.z.string().trim().min(5, 'Please share a brief note about your travel plans'),
});
exports.ContactController = {
    submit(req, res) {
        const parsed = contactSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid contact form', 400);
            return;
        }
        const record = contact_model_1.ContactModel.create(parsed.data);
        res.locals.sendGateway(record, 201);
    },
};
