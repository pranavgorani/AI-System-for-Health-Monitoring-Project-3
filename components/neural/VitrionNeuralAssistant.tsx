'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAppState } from '@/lib/useAppState';
import {
  Sparkles,
  Send,
  Copy,
  Check,
  Trash2,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ArrowUpRight,
  Languages,
  BookOpen,
  ShieldAlert,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: 'LOCAL_GROUNDED' | 'LLM_PROVIDER';
  provider?: string;
  suggestedRoute?: { label: string; href: string };
  disclaimer?: string;
}

const SUGGESTED_QUESTIONS_EN = [
  'Summarize current engine health and anomaly scores',
  'Explain the Cylinder 3 EGT vs peer cylinder readings',
  'What are the limitations of the current RUL & ML models?',
  'Explain the active diagnostic evidence in plain language',
  'Where should I inspect the 3D thermal distribution?',
];

const SUGGESTED_QUESTIONS_HI = [
  'वर्तमान इंजन स्वास्थ्य और विसंगति स्कोर का सारांश दें',
  'सिलेंडर 3 के EGT तापमान अंतर को सरल भाषा में समझाएं',
  'मौजूदा RUL और ML मॉडल की मुख्य सीमाएँ क्या हैं?',
];

interface VitrionNeuralAssistantProps {
  compact?: boolean;
  onNavigate?: () => void;
}

export const VitrionNeuralAssistant: React.FC<VitrionNeuralAssistantProps> = ({
  compact = false,
  onNavigate,
}) => {
  const state = useAppState();
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [plainLanguage, setPlainLanguage] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content:
        'VITRION Neural online. Ask about live synthetic telemetry, physics residuals, active anomaly scores, RUL uncertainty bounds, or model limitations. I strictly distinguish recorded state from generated explanations.',
      mode: 'LOCAL_GROUNDED',
      provider: 'VITRION Grounded Context',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const buildContextPayload = () => ({
    engineId: state.engineId,
    flightState: state.flightState,
    rpm: state.currentTelemetry.rpm,
    egtAvg: state.currentTelemetry.egt_avg,
    egt3: state.currentTelemetry.egt_3,
    chtAvg: state.currentTelemetry.cht_avg,
    oilPressure: state.currentTelemetry.oil_pressure,
    oilTemperature: state.currentTelemetry.oil_temperature,
    fuelFlow: state.currentTelemetry.fuel_flow,
    vibrationRms: state.currentTelemetry.vibration_rms,
    batteryVoltage: state.currentTelemetry.battery_voltage,
    efficiency: state.currentTelemetry.efficiency,
    overallHealth: state.health.overall,
    healthStatus: state.health.status,
    anomalyScore: state.anomalies.score,
    anomalyClassification: state.anomalies.classification,
    sensorConfidence: state.sensorReport.overallSensorConfidence,
    rulHours: state.rul.estimatedHours,
    rulInterval: state.rul.confidenceInterval,
    activeFaults: state.faults.map((f) => ({
      faultName: f.faultName,
      probability: f.probability,
      severity: f.severity,
      explanation: f.explanation,
      affectedSubsystem: f.affectedSubsystem,
    })),
    residuals: state.physicsOutput.residuals.map((r) => ({
      parameter: r.parameter,
      label: r.label,
      actual: r.actual,
      expected: r.expected,
      normalizedResidual: r.normalizedResidual,
      unit: r.unit,
    })),
  });

  const handleSend = async (overrideText?: string) => {
    const query = (overrideText ?? input).trim();
    if (!query || isLoading) return;

    msgCounterRef.current += 1;
    const userMsg: ChatMessage = {
      id: `usr-${msgCounterRef.current}`,
      role: 'user',
      content: query,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!overrideText) setInput('');
    setIsLoading(true);

    try {
      const resp = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language,
          plainLanguage,
          context: buildContextPayload(),
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'AI request failed');
      }

      msgCounterRef.current += 1;
      const assistantMsg: ChatMessage = {
        id: `ast-${msgCounterRef.current}`,
        role: 'assistant',
        content: data.reply,
        mode: data.mode,
        provider: data.provider,
        suggestedRoute: data.suggestedRoute,
        disclaimer: data.disclaimer,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${msgCounterRef.current}`,
          role: 'assistant',
          content:
            'Unable to reach /api/ai/chat right now. Verify the local Next.js server is running and try again.',
          mode: 'LOCAL_GROUNDED',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
    utter.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    utter.onend = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utter);
  };

  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) return;
    if (isListening) {
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    rec.lang = language === 'hi' ? 'hi-IN' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) setInput(transcript);
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    setIsListening(true);
    rec.start();
  };

  const clearChat = () => {
    setMessages([
      {
        id: 'reset-1',
        role: 'assistant',
        content:
          language === 'hi'
            ? 'वार्तालाप रीसेट किया गया। वर्तमान सिंथेटिक टेलीमेट्री के बारे में पूछें।'
            : 'Conversation cleared. Ask any question grounded in the active synthetic telemetry session.',
        mode: 'LOCAL_GROUNDED',
        provider: 'VITRION Grounded Context',
      },
    ]);
  };

  const suggestions = language === 'hi' ? SUGGESTED_QUESTIONS_HI : SUGGESTED_QUESTIONS_EN;

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-[#DCE5E3] overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 bg-[#F4F7F6] border-b border-[#DCE5E3] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] border border-[#7865DB]/30 text-[#5B46C4] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-display font-bold text-[#142F36]">VITRION Neural</div>
            <div className="text-[10px] font-mono text-[#536B73]">
              {state.engineId} · {state.health.overall}% Health · {state.flightState}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlainLanguage(!plainLanguage)}
            className={`px-2 py-1 rounded-md text-[10px] font-mono font-semibold border transition flex items-center gap-1 ${
              plainLanguage
                ? 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/30'
                : 'bg-white text-[#536B73] border-[#DCE5E3] hover:text-[#142F36]'
            }`}
            title="Toggle Plain-Language Explanations"
          >
            <BookOpen className="w-3 h-3" />
            <span>{plainLanguage ? 'Plain' : 'Tech'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="px-2 py-1 rounded-md text-[10px] font-mono font-semibold bg-white text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488] transition flex items-center gap-1"
            title="Toggle English / Hindi"
          >
            <Languages className="w-3 h-3 text-[#0D9488]" />
            <span>{language.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={clearChat}
            className="p-1.5 rounded-md bg-white text-[#536B73] hover:text-[#B4232E] border border-[#DCE5E3] transition"
            title="Clear Conversation"
            aria-label="Clear Conversation"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grounding Notice */}
      <div className="px-4 py-1.5 bg-[#FEF3C7]/60 border-b border-[#E9A23B]/25 text-[10px] font-mono text-[#9A5B0B] flex items-center gap-1.5">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span>
          Research Explainer Only · Distinguishes recorded synthetic values from generated text · No hardware control.
        </span>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto p-4 space-y-3 ${compact ? 'min-h-[260px] max-h-[420px]' : 'min-h-[380px]'}`}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line border ${
                m.role === 'user'
                  ? 'bg-[#142F36] text-white border-[#142F36]'
                  : 'bg-[#F4F7F6] text-[#142F36] border-[#DCE5E3]'
              }`}
            >
              {m.role === 'assistant' && m.mode && (
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      m.mode === 'LLM_PROVIDER'
                        ? 'bg-[#EDE9FE] text-[#5B46C4] border-[#7865DB]/30'
                        : 'bg-[#DDF5EC] text-[#0F766E] border-[#0D9488]/25'
                    }`}
                  >
                    {m.mode === 'LLM_PROVIDER' ? m.provider : 'LOCAL GROUNDED MODE'}
                  </span>
                </div>
              )}

              <div>{m.content}</div>

              {m.suggestedRoute && (
                <div className="mt-2.5 pt-2 border-t border-[#DCE5E3]">
                  <Link
                    href={m.suggestedRoute.href}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-white text-[#0F766E] border border-[#0D9488]/30 hover:bg-[#DDF5EC] transition"
                  >
                    <span>{m.suggestedRoute.label}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              )}

              {m.role === 'assistant' && (
                <div className="mt-2 flex items-center gap-2 text-[#536B73]">
                  <button
                    type="button"
                    onClick={() => handleCopy(m.id, m.content)}
                    className="inline-flex items-center gap-1 text-[10px] font-mono hover:text-[#142F36]"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3 text-[#0D9488]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === m.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSpeak(m.id, m.content)}
                    className="inline-flex items-center gap-1 text-[10px] font-mono hover:text-[#142F36]"
                    title="Read aloud"
                  >
                    {speakingId === m.id ? <VolumeX className="w-3 h-3 text-[#5B46C4]" /> : <Volume2 className="w-3 h-3" />}
                    <span>{speakingId === m.id ? 'Stop' : 'Speak'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-mono text-[#5B46C4] px-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>Synthesizing explanation from live telemetry context...</span>
          </div>
        )}
      </div>

      {/* Suggested Prompts */}
      <div className="px-4 py-2 border-t border-[#DCE5E3] bg-[#F9FBFA] flex flex-wrap gap-1.5">
        {suggestions.slice(0, compact ? 3 : 5).map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => handleSend(q)}
            className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-white text-[#536B73] hover:text-[#142F36] border border-[#DCE5E3] hover:border-[#0D9488]/50 transition truncate max-w-[260px]"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-[#DCE5E3] bg-white flex items-center gap-2"
      >
        <button
          type="button"
          onClick={handleVoiceInput}
          className={`p-2 rounded-lg border transition ${
            isListening
              ? 'bg-[#FEE2E2] text-[#B4232E] border-[#DC525D]'
              : 'bg-[#F4F7F6] text-[#536B73] border-[#DCE5E3] hover:text-[#142F36]'
          }`}
          title="Voice input (browser speech recognition)"
          aria-label="Voice input"
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            language === 'hi'
              ? 'टेलीमेट्री, दोष या मॉडल सीमाओं के बारे में पूछें...'
              : 'Ask about telemetry, residuals, RUL bounds, or model limits...'
          }
          className="flex-1 px-3 py-2 rounded-lg bg-[#F4F7F6] border border-[#DCE5E3] text-xs text-[#142F36] placeholder-[#536B73] focus:outline-none focus:border-[#0D9488]"
        />

        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 text-white text-xs font-semibold transition flex items-center gap-1.5"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
