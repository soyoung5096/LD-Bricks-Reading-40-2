import React, { useState } from 'react';
import { Volume2, X, Sparkles, Heart, Smile } from 'lucide-react';
import { DifficultWord } from '../types';
import { playEnglishAudio } from '../utils/speechSynthesis';
import { playCharacterBlip } from '../utils/soundEffects';

interface DifficultWordGuideModalProps {
  word: DifficultWord | null;
  onClose: () => void;
}

export const DifficultWordGuideModal: React.FC<DifficultWordGuideModalProps> = ({
  word,
  onClose,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  if (!word) return null;

  const handlePlayWordAudio = () => {
    playCharacterBlip();
    setIsPlayingAudio(true);
    playEnglishAudio(word.word, {
      rate: 0.75, // Extra clear for kids
      pitch: 1.15,
      onEnd: () => setIsPlayingAudio(false),
    });
  };

  const getCharacterBg = (id: string) => {
    switch (id) {
      case 'buddy':
        return 'from-amber-100 to-orange-100 border-amber-300 text-amber-900';
      case 'pinky':
        return 'from-pink-100 to-rose-100 border-pink-300 text-pink-900';
      case 'choco':
        return 'from-amber-100 to-yellow-100 border-yellow-300 text-yellow-950';
      case 'ollie':
        return 'from-purple-100 to-indigo-100 border-indigo-300 text-indigo-950';
      default:
        return 'from-amber-100 to-orange-100 border-amber-300 text-amber-900';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        id="difficult-word-modal-card"
        className="relative w-full max-w-md bg-white rounded-[36px] sm:rounded-[40px] p-6 shadow-2xl border-4 border-[#FCD34D] transform scale-100 transition-all overflow-hidden"
      >
        {/* Decorative background stars */}
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#FEF3C7] rounded-full opacity-60 pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-[#F0FDFA] rounded-full opacity-60 pointer-events-none" />

        {/* Close Button */}
        <button
          id="close-word-guide-btn"
          onClick={onClose}
          aria-label="닫기"
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Mascot Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-[#FDE68A] flex items-center justify-center text-3xl shadow-inner border border-[#FCD34D] animate-bounce">
            {word.characterEmoji}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                {word.characterName}의 꿀팁 가이드
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
            </div>
            <h3 className="text-xl font-extrabold text-[#92400E] tracking-tight mt-0.5">
              어려운 단어 쏙쏙 정복하기!
            </h3>
          </div>
        </div>

        {/* Main Word Card */}
        <div className="bg-[#FFFBEB] rounded-3xl p-5 border-2 border-[#FDE68A] mb-4 text-center">
          <div className="text-3xl font-black text-[#92400E] tracking-wide mb-1 font-['Fredoka']">
            {word.word}
          </div>
          <div className="text-sm font-bold text-[#B45309] mb-2">
            뜻: <span className="text-[#1F2937] font-extrabold">{word.meaning}</span>
          </div>

          <div className="inline-flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-[#FDE68A] text-xs font-semibold text-slate-600">
            <span>발음 기호: {word.phonetic}</span>
          </div>

          <div className="mt-3">
            <button
              id="listen-word-audio-btn"
              onClick={handlePlayWordAudio}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-all ${
                isPlayingAudio
                  ? 'bg-rose-500 text-white scale-105 ring-4 ring-rose-200'
                  : 'bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 border border-[#BFDBFE]'
              }`}
            >
              <Volume2 className={`w-4 h-4 ${isPlayingAudio ? 'animate-bounce' : ''}`} />
              <span>{isPlayingAudio ? '원어민 소리 듣는 중...' : '원어민 소리 천천히 듣기 🔊'}</span>
            </button>
          </div>
        </div>

        {/* Cute Mascot Mouth Tip */}
        <div className={`rounded-2xl p-4 border mb-3 bg-gradient-to-r ${getCharacterBg(word.characterId)}`}>
          <div className="flex items-start gap-2.5">
            <Smile className="w-5 h-5 mt-0.5 shrink-0 text-[#92400E]" />
            <div>
              <h4 className="text-xs font-extrabold text-[#92400E] flex items-center gap-1">
                <span>입모양 & 혀 위치 가이드</span>
              </h4>
              <p className="text-xs font-semibold text-slate-800 mt-1 leading-relaxed">
                {word.mouthTip}
              </p>
            </div>
          </div>
        </div>

        {/* Mascot Pronunciation Speech Bubble */}
        <div className="bg-[#F0FDFA] rounded-2xl p-3.5 border-2 border-[#5EEAD4] text-xs text-[#0F766E] leading-relaxed mb-4 flex items-start gap-2.5">
          <Heart className="w-4 h-4 mt-0.5 shrink-0 text-rose-500 fill-rose-500" />
          <div>
            <span className="font-bold text-[#134E4A]">{word.characterName}: </span>
            <span>"{word.pronunciationTip}"</span>
          </div>
        </div>

        {/* Fun Fact / Mnemonic */}
        <div className="text-center">
          <p className="text-[11px] text-[#92400E] font-medium bg-[#FEF3C7] rounded-xl py-1.5 px-3 inline-block border border-[#FDE68A]">
            💡 {word.funFact}
          </p>
        </div>

        {/* Got it button */}
        <div className="mt-5">
          <button
            id="word-guide-confirm-btn"
            onClick={onClose}
            className="w-full py-3.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-sm shadow-sm transition-transform active:scale-95 border border-[#FDE68A]"
          >
            알겠어요! 자신 있게 읽어볼게요! ✨
          </button>
        </div>
      </div>
    </div>
  );
};
