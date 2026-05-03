import { describe, expect, it } from "vitest";

import { getConfig } from "../src/config.js";

describe("getConfig", () => {
  it("throws when MIRO_ACCESS_TOKEN is missing", () => {
    expect(() => getConfig({})).toThrow("Missing required environment variable: MIRO_ACCESS_TOKEN");
  });

  it("uses defaults for optional values", () => {
    const config = getConfig({
      MIRO_ACCESS_TOKEN: "token"
    });

    expect(config.miroAccessToken).toBe("token");
    expect(config.miroApiBaseUrl).toBe("https://api.miro.com/v2");
    expect(config.miroDefaultBoardId).toBeUndefined();
  });
});
