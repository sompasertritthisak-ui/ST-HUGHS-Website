// The Worker Cloudflare runs (wrangler.jsonc "main"): OpenNext's generated Next.js worker, plus this site's own
// Durable Object for rate limits and the /video/* stream from R2. `.open-next/worker.js` exists after
// `opennextjs-cloudflare build`.
import handler from "./.open-next/worker.js";
import { isVideoRequest, serveVideo } from "./src/workers/video";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";
export { RateLimiter } from "./src/workers/rate-limiter";

const worker = {
  ...handler,
  fetch(request, env, ctx) {
    if (isVideoRequest(new URL(request.url))) return serveVideo(request, env.MEDIA_BUCKET);
    return handler.fetch(request, env, ctx);
  },
};

export default worker;
