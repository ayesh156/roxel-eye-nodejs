"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingController = void 0;
const zod_1 = require("zod");
const booking_model_1 = require("../models/booking.model");
const tailorMade_model_1 = require("../models/tailorMade.model");
const createBookingSchema = zod_1.z.object({
    guestName: zod_1.z.string().trim().min(2, 'Please enter your full name'),
    guestEmail: zod_1.z.string().trim().email('Please enter a valid email address'),
    guestPhone: zod_1.z.string().trim().min(5, 'Please enter a contact number'),
    notes: zod_1.z.string().trim().max(1200).optional(),
    startDate: zod_1.z.string().min(1, 'Start date is required'),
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
const inquirySchema = zod_1.z.object({
    tourSlug: zod_1.z.string().min(1),
    preferredDate: zod_1.z.string().min(1, 'Please select a preferred start date'),
    adults: zod_1.z.coerce.number().int().min(1).max(20),
    children: zod_1.z.coerce.number().int().min(0).max(20),
    guestName: zod_1.z.string().trim().min(2, 'Please enter your name'),
    guestEmail: zod_1.z.string().trim().email('Please enter a valid email address'),
    notes: zod_1.z.string().trim().max(1000).optional(),
});
exports.BookingController = {
    create(req, res) {
        const parsed = createBookingSchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid booking details', 400);
            return;
        }
        const estimate = tailorMade_model_1.TailorMadeModel.calculateEstimate(parsed.data);
        const record = booking_model_1.BookingModel.createTailorMadeBooking({
            guestName: parsed.data.guestName,
            guestEmail: parsed.data.guestEmail,
            guestPhone: parsed.data.guestPhone,
            notes: parsed.data.notes,
            startDate: parsed.data.startDate,
            estimate,
        });
        res.locals.sendGateway(record, 201);
    },
    inquiry(req, res) {
        const parsed = inquirySchema.safeParse(req.body);
        if (!parsed.success) {
            res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid inquiry details', 400);
            return;
        }
        const record = booking_model_1.BookingModel.createTourInquiry(parsed.data);
        res.locals.sendGateway(record, 201);
    },
};
