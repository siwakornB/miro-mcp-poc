# Miro MCP

Local MCP server for creating, reading, updating, deleting, and moving Miro board text and shape items.

## Environment

Copy `.env.example` to `.env` and set:

- `MIRO_ACCESS_TOKEN`
- `MIRO_DEFAULT_BOARD_ID` if you want a default board

## Run

```bash
npm install
npm run build
npm start
```

The server loads variables from `.env` automatically at startup.

## MCP Client Setup

Example config for a local stdio MCP client is in `mcp-config.example.json`.

The server expects:

- `MIRO_ACCESS_TOKEN` as a Miro developer token
- `MIRO_DEFAULT_BOARD_ID` if you want `boardId` to be optional in tool calls
- `MIRO_API_BASE_URL` only if you need to override the default API URL

## Tools

- `miro_boards_list`
- `miro_items_list`
- `miro_item_get`
- `miro_text_create`
- `miro_text_update`
- `miro_shape_create`
- `miro_shape_update`
- `miro_item_move`
- `miro_item_delete`
