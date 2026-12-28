import crypto from 'crypto';
import { TailorMadeEstimateBreakdown } from './tailorMade.model';

export interface TailorMadeBookingRecord {
  bookingCode: string;
  type: 'tailor-made';
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  startDate: string;
  paymentMethod: 'bank-transfer';
  estimate: TailorMadeEstimateBreakdown;
  createdAt: string;
}

export interface TourInquiryRecord {
  inquiryCode: string;
  type: 'tour-inquiry';
  tourSlug: string;
  preferredDate: string;
  adults: number;
  children: number;
  guestName: string;
  guestEmail: string;
  notes?: string;
  createdAt: string;
}

export const BookingModel = {
  createTailorMadeBooking(input: Omit<TailorMadeBookingRecord, 'bookingCode' | 'createdAt' | 'type' | 'paymentMethod'>): TailorMadeBookingRecord {
    const code = 'SJ-' + crypto.randomBytes(3).toString('hex').toUpperCase();
    return {
      bookingCode: code,
      type: 'tailor-made',
      paymentMethod: 'bank-transfer',
      ...input,
      createdAt: new Date().toISOString(),
    };
  },

  createTourInquiry(input: Omit<TourInquiryRecord, 'inquiryCode' | 'createdAt' | 'type'>): TourInquiryRecord {
    const code = 'SJ-INQ-' + crypto.randomBytes(2).toString('hex').toUpperCase();
    return {
      inquiryCode: code,
      type: 'tour-inquiry',
      ...input,
      createdAt: new Date().toISOString(),
    };
  },
};
