import "dotenv/config";

import { getConfig } from "../src/config.js";
import { formatError } from "../src/errors.js";
import { MiroClient } from "../src/miro/client.js";

const boardId = process.argv[2] || process.env.MIRO_DEFAULT_BOARD_ID || "uXjVHZ--9rI=";

const updates = [
  {
    id: "3458764670179867553",
    content: "สมชายเป็นเด็กผู้ชายคนหนึ่ง เดินไปร้านสะดวกซื้อ"
  },
  {
    id: "3458764670179867563",
    content: "เขาซื้อบะหมี่"
  },
  {
    id: "3458764670179867587",
    content: "หลังจากเดินออกจากร้าน เขาก็ถูกวาร์ป"
  },
  {
    id: "3458764670179867593",
    content: "เขามาถึงอีกโลกหนึ่ง"
  },
  {
    id: "3458764670179867611",
    content: "ในโลกนั้นมีหมูบินได้ และตกลงมาจากท้องฟ้า"
  },
  {
    id: "3458764670179867625",
    content: "หมูเหล่านั้นกระแทกพื้นและตาย"
  }
];

async function main() {
  const config = getConfig();
  const client = new MiroClient({
    accessToken: config.miroAccessToken,
    baseUrl: config.miroApiBaseUrl
  });

  const results = [];

  for (const update of updates) {
    const item = await client.updateStickyNote(boardId, update.id, {
      data: {
        content: update.content
      }
    });

    results.push({
      id: item.id,
      content: update.content
    });
  }

  console.log(JSON.stringify({ boardId, updated: results }, null, 2));
}

main().catch((error) => {
  console.error(formatError(error));
  process.exit(1);
});
