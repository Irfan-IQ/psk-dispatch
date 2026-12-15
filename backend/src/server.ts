import { createApp } from './app';
import { env } from './config/env';
import { bootstrap } from './bootstrap';

const app = createApp();
app.listen(env.PORT, async () => {
  // eslint-disable-next-line no-console
  console.log(`[psk-dispatch] listening on :${env.PORT} (${env.NODE_ENV})`);
  await bootstrap();
});
