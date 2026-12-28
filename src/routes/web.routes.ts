import { Router } from 'express';
import { PageController } from '../controllers/page.controller';

const webRouter = Router();

webRouter.get('/', PageController.home);
webRouter.get('/destinations', PageController.destinations);
webRouter.get('/tours', PageController.tours);
webRouter.get('/tours/:slug', PageController.tourDetail);
webRouter.get('/experiences', PageController.experiences);
webRouter.get('/tailor-made', PageController.tailorMade);
webRouter.get('/our-story', PageController.ourStory);
webRouter.get('/journal', PageController.journal);
webRouter.get('/journal/:slug', PageController.journalDetail);
webRouter.get('/contact', PageController.contact);
webRouter.get('/gateway-lab', PageController.gatewayLab);

export default webRouter;
