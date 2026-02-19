export interface AgentKeysConfig {
  /** Workspace API key (ak_ws_...) or proxy token (pxr_...) */
  token: string;
  /** Proxy URL. Default: https://proxy.agentkeys.io */
  proxyUrl?: string;
}

export interface ProxyOptions {
  /** Target API URL */
  url: string;
  /** HTTP method. Default: GET */
  method?: string;
  /** Additional headers to forward */
  headers?: Record<string, string>;
  /** Request body (will be JSON-serialized) */
  body?: unknown;
}

export class AgentKeys {
  private token: string;
  private proxyUrl: string;
  private isApiKey: boolean;

  constructor(config: AgentKeysConfig) {
    this.token = config.token;
    this.proxyUrl = (config.proxyUrl || "https://proxy.agentkeys.io").replace(/\/$/, "");
    this.isApiKey = config.token.startsWith("ak_ws_");
  }

  /**
   * Proxy a request through AgentKeys.
   *
   * With API key (ak_ws_): pass credential name to route to the right credential.
   * With proxy token (pxr_): credential is implicit, name is ignored.
   *
   * @param credential - Credential name (required for API key mode)
   * @param options - Request options (url, method, headers, body)
   * @returns Fetch Response from the target API
   */
  async proxy(credential: string, options: ProxyOptions): Promise<Response> {
    const method = options.method || "GET";
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.token}`,
      "X-Target-Url": options.url,
      ...options.headers,
    };

    if (this.isApiKey) {
      headers["X-Credential-Name"] = credential;
    }

    if (options.body !== undefined && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }

    return fetch(`${this.proxyUrl}/v1/proxy`, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  }

  /**
   * Convenience: create a scoped client for a specific credential.
   */
  for(credential: string) {
    return {
      get: (url: string, headers?: Record<string, string>) =>
        this.proxy(credential, { url, method: "GET", headers }),
      post: (url: string, body?: unknown, headers?: Record<string, string>) =>
        this.proxy(credential, { url, method: "POST", body, headers }),
      put: (url: string, body?: unknown, headers?: Record<string, string>) =>
        this.proxy(credential, { url, method: "PUT", body, headers }),
      patch: (url: string, body?: unknown, headers?: Record<string, string>) =>
        this.proxy(credential, { url, method: "PATCH", body, headers }),
      delete: (url: string, headers?: Record<string, string>) =>
        this.proxy(credential, { url, method: "DELETE", headers }),
    };
  }
}
