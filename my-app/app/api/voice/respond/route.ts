import { NextResponse } from "next/server";

export const runtime = "nodejs";

type LeadProfile = {
  name?: string;
  company?: string;
  need?: string;
  timeline?: string;
  authority?: string;
  role?: string;
  phone?: string;
  email?: string;
  teamSize?: string;
};

type SessionTranscript = {
  user: string;
  assistant: string;
  languageCode: string;
  createdAt: string;
};

type SessionState = {
  leadProfile: LeadProfile;
  transcript: SessionTranscript[];
};

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type SarvamChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type SarvamTranscriptionResponse = {
  transcript?: string;
  text?: string;
  language_code?: string;
  languageCode?: string;
};

type SarvamTtsResponse = {
  audios?: string[];
};

const sessions = new Map<string, SessionState>();

const SARVAM_BASE_URL = process.env.SARVAM_BASE_URL || "https://api.sarvam.ai";
const SARVAM_STT_MODEL = process.env.SARVAM_STT_MODEL || "saaras:v3";
const SARVAM_STT_MODE = process.env.SARVAM_STT_MODE || "transcribe";
const SARVAM_CHAT_MODEL = process.env.SARVAM_CHAT_MODEL || "sarvam-m";
const SARVAM_TTS_MODEL = process.env.SARVAM_TTS_MODEL || "bulbul:v3";
const SARVAM_DEFAULT_LANGUAGE_CODE = process.env.SARVAM_DEFAULT_LANGUAGE_CODE || "en-IN";
const SARVAM_DEFAULT_SPEAKER = process.env.SARVAM_DEFAULT_SPEAKER || "shubh";
const SARVAM_TTS_SAMPLE_RATE = Number(process.env.SARVAM_TTS_SAMPLE_RATE || 24000);
const SARVAM_TTS_PACE = Number(process.env.SARVAM_TTS_PACE || 1);

function getApiKey(): string {
  const key = process.env.SARVAM_API_KEY;
  if (!key) {
    throw new Error("SARVAM_API_KEY is missing in environment variables.");
  }
  return key;
}

function getSession(sessionId: string): SessionState {
  const existing = sessions.get(sessionId);
  if (existing) return existing;

  const initial: SessionState = {
    leadProfile: {},
    transcript: [],
  };
  sessions.set(sessionId, initial);
  return initial;
}

function toStringValue(value: FormDataEntryValue | null): string {
  if (!value || typeof value !== "string") return "";
  return value.trim();
}

function cleanupValue(value: string): string {
  return value.replace(/\s+/g, " ").trim().replace(/[.,;]+$/, "");
}

function capitalizeWords(value: string): string {
  return cleanupValue(value)
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function extractLeadDetails(text: string): Partial<LeadProfile> {
  const normalized = text.trim();
  if (!normalized) return {};

  const details: Partial<LeadProfile> = {};

  const emailMatch = normalized.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (emailMatch) details.email = emailMatch[0];

  const phoneMatch = normalized.match(/(\+?\d[\d\s-]{7,}\d)/);
  if (phoneMatch) details.phone = phoneMatch[0].replace(/\s+/g, " ").trim();

  const nameMatch = normalized.match(/(?:my name is|i am|this is)\s+([a-z][a-z\s.'-]{1,40})/i);
  if (nameMatch) details.name = capitalizeWords(nameMatch[1]);

  const companyMatch = normalized.match(/(?:from|at|company is|work at)\s+([a-z0-9&.,' -]{2,50})/i);
  if (companyMatch) details.company = cleanupValue(companyMatch[1]);

  const needMatch = normalized.match(/(?:need|looking for|require|want)\s+(.{4,120})/i);
  if (needMatch) details.need = cleanupValue(needMatch[1]);

  const timelineMatch = normalized.match(/(?:timeline is|within|by)\s+(\d+\s+(?:days?|weeks?|months?)|next month|this month|immediately|asap|quarter end)/i);
  if (timelineMatch) details.timeline = cleanupValue(timelineMatch[1]);

  if (/(?:decision maker|i decide|founder|owner|ceo|head of)/i.test(normalized)) {
    details.authority = "decision-maker";
  }

  const roleMatch = normalized.match(/(?:i am a|i work as|my role is|i'm a)\s+([a-z][a-z\s/-]{2,40})/i);
  if (roleMatch) details.role = cleanupValue(roleMatch[1]);

  const teamSizeMatch = normalized.match(/(\d+)\s+(?:sales reps|users|agents|people|employees|team members)/i);
  if (teamSizeMatch) details.teamSize = teamSizeMatch[1];

  return details;
}

function mergeLeadProfile(existing: LeadProfile, incoming: Partial<LeadProfile>): LeadProfile {
  const next: LeadProfile = { ...existing };
  const entries = Object.entries(incoming) as Array<[keyof LeadProfile, string | undefined]>;
  for (const [key, value] of entries) {
    if (value && value.trim()) {
      next[key] = value.trim();
    }
  }
  return next;
}

function buildQualification(leadProfile: LeadProfile) {
  const namePoints = leadProfile.name ? 1 : 0;
  const companyPoints = leadProfile.company ? 1 : 0;
  const needPoints = leadProfile.need ? 3 : 0;
  const timelinePoints = leadProfile.timeline ? 2 : 0;
  const authorityPoints = leadProfile.authority ? 3 : 0;

  const totalPoints = namePoints + companyPoints + needPoints + timelinePoints + authorityPoints;

  const missingFields: string[] = [];
  if (!leadProfile.name) missingFields.push("name");
  if (!leadProfile.company) missingFields.push("company");
  if (!leadProfile.need) missingFields.push("need");
  if (!leadProfile.timeline) missingFields.push("timeline");
  if (!leadProfile.authority) missingFields.push("authority");

  const leadScore = Math.max(0, Math.min(10, totalPoints));
  const label = leadScore >= 8 ? "hot" : leadScore >= 5 ? "warm" : "cold";

  return {
    label,
    leadScore,
    missingFields,
    isComplete: missingFields.length === 0,
    leadScoreBreakdown: {
      name: { points: namePoints, max: 1 },
      company: { points: companyPoints, max: 1 },
      need: { points: needPoints, max: 3 },
      timeline: { points: timelinePoints, max: 2 },
      authority: { points: authorityPoints, max: 3 },
    },
  };
}

function buildLeadSystemPrompt(languageCode: string, leadProfile: LeadProfile): string {
  return [
    "You are a multilingual voice sales assistant for lead qualification.",
    "Always reply in the same language as the user's latest message.",
    "Keep the response concise because it will be spoken aloud.",
    "Ask only one focused follow-up question at a time.",
    "Capture: name, company, need, timeline, authority, email, phone.",
    "If enough information is collected, summarize and propose a next step.",
    `Preferred language code: ${languageCode}`,
    `Current lead profile: ${JSON.stringify(leadProfile)}`,
  ].join("\n");
}

async function parseSarvamResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message = typeof payload === "string" ? payload : JSON.stringify(payload);
    throw new Error(`Sarvam API failed: ${message}`);
  }

  return payload as T;
}

async function transcribeAudio(file: File, languageCode: string): Promise<SarvamTranscriptionResponse> {
  const normalizedMimeType = normalizeAudioMimeType(file.type);
  const normalizedFile = new File([await file.arrayBuffer()], file.name || "recording.webm", {
    type: normalizedMimeType,
  });

  const form = new FormData();
  form.append("file", normalizedFile, normalizedFile.name);
  form.append("model", SARVAM_STT_MODEL);
  form.append("mode", SARVAM_STT_MODE);
  if (languageCode) {
    form.append("language_code", languageCode);
  }

  const response = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: "POST",
    headers: {
      "api-subscription-key": getApiKey(),
    },
    body: form,
  });

  return parseSarvamResponse<SarvamTranscriptionResponse>(response);
}

function normalizeAudioMimeType(input: string): string {
  const base = (input || "audio/webm").split(";")[0].trim().toLowerCase();

  if (base === "audio/webm" || base === "video/webm") return "audio/webm";
  if (base === "audio/ogg" || base === "audio/opus") return "audio/ogg";
  if (base === "audio/wav" || base === "audio/x-wav" || base === "audio/wave") return "audio/wav";

  return base || "audio/webm";
}

async function generateReply(messages: ChatMessage[]): Promise<string> {
  const response = await fetch(`${SARVAM_BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "api-subscription-key": getApiKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: SARVAM_CHAT_MODEL,
      temperature: 0.2,
      messages,
    }),
  });

  const payload = await parseSarvamResponse<SarvamChatResponse>(response);
  const text = payload.choices?.[0]?.message?.content?.trim();

  if (!text) {
    throw new Error("Sarvam chat response did not include assistant text.");
  }

  return text;
}

async function synthesizeSpeech(text: string, languageCode: string, speaker: string): Promise<string> {
  const response = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: {
      "api-subscription-key": getApiKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      target_language_code: languageCode || SARVAM_DEFAULT_LANGUAGE_CODE,
      speaker: (speaker || SARVAM_DEFAULT_SPEAKER).toLowerCase(),
      model: SARVAM_TTS_MODEL,
      speech_sample_rate: SARVAM_TTS_SAMPLE_RATE,
      pace: SARVAM_TTS_PACE,
    }),
  });

  const payload = await parseSarvamResponse<SarvamTtsResponse>(response);
  const audioBase64 = payload.audios?.[0];
  if (!audioBase64) {
    throw new Error("Sarvam TTS response did not include audio.");
  }

  return audioBase64;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "Audio file is required in the audio field.",
        },
        { status: 400 }
      );
    }

    const sessionId = toStringValue(formData.get("sessionId")) || `lead-session-${Date.now()}`;
    const requestedLanguageCode = toStringValue(formData.get("languageCode"));
    const speaker = toStringValue(formData.get("speaker")) || SARVAM_DEFAULT_SPEAKER;

    const transcription = await transcribeAudio(audio, requestedLanguageCode);
    const userTranscript = (transcription.transcript || transcription.text || "").trim();

    if (!userTranscript) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not transcribe audio input.",
        },
        { status: 422 }
      );
    }

    const session = getSession(sessionId);
    const extractedDetails = extractLeadDetails(userTranscript);
    const leadProfile = mergeLeadProfile(session.leadProfile, extractedDetails);
    const qualification = buildQualification(leadProfile);

    const detectedLanguageCode =
      transcription.language_code ||
      transcription.languageCode ||
      requestedLanguageCode ||
      SARVAM_DEFAULT_LANGUAGE_CODE;

    const messages: ChatMessage[] = [
      {
        role: "system",
        content: buildLeadSystemPrompt(detectedLanguageCode, leadProfile),
      },
      ...session.transcript.flatMap((entry) => [
        { role: "user" as const, content: entry.user },
        { role: "assistant" as const, content: entry.assistant },
      ]),
      {
        role: "user",
        content: userTranscript,
      },
    ];

    const assistantText = await generateReply(messages);
    const assistantAudioBase64 = await synthesizeSpeech(assistantText, detectedLanguageCode, speaker);

    const updatedTranscript: SessionTranscript[] = [
      ...session.transcript,
      {
        user: userTranscript,
        assistant: assistantText,
        languageCode: detectedLanguageCode,
        createdAt: new Date().toISOString(),
      },
    ];

    sessions.set(sessionId, {
      leadProfile,
      transcript: updatedTranscript,
    });

    return NextResponse.json({
      success: true,
      data: {
        sessionId,
        userTranscript,
        detectedLanguageCode,
        assistantText,
        assistantAudioBase64,
        assistantAudioMimeType: "audio/wav",
        leadProfile,
        qualification,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Voice response failed";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
