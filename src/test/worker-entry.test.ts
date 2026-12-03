// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

const { fetchHandler } = vi.hoisted(() => ({ fetchHandler: vi.fn() }));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: { fetch: fetchHandler } }));

import worker from "../server";

afterEach(() => {
  vi.restoreAllMocks();
  fetchHandler.mockReset();
});

function request(path: string, accept = "text/html", method = "GET") {
  return new Request(`https://example.com${path}`, { headers: { accept }, method });
}

describe("Worker entrypoint", () => {
  it("passes through responses, including intentional API errors", async () => {
    const response = Response.json({ error: "Expected API error" }, { status: 503 });
    fetchHandler.mockResolvedValue(response);
    const req = request("/api/public/contact");
    expect(await worker.fetch(req)).toBe(response);
    expect(fetchHandler).toHaveBeenCalledWith(req);
  });

  it("isolates concurrent errors and never includes details in responses", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    let rejectFirst!: (error: Error) => void;
    fetchHandler.mockImplementation((req: Request) => {
      if (new URL(req.url).pathname === "/first") {
        return new Promise<Response>((_, reject) => {
          rejectFirst = reject;
        });
      }
      throw new Error("second-private-detail");
    });
    const first = worker.fetch(request("/first"));
    const second = await worker.fetch(request("/api/second"));
    rejectFirst(new Error("first-private-detail"));
    const firstResponse = await first;

    expect(log).toHaveBeenCalledTimes(2);
    expect(log.mock.calls[0]?.[0]).toContain("second-private-detail");
    expect(log.mock.calls[0]?.[0]).not.toContain("first-private-detail");
    expect(log.mock.calls[1]?.[0]).toContain("first-private-detail");
    expect(log.mock.calls[1]?.[0]).not.toContain("second-private-detail");
    expect(firstResponse.status).toBe(500);
    expect(firstResponse.headers.get("content-type")).toContain("text/html");
    expect(await firstResponse.text()).not.toContain("private-detail");
    expect(second.status).toBe(500);
    expect(second.headers.get("content-type")).toContain("application/json");
    expect(JSON.stringify(await second.json())).not.toContain("private-detail");
  });

  it("preserves thrown redirects", async () => {
    const response = new Response(null, { status: 302, headers: { location: "/" } });
    fetchHandler.mockRejectedValue(response);
    expect(await worker.fetch(request("/redirect"))).toBe(response);
  });

  it("returns no body for failed HEAD requests", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchHandler.mockRejectedValue(new Error("failed"));
    const response = await worker.fetch(request("/", "text/html", "HEAD"));
    expect(response.status).toBe(500);
    expect(await response.text()).toBe("");
  });
});
