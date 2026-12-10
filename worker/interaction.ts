import { parseInteraction } from "../src/lib/interaction";

export type InteractionDataset = { writeDataPoint(point: { indexes: string[]; blobs: string[] }): void };

const maxBytes = 2048;
const reply = (status: number) => new Response(null, {
  status,
  headers: { "Cache-Control": "no-store" },
});

export async function handleInteraction(request: Request, dataset?: InteractionDataset): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
  }
  const { headers } = request;
  if (headers.get("origin") !== new URL(request.url).origin) return reply(403);
  if (headers.get("sec-gpc") === "1" || headers.get("dnt") === "1") return reply(204);
  if (headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply(415);
  }
  if (Number(headers.get("content-length")) > maxBytes) return reply(413);

  const reader = request.body?.getReader();
  if (!reader) return reply(400);
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  let blobs: string[] | undefined;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.byteLength > maxBytes) {
        await reader.cancel();
        return reply(413);
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    blobs = parseInteraction(JSON.parse(new TextDecoder().decode(bytes.subarray(0, length))));
  } catch {
    return reply(400);
  } finally {
    reader.releaseLock();
  }
  if (!blobs) return reply(400);

  if (!dataset) return reply(503);
  try {
    dataset.writeDataPoint({ indexes: ["urmom.systems"], blobs });
  } catch {
    return reply(503);
  }
  return reply(204);
}
