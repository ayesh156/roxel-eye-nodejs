import { Request, Response } from 'express';
import { z } from 'zod';
import { ContactModel } from '../models/contact.model';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().optional(),
  travelWindow: z.string().trim().optional(),
  guests: z.string().trim().optional(),
  message: z.string().trim().min(5, 'Please share a brief note about your travel plans'),
});

export const ContactController = {
  submit(req: Request, res: Response): void {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.locals.sendGatewayError(parsed.error.issues[0]?.message || 'Invalid contact form', 400);
      return;
    }
    const record = ContactModel.create(parsed.data);
    res.locals.sendGateway(record, 201);
  },
};
