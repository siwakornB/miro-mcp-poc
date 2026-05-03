import "dotenv/config";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { getConfig } from "./config.js";
import { formatError } from "./errors.js";
import { MiroClient } from "./miro/client.js";
import {
  createConnectorSchema,
  createShapeSchema,
  createStickyNoteSchema,
  createTextSchema,
  deleteItemSchema,
  getItemSchema,
  listBoardsSchema,
  listItemsSchema,
  moveItemSchema,
  updateStickyNoteSchema,
  updateShapeSchema,
  updateTextSchema
} from "./schemas.js";

function resolveBoardId(boardId: string | undefined, defaultBoardId: string | undefined) {
  const resolved = boardId || defaultBoardId;

  if (!resolved) {
    throw new Error("boardId is required when MIRO_DEFAULT_BOARD_ID is not set.");
  }

  return resolved;
}

function toToolResult(data: unknown) {
  return {
    structuredContent: {
      result: data
    },
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2)
      }
    ]
  };
}

async function main() {
  const config = getConfig();
  const miro = new MiroClient({
    accessToken: config.miroAccessToken,
    baseUrl: config.miroApiBaseUrl
  });

  const server = new McpServer(
    {
      name: "miro-crud-mcp",
      version: "0.1.0"
    },
    {
      instructions:
        "Use these tools to inspect and modify Miro boards. Prefer miro_items_list or miro_item_get before update, move, or delete when the target item type is unclear."
    }
  );

  server.registerTool(
    "miro_boards_list",
    {
      title: "List Miro Boards",
      description: "List Miro boards available to the configured token.",
      inputSchema: listBoardsSchema.shape
    },
    async ({ limit, cursor }) => {
      try {
        const result = await miro.listBoards(limit, cursor);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_items_list",
    {
      title: "List Miro Board Items",
      description: "List items on a Miro board, optionally filtered by type.",
      inputSchema: listItemsSchema.shape
    },
    async ({ boardId, limit, cursor, type }) => {
      try {
        const result = await miro.listItems(resolveBoardId(boardId, config.miroDefaultBoardId), {
          limit,
          cursor,
          type
        });
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_item_get",
    {
      title: "Get Miro Item",
      description: "Fetch a single Miro board item by ID.",
      inputSchema: getItemSchema.shape
    },
    async ({ boardId, itemId }) => {
      try {
        const result = await miro.getItem(resolveBoardId(boardId, config.miroDefaultBoardId), itemId);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_text_create",
    {
      title: "Create Miro Text",
      description: "Create a text item on a Miro board.",
      inputSchema: createTextSchema.shape
    },
    async ({ boardId, ...payload }) => {
      try {
        const result = await miro.createText(resolveBoardId(boardId, config.miroDefaultBoardId), payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_text_update",
    {
      title: "Update Miro Text",
      description: "Update a text item on a Miro board.",
      inputSchema: updateTextSchema.shape
    },
    async ({ boardId, itemId, ...payload }) => {
      try {
        const result = await miro.updateText(resolveBoardId(boardId, config.miroDefaultBoardId), itemId, payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_sticky_note_create",
    {
      title: "Create Miro Sticky Note",
      description: "Create a sticky note item on a Miro board.",
      inputSchema: createStickyNoteSchema.shape
    },
    async ({ boardId, ...payload }) => {
      try {
        const result = await miro.createStickyNote(resolveBoardId(boardId, config.miroDefaultBoardId), payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_sticky_note_update",
    {
      title: "Update Miro Sticky Note",
      description: "Update a sticky note item on a Miro board.",
      inputSchema: updateStickyNoteSchema.shape
    },
    async ({ boardId, itemId, ...payload }) => {
      try {
        const result = await miro.updateStickyNote(resolveBoardId(boardId, config.miroDefaultBoardId), itemId, payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_shape_create",
    {
      title: "Create Miro Shape",
      description: "Create a shape item on a Miro board.",
      inputSchema: createShapeSchema.shape
    },
    async ({ boardId, ...payload }) => {
      try {
        const result = await miro.createShape(resolveBoardId(boardId, config.miroDefaultBoardId), payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_connector_create",
    {
      title: "Create Miro Connector",
      description: "Create a connector between two Miro items.",
      inputSchema: createConnectorSchema.shape
    },
    async ({ boardId, ...payload }) => {
      try {
        const result = await miro.createConnector(resolveBoardId(boardId, config.miroDefaultBoardId), payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_shape_update",
    {
      title: "Update Miro Shape",
      description: "Update a shape item on a Miro board.",
      inputSchema: updateShapeSchema.shape
    },
    async ({ boardId, itemId, ...payload }) => {
      try {
        const result = await miro.updateShape(resolveBoardId(boardId, config.miroDefaultBoardId), itemId, payload);
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_item_move",
    {
      title: "Move Miro Item",
      description: "Move a text or shape item by updating its position.",
      inputSchema: moveItemSchema.shape
    },
    async ({ boardId, itemId, x, y, origin }) => {
      try {
        const result = await miro.moveItem(resolveBoardId(boardId, config.miroDefaultBoardId), itemId, {
          x,
          y,
          ...(origin ? { origin } : {})
        });
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  server.registerTool(
    "miro_item_delete",
    {
      title: "Delete Miro Item",
      description: "Delete an item from a Miro board.",
      inputSchema: deleteItemSchema.shape
    },
    async ({ boardId, itemId }) => {
      try {
        await miro.deleteItem(resolveBoardId(boardId, config.miroDefaultBoardId), itemId);
        const result = { success: true, itemId };
        return toToolResult(result);
      } catch (error) {
        return {
          isError: true,
          content: [{ type: "text", text: formatError(error) }]
        };
      }
    }
  );

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
