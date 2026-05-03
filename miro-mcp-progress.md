# Miro MCP Progress

## Current State

Built a local MCP server project at `/Users/salty/sandbox/miro-mcp` for Miro board automation.

The server currently supports:

- List boards
- List board items
- Get item by ID
- Create/update text items
- Create/update shape items
- Create/update sticky notes
- Move supported items by position update
- Delete items
- Create connectors between items

## Verification Completed

- Installed dependencies and switched the project to `@modelcontextprotocol/sdk`
- Added `.env` loading with `dotenv`
- Confirmed the server starts successfully as a stdio MCP process
- Passed local build with `npm run build`
- Passed tests with `npm test`
- Verified live read access to Miro by listing boards
- Verified live MCP text CRUD against board `test mcp` with board ID `uXjVHZ--9rI=`

## Board Work Completed

Created a simple story flow diagram on board `test mcp` using sticky notes and connector arrows.

Initial story notes were created in English, then updated in place to Thai with the protagonist renamed to `สมชาย`.

Current Thai story flow:

1. `สมชายเป็นเด็กผู้ชายคนหนึ่ง เดินไปร้านสะดวกซื้อ`
2. `เขาซื้อบะหมี่`
3. `หลังจากเดินออกจากร้าน เขาก็ถูกวาร์ป`
4. `เขามาถึงอีกโลกหนึ่ง`
5. `ในโลกนั้นมีหมูบินได้ และตกลงมาจากท้องฟ้า`
6. `หมูเหล่านั้นกระแทกพื้นและตาย`

## Useful Files

- Project: `/Users/salty/sandbox/miro-mcp`
- Plan: `/Users/salty/sandbox/miro-mcp-implementation-plan.md`
- MCP server entry: `/Users/salty/sandbox/miro-mcp/src/index.ts`
- Miro REST client: `/Users/salty/sandbox/miro-mcp/src/miro/client.ts`
- Story creation script: `/Users/salty/sandbox/miro-mcp/scripts/create-story-diagram.ts`
- Thai update script: `/Users/salty/sandbox/miro-mcp/scripts/update-story-diagram-thai.ts`

## Useful Commands

```bash
cd /Users/salty/sandbox/miro-mcp
npm run build
npm test
npm run smoke
npm run mcp-smoke -- list-boards
npm run mcp-smoke -- crud-text 'uXjVHZ--9rI='
npm run create-story-diagram -- 'uXjVHZ--9rI='
npm run update-story-diagram-thai -- 'uXjVHZ--9rI='
```

## Known Gaps

- `MIRO_DEFAULT_BOARD_ID` is not yet set in `.env`, so many commands still need an explicit board ID.
- There is no generic natural-language planner yet; story-to-diagram generation is currently scripted for the specific flow used here.
- Shape CRUD has not yet been live-smoke-tested the way text and sticky notes have.
