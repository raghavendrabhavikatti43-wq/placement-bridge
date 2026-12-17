import { useState, useEffect, useCallback } from 'react';

export function useInterviewTimer(params: {
  isActive: boolean;
  isPaused: boolean;
  sessionStartedAt: string | null;
  questionStartedAt: string | null;
  overallLimitSeconds: number;
  questionLimitSeconds: number;
  serverClockOffsetMs?: number;
  onQuestionTimeout?: () => void;
  onOverallTimeout?: () => void;
}) {
  const {
    isActive,
    isPaused,
    sessionStartedAt,
    questionStartedAt,
    overallLimitSeconds,
    questionLimitSeconds,
    serverClockOffsetMs = 0,
    onQuestionTimeout,
    onOverallTimeout,
  } = params;

  const computeRemaining = useCallback(() => {
    const now = Date.now() + serverClockOffsetMs;
    let overallRem = overallLimitSeconds;
    let questionRem = questionLimitSeconds;

    if (sessionStartedAt) {
      const elapsedOverall = Math.floor((now - new Date(sessionStartedAt).getTime()) / 1000);
      overallRem = Math.max(0, overallLimitSeconds - elapsedOverall);
    }
    if (questionStartedAt) {
      const elapsedQ = Math.floor((now - new Date(questionStartedAt).getTime()) / 1000);
      questionRem = Math.max(0, questionLimitSeconds - elapsedQ);
    }
    return { overallRem, questionRem };
  }, [sessionStartedAt, questionStartedAt, overallLimitSeconds, questionLimitSeconds, serverClockOffsetMs]);

  const [overallRemaining, setOverallRemaining] = useState(overallLimitSeconds);
  const [questionRemaining, setQuestionRemaining] = useState(questionLimitSeconds);

  useEffect(() => {
    if (!isActive || isPaused) return;
    const update = () => {
      const { overallRem, questionRem } = computeRemaining();
      setOverallRemaining(overallRem);
      setQuestionRemaining(questionRem);
      if (overallRem <= 0) {
        onOverallTimeout?.();
      } else if (questionRem <= 0) {
        onQuestionTimeout?.();
      }
    };
    update();
    const id = setInterval(update, 500);
    const visHandler = () => {
      if (document.visibilityState === 'visible') update();
    };
    document.addEventListener('visibilitychange', visHandler);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', visHandler);
    };
  }, [isActive, isPaused, computeRemaining, onQuestionTimeout, onOverallTimeout]);

  return { overallRemaining, questionRemaining };
}
