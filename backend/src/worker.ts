import { createApp } from './app';
import { createD1Adapter } from './db/d1';
import { ensureEnvAdmin } from './services/auth';
import { defaultLanUrls } from './services/learning';

export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  API?: Fetcher;
  MANMAN_API_MODE?: 'bootstrap' | 'all' | 'off';
  MANMAN_ALLOW_UNCLAIMED_DEFAULT?: string;
  MANMAN_ADMIN_USER?: string;
  MANMAN_ADMIN_PASS?: string;
}

let envAdminInitialized = false;

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    const isApi = path.startsWith('/api/');
    // A private API Worker has no public routes or asset binding.
    if (!isApi && !env.ASSETS) return new Response(null, { status: 404 });
    if (env.API && isApi && (env.MANMAN_API_MODE === 'all' ||
        (env.MANMAN_API_MODE === 'bootstrap' && path === '/api/edu/bootstrap' && request.method === 'GET'))) {
      // Preserve the original URL, cookies, Origin and body. Never replay a failed write.
      return env.API.fetch(request);
    }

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
          if (!env.ASSETS) return new Response(null, { status: 404 });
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
