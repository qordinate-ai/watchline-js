export type WatchSetupResponse =
  | {
      status: "needs_action";
      watch_id: string;
      message: string;
      connect_urls: Record<string, string>;
    }
  | { status: "needs_input"; watch_id: string; message: string }
  | { status: "declined"; watch_id: string; message: string }
  | { status: "active"; watch_id: string; summary: string };

export interface CreateWatchRequest {
  channel_id: string;
  user_id: string;
  intent: string;
}

export interface WatchMessageRequest {
  watch_id: string;
  user_id: string;
  message: string;
}

export interface ListWatchesRequest {
  user_id: string;
}

export interface WatchTargetRequest {
  watch_id: string;
  user_id: string;
}

export interface ConnectLinkRequest {
  user_id: string;
  app: string;
}

export interface ConnectLinkResponse {
  app: string;
  connect_url: string;
  expires_at: string;
}

export interface DeliverySource {
  app: string;
  event_type: string;
  source_event_id: string;
}

export interface MatchDeliveryPayload {
  type: "watchline.match";
  version: "1";
  delivery_id: string;
  watch_id: string;
  user_id: string;
  intent: string;
  source: DeliverySource;
  occurred_at: string;
  matched_at: string;
  event: Record<string, unknown>;
}

export interface ControlDeliveryPayload {
  type: "watchline.watch_needs_action";
  version: "1";
  delivery_id: string;
  watch_id: string;
  user_id: string;
  intent: string;
  action: string;
  apps: string[];
  connect_urls?: Record<string, string>;
  created_at: string;
}

export type OutboundDeliveryPayload =
  | MatchDeliveryPayload
  | ControlDeliveryPayload;

export interface PendingDeliveriesRequest {
  channel_id: string;
  limit?: number;
  cursor?: string;
}

export interface AckDeliveriesRequest {
  channel_id: string;
  delivery_ids: string[];
}

export interface PendingDeliveriesResponse {
  data: OutboundDeliveryPayload[];
  next_cursor: string | null;
}

export interface WatchRecord {
  id: string;
  projectId: string;
  channelId: string;
  status: string;
  intent: string;
  watchSpec: unknown;
  setupMessages: unknown[];
  createdAt: string;
  updatedAt: string;
  activatedAt: string | null;
  pausedAt: string | null;
  lastResumedAt: string | null;
  deletedAt: string | null;
}

export interface ListWatchesResponse {
  data: WatchRecord[];
  next_cursor: string | null;
}

export interface WatchlineClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetch?: typeof fetch;
}

export class WatchlineClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: WatchlineClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl ?? "https://api.watch.qordinate.ai";
    this.fetchImpl = options.fetch ?? globalThis.fetch;
  }

  watches = {
    create: async (
      request: CreateWatchRequest,
    ): Promise<WatchSetupResponse> => {
      return await this.request("/v1/watches.create", {
        method: "POST",
        body: request,
      });
    },
    message: async (
      request: WatchMessageRequest,
    ): Promise<WatchSetupResponse> => {
      return await this.request("/v1/watches.continue", {
        method: "POST",
        body: request,
      });
    },
    list: async (request: ListWatchesRequest): Promise<ListWatchesResponse> => {
      return await this.request("/v1/watches.list", {
        method: "POST",
        body: request,
      });
    },
    get: async (request: WatchTargetRequest): Promise<WatchRecord> => {
      return await this.request("/v1/watches.get", {
        method: "POST",
        body: request,
      });
    },
    pause: async (request: WatchTargetRequest): Promise<WatchRecord> => {
      return await this.request("/v1/watches.pause", {
        method: "POST",
        body: request,
      });
    },
    resume: async (request: WatchTargetRequest): Promise<WatchRecord> => {
      return await this.request("/v1/watches.resume", {
        method: "POST",
        body: request,
      });
    },
    delete: async (request: WatchTargetRequest): Promise<void> => {
      await this.request("/v1/watches.delete", {
        method: "POST",
        body: request,
      });
    },
  };

  appConnections = {
    connectLink: async (
      request: ConnectLinkRequest,
    ): Promise<ConnectLinkResponse> => {
      return await this.request("/v1/app-connections.connect-link", {
        method: "POST",
        body: request,
      });
    },
  };

  deliveries = {
    pending: async (
      request: PendingDeliveriesRequest,
    ): Promise<PendingDeliveriesResponse> => {
      return await this.request("/v1/deliveries.pending", {
        method: "POST",
        body: request,
      });
    },
    ack: async (request: AckDeliveriesRequest): Promise<void> => {
      await this.request("/v1/deliveries.ack", {
        method: "POST",
        body: request,
      });
    },
  };

  private async request<T>(
    path: string,
    init: { method: string; body?: unknown },
  ): Promise<T> {
    const requestInit: RequestInit = {
      method: init.method,
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        "content-type": "application/json",
      },
    };
    if (init.body !== undefined) {
      requestInit.body = JSON.stringify(init.body);
    }
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...requestInit,
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(
        `Watchline API error ${String(response.status)}: ${text}`,
      );
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }
}
