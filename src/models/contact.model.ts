import crypto from 'crypto';

export interface ContactRecord {
  referenceId: string;
  name: string;
  email: string;
  phone?: string;
  travelWindow?: string;
  guests?: string;
  message: string;
  createdAt: string;
}

export const ContactModel = {
  create(input: Omit<ContactRecord, 'referenceId' | 'createdAt'>): ContactRecord {
    return {
      referenceId: 'MSG-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
      ...input,
      createdAt: new Date().toISOString(),
    };
  },
};
