import { Request, Response } from 'express';
import { ExperienceModel } from '../models/experience.model';

export const ExperienceController = {
  list(_req: Request, res: Response): void {
    res.locals.sendGateway(ExperienceModel.getAll());
  },

  getOne(req: Request, res: Response): void {
    const slug = String(req.params.slug || '');
    const item = ExperienceModel.getBySlug(slug);
    if (!item) {
      res.locals.sendGatewayError('Experience not found', 404);
      return;
    }
    res.locals.sendGateway(item);
  },
};
