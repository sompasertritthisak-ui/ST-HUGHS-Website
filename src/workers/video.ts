/**
 * GET /video/<name> — the school's films, streamed from the R2 bucket (key `video/<name>`) before Next.js runs, so a
 * play costs one cheap request and no page render. Byte ranges are honoured (Safari and iOS refuse to play video
 * without them, and seeking needs them). Names are fixed by scripts/videos (lowercase, versioned), so responses are
 * cached for a year.
 */
type R2Range = { offset?: number; length?: number; suffix?: number };
type R2Object = {
  size: number;
  httpEtag: string;
  range?: R2Range;
  body?: ReadableStream;
  writeHttpMetadata(headers: Headers): void;
};
type R2Bucket = {
  get(key: string, options?: { range?: Headers; onlyIf?: Headers }): Promise<R2Object | null>;
  head(key: string): Promise<R2Object | null>;
};

const NAME = /^\/video\/([a-z0-9][a-z0-9-]*\.(?:mp4|vtt))$/;

export function isVideoRequest(url: URL): boolean {
  return url.pathname.startsWith("/video/");
}

export async function serveVideo(request: Request, bucket: R2Bucket | undefined): Promise<Response> {
  const name = new URL(request.url).pathname.match(NAME)?.[1];
  if (!name || !bucket) return new Response("Not found", { status: 404 });
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  const key = `video/${name}`;
  let object: R2Object | null;
  try {
    object = request.method === "HEAD" ? await bucket.head(key) : await bucket.get(key, { range: request.headers, onlyIf: request.headers });
  } catch {
    // R2 rejects a range it cannot satisfy.
    const head = await bucket.head(key);
    return new Response(null, { status: head ? 416 : 404, headers: head ? { "Content-Range": `bytes */${head.size}` } : {} });
  }
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cross-Origin-Resource-Policy", "same-origin");

  if (request.method === "HEAD") {
    headers.set("Content-Length", String(object.size));
    return new Response(null, { headers });
  }
  // A failed If-None-Match / If-Match comes back without a body.
  if (!object.body) return new Response(null, { status: request.headers.has("if-none-match") ? 304 : 412, headers });

  const r = object.range;
  if (request.headers.has("range") && r) {
    const offset = r.suffix !== undefined ? object.size - r.suffix : (r.offset ?? 0);
    const length = r.suffix !== undefined ? r.suffix : (r.length ?? object.size - offset);
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    return new Response(object.body, { status: 206, headers });
  }
  return new Response(object.body, { headers });
}
