import { Request, Response } from 'express';
import { getGatewayRegistrySnapshot } from '../gateway/registry';

export const HealthController = {
  status(_req: Request, res: Response): void {
    const services = getGatewayRegistrySnapshot();
    res.locals.sendGateway({
      status: 'operational',
      timestamp: new Date().toISOString(),
      timezone: 'Asia/Colombo',
      architecture: 'Level-3 API Gateway (Express MVC Serverless)',
      services,
    });
  },
};
