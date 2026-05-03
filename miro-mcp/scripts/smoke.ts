import "dotenv/config";

import { getConfig } from "../src/config.js";
import { formatError } from "../src/errors.js";
import { MiroClient } from "../src/miro/client.js";

async function main() {
  const config = getConfig();
  const client = new MiroClient({
    accessToken: config.miroAccessToken,
    baseUrl: config.miroApiBaseUrl
  });

  const boards = await client.listBoards(10);
  console.log(JSON.stringify(boards, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
