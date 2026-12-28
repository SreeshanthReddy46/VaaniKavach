export interface VoiceOption {
  id: string;
  label: string;
}

export interface ScenarioOption {
  index: number;
  id: string;
  title: string;
  buggy: boolean;
}

export interface DemoRun {
  id: string;
  lang: string;
  buggy: boolean;
  customer: string;
  heard: string;
  expected: string;
  bot_text: string;
  reply: string;
  intent: string;
  action: string;
  expected_action: string;
  facts: boolean;
  action_ok: boolean;
  scores?: {
    correct: number;
    polite: number;
  };
  score: number;
  verdict: "PASS" | "REVIEW" | "FAIL" | "ERROR";
  reason?: string;
  customer_audio: string;
  bot_audio: string;
  scenario_index: number;
  title: string;
  voice: string;
  voice_label: string;
}

export interface DemoResultsPayload {
  generated_at: string;
  models: {
    tts: string;
    stt: string;
    llm: string;
    prism: string;
  };
  voices: VoiceOption[];
  scenarios: ScenarioOption[];
  runs: DemoRun[];
}
