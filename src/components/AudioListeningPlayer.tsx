import React, { useState, useEffect } from 'react';
import { Volume2, Play, Pause, RotateCcw, FastForward, HelpCircle, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';
import { Passage, DifficultWord } from '../types';
import { playEnglishAudio, stopEnglishAudio } from '../utils/speechSynthesis';
import { playCharacterBlip } from '../utils/soundEffects';

interface AudioListeningPlayerProps {
  passage: Passage;
  onOpenWordGuide: (word: DifficultWord) => void;
}

export const AudioListeningPlayer: React.FC<AudioListeningPlayerProps> = ({
  passage,
  onOpenWordGuide,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.85); // friendly slow speed for elementary

  // Stop audio on unmount or passage change
  useEffect(() => {
    return () => {
      stopEnglishAudio();
      setIsPlaying(false);
      setCurrentSentenceIndex(null);
    };
  }, [passage.id]);

  const handlePlayEntirePassage = () => {
    if (isPlaying) {
      stopEnglishAudio();
      setIsPlaying(false);
      setCurrentSentenceIndex(null);
      return;
    }

    setIsPlaying(true);
    setCurrentSentenceIndex(0);
    playNextSentence(0);
  };

  const playNextSentence = (index: number) => {
    if (index >= passage.sentences.length) {
      setIsPlaying(false);
      setCurrentSentenceIndex(null);
      return;
    }

    setCurrentSentenceIndex(index);
    playEnglishAudio(passage.sentences[index], {
      rate: playbackSpeed,
      pitch: 1.1,
      onEnd: () => {
        // Small friendly pause between sentences
        setTimeout(() => {
          playNextSentence(index + 1);
        }, 500);
      },
    });
  };

  const handlePlaySingleSentence = (index: number) => {
    stopEnglishAudio();
    setIsPlaying(true);
    setCurrentSentenceIndex(index);
    playEnglishAudio(passage.sentences[index], {
      rate: playbackSpeed,
      pitch: 1.1,
      onEnd: () => {
        setIsPlaying(false);
      },
    });
  };

  const handleStop = () => {
    stopEnglishAudio();
    setIsPlaying(false);
    setCurrentSentenceIndex(null);
  };

  // Helper to check if a word is in difficult words list
  const getDifficultWordInfo = (wordToken: string): DifficultWord | undefined => {
    const clean = wordToken.toLowerCase().replace(/[^a-z]/g, '');
    return passage.difficultWords.find(
      (dw) => dw.word.toLowerCase() === clean
    );
  };

  return (
    <div
      id="audio-listening-card"
      className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-md border-2 border-[#FCD34D] border-b-8 border-[#E5E7EB] mb-6 flex flex-col"
    >
      {/* Top Bar: Passage Header & Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-amber-100/80">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FDE68A] flex items-center justify-center text-2xl shadow-inner">
            {passage.coverEmoji}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#F3F4F6] text-[#4B5563] px-3 py-0.5 rounded-lg text-xs font-bold uppercase tracking-wider">
                {passage.category} Story • {passage.gradeLevel}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1F2937] tracking-tight mt-1">
              {passage.title} <span className="text-xs font-semibold text-[#6B7280]">({passage.koreanTitle})</span>
            </h2>
          </div>
        </div>

        {/* Audio Playback Toolbar */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Speed Selector */}
          <div className="flex items-center bg-[#FFFBEB] p-1 rounded-2xl border border-[#FDE68A]">
            <button
              id="speed-slow-btn"
              onClick={() => setPlaybackSpeed(0.75)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                playbackSpeed === 0.75
                  ? 'bg-[#FACC15] text-[#713F12] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🐢
            </button>
            <button
              id="speed-normal-btn"
              onClick={() => setPlaybackSpeed(0.88)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                playbackSpeed === 0.88
                  ? 'bg-[#FACC15] text-[#713F12] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🐰
            </button>
            <button
              id="speed-fast-btn"
              onClick={() => setPlaybackSpeed(1.1)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
                playbackSpeed === 1.1
                  ? 'bg-[#FACC15] text-[#713F12] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🚀
            </button>
          </div>

          {/* Main Play / Stop Button */}
          <button
            id="play-all-audio-btn"
            onClick={handlePlayEntirePassage}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-all active:scale-95 ${
              isPlaying
                ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse'
                : 'bg-[#EFF6FF] text-[#2563EB] hover:bg-blue-100 border border-[#BFDBFE]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>일시 정지</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>원어민 오디오 전체 듣기 🔊</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Guide Banner for Kids */}
      <div className="mt-4 bg-[#FEF3C7]/70 rounded-2xl p-3.5 border border-[#FDE68A] flex items-center justify-between flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#92400E] font-bold">
          <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
          <span>
            💡 노란색으로 표시된 단어를 누르면 <span className="underline decoration-[#F59E0B] font-black">귀여운 동물 친구</span>가 발음 비법을 알려줘요!
          </span>
        </div>
        <div className="text-[11px] text-[#B45309] font-medium">
          각 문장 왼쪽의 <Play className="w-3 h-3 inline text-[#D97706]" /> 버튼으로 한 문장씩 들을 수 있어요.
        </div>
      </div>

      {/* Interactive Sentence-by-Sentence Text Display */}
      <div className="mt-6 space-y-4">
        {passage.sentences.map((sentence, sIdx) => {
          const isCurrentSentence = currentSentenceIndex === sIdx;
          const words = sentence.split(' ');

          return (
            <div
              key={sIdx}
              id={`sentence-row-${sIdx}`}
              className={`group flex items-start justify-between gap-3 p-4 sm:p-5 rounded-3xl transition-all border-2 ${
                isCurrentSentence
                  ? 'bg-[#FEF3C7]/90 border-[#FCD34D] shadow-sm ring-2 ring-[#FDE68A] scale-[1.01]'
                  : 'bg-[#FFFBEB]/50 hover:bg-[#FFFBEB] border-[#E5E7EB]'
              }`}
            >
              {/* Sentence Number and Audio Trigger */}
              <div className="flex items-center gap-2 pt-0.5 shrink-0">
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black ${
                    isCurrentSentence
                      ? 'bg-[#F59E0B] text-white shadow-xs'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {sIdx + 1}
                </span>

                <button
                  id={`play-sentence-${sIdx}-btn`}
                  onClick={() => handlePlaySingleSentence(sIdx)}
                  title="이 문장만 듣기"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCurrentSentence && isPlaying
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] border border-[#BFDBFE]'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </button>
              </div>

              {/* Text with Difficult Words Highlighted */}
              <div className="flex-1 text-lg sm:text-2xl font-medium text-[#1F2937] leading-[1.7] font-['Noto_Sans_KR']">
                {words.map((word, wIdx) => {
                  const diffInfo = getDifficultWordInfo(word);

                  if (diffInfo) {
                    return (
                      <span key={wIdx} className="inline-block mr-1.5 my-0.5">
                        <button
                          id={`word-trigger-${diffInfo.word}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            playCharacterBlip();
                            onOpenWordGuide(diffInfo);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#D97706] font-bold border-b-4 border-[#FDE68A] hover:border-[#F59E0B] transition-all cursor-help"
                        >
                          <span>{word}</span>
                          <span className="text-sm">{diffInfo.characterEmoji}</span>
                        </button>
                      </span>
                    );
                  }

                  return (
                    <span key={wIdx} className="inline-block mr-1.5 my-0.5">
                      {word}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Difficult Words Quick Tray at Bottom */}
      {passage.difficultWords.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="text-xs font-bold text-[#134E4A] mb-2.5 flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-[#14B8A6]" />
            <span>이 이야기의 핵심 단어 도감 (클릭하면 발음 비법 확인)</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {passage.difficultWords.map((dw) => (
              <button
                key={dw.word}
                id={`tray-word-${dw.word}`}
                onClick={() => {
                  playCharacterBlip();
                  onOpenWordGuide(dw);
                }}
                className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] border-2 border-[#5EEAD4] text-xs font-bold shadow-2xs hover:shadow-xs transition-all hover:scale-105"
              >
                <span>{dw.characterEmoji}</span>
                <span className="text-[#D97706] font-black">{dw.word}</span>
                <span className="text-[#134E4A] font-medium">({dw.meaning})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
