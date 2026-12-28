import { Request, Response } from 'express';
import { DestinationModel } from '../models/destination.model';

export const DestinationController = {
  list(req: Request, res: Response): void {
    const data = DestinationModel.getAll();
    res.locals.sendGateway(data);
  },

  getOne(req: Request, res: Response): void {
    const slug = String(req.params.slug || '');
    const item = DestinationModel.getBySlug(slug);
    if (!item) {
      res.locals.sendGatewayError('Destination not found', 404);
      return;
    }
    res.locals.sendGateway(item);
  },
};
