import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Award, Star, Heart, CheckCircle2, RotateCcw, ArrowRight, X, Volume2 } from 'lucide-react';
import { EvaluationResult, Passage, Student } from '../types';
import { playStickerPop, playChimeSuccess } from '../utils/soundEffects';
import { playEnglishAudio } from '../utils/speechSynthesis';

interface InstantFeedbackModalProps {
  result: EvaluationResult;
  passage: Passage;
  student: Student;
  onClose: () => void;
  onGoToStickerBook: () => void;
  onRetry: () => void;
}

export const InstantFeedbackModal: React.FC<InstantFeedbackModalProps> = ({
  result,
  passage,
  student,
  onClose,
  onGoToStickerBook,
  onRetry,
}) => {
  // Fire confetti celebration if earned sticker (>= 70%)
  useEffect(() => {
    if (result.earnedSticker) {
      playStickerPop();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#8b5cf6'],
        });
      } catch (e) {
        console.debug('Confetti error', e);
      }
    }
  }, [result.earnedSticker]);

  const handleHearWord = (word: string) => {
    playEnglishAudio(word, { rate: 0.8, pitch: 1.1 });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-300">
      <div
        id="instant-feedback-card"
        className="relative w-full max-w-2xl bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-2xl border-4 border-[#FCD34D] border-b-8 border-b-[#E5E7EB] my-8 overflow-hidden"
      >
        {/* Decorative background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#FEF3C7] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#F0FDFA] rounded-full blur-3xl pointer-events-none" />

        {/* Close button */}
        <button
          id="close-feedback-btn"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-xs font-bold border border-[#A7F3D0] mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span>선생님께 제출 완료! 즉시 AI 분석 결과</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#92400E] tracking-tight flex items-center justify-center gap-2">
            <span>🎉 {student.name}의 멋진 리딩 결과!</span>
          </h2>
        </div>

        {/* Positive Praise Hero Box */}
        <div className="bg-[#FFFBEB] rounded-3xl p-5 border-2 border-[#FDE68A] shadow-xs mb-6 text-center">
          <div className="text-3xl mb-1">🌟</div>
          <p className="text-base sm:text-lg font-extrabold text-[#92400E] leading-relaxed">
            "{result.positivePraise}"
          </p>
        </div>

        {/* Accuracy & Fluency Score Gauges */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Accuracy Card */}
          <div className="bg-[#FFFBEB] rounded-3xl p-5 border-2 border-[#FDE68A] text-center">
            <div className="text-xs font-bold text-[#92400E] mb-1 flex items-center justify-center gap-1">
              <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
              <span>발음 정확도</span>
            </div>
            <div className="font-['Fredoka'] text-4xl sm:text-5xl font-black text-[#D97706] tracking-tight">
              {result.accuracy}<span className="text-2xl font-bold text-[#F59E0B]">%</span>
            </div>
            <div className="text-[11px] font-bold text-[#92400E] mt-1">
              {result.accuracy >= 90 ? '🌟 완벽한 발음 스타!' : result.accuracy >= 70 ? '👍 아주 훌륭해요!' : '🌱 씩씩한 도전 칭찬해요!'}
            </div>
          </div>

          {/* Fluency Card */}
          <div className="bg-[#FFFBEB] rounded-3xl p-5 border-2 border-[#FDE68A] text-center">
            <div className="text-xs font-bold text-[#92400E] mb-1 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>리딩 유창성</span>
            </div>
            <div className="font-['Fredoka'] text-4xl sm:text-5xl font-black text-[#D97706] tracking-tight">
              {result.fluency}<span className="text-2xl font-bold text-[#F59E0B]">%</span>
            </div>
            <div className="text-[11px] font-bold text-[#92400E] mt-1">
              {result.fluency >= 90 ? '🚀 물 흐르듯 자연스러워요!' : '🐰 통통 튀는 리듬감!'}
            </div>
          </div>
        </div>

        {/* STICKER REWARD UNBOXING (If Accuracy >= 70%) */}
        {result.earnedSticker && result.stickerReward && (
          <div
            id="sticker-reward-banner"
            className="bg-[#FEF3C7] rounded-3xl p-5 border-2 border-[#FCD34D] shadow-sm mb-6 text-center"
          >
            <div className="inline-block text-xs font-bold px-3 py-0.5 rounded-full bg-white text-[#92400E] border border-[#FDE68A] mb-3">
              ⭐ 70% 돌파 보상 획득!
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-[#FDE68A] border-2 border-[#FCD34D] flex items-center justify-center text-5xl shadow-inner transform hover:scale-105 transition-transform">
                {result.stickerReward.emoji}
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#92400E] flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-rose-500" />
                  <span>새로운 보상 스티커가 스티커북에 추가되었어요!</span>
                </div>
                <h4 className="text-lg font-black text-[#1F2937]">
                  [{result.stickerReward.name}]
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {result.stickerReward.description}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Word-by-Word Visual Analysis */}
        <div className="bg-[#F0FDFA] rounded-3xl p-5 border-2 border-[#5EEAD4] mb-6">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-extrabold text-[#134E4A] flex items-center gap-1">
              <span>단어별 발음 돋보기 (클릭하면 발음 다시 듣기)</span>
            </h4>
            <div className="flex items-center gap-2 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-[#065F46]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> 완벽해요
              </span>
              <span className="flex items-center gap-1 text-[#92400E]">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> 잘했어요
              </span>
              <span className="flex items-center gap-1 text-rose-800">
                <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" /> 한 번 더 연습
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {result.wordEvaluations.map((we, idx) => {
              const badgeStyle =
                we.status === 'perfect'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                  : we.status === 'good'
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] hover:bg-[#FDE68A]'
                  : 'bg-rose-100 text-rose-900 border-rose-300 hover:bg-rose-200';

              return (
                <button
                  key={idx}
                  id={`eval-word-${idx}`}
                  onClick={() => handleHearWord(we.cleanWord || we.word)}
                  title={we.tip || '소리 듣기'}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all active:scale-95 cursor-pointer ${badgeStyle}`}
                >
                  <span>{we.word}</span>
                  <Volume2 className="w-3 h-3 opacity-60" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Mascot Advice Speech Bubble */}
        {result.characterAdvice && (
          <div className="bg-[#FFFBEB] rounded-2xl p-4 border-2 border-[#FDE68A] flex items-start gap-3 mb-6">
            <div className="text-3xl shrink-0">{result.characterAdvice.characterEmoji}</div>
            <div>
              <div className="text-xs font-extrabold text-[#92400E]">
                {result.characterAdvice.characterName}의 칭찬 한마디:
              </div>
              <p className="text-xs font-semibold text-slate-700 mt-0.5 leading-relaxed">
                "{result.characterAdvice.message}"
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            id="retry-reading-btn"
            onClick={onRetry}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs sm:text-sm transition-transform active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>더 높은 점수 도전하기!</span>
          </button>

          <button
            id="go-to-stickerbook-btn"
            onClick={onGoToStickerBook}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-xs sm:text-sm shadow-sm transition-transform active:scale-95 border border-[#FDE68A]"
          >
            <Award className="w-4 h-4 text-rose-600" />
            <span>내 스티커북 보러가기 🎁</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
