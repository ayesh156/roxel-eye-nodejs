import { Request, Response } from 'express';
import { TourModel } from '../models/tour.model';

export const TourController = {
  list(req: Request, res: Response): void {
    const featured = req.query.featured === 'true';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const data = TourModel.getAll({ featured, category });
    res.locals.sendGateway(data);
  },

  getOne(req: Request, res: Response): void {
    const slug = String(req.params.slug || '');
    const tour = TourModel.getBySlug(slug);
    if (!tour) {
      res.locals.sendGatewayError('Tour not found', 404);
      return;
    }
    res.locals.sendGateway(tour);
  },
};
