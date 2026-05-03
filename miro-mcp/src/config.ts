export interface AppConfig {
  miroAccessToken: string;
  miroDefaultBoardId?: string;
  miroApiBaseUrl: string;
  logLevel: string;
}

export function getConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const miroAccessToken = env.MIRO_ACCESS_TOKEN;

  if (!miroAccessToken) {
    throw new Error("Missing required environment variable: MIRO_ACCESS_TOKEN");
  }

  return {
    miroAccessToken,
    miroDefaultBoardId: env.MIRO_DEFAULT_BOARD_ID || undefined,
    miroApiBaseUrl: env.MIRO_API_BASE_URL || "https://api.miro.com/v2",
    logLevel: env.LOG_LEVEL || "info"
  };
}
