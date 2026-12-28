"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingModel = void 0;
const crypto_1 = __importDefault(require("crypto"));
exports.BookingModel = {
    createTailorMadeBooking(input) {
        const code = 'SJ-' + crypto_1.default.randomBytes(3).toString('hex').toUpperCase();
        return {
            bookingCode: code,
            type: 'tailor-made',
            paymentMethod: 'bank-transfer',
            ...input,
            createdAt: new Date().toISOString(),
        };
    },
    createTourInquiry(input) {
        const code = 'SJ-INQ-' + crypto_1.default.randomBytes(2).toString('hex').toUpperCase();
        return {
            inquiryCode: code,
            type: 'tour-inquiry',
            ...input,
            createdAt: new Date().toISOString(),
        };
    },
};
