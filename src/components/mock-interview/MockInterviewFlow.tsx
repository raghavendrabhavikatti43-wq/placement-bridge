import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMediaDevices, type VideoQuality } from '../../hooks/useMediaDevices';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useInterviewTimer } from '../../hooks/useInterviewTimer';

type RoomState =
  | 'SETUP'
  | 'DEVICE_CHECK'
  | 'READY'
  | 'ASKING'
  | 'LISTENING'
  | 'ANSWERING_TEXT'
  | 'PROCESSING'
  | 'PAUSED'
  | 'FINISHING'
  | 'COMPLETED'
  | 'ERROR';

interface ChatMessage {
  id: string;
  sender: 'AI' | 'STUDENT' | 'SYSTEM';
  text: string;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || json?.error || `Request failed (${res.status})`);
  }
  return (json?.data ?? json) as T;
}

function formatMMSS(sec: number): string {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.floor(Math.max(0, sec) % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockInterviewFlow: React.FC = () => {
  const [state, setState] = useState<RoomState>('SETUP');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Setup config
  const [interviewType, setInterviewType] = useState<'HR' | 'TECHNICAL' | 'MIXED' | 'COMPANY' | 'RESUME'>('MIXED');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [questionCount, setQuestionCount] = useState<5 | 8 | 10>(5);
  const [durationMinutes, setDurationMinutes] = useState<10 | 20 | 30 | 45>(20);
  const [perQuestionSeconds, setPerQuestionSeconds] = useState(120);
  const [mode, setMode] = useState<'VOICE_CHAT' | 'CHAT_ONLY'>('VOICE_CHAT');
  const [strictness, setStrictness] = useState<'PRACTICE' | 'STRICT'>('PRACTICE');
  const [language, setLanguage] = useState<'en-IN' | 'en-US' | 'en-GB'>('en-IN');

  // Privacy & Settings
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [cameraWarning, setCameraWarning] = useState<string | null>(null);
  const [warningCount, setWarningCount] = useState(0);
  const handleFinishEarlyRef = useRef<() => void>(() => {});
  const [captionSize, setCaptionSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [soundAlerts, setSoundAlerts] = useState(true);

  // Session state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<string | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<string | null>(null);
  const [serverClockOffsetMs, setServerClockOffsetMs] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const [questionIndex, setQuestionIndex] = useState(1);
  const [pausesUsed, setPausesUsed] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [report, setReport] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const media = useMediaDevices();
  const tts = useSpeechSynthesis(language);
  const stt = useSpeechRecognition(language);

  useEffect(() => {
    if (videoRef.current && media.camStream) {
      videoRef.current.srcObject = media.camStream;
    }
  }, [media.camStream, state]);

  // Local-only head movement check (no video recorded or uploaded)
  useEffect(() => {
    const activeRoom = ['ASKING', 'LISTENING', 'ANSWERING_TEXT', 'PROCESSING'].includes(state);
    if (!activeRoom || !media.camEnabled || !media.camStream) {
      setCameraWarning(null);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let prevFrame: Uint8ClampedArray | null = null;
    let warnTimeout: ReturnType<typeof setTimeout> | null = null;
    let lastWarnAt = 0;

    const interval = setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      ctx.drawImage(video, 0, 0, 64, 48);
      const data = ctx.getImageData(0, 0, 64, 48).data;

      if (prevFrame) {
        let changedPixels = 0;
        // Focus on center region where face sits
        for (let y = 6; y < 42; y++) {
          for (let x = 14; x < 50; x++) {
            const idx = (y * 64 + x) * 4;
            const diff =
              Math.abs(data[idx] - prevFrame[idx]) +
              Math.abs(data[idx + 1] - prevFrame[idx + 1]) +
              Math.abs(data[idx + 2] - prevFrame[idx + 2]);
            if (diff > 85) changedPixels++;
          }
        }
        // Significant head turn/nod (left, right, up, down)
        const now = Date.now();
        if (changedPixels > 220 && now - lastWarnAt > 3000) {
          lastWarnAt = now;
          setWarningCount((prev) => {
            const next = prev + 1;
            setCameraWarning(`warning don't do that (${next}/3)`);
            if (next >= 3) {
              setTimeout(() => handleFinishEarlyRef.current(), 800);
            }
            return next;
          });
          if (warnTimeout) clearTimeout(warnTimeout);
          warnTimeout = setTimeout(() => setCameraWarning(null), 2500);
        }
      }
      prevFrame = new Uint8ClampedArray(data);
    }, 350);

    return () => {
      clearInterval(interval);
      if (warnTimeout) clearTimeout(warnTimeout);
    };
  }, [state, media.camEnabled, media.camStream]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await apiFetch<{ sessions: any[] }>('/api/interviews');
      setHistory(data.sessions || []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Warn before leaving during active interview
  useEffect(() => {
    const active = ['ASKING', 'LISTENING', 'ANSWERING_TEXT', 'PROCESSING', 'PAUSED'].includes(state);
    if (!active) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [state]);

  const handleFinishEarly = useCallback(async () => {
    if (!sessionId) return;
    tts.cancel();
    stt.stop();
    media.stopAllTracks();
    setState('FINISHING');
    try {
      const res = await apiFetch<{ report: any }>(`/api/interviews/${sessionId}/finish`, {
        method: 'POST',
      });
      setReport(res.report);
      setState('COMPLETED');
      loadHistory();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to finish interview.');
      setState('ERROR');
    }
  }, [sessionId, tts, stt, media, loadHistory]);

  useEffect(() => {
    handleFinishEarlyRef.current = handleFinishEarly;
  }, [handleFinishEarly]);

  const submitAnswer = useCallback(
    async (text: string, inputMethod: 'VOICE' | 'TYPED' | 'SKIPPED' | 'TIMEOUT') => {
      if (!sessionId || !currentQuestion) return;
      tts.cancel();
      stt.stop();
      setState('PROCESSING');

      const elapsed = questionStartedAt
        ? Math.max(1, Math.round((Date.now() + serverClockOffsetMs - new Date(questionStartedAt).getTime()) / 1000))
        : 0;

      if (text.trim()) {
        setMessages((prev) => [
          ...prev,
          { id: `ans-${Date.now()}`, sender: 'STUDENT', text: text.trim() },
        ]);
      } else if (inputMethod === 'SKIPPED') {
        setMessages((prev) => [
          ...prev,
          { id: `skip-${Date.now()}`, sender: 'SYSTEM', text: 'Question skipped.' },
        ]);
      } else if (inputMethod === 'TIMEOUT') {
        setMessages((prev) => [
          ...prev,
          { id: `to-${Date.now()}`, sender: 'SYSTEM', text: 'Time limit reached. Moving on.' },
        ]);
      }

      try {
        const res = await apiFetch<any>(`/api/interviews/${sessionId}/answers`, {
          method: 'POST',
          body: JSON.stringify({
            questionId: currentQuestion.id,
            text,
            inputMethod,
            durationSeconds: elapsed,
          }),
        });

        setTypedAnswer('');
        stt.reset();

        if (res.nextAction === 'FINISHED') {
          setReport(res.report);
          media.stopAllTracks();
          setState('COMPLETED');
          loadHistory();
          return;
        }

        const nextQ = res.currentQuestion;
        setCurrentQuestion(nextQ);
        setQuestionIndex(nextQ.orderIndex);
        setQuestionStartedAt(res.serverTime || new Date().toISOString());
        setMessages((prev) => [...prev, { id: nextQ.id, sender: 'AI', text: nextQ.text }]);
        setState('ASKING');
        tts.speak(nextQ.text, () => {
          if (mode === 'VOICE_CHAT' && stt.supported) {
            setState('LISTENING');
            stt.start();
          } else {
            setState('ANSWERING_TEXT');
          }
        });
      } catch (err: any) {
        setErrorMsg(err?.message || 'Failed to submit answer.');
        setState('ERROR');
      }
    },
    [sessionId, currentQuestion, questionStartedAt, serverClockOffsetMs, tts, stt, media, mode, loadHistory]
  );

  const handleQuestionTimeout = useCallback(() => {
    if (state !== 'LISTENING' && state !== 'ANSWERING_TEXT') return;
    const combined = (stt.finalTranscript + ' ' + typedAnswer).trim();
    submitAnswer(combined, 'TIMEOUT');
  }, [state, stt.finalTranscript, typedAnswer, submitAnswer]);

  const { overallRemaining, questionRemaining } = useInterviewTimer({
    isActive: ['ASKING', 'LISTENING', 'ANSWERING_TEXT', 'PROCESSING'].includes(state),
    isPaused: state === 'PAUSED',
    sessionStartedAt,
    questionStartedAt,
    overallLimitSeconds: durationMinutes * 60,
    questionLimitSeconds: perQuestionSeconds,
    serverClockOffsetMs,
    onQuestionTimeout: handleQuestionTimeout,
    onOverallTimeout: handleFinishEarly,
  });

  const handleCreateSession = async () => {
    setErrorMsg(null);
    try {
      const timeRes = await apiFetch<{ serverTime: string }>('/api/interviews/time');
      setServerClockOffsetMs(new Date(timeRes.serverTime).getTime() - Date.now());

      const res = await apiFetch<{ session: any }>('/api/interviews', {
        method: 'POST',
        body: JSON.stringify({
          type: interviewType,
          targetRole,
          difficulty,
          questionCount,
          durationMinutes,
          perQuestionSeconds,
          mode,
          strictness,
          language,
        }),
      });
      setSessionId(res.session.id);
      setState('DEVICE_CHECK');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not create interview session.');
    }
  };

  const handleStartInterview = async () => {
    if (!sessionId) return;
    if (mode === 'VOICE_CHAT' && !privacyAccepted) {
      setErrorMsg('Please accept the privacy notice before starting a voice interview.');
      return;
    }
    setErrorMsg(null);
    try {
      if (privacyAccepted) {
        await apiFetch('/api/interviews/privacy-accept', { method: 'POST' }).catch(() => {});
      }
      setState('READY');
      setCountdown(3);
      for (let c = 3; c >= 1; c--) {
        setCountdown(c);
        await new Promise((r) => setTimeout(r, 700));
      }

      const res = await apiFetch<{ session: any; currentQuestion: any; serverTime: string }>(
        `/api/interviews/${sessionId}/start`,
        { method: 'POST' }
      );

      setSessionStartedAt(res.session.startedAt);
      setQuestionStartedAt(res.serverTime);
      setWarningCount(0);
      setCameraWarning(null);
      setCurrentQuestion(res.currentQuestion);
      setQuestionIndex(res.currentQuestion.orderIndex);
      setMessages([{ id: res.currentQuestion.id, sender: 'AI', text: res.currentQuestion.text }]);
      setState('ASKING');

      tts.speak(res.currentQuestion.text, () => {
        if (mode === 'VOICE_CHAT' && stt.supported) {
          setState('LISTENING');
          stt.start();
        } else {
          setState('ANSWERING_TEXT');
        }
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to start interview.');
      setState('ERROR');
    }
  };

  const handlePauseToggle = async () => {
    if (!sessionId || strictness === 'STRICT') return;
    if (state === 'PAUSED') {
      await apiFetch(`/api/interviews/${sessionId}/resume`, { method: 'POST' });
      setState(mode === 'VOICE_CHAT' && stt.supported ? 'LISTENING' : 'ANSWERING_TEXT');
      if (mode === 'VOICE_CHAT' && stt.supported) stt.start();
    } else {
      stt.stop();
      tts.cancel();
      const res = await apiFetch<{ session: any }>(`/api/interviews/${sessionId}/pause`, {
        method: 'POST',
      });
      setPausesUsed(res.session.pausesUsed || pausesUsed + 1);
      setState('PAUSED');
    }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await apiFetch(`/api/interviews/${id}`, { method: 'DELETE' });
      loadHistory();
    } catch {
      // ignore
    }
  };

  // =========================================================================
  // RENDER: SETUP
  // =========================================================================
  if (state === 'SETUP') {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-black text-on-surface tracking-tight">
              AI Mock Interview — Voice, Chat, Camera & Timer
            </h2>
            <p className="text-xs text-outline mt-0.5">
              Practice with Natasha (AI interviewer) using voice or chat, live timers, and a structured feedback report.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHistory(!showHistory)}
            className="px-3.5 py-2 rounded-xl border border-surface-container-high text-xs font-bold text-on-surface hover:bg-surface-container-low"
          >
            {showHistory ? 'Back to Setup' : `Interview History (${history.length})`}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {errorMsg}
          </div>
        )}

        {showHistory ? (
          <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-low overflow-hidden">
            {history.length === 0 ? (
              <div className="p-8 text-center text-xs text-outline">No mock interviews completed yet.</div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-surface-container-low/50 text-outline uppercase text-[11px]">
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4">Score</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {history.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3 px-4 font-bold text-on-surface">{h.targetRole}</td>
                      <td className="py-3 px-4 text-on-surface-variant">{h.mockType}</td>
                      <td className="py-3 px-4 text-on-surface-variant">{h.difficulty}</td>
                      <td className="py-3 px-4 font-bold text-emerald-500">
                        {h.overallScore !== null && h.overallScore !== undefined ? `${h.overallScore}/100` : '—'}
                      </td>
                      <td className="py-3 px-4 text-on-surface-variant">{h.status}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {h.status === 'COMPLETED' && (
                          <button
                            onClick={async () => {
                              const r = await apiFetch<{ report: any }>(`/api/interviews/${h.id}/report`);
                              setReport(r.report);
                              setSessionId(h.id);
                              setState('COMPLETED');
                            }}
                            className="text-emerald-500 font-bold hover:underline"
                          >
                            View Report
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteSession(h.id)}
                          className="text-rose-400 font-bold hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-low grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Interview Type</label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value="MIXED">Mixed (HR + Technical)</option>
                <option value="TECHNICAL">Technical (Role / Skills)</option>
                <option value="HR">HR / Behavioural</option>
                <option value="COMPANY">Company-Specific</option>
                <option value="RESUME">Resume-Based</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Target Role / Skills</label>
              <input
                type="text"
                maxLength={80}
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
                placeholder="e.g. Software Engineer, Java, SQL"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Questions</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value) as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Overall Duration</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value) as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value={10}>10 Minutes</option>
                <option value={20}>20 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">
                Time per Question ({perQuestionSeconds}s)
              </label>
              <input
                type="range"
                min={60}
                max={300}
                step={30}
                value={perQuestionSeconds}
                onChange={(e) => setPerQuestionSeconds(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value="VOICE_CHAT">Voice + Chat (Default)</option>
                <option value="CHAT_ONLY">Chat Only (No Microphone)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Strictness</label>
              <select
                value={strictness}
                onChange={(e) => setStrictness(e.target.value as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value="PRACTICE">Practice Mode (Pause allowed)</option>
                <option value="STRICT">Strict Mode (No pause)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-outline mb-1.5">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full bg-surface-container-low text-on-surface rounded-xl px-3 py-2 text-xs border border-surface-container-high"
              >
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
              </select>
            </div>

            <div className="md:col-span-2 lg:col-span-3 flex justify-end pt-2">
              <button
                type="button"
                onClick={handleCreateSession}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors"
              >
                Continue to Device Check →
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: DEVICE_CHECK
  // =========================================================================
  if (state === 'DEVICE_CHECK') {
    return (
      <div className="bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-low space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-on-surface">Device Check & Privacy</h3>
            <p className="text-xs text-outline">
              Test your microphone, optional camera, and speaker before starting. Headphones are recommended.
            </p>
          </div>
          <button
            onClick={() => {
              media.stopAllTracks();
              setState('SETUP');
            }}
            className="text-xs font-bold text-outline hover:text-on-surface"
          >
            ← Back to Setup
          </button>
        </div>

        {!media.isSecureContext && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs">
            Camera and microphone require HTTPS or localhost. You can still use Chat-Only mode.
          </div>
        )}

        {media.deviceError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {media.deviceError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Microphone & Speaker */}
          <div className="space-y-4 p-4 rounded-xl bg-surface-container-low/40 border border-surface-container-low">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">Microphone ({media.micPermission})</span>
              <button
                type="button"
                onClick={() => media.startMic()}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
              >
                {media.micStream ? 'Restart Mic' : 'Enable & Test Mic'}
              </button>
            </div>
            <select
              value={media.selectedMicId}
              onChange={(e) => {
                media.setSelectedMicId(e.target.value);
                if (media.micStream) media.startMic(e.target.value);
              }}
              className="w-full bg-surface-container-low text-on-surface rounded-lg px-3 py-2 text-xs"
            >
              {media.audioInputs.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || 'Microphone'}
                </option>
              ))}
            </select>
            <div>
              <div className="text-[11px] text-outline mb-1">Live Mic Level: {media.micLevel}%</div>
              <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-100"
                  style={{ width: `${media.micLevel}%` }}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-surface-container-low space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface">AI Voice & Speaker</span>
                <button
                  type="button"
                  onClick={() => tts.speak('Hello, I am Natasha. Your speaker is working clearly.')}
                  className="px-3 py-1 rounded-lg border border-surface-container-high text-xs font-bold text-on-surface"
                >
                  Test Sound
                </button>
              </div>
              <div className="flex items-center gap-3 text-xs text-outline">
                <span>Speed: {tts.rate.toFixed(1)}x</span>
                <input
                  type="range"
                  min={0.8}
                  max={1.3}
                  step={0.1}
                  value={tts.rate}
                  onChange={(e) => tts.setRate(Number(e.target.value))}
                  className="flex-1 accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Camera (optional) */}
          <div className="space-y-3 p-4 rounded-xl bg-surface-container-low/40 border border-surface-container-low">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">Camera (Optional Self-View)</span>
              <button
                type="button"
                onClick={() => (media.camEnabled ? media.stopCam() : media.startCam())}
                className="px-3 py-1.5 rounded-lg border border-surface-container-high text-xs font-bold text-on-surface"
              >
                {media.camEnabled ? 'Turn Camera Off' : 'Enable Camera'}
              </button>
            </div>
            <div className="aspect-video rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800">
              {media.camEnabled ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${media.mirrorVideo ? 'scale-x-[-1]' : ''}`}
                />
              ) : (
                <span className="text-xs text-slate-400">Camera is off (no penalty on score)</span>
              )}
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="p-4 rounded-xl bg-surface-container-low/60 border border-surface-container-low space-y-2">
          <div className="text-xs font-bold text-on-surface">Privacy Notice</div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Camera is used only for your local self-view mirror; video and raw audio are never recorded or uploaded.
            Voice recognition may be processed by your browser vendor&apos;s speech service. Only text transcripts and
            feedback are saved, and you can delete any session at any time.
          </p>
          <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="rounded accent-emerald-600"
            />
            <span>I understand and consent to start this practice interview.</span>
          </label>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setMode('CHAT_ONLY');
              setPrivacyAccepted(true);
            }}
            className="px-4 py-2 rounded-xl border border-surface-container-high text-xs font-bold text-on-surface"
          >
            Continue with Chat Only
          </button>
          <button
            type="button"
            onClick={handleStartInterview}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
          >
            Start Interview
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: READY (3-2-1) / FINISHING
  // =========================================================================
  if (state === 'READY' || state === 'FINISHING') {
    return (
      <div className="bg-surface-container-lowest p-12 rounded-2xl border border-surface-container-low text-center space-y-3">
        <div className="text-4xl font-black text-emerald-500">
          {state === 'READY' ? countdown : 'Generating Report...'}
        </div>
        <p className="text-xs text-outline">
          {state === 'READY' ? 'Get ready — Natasha is preparing your first question.' : 'Calculating speaking metrics and rubric feedback.'}
        </p>
      </div>
    );
  }

  // =========================================================================
  // RENDER: COMPLETED (FEEDBACK REPORT)
  // =========================================================================
  if (state === 'COMPLETED' && report) {
    return (
      <div className="space-y-6">
        <div className="bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-low flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Interview Complete
            </div>
            <h2 className="text-2xl font-black text-on-surface mt-1">
              Overall Score: {report.overallScore}/100
            </h2>
            <p className="text-xs text-outline mt-1">
              {report.summary.type} • {report.summary.targetRole} • {report.summary.difficulty} •{' '}
              Answered {report.summary.answeredCount}/{report.summary.totalQuestions}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl border border-surface-container-high text-xs font-bold text-on-surface"
            >
              Print / Save PDF
            </button>
            <button
              onClick={() => {
                setReport(null);
                setMessages([]);
                setState('SETUP');
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              New Interview
            </button>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-surface-container-low/60 border border-surface-container-low text-xs text-on-surface-variant">
          {report.disclaimer}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container-low space-y-2">
            <div className="text-xs font-black uppercase text-outline">Speaking Metrics (Estimates)</div>
            <div className="text-sm font-bold text-on-surface">
              Average Pace: {report.speakingMetrics?.averageWpm ?? 0} WPM
            </div>
            <div className="text-xs text-on-surface-variant">
              Estimated Filler Words: {report.speakingMetrics?.totalFillersEstimate ?? 0}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {report.perQuestion?.map((pq: any, idx: number) => (
            <div
              key={pq.questionId || idx}
              className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container-low space-y-2"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-on-surface">
                  Q{idx + 1}. {pq.question}
                </h4>
                <span className="text-xs font-black text-emerald-500">{pq.overall}/100</span>
              </div>
              <div className="text-xs text-outline">
                Method: {pq.inputMethod} • Time: {pq.durationSeconds}s / {pq.plannedSeconds}s • Words: {pq.wordCount}
              </div>
              {pq.transcript && (
                <div className="p-3 rounded-lg bg-surface-container-low/50 text-xs text-on-surface">
                  <span className="font-bold">Your answer: </span>
                  {pq.transcript}
                </div>
              )}
              <p className="text-xs text-on-surface-variant">{pq.feedback}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: ERROR
  // =========================================================================
  if (state === 'ERROR') {
    return (
      <div className="bg-surface-container-lowest p-8 rounded-2xl border border-rose-500/30 text-center space-y-4">
        <div className="text-sm font-bold text-rose-400">{errorMsg || 'An error occurred.'}</div>
        <button
          onClick={() => setState('SETUP')}
          className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
        >
          Back to Setup
        </button>
      </div>
    );
  }

  // =========================================================================
  // RENDER: INTERVIEW ROOM (ASKING / LISTENING / ANSWERING_TEXT / PROCESSING / PAUSED)
  // =========================================================================
  const overallWarn = overallRemaining <= 60;
  const qWarn = questionRemaining <= 10;

  return (
    <div
      className={
        isExpanded
          ? 'fixed inset-0 z-50 bg-surface p-4 md:p-6 overflow-y-auto space-y-4'
          : 'space-y-4'
      }
    >
      {/* Header Timers */}
      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-surface-container-low flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-on-surface">
          Question {questionIndex} of {questionCount} • {targetRole}
        </div>
        <div className="flex items-center gap-4">
          <div
            aria-live="polite"
            className={`text-xs font-mono font-bold px-3 py-1 rounded-lg ${
              qWarn ? 'bg-rose-500/20 text-rose-400' : 'bg-surface-container-low text-on-surface'
            }`}
          >
            Q Timer: {formatMMSS(questionRemaining)}
          </div>
          <div
            aria-live="polite"
            className={`text-xs font-mono font-bold px-3 py-1 rounded-lg ${
              overallWarn ? 'bg-amber-500/20 text-amber-400' : 'bg-surface-container-low text-on-surface'
            }`}
          >
            Total: {formatMMSS(overallRemaining)}
          </div>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-3 py-1 rounded-lg border border-surface-container-high text-xs font-bold text-on-surface flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">
              {isExpanded ? 'fullscreen_exit' : 'fullscreen'}
            </span>
            <span>{isExpanded ? 'Exit Expand' : 'Expand Screen'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowSettingsDrawer(!showSettingsDrawer)}
            className="px-3 py-1 rounded-lg border border-surface-container-high text-xs font-bold text-on-surface"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('End this interview now and generate your report?')) {
                handleFinishEarly();
              }
            }}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
          >
            End Interview
          </button>
        </div>
      </div>

      {/* Settings Drawer */}
      {showSettingsDrawer && (
        <div className="bg-surface-container-lowest p-4 rounded-2xl border border-surface-container-low grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="font-bold text-outline block mb-1">AI Voice</label>
            <button
              onClick={() => tts.setEnabled(!tts.enabled)}
              className="px-3 py-1.5 rounded-lg border border-surface-container-high font-bold"
            >
              {tts.enabled ? 'AI Voice: ON' : 'AI Voice: OFF'}
            </button>
          </div>
          <div>
            <label className="font-bold text-outline block mb-1">Caption Size</label>
            <select
              value={captionSize}
              onChange={(e) => setCaptionSize(e.target.value as any)}
              className="bg-surface-container-low rounded-lg px-2 py-1.5"
            >
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-outline block mb-1">Camera</label>
            <button
              onClick={() => (media.camEnabled ? media.stopCam() : media.startCam())}
              className="px-3 py-1.5 rounded-lg border border-surface-container-high font-bold"
            >
              {media.camEnabled ? 'Turn Camera Off' : 'Turn Camera On'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left/Center: AI Indicator + Chat Transcript */}
        <div className="lg:col-span-2 bg-surface-container-lowest p-5 rounded-2xl border border-surface-container-low flex flex-col gap-4 min-h-[380px]">
          <div className="flex items-center justify-between border-b border-surface-container-low pb-3">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-3 h-3 rounded-full ${
                  state === 'ASKING'
                    ? 'bg-emerald-500 animate-ping'
                    : state === 'LISTENING'
                    ? 'bg-sky-500 animate-pulse'
                    : 'bg-slate-500'
                }`}
              />
              <span className="text-xs font-bold text-on-surface">
                Natasha ({state === 'ASKING' ? 'Speaking...' : state === 'LISTENING' ? 'Listening...' : state})
              </span>
            </div>
            <div className="flex items-center gap-2">
              {strictness === 'PRACTICE' && (
                <button
                  onClick={handlePauseToggle}
                  className="px-2.5 py-1 rounded-lg border border-surface-container-high text-xs font-bold"
                >
                  {state === 'PAUSED' ? 'Resume' : `Pause (${3 - pausesUsed} left)`}
                </button>
              )}
              <button
                onClick={() => currentQuestion && tts.speak(currentQuestion.text)}
                className="px-2.5 py-1 rounded-lg border border-surface-container-high text-xs font-bold"
              >
                Repeat Question
              </button>
            </div>
          </div>

          {/* Natasha Visual Voice Orb */}
          <div className="relative w-full rounded-2xl overflow-hidden bg-[#040b18] border border-cyan-500/30 flex flex-col items-center justify-center py-6 shadow-inner">
            <div className={`relative flex items-center justify-center ${isExpanded ? 'w-72 h-72' : 'w-56 h-56'}`}>
              {/* Rotating outer voice nodes ring */}
              <div
                className={`absolute inset-0 rounded-full border-[3px] border-dashed ${
                  state === 'ASKING'
                    ? 'border-cyan-400 animate-[spin_3s_linear_infinite]'
                    : state === 'LISTENING'
                    ? 'border-emerald-400 animate-[spin_6s_linear_infinite]'
                    : 'border-cyan-500/30'
                }`}
              />
              {/* Pulsing inner ring when speaking */}
              {state === 'ASKING' && (
                <div className="absolute inset-3 rounded-full border-2 border-cyan-300/60 animate-ping" />
              )}
              {/* Natasha Image */}
              <img
                src="/natasha.webp"
                alt="Natasha AI Interviewer"
                className={`${
                  isExpanded ? 'w-60 h-60' : 'w-48 h-48'
                } rounded-full object-cover shadow-[0_0_40px_rgba(34,211,238,0.6)]`}
              />
            </div>
            <div className="mt-3 text-xs font-bold tracking-widest uppercase text-cyan-300">
              {state === 'ASKING'
                ? 'Natasha is speaking...'
                : state === 'LISTENING'
                ? 'Natasha is listening to you...'
                : 'Natasha AI Interviewer'}
            </div>
          </div>

          {/* Transcript */}
          <div
            aria-live="polite"
            className={`flex-1 space-y-3 overflow-y-auto max-h-[320px] ${
              captionSize === 'sm' ? 'text-xs' : captionSize === 'lg' ? 'text-base' : 'text-sm'
            }`}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl max-w-[85%] ${
                  m.sender === 'AI'
                    ? 'bg-surface-container-low text-on-surface mr-auto'
                    : m.sender === 'STUDENT'
                    ? 'bg-emerald-600/15 text-on-surface ml-auto border border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 mx-auto text-center text-xs'
                }`}
              >
                {m.text}
              </div>
            ))}
            {state === 'LISTENING' && (stt.finalTranscript || stt.interimTranscript) && (
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 ml-auto max-w-[85%]">
                <span>{stt.finalTranscript} </span>
                <span className="text-outline italic">{stt.interimTranscript}</span>
              </div>
            )}
          </div>

          {/* Answer Input */}
          <div className="space-y-2 pt-2 border-t border-surface-container-low">
            <textarea
              rows={3}
              value={typedAnswer || stt.finalTranscript}
              onChange={(e) => {
                setTypedAnswer(e.target.value);
                stt.setFinalTranscript(e.target.value);
              }}
              placeholder={
                state === 'LISTENING'
                  ? 'Speak your answer or edit transcript here...'
                  : 'Type your answer here...'
              }
              className="w-full bg-surface-container-low text-on-surface rounded-xl p-3 text-xs border border-surface-container-high focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => submitAnswer('', 'SKIPPED')}
                disabled={state === 'PROCESSING' || state === 'PAUSED'}
                className="px-4 py-2 rounded-xl border border-surface-container-high text-xs font-bold text-outline hover:text-on-surface"
              >
                Skip Question
              </button>
              <button
                type="button"
                onClick={() => {
                  const finalTxt = (typedAnswer || stt.finalTranscript).trim();
                  submitAnswer(
                    finalTxt,
                    state === 'LISTENING' && stt.finalTranscript ? 'VOICE' : 'TYPED'
                  );
                }}
                disabled={state === 'PROCESSING' || state === 'PAUSED'}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Done Answering →
              </button>
            </div>
          </div>
        </div>

        {/* Right: Self-view Camera Thumbnail */}
        <div className="bg-surface-container-lowest p-4 rounded-2xl border border-surface-container-low space-y-3">
          <div className="text-xs font-bold text-outline uppercase">Self-View</div>
          <div className="aspect-video rounded-xl bg-slate-950 overflow-hidden flex items-center justify-center border border-slate-800">
            {media.camEnabled ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${media.mirrorVideo ? 'scale-x-[-1]' : ''}`}
              />
            ) : (
              <span className="text-xs text-slate-400">Camera Off</span>
            )}
          </div>
          {cameraWarning && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 text-xs font-bold text-center">
              {cameraWarning}
            </div>
          )}
          {mode === 'VOICE_CHAT' && (
            <div className="text-[11px] text-outline">
              Mic: {media.micMuted ? 'Muted' : 'Active'} • Level: {media.micLevel}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
