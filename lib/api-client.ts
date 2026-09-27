import { IVideo } from "@/models/Video.model";

export type VideoFormData = Omit<IVideo, "_id">;

type FetchOptions = {
    method?: "GET" | "POST" | "PUT" | "DELETE";
    methods?: "GET" | "POST" | "PUT" | "DELETE";
    body?: any;
    headers?: Record<string, string>;
};

class ApiClient {
    private async fetch<T>(
        endpoint: string,
        options: FetchOptions = {}
    ): Promise<T> {
        const method = options.method || options.methods || "GET";
        const { body, headers = {} } = options;
        const defaultHeaders: Record<string, string> = {
            "Content-Type": "application/json",
            ...headers,
        };

        const response = await fetch(`/api${endpoint}`, {
            method,
            headers: defaultHeaders,
            body: body ? JSON.stringify(body) : undefined,
            cache: "no-store",
        });

        if (!response.ok) {
            let errorMessage = `HTTP error ${response.status}`;
            try {
                const errData = await response.json();
                errorMessage = errData.error || errData.message || errorMessage;
            } catch {
                const text = await response.text();
                if (text) errorMessage = text;
            }
            throw new Error(errorMessage);
        }

        return response.json();
    }

    async getVideos(): Promise<IVideo[]> {
        return this.fetch<IVideo[]>("/video");
    }

    async getVideo(): Promise<IVideo[]> {
        return this.getVideos();
    }

    async createVideo(videoData: VideoFormData): Promise<IVideo> {
        return this.fetch<IVideo>("/video", {
            method: "POST",
            body: videoData,
        });
    }
}

export const apiClient = new ApiClient();
    