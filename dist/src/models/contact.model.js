"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactModel = void 0;
const crypto_1 = __importDefault(require("crypto"));
exports.ContactModel = {
    create(input) {
        return {
            referenceId: 'MSG-' + crypto_1.default.randomBytes(3).toString('hex').toUpperCase(),
            ...input,
            createdAt: new Date().toISOString(),
        };
    },
};
