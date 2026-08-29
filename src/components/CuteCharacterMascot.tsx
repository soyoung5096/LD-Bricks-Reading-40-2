import React, { useState } from 'react';
import { Sparkles, Heart } from 'lucide-react';
import { playCharacterBlip } from '../utils/soundEffects';

export const CuteCharacterMascot: React.FC = () => {
  const [characterIdx, setCharacterIdx] = useState(0);

  const mascots = [
    {
      name: '팅커 곰돌이 🐻',
      emoji: '🐻',
      quote: '오디오 소리를 먼저 귀 기울여 듣고, 큰 목소리로 씩씩하게 녹음해봐! 쿵쿵!',
      bg: 'bg-[#F0FDFA] border-2 border-[#5EEAD4]',
      badge: 'bg-[#CCFBF1] text-[#134E4A]',
      textColor: 'text-[#0F766E]',
    },
    {
      name: '버디 강아지 🐶',
      emoji: '🐶',
      quote: '노란색으로 반짝이는 단어를 누르면 내가 발음 비법과 입모양을 알려줄게! 멍멍!',
      bg: 'bg-[#FEF3C7] border-2 border-[#FCD34D]',
      badge: 'bg-[#FDE68A] text-[#92400E]',
      textColor: 'text-[#92400E]',
    },
    {
      name: '핑키 토끼 🐰',
      emoji: '🐰',
      quote: '발음 정확도 70%를 넘기면 스티커북에 보물 스티커가 쏙 들어가! 깡총!',
      bg: 'bg-[#FDF2F8] border-2 border-[#F472B6]',
      badge: 'bg-[#FCE7F3] text-[#9D174D]',
      textColor: 'text-[#BE185D]',
    },
  ];

  const current = mascots[characterIdx];

  const handleNextMascot = () => {
    playCharacterBlip();
    setCharacterIdx((prev) => (prev + 1) % mascots.length);
  };

  return (
    <div
      id="cute-mascot-bar"
      onClick={handleNextMascot}
      className={`rounded-[32px] p-5 shadow-xs mb-6 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:scale-[1.01] transition-all relative overflow-hidden ${current.bg}`}
    >
      <div className="absolute -right-4 -bottom-4 opacity-10 text-[100px] pointer-events-none select-none">
        ✨
      </div>

      <div className="flex items-center gap-4 relative z-10">
        <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl shrink-0 border border-slate-100 animate-bounce">
          {current.emoji}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${current.badge}`}>
              {current.name}의 응원 한마디
            </span>
            <span className="text-[10px] text-slate-400 font-medium">(클릭하면 친구 변경)</span>
          </div>
          <p className={`text-sm sm:text-base font-bold mt-1 tracking-tight ${current.textColor}`}>
            "{current.quote}"
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-1.5 text-xs font-bold bg-white/90 px-3.5 py-1.5 rounded-full border border-slate-200 shadow-2xs">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
        <span className="text-slate-700">오늘의 리딩 파트너</span>
      </div>
    </div>
  );
};

