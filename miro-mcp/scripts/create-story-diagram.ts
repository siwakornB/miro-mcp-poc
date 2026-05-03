import "dotenv/config";

import { getConfig } from "../src/config.js";
import { formatError } from "../src/errors.js";
import { MiroClient } from "../src/miro/client.js";

const boardId = process.argv[2] || process.env.MIRO_DEFAULT_BOARD_ID || "uXjVHZ--9rI=";

const notes = [
  { content: "Satou, a boy, goes to a convenience store.", x: -1200, y: 0, fillColor: "light_yellow" },
  { content: "He buys noodles.", x: -700, y: 0, fillColor: "light_green" },
  { content: "After leaving the store, he is teleported.", x: -200, y: 0, fillColor: "light_blue" },
  { content: "He arrives in another world.", x: 300, y: 0, fillColor: "light_pink" },
  { content: "Flying pigs fall from the sky.", x: 800, y: 0, fillColor: "orange" },
  { content: "They hit the ground and die.", x: 1300, y: 0, fillColor: "red" }
];

async function main() {
  const config = getConfig();
  const client = new MiroClient({
    accessToken: config.miroAccessToken,
    baseUrl: config.miroApiBaseUrl
  });

  const createdNotes: Array<{ id: string; content: string }> = [];
  const createdConnectors: string[] = [];

  for (const note of notes) {
    const item = await client.createStickyNote(boardId, {
      data: {
        content: note.content,
        shape: "square"
      },
      style: {
        fillColor: note.fillColor,
        textAlign: "center"
      },
      position: {
        x: note.x,
        y: note.y
      }
    });

    createdNotes.push({ id: item.id, content: note.content });
  }

  for (let index = 0; index < createdNotes.length - 1; index += 1) {
    const start = createdNotes[index];
    const end = createdNotes[index + 1];

    const connector = await client.createConnector(boardId, {
      startItem: {
        id: start.id,
        snapTo: "auto"
      },
      endItem: {
        id: end.id,
        snapTo: "auto"
      },
      shape: "straight",
      style: {
        strokeColor: "#1a1a1a",
        strokeWidth: 2,
        endStrokeCap: "stealth"
      }
    });

    createdConnectors.push(connector.id);
  }

  console.log(JSON.stringify({
    boardId,
    stickyNotes: createdNotes,
    connectors: createdConnectors
  }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
