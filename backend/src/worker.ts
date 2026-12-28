import { createApp } from './app';
import { createD1Adapter } from './db/d1';
import { ensureEnvAdmin } from './services/auth';
import { defaultLanUrls } from './services/learning';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  MANMAN_ALLOW_UNCLAIMED_DEFAULT?: string;
  MANMAN_ADMIN_USER?: string;
  MANMAN_ADMIN_PASS?: string;
}

let envAdminInitialized = false;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const db = createD1Adapter(env.DB);
    if (!envAdminInitialized && env.MANMAN_ADMIN_USER && env.MANMAN_ADMIN_PASS) {
      envAdminInitialized = true;
      await ensureEnvAdmin(db, env.MANMAN_ADMIN_USER, env.MANMAN_ADMIN_PASS);
    }

    const allowUnclaimed = ['1', 'true', 'yes'].includes(
      String(env.MANMAN_ALLOW_UNCLAIMED_DEFAULT || '').trim().toLowerCase(),
    );

    const app = createApp({
      runtimeName: 'cloudflare-workers',
      allowUnclaimedDefault: allowUnclaimed,
      db,
      assets: {
        async fetchAsset(mappedRelPath: string, origRequest: Request) {
          const assetUrl = new URL(`/${mappedRelPath}`, origRequest.url);
          return env.ASSETS.fetch(new Request(assetUrl.toString(), { method: 'GET' }));
        },
      },
      getLanUrls(baseUrl: string) {
        return defaultLanUrls(baseUrl, 443);
      },
      envAdminUser: env.MANMAN_ADMIN_USER,
      envAdminPass: env.MANMAN_ADMIN_PASS,
    });

    return app.fetch(request);
  },
};
