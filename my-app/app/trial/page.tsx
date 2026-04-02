"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { cleanAIResponse } from "@/lib/clean-ai-response";

type LeadProfile = {
  name?: string | null;
  company?: string | null;
  need?: string | null;
  timeline?: string | null;
  authority?: string | null;
};

type Qualification = {
  label?: string | null;
  leadScore?: number;
  missingFields?: string[];
  isComplete?: boolean;
  leadScoreBreakdown?: {
    name?: { points: number; max: number };
    company?: { points: number; max: number };
    need?: { points: number; max: number };
    timeline?: { points: number; max: number };
    authority?: { points: number; max: number };
  };
};

type VoiceResponse = {
  userTranscript: string;
  assistantText: string;
  assistantAudioBase64: string;
  assistantAudioMimeType?: string;
  leadProfile: LeadProfile;
  qualification: Qualification;
};

type ChatMessage = {
  role: "assistant" | "you";
  text: string;
};

const API_BASE = "";

export default function TrialPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi there! I'm LEAD SAARTHI, your AI lead sales qualifying assistant. Tell me how can i help you?"
    }
  ]);
  const [status, setStatus] = useState("Idle");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionId] = useState(`lead-session-${Date.now()}`);
  const [languageCode, setLanguageCode] = useState("en-IN");
  const [speaker, setSpeaker] = useState("shubh");
  const [leadProfile, setLeadProfile] = useState<LeadProfile>({});
  const [qualification, setQualification] = useState<Qualification>({
    leadScore: 0,
    missingFields: ["name", "company", "need", "timeline", "authority"]
  });
  const [assistantAudioUrl, setAssistantAudioUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const leadScore = Number(qualification?.leadScore || 0);
  const leadLabel = qualification?.label
    ? `${qualification.label.toUpperCase()} LEAD`
    : leadScore >= 8
      ? "HOT LEAD"
      : leadScore >= 5
        ? "WARM LEAD"
        : "COLD LEAD";

  const nextStep = useMemo(() => {
    if (qualification?.isComplete) {
      return "Conversation is complete.";
    }

    const nextField = qualification?.missingFields?.[0];
    return nextField ? `Next step: ask for ${nextField}.` : "Next step: continue conversation.";
  }, [qualification]);

  const displayMessages = useMemo(() => {
    return messages.flatMap((message) => {
      if (message.role !== "assistant") {
        return [message];
      }

      const cleanedText = cleanAIResponse(message.text);
      if (!cleanedText) {
        return [];
      }

      return [{ ...message, text: cleanedText }];
    });
  }, [messages]);

  async function startRecording() {
    setStatus("Requesting microphone...");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = getSupportedMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = handleRecordingStop;
      recorder.start();

      recorderRef.current = recorder;
      setIsRecording(true);
      setStatus("Recording...");
    } catch (error) {
      setStatus("Microphone access failed");
      setMessages((prev) => [
        { role: "assistant", text: `Microphone error: ${(error as Error).message}` },
        ...prev
      ]);
    }
  }

  function stopRecording() {
    if (!recorderRef.current) {
      return;
    }

    setStatus("Uploading audio...");
    recorderRef.current.stop();
    setIsRecording(false);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }

  async function handleRecordingStop() {
    const recorder = recorderRef.current;
    if (!recorder) {
      return;
    }

    try {
      const mimeType = recorder.mimeType || "audio/webm";
      const extension = mimeType.includes("ogg") ? "ogg" : "webm";
      const audioBlob = new Blob(chunksRef.current, { type: mimeType });

      const formData = new FormData();
      formData.append("audio", audioBlob, `recording.${extension}`);
      formData.append("sessionId", sessionId);
      formData.append("languageCode", languageCode);
      formData.append("speaker", speaker || "shubh");

      const response = await fetch(`${API_BASE}/api/voice/respond`, {
        method: "POST",
        body: formData
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload?.error || "Voice request failed");
      }

      const data = payload.data as VoiceResponse;
      setMessages((prev) => [
        { role: "assistant", text: data.assistantText },
        { role: "you", text: data.userTranscript || "" },
        ...prev
      ]);

      setLeadProfile(data.leadProfile || {});
      setQualification(data.qualification || {});

      if (data.assistantAudioBase64) {
        const audioUrl = `data:${data.assistantAudioMimeType || "audio/wav"};base64,${data.assistantAudioBase64}`;
        setAssistantAudioUrl(audioUrl);
        const audio = new Audio(audioUrl);
        await audio.play().catch(() => null);
      }

      setStatus("Reply ready");
    } catch (error) {
      setStatus("Request failed");
      setMessages((prev) => [
        { role: "assistant", text: `Backend request failed: ${(error as Error).message}` },
        ...prev
      ]);
    } finally {
      recorderRef.current = null;
      streamRef.current = null;
      chunksRef.current = [];
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#130607] text-white">
      <header className="border-b border-red-900/70 bg-[linear-gradient(120deg,#220b0d_0%,#170809_60%,#130607_100%)]">
        <div className="flex w-full items-center justify-between px-6 py-4 md:px-10 lg:px-14">
          <h1 className="font-[family-name:var(--font-heading)] text-3xl font-black tracking-wide text-red-100 md:text-4xl">LEAD SAARTHI</h1>
          <Link href="/" className="rounded-full border border-red-700/80 px-4 py-1 text-xs text-red-100 hover:bg-red-950/50">
            Back to Home
          </Link>
        </div>
      </header>

      <main className="grid flex-1 w-full gap-6 px-6 py-6 md:grid-cols-3 md:px-10 lg:px-14">
        <section className="flex min-h-[60vh] flex-col rounded-xl border border-red-900/60 bg-[#1a0a0b]/80 p-4 md:col-span-2">
          <div className="mb-4 rounded-xl border border-red-800/70 bg-[#2b1012]/65 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-red-300">Live Voice Room</p>
            <p className="mt-1 text-lg font-semibold text-rose-100 md:text-2xl">Qualify leads with real-time multilingual voice intelligence.</p>
          </div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-red-100 md:text-3xl">Conversation</h2>
            <span className="rounded-full border border-red-700/70 px-3 py-1 text-sm text-red-200">{status}</span>
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-red-100">
              Language
              <select
                className="mt-1 w-full rounded-md border border-red-800 bg-[#120b08] p-2 text-sm"
                value={languageCode}
                onChange={(event) => setLanguageCode(event.target.value)}
              >
                <option value="en-IN">English (India)</option>
                <option value="hi-IN">Hindi</option>
                <option value="bn-IN">Bengali</option>
                <option value="ta-IN">Tamil</option>
                <option value="te-IN">Telugu</option>
                <option value="kn-IN">Kannada</option>
                <option value="ml-IN">Malayalam</option>
                <option value="mr-IN">Marathi</option>
                <option value="gu-IN">Gujarati</option>
              </select>
            </label>

            <label className="text-sm text-red-100">
              Speaker
              <input
                className="mt-1 w-full rounded-md border border-red-800 bg-[#120b08] p-2 text-sm"
                value={speaker}
                onChange={(event) => setSpeaker(event.target.value)}
              />
            </label>
          </div>

          <div className="mb-5 flex gap-3">
            <button
              onClick={startRecording}
              disabled={isRecording}
              className="rounded-full border border-red-300/70 bg-gradient-to-r from-red-600 via-red-500 to-rose-500 px-6 py-3 text-base font-extrabold text-white shadow-[0_12px_24px_rgba(239,68,68,0.3)] disabled:opacity-50"
            >
              Start Recording
            </button>
            <button
              onClick={stopRecording}
              disabled={!isRecording}
              className="rounded-full border border-red-700 bg-transparent px-6 py-3 text-base font-bold text-red-100 disabled:opacity-50"
            >
              Stop & Send
            </button>
            <Link
              href="/demo"
              className="rounded-full border border-red-600/80 bg-[#2f1112] px-6 py-3 text-base font-semibold text-rose-100 hover:bg-[#422021]"
            >
              Book Demo
            </Link>
          </div>

          {assistantAudioUrl ? (
            <audio controls src={assistantAudioUrl} className="mb-4 w-full" />
          ) : null}

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            {displayMessages.map((message, index) => (
              <div key={`${message.role}-${index}`} className="rounded-lg border border-red-900/60 bg-[#20100f]/80 p-3">
                <div className="mb-1 text-xs font-bold uppercase tracking-widest text-red-300">{message.role}</div>
                <p className="text-base leading-relaxed text-slate-100 md:text-lg">{message.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="h-full rounded-xl border border-red-900/60 bg-[#1a0a0b]/80 p-4">
          <h2 className="mb-3 text-2xl font-bold text-red-100 md:text-3xl">Lead Qualification</h2>
          <div className="mb-3 rounded-lg border border-red-800/70 bg-[#120b08] p-3">
            <p className="text-sm text-red-300">Current Outcome</p>
            <p className="mt-1 text-3xl font-black text-red-100">{leadLabel}</p>
            <p className="mt-1 text-lg text-slate-300">Lead Score: {Math.max(0, Math.min(10, leadScore))}/10</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Name {qualification.leadScoreBreakdown?.name?.points ?? 0}/1 · Company {qualification.leadScoreBreakdown?.company?.points ?? 0}/1 · Need {qualification.leadScoreBreakdown?.need?.points ?? 0}/3 · Timeline {qualification.leadScoreBreakdown?.timeline?.points ?? 0}/2 · Authority {qualification.leadScoreBreakdown?.authority?.points ?? 0}/3
            </p>
          </div>

          <div className="space-y-2 text-base text-slate-200 md:text-lg">
            <p><span className="text-red-300">Name:</span> {leadProfile.name || "Not collected"}</p>
            <p><span className="text-red-300">Company:</span> {leadProfile.company || "Not collected"}</p>
            <p><span className="text-red-300">Need:</span> {leadProfile.need || "Not collected"}</p>
            <p><span className="text-red-300">Timeline:</span> {leadProfile.timeline || "Not collected"}</p>
            <p><span className="text-red-300">Authority:</span> {leadProfile.authority || "Not collected"}</p>
          </div>

          <p className="mt-4 rounded-md border border-red-900/70 bg-[#120b08] p-3 text-base text-red-200">{nextStep}</p>
        </section>
      </main>
    </div>
  );
}

function getSupportedMimeType() {
  const mimeTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
  return mimeTypes.find((candidate) => MediaRecorder.isTypeSupported(candidate)) || "";
}