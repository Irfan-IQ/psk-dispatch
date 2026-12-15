import { createApp } from './app';
import { env } from './config/env';

const app = createApp();
app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[psk-dispatch] listening on :${env.PORT} (${env.NODE_ENV})`);
});
