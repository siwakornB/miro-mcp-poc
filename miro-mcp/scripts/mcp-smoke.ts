import "dotenv/config";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function main() {
  const mode = process.argv[2] || "list-boards";
  const boardId = process.argv[3] || process.env.MIRO_DEFAULT_BOARD_ID;

  const client = new Client({
    name: "miro-mcp-smoke-client",
    version: "0.1.0"
  });

  const transport = new StdioClientTransport({
    command: "node",
    args: ["/Users/salty/sandbox/miro-mcp/dist/src/index.js"],
    cwd: "/Users/salty/sandbox/miro-mcp",
    env: {
      ...process.env
    },
    stderr: "pipe"
  });

  if (transport.stderr) {
    transport.stderr.on("data", (chunk) => {
      process.stderr.write(chunk);
    });
  }

  await client.connect(transport);

  try {
    if (mode === "list-tools") {
      const result = await client.listTools();
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (mode === "list-boards") {
      const result = await client.callTool({
        name: "miro_boards_list",
        arguments: {
          limit: 10
        }
      });
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    if (mode === "crud-text") {
      if (!boardId) {
        throw new Error("Board ID is required for crud-text mode.");
      }

      const createResult = await client.callTool({
        name: "miro_text_create",
        arguments: {
          boardId,
          data: {
            content: "MCP smoke test"
          },
          position: {
            x: 0,
            y: 0
          }
        }
      });

      const created = parseToolPayload(createResult);
      const itemId = getItemId(created);

      const getResult = await client.callTool({
        name: "miro_item_get",
        arguments: {
          boardId,
          itemId
        }
      });

      const updateResult = await client.callTool({
        name: "miro_text_update",
        arguments: {
          boardId,
          itemId,
          data: {
            content: "MCP smoke test updated"
          }
        }
      });

      const moveResult = await client.callTool({
        name: "miro_item_move",
        arguments: {
          boardId,
          itemId,
          x: 120,
          y: 80
        }
      });

      const deleteResult = await client.callTool({
        name: "miro_item_delete",
        arguments: {
          boardId,
          itemId
        }
      });

      console.log(JSON.stringify({
        boardId,
        itemId,
        create: createResult,
        get: getResult,
        update: updateResult,
        move: moveResult,
        delete: deleteResult
      }, null, 2));
      return;
    }

    throw new Error(`Unknown mode: ${mode}`);
  } finally {
    await transport.close();
  }
}

function parseToolPayload(result: { content?: Array<{ type: string; text?: string }> }) {
  const text = result.content?.find((entry) => entry.type === "text")?.text;

  if (!text) {
    throw new Error(`Tool response did not include text content: ${JSON.stringify(result)}`);
  }

  try {
    const parsed = JSON.parse(text) as { result?: unknown } | Record<string, unknown>;

    if (parsed && typeof parsed === "object" && "result" in parsed) {
      return parsed.result;
    }

    return parsed;
  } catch {
    throw new Error(`Tool returned non-JSON text content: ${text}`);
  }
}

function getItemId(value: unknown): string {
  if (!value || typeof value !== "object" || !("id" in value) || typeof value.id !== "string") {
    throw new Error(`Could not extract item id from tool response: ${JSON.stringify(value)}`);
  }

  return value.id;
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
