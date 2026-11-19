import { describe, expect, it } from "vitest";
import { serveVideo } from "./video";

const SIZE = 1000;

/** Just enough of R2: ranges are parsed the way R2 parses the Range header. */
function bucket(keys = ["video/campus-tour.mp4"]) {
  const found = (key: string) => keys.includes(key);
  const base = (key: string) => ({
    size: SIZE,
    httpEtag: '"abc"',
    writeHttpMetadata: (h: Headers) => h.set("Content-Type", key.endsWith(".vtt") ? "text/vtt" : "video/mp4"),
  });
  return {
    async head(key: string) {
      return found(key) ? base(key) : null;
    },
    async get(key: string, options?: { range?: Headers }) {
      if (!found(key)) return null;
      const header = options?.range?.get("range");
      const body = new ReadableStream();
      if (!header) return { ...base(key), body };
      const [, a, b] = header.match(/bytes=(\d*)-(\d*)/) ?? [];
      if (a === "") return { ...base(key), body, range: { suffix: Number(b) } };
      if (Number(a) >= SIZE) throw new Error("InvalidRange");
      const offset = Number(a);
      return { ...base(key), body, range: b === "" ? { offset } : { offset, length: Number(b) - offset + 1 } };
    },
  };
}

const req = (path: string, init?: RequestInit) => new Request(`https://example.org${path}`, init);

describe("serveVideo", () => {
  it("streams the whole file with range support advertised", async () => {
    const res = await serveVideo(req("/video/campus-tour.mp4"), bucket());
    expect(res.status).toBe(200);
    expect(res.headers.get("Accept-Ranges")).toBe("bytes");
    expect(res.headers.get("Content-Type")).toBe("video/mp4");
  });

  it("answers a byte range with 206 and Content-Range", async () => {
    const res = await serveVideo(req("/video/campus-tour.mp4", { headers: { Range: "bytes=0-1" } }), bucket());
    expect(res.status).toBe(206);
    expect(res.headers.get("Content-Range")).toBe("bytes 0-1/1000");
  });

  it("handles open-ended and suffix ranges", async () => {
    const open = await serveVideo(req("/video/campus-tour.mp4", { headers: { Range: "bytes=900-" } }), bucket());
    expect(open.headers.get("Content-Range")).toBe("bytes 900-999/1000");
    const tail = await serveVideo(req("/video/campus-tour.mp4", { headers: { Range: "bytes=-100" } }), bucket());
    expect(tail.headers.get("Content-Range")).toBe("bytes 900-999/1000");
  });

  it("returns 416 for a range past the end", async () => {
    const res = await serveVideo(req("/video/campus-tour.mp4", { headers: { Range: "bytes=5000-" } }), bucket());
    expect(res.status).toBe(416);
    expect(res.headers.get("Content-Range")).toBe("bytes */1000");
  });

  it("refuses names outside the video folder or with odd characters", async () => {
    for (const path of ["/video/../uploads/x.mp4", "/video/Campus Tour.mp4", "/video/x.svg", "/video/"]) {
      expect((await serveVideo(req(path), bucket())).status).toBe(404);
    }
    expect((await serveVideo(req("/video/missing.mp4"), bucket())).status).toBe(404);
    expect((await serveVideo(req("/video/campus-tour.mp4"), undefined)).status).toBe(404);
  });

  it("allows only GET and HEAD", async () => {
    const res = await serveVideo(req("/video/campus-tour.mp4", { method: "POST" }), bucket());
    expect(res.status).toBe(405);
    const head = await serveVideo(req("/video/campus-tour.mp4", { method: "HEAD" }), bucket());
    expect(head.status).toBe(200);
    expect(head.headers.get("Content-Length")).toBe("1000");
  });
});
