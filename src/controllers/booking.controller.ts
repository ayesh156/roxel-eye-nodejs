import { Request, Response } from 'express';
import { z } from 'zod';
import { BookingModel } from '../models/booking.model';
import { TailorMadeModel } from '../models/tailorMade.model';

const createBookingSchema = z.object({
  guestName: z.string().trim().min(2, 'Please enter your full name'),
  guestEmail: z.string().trim().email('Please enter a valid email address'),
  guestPhone: z.string().trim().min(5, 'Please enter a contact number'),
  notes: z.string().trim().max(1200).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  days: z.coerce.number().int().min(2).max(21),
  adults: z.coerce.number().int().min(1).max(20),
  children: z.coerce.number().int().min(0).max(20),
  rooms: z.coerce.number().int().min(1).max(10),
  daySelections: z
    .array(
      z.object({
        day: z.coerce.number().int().min(1),
        destination: z.string(),
        hotelId: z.string(),
      })
    )
    .default([]),
  vehicleId: z.enum(['sedan', 'suv', 'van', 'none']).default('sedan'),
  extraIds: z.array(z.string()).default([]),
  paymentOption: z.enum(['full', 'advance']).default('advance'),
});

const inquirySchema = z.object({
  tourSlug: z.string().min(1),
  preferredDate: z.string().min(1, 'Please select a preferred start date'),
  adults: z.coerce.number().int().min(1).max(20),
  children: z.coerce.number().int().min(0).max(20),
  guestName: z.string().trim().min(2, 'Please enter your name'),
  guestEmail: z.string().trim().email('Please enter a valid email address'),
  notes: z.string().trim().max(1000).optional(),
});

export const BookingController = {
  create(req: Request, res: Response): void {
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid booking details', 400);
      return;
    }

    const estimate = TailorMadeModel.calculateEstimate(parsed.data);
    const record = BookingModel.createTailorMadeBooking({
      guestName: parsed.data.guestName,
      guestEmail: parsed.data.guestEmail,
      guestPhone: parsed.data.guestPhone,
      notes: parsed.data.notes,
      startDate: parsed.data.startDate,
      estimate,
    });

    res.locals.sendGateway(record, 201);
  },

  inquiry(req: Request, res: Response): void {
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid inquiry details', 400);
      return;
    }

    const record = BookingModel.createTourInquiry(parsed.data);
    res.locals.sendGateway(record, 201);
  },
};
