"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { AnalysisResult } from "@/lib/openrouter";
import AnalysisResultView from "./AnalysisResult";

type AppState = "idle" | "recording" | "analyzing" | "results" | "error";

export default function Recorder() {
  const [state, setState] = useState<AppState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    streamRef.current = null;
    analyserRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animFrameRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, w, h);

      ctx.lineWidth = 2;
      ctx.strokeStyle = "oklch(0.50 0.14 270)";
      ctx.beginPath();

      const sliceWidth = w / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * h) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
      }

      ctx.lineTo(w, h / 2);
      ctx.stroke();
    };

    draw();
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setErrorMsg("");
      chunksRef.current = [];
      setElapsed(0);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "audio/mp4";

      const recorder = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: 32000,
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        cleanup();
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await submitAudio(blob);
      };

      recorder.start(1000);
      setState("recording");

      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);

      drawWaveform();
    } catch (err) {
      console.error("Recording error:", err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "无法访问麦克风，请授予权限。"
      );
      setState("error");
    }
  }, [cleanup, drawWaveform]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
      setState("analyzing");
    }
  }, []);

  const submitAudio = async (blob: Blob) => {
    setState("analyzing");
    try {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || `Server error (${response.status})`);
      }

      const data: AnalysisResult = await response.json();
      setResult(data);
      setState("results");
    } catch (err) {
      console.error("Submit error:", err);
      setErrorMsg(err instanceof Error ? err.message : "分析失败");
      setState("error");
    }
  };

  const reset = () => {
    cleanup();
    setState("idle");
    setResult(null);
    setElapsed(0);
    setErrorMsg("");
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (state === "results" && result) {
    return <AnalysisResultView result={result} onReset={reset} />;
  }

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-12 select-none">
      {/* Waveform card */}
      <div className="w-full max-w-sm h-28 mb-8 rounded-xl bg-card ring-1 ring-foreground/10 shadow-sm overflow-hidden">
        {state === "recording" ? (
          <canvas ref={canvasRef} className="w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            {state === "analyzing" ? (
              <div className="flex items-center gap-3">
                <svg
                  className="animate-spin h-5 w-5 text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    className="opacity-20"
                  />
                  <path
                    d="M4 12a8 8 0 018-8"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="text-accent font-medium">正在分析音频&hellip;</span>
              </div>
            ) : (
              <span className="text-muted-foreground/60">点击开始录音</span>
            )}
          </div>
        )}
      </div>

      {/* Timer */}
      <div className="mb-10">
        <span className="text-4xl font-mono font-light tracking-widest text-foreground/70">
          {formatTime(elapsed)}
        </span>
      </div>

      {/* Record button */}
      <div className="relative mb-12">
        {state === "recording" && (
          <div className="absolute inset-0 rounded-full bg-danger/25 animate-pulse-ring" />
        )}
        <button
          onClick={state === "recording" ? stopRecording : startRecording}
          disabled={state === "analyzing"}
          className={`relative z-10 w-[88px] h-[88px] rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 active:translate-y-px disabled:opacity-40 disabled:cursor-not-allowed shadow-md ${
            state === "recording"
              ? "bg-danger shadow-danger/20"
              : "bg-accent hover:brightness-110 shadow-accent/20"
          }`}
        >
          {state === "recording" ? (
            <div className="w-7 h-7 rounded-[4px] bg-white" />
          ) : state === "analyzing" ? (
            <svg
              className="animate-spin h-7 w-7 text-white"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                className="opacity-25"
              />
              <path
                d="M4 12a8 8 0 018-8"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              className="w-9 h-9 text-white"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          )}
        </button>
      </div>

      {/* Status text */}
      <p className="text-sm text-muted-foreground text-center">
        {state === "idle" && "点击麦克风开始录音"}
        {state === "recording" && "录音中\u2026 点击停止按钮结束"}
        {state === "analyzing" && "正在发送至 AI 分析\u2026"}
      </p>

      {/* Error */}
      {state === "error" && (
        <div className="mt-6 w-full max-w-sm animate-fade-in">
          <div className="bg-danger/5 border border-danger/20 rounded-xl p-4 ring-1 ring-danger/10">
            <p className="text-danger text-sm mb-3 leading-relaxed">{errorMsg}</p>
            <button
              onClick={reset}
              className="text-sm font-medium text-foreground bg-muted px-4 py-2 rounded-lg hover:bg-border transition-colors active:translate-y-px"
            >
              重试
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
