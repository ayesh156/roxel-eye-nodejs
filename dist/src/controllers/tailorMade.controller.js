"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TailorMadeController = void 0;
const zod_1 = require("zod");
const tailorMade_model_1 = require("../models/tailorMade.model");
const estimateSchema = zod_1.z.object({
    startDate: zod_1.z.string().optional(),
    days: zod_1.z.coerce.number().int().min(2).max(21),
    adults: zod_1.z.coerce.number().int().min(1).max(20),
    children: zod_1.z.coerce.number().int().min(0).max(20),
    rooms: zod_1.z.coerce.number().int().min(1).max(10),
    daySelections: zod_1.z
        .array(zod_1.z.object({
        day: zod_1.z.coerce.number().int().min(1),
        destination: zod_1.z.string(),
        hotelId: zod_1.z.string(),
    }))
        .default([]),
    vehicleId: zod_1.z.enum(['sedan', 'suv', 'van', 'none']).default('sedan'),
    extraIds: zod_1.z.array(zod_1.z.string()).default([]),
    paymentOption: zod_1.z.enum(['full', 'advance']).default('advance'),
});
exports.TailorMadeController = {
    options(_req, res) {
        res.locals.sendGateway(tailorMade_model_1.TailorMadeModel.getOptions());
    },
    estimate(req, res) {
        const parsed = estimateSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid pricing input', 400);
            return;
        }
        const breakdown = tailorMade_model_1.TailorMadeModel.calculateEstimate(parsed.data);
        res.locals.sendGateway(breakdown);
    },
};
