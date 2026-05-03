export class MiroApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "MiroApiError";
    this.status = status;
    this.details = details;
  }
}

export function formatError(error: unknown): string {
  if (error instanceof MiroApiError) {
    const suffix = error.details ? ` Details: ${JSON.stringify(error.details)}` : "";
    return `Miro API error ${error.status}: ${error.message}.${suffix}`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown error";
}
