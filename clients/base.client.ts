import { test, APIRequestContext, APIResponse } from "@playwright/test";
import type { TokenManager } from '../helpers/token.managers';



export type AuthMode =
    | { type: 'default' }            // use TokenManager token
    | { type: 'none' }               // send no Authorization header
    | { type: 'custom'; token: string }; // send whatever token you want (invalid/expired)

export interface RequestOptions {
    auth?: AuthMode;
    headers?: Record<string, string>;
}

type QueryParams = Record<string, string | number | boolean>;

export class BaseClient {
    constructor(
        protected readonly request: APIRequestContext,
        protected readonly tokenManager: TokenManager,
    ) { }
    protected async buildHeaders(
        options: RequestOptions = {}
    ): Promise<Record<string, string>> {
        const auth = options.auth ?? { type: 'default' };
        const headers: Record<string, string> = { ...options.headers };
        if (auth.type === 'default') {
            headers['Authorization'] = `Bearer ${await this.tokenManager.getValidToken()}`;
        } else if (auth.type === 'custom') {
            headers['Authorization'] = `Bearer ${auth.token}`
        }
        return headers;

    }

    private async send(method: string, url: string,
        call: () => Promise<APIResponse>,
        params?: QueryParams
    ): Promise<APIResponse> {
        const fullURL = new URL(url, process.env.API_BASE_URL);
        for (const [key, value] of Object.entries(params ?? {})) {
            fullURL.searchParams.set(key, String(value));
        }
        return test.step(`${method} ${fullURL.href}`, async () => {
            const started = Date.now();
            const response = await call();
            const duration = Date.now() - started;
            await test.step(`Response: ${response.status()} (${duration} ms)`, async () => { })
            return response
        })
    }

    protected async get(
        url: string,
        params?: QueryParams,
        options?: RequestOptions
    ) {
        const headers = await this.buildHeaders(options);
        return this.send('GET', url, () => this.request.get(url, { params, headers }), params);
    }

    protected async post<T>(url: string, data?: T, options?: RequestOptions) {
        const headers = await this.buildHeaders(options);
        return this.send('POST', url, () => this.request.post(url, { data, headers }));
    }

    protected async put<T>(url: string, data?: T, options?: RequestOptions) {
        const headers = await this.buildHeaders(options);
        return this.send('PUT', url, () => this.request.put(url, { data: headers }))
    }

    protected async delete<T>(url: string,
        options?: RequestOptions

    ) {
        const headers = await this.buildHeaders(options);
        return this.send('DELETE', url, () => this.request.delete(url, { headers }))
    }
}