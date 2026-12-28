import { Request, Response } from 'express';
import { z } from 'zod';
import { TailorMadeModel } from '../models/tailorMade.model';

const estimateSchema = z.object({
  startDate: z.string().optional(),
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

export const TailorMadeController = {
  options(_req: Request, res: Response): void {
    res.locals.sendGateway(TailorMadeModel.getOptions());
  },

  estimate(req: Request, res: Response): void {
    const parsed = estimateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid pricing input', 400);
      return;
    }
    const breakdown = TailorMadeModel.calculateEstimate(parsed.data);
    res.locals.sendGateway(breakdown);
  },
};
