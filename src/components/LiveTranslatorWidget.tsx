import { useCallback, useEffect, useRef, useState } from 'react';
import { Languages, Mic, MicOff, Volume2 } from 'lucide-react';

const TARGET_LANGUAGES = [
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'en', label: 'English' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'ja', label: 'Japanese (日本語)' },
];

const VOICE_OPTIONS = [
  { value: '', label: 'Mirror Speaker Voice' },
  { value: 'Kore', label: 'Kore (Preset)' },
  { value: 'Zephyr', label: 'Zephyr (Preset)' },
  { value: 'Puck', label: 'Puck (Preset)' },
  { value: 'Charon', label: 'Charon (Preset)' },
  { value: 'Fenrir', label: 'Fenrir (Preset)' },
];

function float32ToPcm16Base64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i += 1) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function LiveTranslatorWidget({ compact = false }: { compact?: boolean }) {
  const [targetLang, setTargetLang] = useState('bn');
  const [voiceName, setVoiceName] = useState('');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [inputTranscript, setInputTranscript] = useState('');
  const [outputTranscript, setOutputTranscript] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const clearAudioPlaybackQueue = useCallback(() => {
    for (const source of activeSourcesRef.current) {
      try {
        source.stop();
      } catch {
        // Already stopped
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const stopTranslation = useCallback(() => {
    clearAudioPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect error
      }
      processorRef.current = null;
    }

    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      void inputCtxRef.current.close();
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      void outputCtxRef.current.close();
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore close error
      }
      wsRef.current = null;
    }

    setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
  }, [clearAudioPlaybackQueue]);

  useEffect(() => {
    return () => {
      stopTranslation();
    };
  }, [stopTranslation]);

  const scheduleAudioChunk = useCallback((base64Audio: string) => {
    const outCtx = outputCtxRef.current;
    if (!outCtx) return;

    const floatSamples = base64Pcm16ToFloat32(base64Audio);
    if (floatSamples.length === 0) return;

    const buffer = outCtx.createBuffer(1, floatSamples.length, 24000);
    buffer.getChannelData(0).set(floatSamples);

    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const startTime = Math.max(outCtx.currentTime, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  }, []);

  const startTranslation = async () => {
    setErrorMessage('');
    setInputTranscript('');
    setOutputTranscript('');
    setStatus('connecting');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone access is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const params = new URLSearchParams({ targetLang });
      if (voiceName) {
        params.set('voiceName', voiceName);
      }

      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live-translate?${params.toString()}`);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const channel = event.inputBuffer.getChannelData(0);
          const base64 = float32ToPcm16Base64(channel);
          ws.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            text?: string;
            audio?: string;
            message?: string;
          };
          if (msg.type === 'ready') {
            setStatus('live');
          } else if (msg.type === 'inputTranscript' && msg.text) {
            setInputTranscript((prev) => `${prev}${prev ? ' ' : ''}${msg.text}`);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            setOutputTranscript((prev) => `${prev}${prev ? ' ' : ''}${msg.text}`);
          } else if (msg.type === 'audio' && msg.audio) {
            scheduleAudioChunk(msg.audio);
          } else if (msg.type === 'interrupted') {
            clearAudioPlaybackQueue();
          } else if (msg.type === 'error') {
            setErrorMessage(msg.message || 'Live translation session error.');
            setStatus('error');
            stopTranslation();
          }
        } catch {
          // Ignore malformed WS message
        }
      };

      ws.onerror = () => {
        setErrorMessage('Could not connect to the live translation server.');
        setStatus('error');
        stopTranslation();
      };

      ws.onclose = () => {
        setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
      };
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to start live voice translation.'
      );
      setStatus('error');
      stopTranslation();
    }
  };

  const isRunning = status === 'connecting' || status === 'live';

  return (
    <div
      className={`bg-white border border-[#E2E8F0] rounded-2xl ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
            <Languages className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#111827]">
              Live Voice Consultation Translator
            </h3>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Speak naturally in your language and hear real-time translated speech for client discovery.
            </p>
          </div>
        </div>

        {status === 'live' && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
            <span>Live Session Active</span>
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="translator-target-lang"
            className="block text-xs font-semibold text-[#111827] mb-1.5"
          >
            Translate Spoken Audio Into
          </label>
          <select
            id="translator-target-lang"
            value={targetLang}
            disabled={isRunning}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full h-11 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:opacity-60"
          >
            {TARGET_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="translator-voice"
            className="block text-xs font-semibold text-[#111827] mb-1.5"
          >
            Output Voice
          </label>
          <select
            id="translator-voice"
            value={voiceName}
            disabled={isRunning}
            onChange={(e) => setVoiceName(e.target.value)}
            className="w-full h-11 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] disabled:opacity-60"
          >
            {VOICE_OPTIONS.map((v) => (
              <option key={v.value || 'mirror'} value={v.value}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {!isRunning ? (
          <button
            type="button"
            onClick={startTranslation}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span>Start Live Translation</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopTranslation}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <MicOff className="w-4 h-4" aria-hidden="true" />
            <span>{status === 'connecting' ? 'Connecting...' : 'Stop Session'}</span>
          </button>
        )}
        <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>16 kHz mic input · 24 kHz translated audio output</span>
        </span>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 p-3.5 rounded-lg border border-red-200 bg-red-50 text-xs sm:text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {(inputTranscript || outputTranscript || status === 'live') && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#E2E8F0]">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#64748B] mb-1">Spoken Input</p>
            <p className="text-sm text-[#111827] min-h-[2.5rem] leading-relaxed">
              {inputTranscript || 'Listening for speech...'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#2563EB] mb-1">Translated Speech</p>
            <p className="text-sm text-[#111827] min-h-[2.5rem] leading-relaxed">
              {outputTranscript || 'Translated speech transcript appears here...'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
