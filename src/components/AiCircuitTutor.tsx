import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, AlertCircle, SlidersHorizontal, Loader2 } from 'lucide-react';
import { ChatMessage, LabMetrics, LabParameters } from '../types/eca';
import { MathFormula, RichMathText } from './MathFormula';

const QUICK_PROMPTS = [
  'Explain why Ri2 loads Stage 1',
  'Give me a 2-stage RC numerical to practice',
  'How does Cascode reduce Miller capacitance?',
  'Why does cascading shrink overall bandwidth?',
];

const INITIAL_GREETING: ChatMessage = {
  id: 'welcome',
  role: 'model',
  timestamp: 'Course TA',
  text: "Welcome to **ECA Unit 1 Office Hours**. I am your Socratic Electronic Circuit Analysis teaching assistant.\n\nInstead of giving away final answers right away, I will guide you step-by-step through BJT/FET small-signal models (`gm, rπ`), inter-stage loading (`R'L1 = RC1 ∥ Ri2`), bandwidth shrinkage, and Cascode/Darlington design.\n\nPick a quick prompt below or paste a homework problem to get started—which concept would you like to work through first?",
};

interface AiCircuitTutorProps {
  labParams: LabParameters;
  labMetrics: LabMetrics;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

export const AiCircuitTutor: React.FC<AiCircuitTutorProps> = ({
  labParams,
  labMetrics,
  pendingPrompt,
  onConsumePendingPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [includeLabContext, setIncludeLabContext] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isStreaming]);

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isStreaming) return;

    setErrorMsg(null);
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
    };

    const assistantMsgId = `model-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'model',
      text: '',
      timestamp: nowTime,
    };

    const historyToSend = [...messages.filter((m) => m.id !== 'welcome'), userMsg].map(
      (m) => ({
        role: m.role,
        text: m.text,
      })
    );

    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    setInput('');
    setIsStreaming(true);

    try {
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyToSend,
          labContext: includeLabContext
            ? {
                gm1: labParams.gm1,
                rc1: labParams.rc1,
                ri2: labParams.ri2,
                av2: labParams.av2,
                fL1: labParams.fL1,
                fH1: labParams.fH1,
                stages: labParams.stages,
                rL1Eff: labMetrics.rL1Eff,
                av1Loaded: labMetrics.av1Loaded,
                avTotalLinear: labMetrics.avTotalLinear,
                avTotalDb: labMetrics.avTotalDb,
                fLn: labMetrics.fLn,
                fHn: labMetrics.fHn,
              }
            : undefined,
        }),
      });

      if (!response.ok) {
        let serverErr = `Request failed (${response.status}).`;
        try {
          const data = await response.json();
          if (data?.error) serverErr = data.error;
        } catch {
          // ignore parse error
        }
        throw new Error(serverErr);
      }

      if (!response.body) {
        throw new Error('Streaming response unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const event of events) {
          const dataLine = event
            .split('\n')
            .find((line) => line.startsWith('data: '));
          if (!dataLine) continue;

          const jsonStr = dataLine.slice(6);
          try {
            const payload = JSON.parse(jsonStr) as {
              text?: string;
              done?: boolean;
              error?: string;
            };

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.text) {
              accumulated += payload.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: accumulated } : m
                )
              );
            }
          } catch (parseErr) {
            if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
              throw parseErr;
            }
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('The tutor returned an empty response. Please try again.');
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI Circuit Tutor. Please try again.';
      setErrorMsg(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && !isStreaming) {
      const toSend = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(toSend);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const handleResetChat = () => {
    if (isStreaming) return;
    setMessages([INITIAL_GREETING]);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-indigo-600 mb-1">
            Socratic Problem-Solving Assistant · Standard Small-Signal Conventions
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            AI Electronic Circuit Analysis Tutor
          </h2>
          <p className="mt-1.5 text-slate-600 max-w-2xl">
            Ask conceptual questions or work through multistage numericals step-by-step. The tutor guides your derivations with mathematical notation rather than spoiling the final result.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIncludeLabContext((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              includeLabContext
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {includeLabContext ? 'Lab Circuit Synced' : 'Sync Lab Circuit'}
          </button>

          <button
            type="button"
            onClick={handleResetChat}
            disabled={isStreaming || messages.length <= 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      {/* Two-Column Chat + Quick Reference Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Tutor Conversation Frame */}
        <section className="lg:col-span-8 bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden min-h-[540px] max-h-[72vh]">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 px-1">
                    <span className="font-semibold text-slate-700">
                      {isUser ? 'You' : 'ECA Socratic Tutor'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`rounded-xl px-4 py-3.5 max-w-[90%] text-sm ${
                      isUser
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-50 border border-slate-200/90 text-slate-800'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    ) : msg.text ? (
                      <RichMathText text={msg.text} />
                    ) : (
                      <div className="inline-flex items-center gap-2 text-slate-500">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                        <span>Preparing step-by-step guidance...</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">Unable to get a tutor response</div>
                  <p className="mt-0.5 text-rose-800">{errorMsg}</p>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-slate-50/70 p-4"
          >
            <div className="flex items-end gap-3">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isStreaming}
                placeholder="Ask a question or enter your next calculation step (Enter to send, Shift+Enter for new line)..."
                className="flex-1 resize-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isStreaming || !input.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 h-[44px] text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                {isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Send
              </button>
            </div>
          </form>
        </section>

        {/* Right Column: Quick Prompts & Synced Lab Values */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Quick-Start Prompts</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Click any prompt to launch a guided Socratic walkthrough.
            </p>

            <div className="space-y-2 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => void sendMessage(prompt)}
                  className="w-full text-left px-3.5 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-800 border border-slate-200 hover:border-indigo-200 rounded-lg transition-colors disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Active Lab Circuit Context
              </h3>
              <span
                className={`text-xs font-mono font-semibold ${
                  includeLabContext ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {includeLabContext ? 'Included' : 'Off'}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              When synced, the tutor sees your current Gain &amp; Bandwidth Lab component settings so you can ask questions about your live simulation.
            </p>

            <dl className="grid grid-cols-2 gap-2.5 pt-1 text-xs font-mono tabular-nums">
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5">
                <dt className="text-slate-500">Stage 1</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  <MathFormula formula={`gm1 = ${labParams.gm1} mS · RC1 = ${labParams.rc1} kΩ`} />
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5">
                <dt className="text-slate-500">Stage 2</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">
                  <MathFormula formula={`Ri2 = ${labParams.ri2} kΩ · Av2 = ${labParams.av2}`} />
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5">
                <dt className="text-slate-500">
                  Effective <MathFormula formula="R'L1" className="text-slate-600" />
                </dt>
                <dd className="font-semibold text-indigo-700 mt-0.5">
                  {labMetrics.rL1Eff.toFixed(2)} kΩ
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-2.5">
                <dt className="text-slate-500">Overall Gain</dt>
                <dd className="font-semibold text-emerald-700 mt-0.5">
                  {labMetrics.avTotalDb.toFixed(1)} dB
                </dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
};
