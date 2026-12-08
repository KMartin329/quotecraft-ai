"use client";

import React, { useRef, useState } from "react";
import {
  Paperclip,
  Mic,
  MicOff,
  ArrowRight,
  Loader2,
  X,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { IntakeAttachment } from "@/types/quote";
import { DEMO_INTAKES } from "@/lib/presets";

interface IntakeBarProps {
  prompt: string;
  onChangePrompt: (value: string) => void;
  attachment: IntakeAttachment | null;
  onChangeAttachment: (att: IntakeAttachment | null) => void;
  rateCardCount: number;
  useRateCard: boolean;
  onToggleUseRateCard: (use: boolean) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string | null;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function IntakeBar({
  prompt,
  onChangePrompt,
  attachment,
  onChangeAttachment,
  rateCardCount,
  useRateCard,
  onToggleUseRateCard,
  onSubmit,
  isLoading,
  error,
}: IntakeBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalError(null);

    if (file.size > 5 * 1024 * 1024) {
      setLocalError("File must be under 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      onChangeAttachment({
        name: file.name,
        mimeType: file.type || "application/pdf",
        base64Data: base64,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleVoice = () => {
    setLocalError(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setLocalError("Voice dictation is not supported in this browser.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const chunks: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        chunks.push(event.results[i][0].transcript);
      }
      const spoken = chunks.join(" ").trim();
      if (spoken) {
        onChangePrompt(prompt ? `${prompt}\n${spoken}` : spoken);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = rec;
    rec.start();
    setIsListening(true);
  };

  const displayError = error || localError;

  return (
    <section className="rounded-lg border border-[#E2DFD7] bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#141413]">
            Smart Deal Intake
          </span>
          <span className="text-[11px] text-[#8A857C]">
            Paste a client email, upload an RFP PDF/screenshot, or dictate site notes
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {DEMO_INTAKES.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => onChangePrompt(demo.prompt)}
              className="rounded border border-[#E2DFD7] bg-[#F9F8F5] px-2 py-1 text-[11px] font-medium text-[#3F3D38] hover:border-[#141413] hover:bg-white transition-colors"
            >
              {demo.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        rows={3}
        value={prompt}
        onChange={(e) => onChangePrompt(e.target.value)}
        onKeyDown={(e) => {
          if (
            (e.metaKey || e.ctrlKey) &&
            e.key === "Enter" &&
            !e.nativeEvent.isComposing &&
            !isLoading
          ) {
            e.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Paste forwarded client email, WhatsApp thread, or project scope notes..."
        className="w-full rounded-md border border-[#D6D2C9] bg-[#FCFBF9] px-3 py-2.5 text-sm text-[#141413] placeholder:text-[#9A958B] leading-relaxed focus:bg-white focus:border-[#141413] focus:outline-none resize-y"
      />

      {attachment && (
        <div className="inline-flex items-center gap-2 rounded-md bg-[#F6F5F1] border border-[#E2DFD7] px-2.5 py-1 text-xs text-[#3F3D38]">
          <Paperclip className="h-3.5 w-3.5 text-[#C2410C]" />
          <span className="font-medium max-w-[260px] truncate">
            {attachment.name}
          </span>
          <button
            type="button"
            onClick={() => onChangeAttachment(null)}
            aria-label="Remove attachment"
            className="text-[#8A857C] hover:text-[#141413]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {displayError && (
        <div
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 flex items-start gap-2 text-xs text-rose-900"
        >
          <AlertCircle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
          <span>{displayError}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2DFD7] bg-[#F9F8F5] px-2.5 py-1.5 text-xs font-medium text-[#3F3D38] hover:bg-[#F1EFEA] transition-colors"
          >
            <Paperclip className="h-3.5 w-3.5 text-[#78746B]" />
            Attach PDF / Image
          </button>

          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              isListening
                ? "border-rose-400 bg-rose-50 text-rose-800"
                : "border-[#E2DFD7] bg-[#F9F8F5] text-[#3F3D38] hover:bg-[#F1EFEA]"
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-3.5 w-3.5" />
                Stop Dictation
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 text-[#78746B]" />
                Voice Note
              </>
            )}
          </button>

          <label className="inline-flex items-center gap-1.5 text-xs text-[#57544D] pl-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useRateCard}
              onChange={(e) => onToggleUseRateCard(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#141413]"
            />
            <BookOpen className="h-3.5 w-3.5 text-[#78746B]" />
            <span>Match Rate Card ({rateCardCount})</span>
          </label>
        </div>

        <button
          type="button"
          disabled={isLoading}
          onClick={onSubmit}
          className="inline-flex items-center gap-2 rounded-md bg-[#141413] px-4 py-2 text-xs font-medium text-[#F6F5F1] hover:bg-[#2A2926] disabled:opacity-50 transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analyzing Scope &amp; Pricing...
            </>
          ) : (
            <>
              <span>Extract Quote &amp; Audit Risks</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}
