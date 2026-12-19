import { liveApi } from "./liveApi";
import { mockApi } from "./mockApi";

// The single switch. Every screen imports `api` from here and never touches data directly.
export const api = import.meta.env.VITE_API_MODE === "live" ? liveApi : mockApi;
export * from "./types";
