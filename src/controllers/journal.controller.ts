import { Request, Response } from 'express';
import { JournalModel } from '../models/journal.model';

export const JournalController = {
  list(req: Request, res: Response): void {
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    res.locals.sendGateway(JournalModel.getAll(limit));
  },

  getOne(req: Request, res: Response): void {
    const slug = String(req.params.slug || '');
    const article = JournalModel.getBySlug(slug);
    if (!article) {
      res.locals.sendGatewayError('Article not found', 404);
      return;
    }
    res.locals.sendGateway(article);
  },
};
