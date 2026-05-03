# Local Miro CRUD MCP Server Plan

## Summary
Build a new containerized MCP server under `/Users/salty/sandbox/miro-mcp` that lets this chat create, read, update, delete, and move Miro board elements through Miro REST API v2.

Codex CLI can connect to MCP servers, and Miro also offers a hosted MCP server at `https://mcp.miro.com/`, but Miro's documented hosted tools currently focus on diagrams, docs, tables, images, and board context, not full fine-grained CRUD/move for arbitrary board text/elements. Use the hosted Miro MCP for general board AI workflows if useful, but build this dedicated local MCP service for the exact element-control behavior.

Authentication clarification: MCP is the protocol between the chat client and the local tool server. It does not automatically authenticate to Miro. The local MCP server still needs Miro credentials to call Miro's REST API. For v1, use a Miro developer access token in `.env` with `boards:read` and `boards:write`; later upgrade to OAuth if multi-user or production access is needed.

## Key Changes
- Scaffold a TypeScript Node project with:
  - `@modelcontextprotocol/sdk`
  - `zod`
  - Miro REST API client wrapper
  - Dockerfile and `docker-compose.yml`
  - `.env.example` containing `MIRO_ACCESS_TOKEN`, optional `MIRO_DEFAULT_BOARD_ID`, and server settings
- Expose MCP tools:
  - `miro_boards_list`
  - `miro_items_list`
  - `miro_item_get`
  - `miro_text_create`
  - `miro_text_update`
  - `miro_shape_create`
  - `miro_shape_update`
  - `miro_item_move`
  - `miro_item_delete`
- Implement move as an update to the item's `position` object using the item-type-specific endpoint when required.
- Normalize Miro API errors into clear MCP tool responses, including invalid board ID, missing item, insufficient permissions, conflict, and rate limit cases.
- Add a Codex MCP config example that points to the local container or local Node stdio command.

## Public Interfaces
- MCP transport:
  - v1 default: local stdio for Codex CLI.
  - Optional container mode: Streamable HTTP if the selected MCP client supports remote/local HTTP MCP.
- Tool input schemas:
  - `boardId` required unless `MIRO_DEFAULT_BOARD_ID` is set.
  - `itemId` required for get/update/delete/move.
  - create/update tools accept Miro-compatible `data`, `style`, `position`, `geometry`, and `parent` fields where supported.
- Supported first-version item types:
  - Text items through `/v2/boards/{board_id}/texts`.
  - Shape items through `/v2/boards/{board_id}/shapes`.
  - Generic read/list through `/v2/boards/{board_id}/items`.
  - Delete through the relevant item endpoint after resolving item type.

## Test Plan
- Unit test the Miro client with mocked HTTP responses for list/get/create/update/delete/move.
- Validate Zod schemas reject missing `boardId`, invalid coordinates, and unsupported item types.
- Add an MCP smoke test that starts the server, lists tools, and calls at least one mocked tool.
- Manual acceptance test on a real Miro test board:
  - Create a text item.
  - Read it back.
  - Update its text.
  - Move it to new coordinates.
  - Create and move a shape.
  - Delete both items.
  - Confirm changes appear on the Miro board.

## Assumptions
- Work stays inside `/Users/salty/sandbox`.
- First version uses a developer access token because it is fastest and sufficient for local personal automation.
- OAuth is deferred until you need multiple users, hosted deployment, or marketplace-style authorization.
- Official references checked:
  - Miro hosted MCP docs: https://developers.miro.com/docs/miro-mcp
  - Miro MCP connection docs: https://developers.miro.com/docs/connecting-to-miro-mcp
  - Miro MCP tools list: https://developers.miro.com/docs/miro-mcp-prompts
  - Miro REST CRUD support: https://developers.miro.com/docs/miro-rest-api-introduction
  - Miro scopes: https://developers.miro.com/reference/scopes
  - MCP TypeScript SDK: https://ts.sdk.modelcontextprotocol.io/
