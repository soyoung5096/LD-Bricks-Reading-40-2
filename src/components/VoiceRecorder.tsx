import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, RotateCcw, Send, Loader2, Sparkles, Volume2, AlertCircle } from 'lucide-react';
import { Passage, Student, EvaluationResult } from '../types';
import { playRecordBeep, playChimeSuccess } from '../utils/soundEffects';

interface VoiceRecorderProps {
  passage: Passage;
  student: Student;
  onEvaluationComplete: (result: EvaluationResult, audioBase64: string, audioBlobUrl: string) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  passage,
  student,
  onEvaluationComplete,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volumeLevel, setVolumeLevel] = useState<number>(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Clean up
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  const startRecording = async () => {
    setErrorMessage(null);
    setAudioBlob(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setRecordingTime(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Audio analysis for live visualizer
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const updateVolume = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setVolumeLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animationFrameRef.current = requestAnimationFrame(updateVolume);
      };
      updateVolume();

      // Media recorder
      const options = { mimeType: 'audio/webm' };
      let mediaRecorder: MediaRecorder;
      try {
        mediaRecorder = new MediaRecorder(stream, options);
      } catch (e) {
        mediaRecorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const mime = mediaRecorder.mimeType || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);

        // Stop media stream tracks
        stream.getTracks().forEach((track) => track.stop());
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        setVolumeLevel(0);
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      playRecordBeep(true);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error('Microphone access error:', err);
      setErrorMessage(
        '마이크 접근 권한이 필요합니다. 브라우저 주소창 좌측에서 마이크 권한을 허용해주세요!'
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      playRecordBeep(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handlePlayPreview = () => {
    if (!audioUrl) return;

    if (isPlayingPreview && previewAudioRef.current) {
      previewAudioRef.current.pause();
      setIsPlayingPreview(false);
      return;
    }

    const audio = new Audio(audioUrl);
    previewAudioRef.current = audio;
    setIsPlayingPreview(true);

    audio.onended = () => {
      setIsPlayingPreview(false);
    };

    audio.play();
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmitRecording = async () => {
    if (!audioBlob) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const base64Audio = await blobToBase64(audioBlob);

      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: base64Audio,
          mimeType: audioBlob.type || 'audio/webm',
          targetText: passage.fullText,
          studentName: student.name,
          gradeLevel: student.grade,
          passageTitle: passage.title,
        }),
      });

      const resJson = await response.json();

      if (resJson.success && resJson.data) {
        playChimeSuccess();
        onEvaluationComplete(resJson.data, base64Audio, audioUrl || '');
      } else {
        throw new Error(resJson.error || '평가 응답을 받지 못했습니다.');
      }
    } catch (err: any) {
      console.error('Submission error:', err);
      setErrorMessage(
        '평가 처리 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      id="voice-recorder-card"
      className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 border-2 border-[#FCD34D] border-b-8 border-[#E5E7EB] shadow-md text-center relative overflow-hidden mb-8"
    >
      {/* Visual Accent header */}
      <div className="flex items-center justify-center gap-2 mb-1">
        <span className="text-3xl">🎙️</span>
        <h3 className="text-xl sm:text-2xl font-black text-[#92400E] tracking-tight">
          내 목소리 씩씩하게 녹음하기
        </h3>
      </div>
      <p className="text-xs sm:text-sm text-[#B45309] font-medium max-w-md mx-auto mb-6">
        준비가 되면 마이크 버튼을 누르고, 위의 지문을 큰 소리로 읽어보세요!
      </p>

      {/* Error alert if any */}
      {errorMessage && (
        <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 text-xs flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Recording Stage Visualizer */}
      <div className="bg-[#FFFBEB] rounded-3xl p-6 shadow-inner border-2 border-[#FDE68A] max-w-md mx-auto mb-6">
        {/* Timer & Status Indicator */}
        <div className="flex items-center justify-center gap-3 mb-4">
          <div
            className={`w-3.5 h-3.5 rounded-full ${
              isRecording ? 'bg-rose-500 animate-ping' : audioBlob ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          />
          <span className="font-['Fredoka'] text-3xl font-extrabold text-[#92400E] tracking-wider">
            {formatTime(recordingTime)}
          </span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-[#92400E] border border-[#FDE68A]">
            {isRecording ? '녹음 중...' : audioBlob ? '녹음 완료! ✨' : '대기 중'}
          </span>
        </div>

        {/* Dynamic Waveform Visualizer */}
        <div className="h-16 flex items-center justify-center gap-1.5 px-4 bg-white rounded-2xl border border-[#FDE68A] overflow-hidden">
          {Array.from({ length: 24 }).map((_, i) => {
            const heightFactor = isRecording
              ? Math.max(12, Math.min(100, (volumeLevel + Math.sin(i + recordingTime * 3) * 30)))
              : audioBlob
              ? 25 + (i % 4) * 8
              : 8;

            return (
              <div
                key={i}
                style={{ height: `${heightFactor}%` }}
                className={`w-1.5 rounded-full transition-all duration-75 ${
                  isRecording
                    ? 'bg-gradient-to-t from-rose-500 to-[#F59E0B]'
                    : audioBlob
                    ? 'bg-emerald-400'
                    : 'bg-amber-100'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Control Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3.5">
        {!isRecording && !audioBlob && (
          <button
            id="start-recording-btn"
            onClick={startRecording}
            className="flex items-center gap-3 px-8 py-4 rounded-3xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-base shadow-md hover:scale-105 active:scale-95 transition-all border-2 border-[#FDE68A]"
          >
            <div className="w-5 h-5 rounded-full bg-rose-500 animate-pulse flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <span>녹음 시작하기 🎙️</span>
          </button>
        )}

        {isRecording && (
          <button
            id="stop-recording-btn"
            onClick={stopRecording}
            className="flex items-center gap-3 px-8 py-4 rounded-3xl bg-rose-600 hover:bg-rose-700 text-white font-black text-base shadow-lg shadow-rose-300 ring-4 ring-rose-200 hover:scale-105 active:scale-95 transition-all animate-pulse"
          >
            <Square className="w-5 h-5 fill-current" />
            <span>녹음 완료하기 ⏹️</span>
          </button>
        )}

        {audioBlob && !isRecording && (
          <>
            {/* Re-record button */}
            <button
              id="rerecord-btn"
              onClick={startRecording}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-all active:scale-95 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              <span>다시 녹음하기</span>
            </button>

            {/* Listen to My Recording Preview */}
            <button
              id="preview-my-voice-btn"
              onClick={handlePlayPreview}
              disabled={isSubmitting}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-sm shadow-sm transition-all active:scale-95 ${
                isPlayingPreview
                  ? 'bg-[#2563EB] text-white ring-4 ring-blue-200'
                  : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] border border-[#BFDBFE]'
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isPlayingPreview ? '재생 중...' : '내 목소리 들어보기 🎧'}</span>
            </button>

            {/* Submit & Evaluate Button */}
            <button
              id="submit-recording-btn"
              onClick={handleSubmitRecording}
              disabled={isSubmitting}
              className="flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-black text-base shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>AI 코치가 칭찬 분석 중이에요... ✨</span>
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  <span>제출하고 칭찬 & 스티커 받기! 🎁</span>
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* Encouraging Tip */}
      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#92400E] font-bold">
        <Sparkles className="w-4 h-4 text-[#D97706]" />
        <span>정확도가 70% 이상이면 반짝이는 새 스티커를 모을 수 있어요! ⭐</span>
      </div>
    </div>
  );
};
