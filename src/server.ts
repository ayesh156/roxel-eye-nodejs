import app from './app';
import { config } from './config/env';

app.listen(config.port, () => {
  console.log(`Serendia Journeys MVC running at http://localhost:${config.port}`);
});
