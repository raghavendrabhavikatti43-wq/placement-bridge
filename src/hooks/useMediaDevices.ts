import { useState, useEffect, useRef, useCallback } from 'react';

export type DevicePermissionState = 'prompt' | 'granted' | 'denied' | 'not_found' | 'busy' | 'unsupported';
export type VideoQuality = 'low' | 'medium' | 'high';

const QUALITY_CONSTRAINTS: Record<VideoQuality, { width: number; height: number }> = {
  low: { width: 640, height: 360 },
  medium: { width: 1280, height: 720 },
  high: { width: 1920, height: 1080 },
};

export function useMediaDevices() {
  const [audioInputs, setAudioInputs] = useState<MediaDeviceInfo[]>([]);
  const [videoInputs, setVideoInputs] = useState<MediaDeviceInfo[]>([]);
  const [audioOutputs, setAudioOutputs] = useState<MediaDeviceInfo[]>([]);

  const [selectedMicId, setSelectedMicId] = useState<string>('');
  const [selectedCamId, setSelectedCamId] = useState<string>('');
  const [selectedSpeakerId, setSelectedSpeakerId] = useState<string>('');

  const [micPermission, setMicPermission] = useState<DevicePermissionState>('prompt');
  const [camPermission, setCamPermission] = useState<DevicePermissionState>('prompt');
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [camStream, setCamStream] = useState<MediaStream | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [camEnabled, setCamEnabled] = useState(false);
  const [mirrorVideo, setMirrorVideo] = useState(true);
  const [videoQuality, setVideoQuality] = useState<VideoQuality>('medium');
  const [micLevel, setMicLevel] = useState(0);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  const micStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const isSecureContext = typeof window !== 'undefined' ? window.isSecureContext : true;
  const supportsSetSinkId =
    typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;

  const enumerate = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === 'audioinput');
      const cams = devices.filter((d) => d.kind === 'videoinput');
      const spks = devices.filter((d) => d.kind === 'audiooutput');
      setAudioInputs(mics);
      setVideoInputs(cams);
      setAudioOutputs(spks);
      if (mics.length > 0 && !mics.some((m) => m.deviceId === selectedMicId)) {
        setSelectedMicId(mics[0].deviceId);
      }
      if (cams.length > 0 && !cams.some((c) => c.deviceId === selectedCamId)) {
        setSelectedCamId(cams[0].deviceId);
      }
      if (spks.length > 0 && !spks.some((s) => s.deviceId === selectedSpeakerId)) {
        setSelectedSpeakerId(spks[0].deviceId);
      }
    } catch {
      // ignore
    }
  }, [selectedMicId, selectedCamId, selectedSpeakerId]);

  useEffect(() => {
    enumerate();
    const handler = () => enumerate();
    navigator.mediaDevices?.addEventListener?.('devicechange', handler);
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', handler);
    };
  }, [enumerate]);

  const stopMic = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    setMicStream(null);
    setMicLevel(0);
  }, []);

  const stopCam = useCallback(() => {
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current = null;
    setCamStream(null);
    setCamEnabled(false);
  }, []);

  const stopAllTracks = useCallback(() => {
    stopMic();
    stopCam();
  }, [stopMic, stopCam]);

  useEffect(() => {
    return () => {
      stopAllTracks();
    };
  }, [stopAllTracks]);

  const startMic = useCallback(
    async (deviceId?: string, opts?: { echoCancellation?: boolean; noiseSuppression?: boolean; autoGainControl?: boolean }) => {
      if (!isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setMicPermission('unsupported');
        setDeviceError('Microphone requires HTTPS or localhost in a modern browser.');
        return null;
      }
      stopMic();
      setDeviceError(null);
      const targetId = deviceId || selectedMicId;
      const audioConstraints: MediaTrackConstraints = {
        echoCancellation: opts?.echoCancellation ?? true,
        noiseSuppression: opts?.noiseSuppression ?? true,
        autoGainControl: opts?.autoGainControl ?? true,
        ...(targetId ? { deviceId: { exact: targetId } } : {}),
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      } catch (err: any) {
        if (err?.name === 'OverconstrainedError') {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setDeviceError('Selected microphone was unavailable; reset to default.');
        } else if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setMicPermission('denied');
          setDeviceError('Microphone permission was blocked. Enable it in browser site settings or continue in chat-only mode.');
          return null;
        } else if (err?.name === 'NotFoundError') {
          setMicPermission('not_found');
          setDeviceError('No microphone found. Plug one in or continue in chat-only mode.');
          return null;
        } else if (err?.name === 'NotReadableError') {
          setMicPermission('busy');
          setDeviceError('Another app is using your microphone. Close it and retry.');
          return null;
        } else {
          setDeviceError(err?.message || 'Could not access microphone.');
          return null;
        }
      }

      micStreamRef.current = stream;
      setMicStream(stream);
      setMicPermission('granted');
      await enumerate();

      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length;
          setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // Level meter optional
      }

      return stream;
    },
    [isSecureContext, selectedMicId, stopMic, enumerate]
  );

  const startCam = useCallback(
    async (deviceId?: string, quality?: VideoQuality) => {
      if (!isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        setCamPermission('unsupported');
        setDeviceError('Camera requires HTTPS or localhost.');
        return null;
      }
      stopCam();
      setDeviceError(null);
      const q = QUALITY_CONSTRAINTS[quality || videoQuality];
      const targetId = deviceId || selectedCamId;
      const videoConstraints: MediaTrackConstraints = {
        width: { ideal: q.width },
        height: { ideal: q.height },
        ...(targetId ? { deviceId: { exact: targetId } } : {}),
      };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
        camStreamRef.current = stream;
        setCamStream(stream);
        setCamPermission('granted');
        setCamEnabled(true);
        await enumerate();
        return stream;
      } catch (err: any) {
        if (err?.name === 'OverconstrainedError') {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          camStreamRef.current = stream;
          setCamStream(stream);
          setCamPermission('granted');
          setCamEnabled(true);
          return stream;
        }
        if (err?.name === 'NotAllowedError') setCamPermission('denied');
        else if (err?.name === 'NotFoundError') setCamPermission('not_found');
        else if (err?.name === 'NotReadableError') setCamPermission('busy');
        setDeviceError('Camera unavailable; you can continue with camera off.');
        return null;
      }
    },
    [isSecureContext, selectedCamId, videoQuality, stopCam, enumerate]
  );

  const toggleMicMute = useCallback(() => {
    const next = !micMuted;
    micStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
    setMicMuted(next);
  }, [micMuted]);

  return {
    isSecureContext,
    supportsSetSinkId,
    audioInputs,
    videoInputs,
    audioOutputs,
    selectedMicId,
    setSelectedMicId,
    selectedCamId,
    setSelectedCamId,
    selectedSpeakerId,
    setSelectedSpeakerId,
    micPermission,
    camPermission,
    micStream,
    camStream,
    micMuted,
    toggleMicMute,
    camEnabled,
    mirrorVideo,
    setMirrorVideo,
    videoQuality,
    setVideoQuality,
    micLevel,
    deviceError,
    startMic,
    stopMic,
    startCam,
    stopCam,
    stopAllTracks,
  };
}
