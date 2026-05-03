import { afterEach, describe, expect, it, vi } from "vitest";

import { MiroClient } from "../src/miro/client.js";

describe("MiroClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists items with query parameters", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [{ id: "1", type: "text" }], cursor: null })
    });

    vi.stubGlobal("fetch", fetchMock);

    const client = new MiroClient({
      accessToken: "token",
      baseUrl: "https://api.miro.com/v2"
    });

    const result = await client.listItems("board1", { limit: 20, type: "text" });

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[0].toString()).toContain("/boards/board1/items?limit=20&type=text");
    expect(result.data).toHaveLength(1);
  });

  it("moves a text item by resolving its type first", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: "item1", type: "text" })
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ id: "item1", type: "text", position: { x: 1, y: 2 } })
      });

    vi.stubGlobal("fetch", fetchMock);

    const client = new MiroClient({
      accessToken: "token",
      baseUrl: "https://api.miro.com/v2"
    });

    const result = await client.moveItem("board1", "item1", { x: 1, y: 2 });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]?.[0].toString()).toContain("/boards/board1/texts/item1");
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({
      method: "PATCH"
    });
    expect(result).toMatchObject({
      id: "item1",
      type: "text"
    });
  });
});
