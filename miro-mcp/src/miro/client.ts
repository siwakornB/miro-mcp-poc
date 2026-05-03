import { MiroApiError } from "../errors.js";

interface ClientOptions {
  accessToken: string;
  baseUrl: string;
}

interface ListResponse<T> {
  data: T[];
  cursor?: string | null;
}

interface MiroItem {
  id: string;
  type?: string;
  [key: string]: unknown;
}

interface RequestOptions {
  method?: string;
  query?: Record<string, string | number | undefined>;
  body?: unknown;
}

export class MiroClient {
  private readonly accessToken: string;
  private readonly baseUrl: string;

  constructor(options: ClientOptions) {
    this.accessToken = options.accessToken;
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
  }

  async listBoards(limit?: number, cursor?: string) {
    return this.request<ListResponse<unknown>>("/boards", {
      query: { limit, cursor }
    });
  }

  async listItems(boardId: string, options: { limit?: number; cursor?: string; type?: string }) {
    return this.request<ListResponse<MiroItem>>(`/boards/${boardId}/items`, {
      query: options
    });
  }

  async getItem(boardId: string, itemId: string) {
    return this.request<MiroItem>(`/boards/${boardId}/items/${itemId}`);
  }

  async createText(boardId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/texts`, {
      method: "POST",
      body: payload
    });
  }

  async updateText(boardId: string, itemId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/texts/${itemId}`, {
      method: "PATCH",
      body: payload
    });
  }

  async createShape(boardId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/shapes`, {
      method: "POST",
      body: payload
    });
  }

  async createStickyNote(boardId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/sticky_notes`, {
      method: "POST",
      body: payload
    });
  }

  async updateStickyNote(boardId: string, itemId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/sticky_notes/${itemId}`, {
      method: "PATCH",
      body: payload
    });
  }

  async updateShape(boardId: string, itemId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/shapes/${itemId}`, {
      method: "PATCH",
      body: payload
    });
  }

  async moveItem(boardId: string, itemId: string, position: Record<string, unknown>) {
    const item = await this.getItem(boardId, itemId);

    switch (item.type) {
      case "text":
        return this.updateText(boardId, itemId, { position });
      case "shape":
        return this.updateShape(boardId, itemId, { position });
      case "sticky_note":
        return this.updateStickyNote(boardId, itemId, { position });
      default:
        throw new Error(`Moving item type "${item.type || "unknown"}" is not implemented.`);
    }
  }

  async createConnector(boardId: string, payload: Record<string, unknown>) {
    return this.request<MiroItem>(`/boards/${boardId}/connectors`, {
      method: "POST",
      body: payload
    });
  }

  async deleteItem(boardId: string, itemId: string) {
    return this.request<void>(`/boards/${boardId}/items/${itemId}`, {
      method: "DELETE"
    });
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    for (const [key, value] of Object.entries(options.query || {})) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url, {
      method: options.method || "GET",
      headers: {
        "Authorization": `Bearer ${this.accessToken}`,
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });

    if (!response.ok) {
      let details: unknown;

      try {
        details = await response.json();
      } catch {
        details = await response.text();
      }

      throw new MiroApiError(response.statusText || "Request failed", response.status, details);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }
}
