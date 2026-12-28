import type { DemoRun } from "@/types/demo";

export interface HealthResponse {
  status: string;
  runtime?: string;
  tts_model?: string;
  stt_model?: string;
  llm_model?: string;
  prism_model?: string;
}

const DEFAULT_API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export function getDefaultApiBase(): string {
  return DEFAULT_API_BASE;
}

export async function checkBackendHealth(baseUrl: string): Promise<HealthResponse> {
  const clean = baseUrl.trim().replace(/\/+$/, "");
  if (!clean) throw new Error("Enter a backend URL first.");
  const res = await fetch(`${clean}/health`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Health check failed (HTTP ${res.status}).`);
  return (await res.json()) as HealthResponse;
}

export async function runLiveCase(
  baseUrl: string,
  appToken: string,
  caseId: string,
  buggy: boolean
): Promise<DemoRun> {
  const clean = baseUrl.trim().replace(/\/+$/, "");
  if (!clean) throw new Error("Enter a backend URL first.");
  if (!appToken.trim()) throw new Error("Enter your X-App-Token to run a live call.");

  const url = `${clean}/api/run/${encodeURIComponent(caseId)}?buggy=${buggy ? "true" : "false"}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-App-Token": appToken.trim(),
    },
  });

  if (res.status === 401) {
    throw new Error("Unauthorized (401). Check your X-App-Token.");
  }
  if (res.status === 429) {
    throw new Error("Rate limit reached (429). Wait a moment and retry.");
  }
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { detail?: string };
      if (body.detail) detail = body.detail;
    } catch {
      // Keep status message
    }
    throw new Error(detail);
  }
  return (await res.json()) as DemoRun;
}
