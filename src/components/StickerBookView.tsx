import React, { useState } from 'react';
import { Award, Sparkles, Star, Heart, Trophy, BookOpen, Layers } from 'lucide-react';
import { Student, Sticker } from '../types';
import { ALL_STICKERS } from '../data/stickers';
import { playStickerPop } from '../utils/soundEffects';

interface StickerBookViewProps {
  student: Student;
  onBackToReading: () => void;
}

export const StickerBookView: React.FC<StickerBookViewProps> = ({
  student,
  onBackToReading,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'animals' | 'space' | 'magic' | 'sweets'>('all');
  const [boardTheme, setBoardTheme] = useState<'forest' | 'space' | 'magic'>('forest');

  const earnedStickerIds = new Set(student.stickers.map((s) => s.stickerId));
  const earnedStickers = ALL_STICKERS.filter((st) => earnedStickerIds.has(st.id));

  const filteredStickers =
    activeCategory === 'all'
      ? ALL_STICKERS
      : ALL_STICKERS.filter((s) => s.category === activeCategory);

  const getThemeBackground = () => {
    switch (boardTheme) {
      case 'forest':
        return 'bg-gradient-to-b from-emerald-100 via-green-50 to-amber-100 border-emerald-300';
      case 'space':
        return 'bg-gradient-to-b from-indigo-900 via-purple-900 to-slate-900 border-indigo-500 text-white';
      case 'magic':
        return 'bg-gradient-to-b from-pink-100 via-purple-50 to-yellow-100 border-pink-300';
      default:
        return 'bg-gradient-to-b from-emerald-100 via-green-50 to-amber-100 border-emerald-300';
    }
  };

  const getLevelInfo = (count: number) => {
    if (count >= 10) return { title: '🌟 최고급 발음 마스터', color: 'from-amber-400 to-yellow-500 text-amber-950' };
    if (count >= 5) return { title: '🚀 씩씩한 영어 탐험가', color: 'from-sky-400 to-indigo-500 text-white' };
    if (count >= 2) return { title: '🌱 무럭무럭 새싹 스타', color: 'from-emerald-400 to-teal-500 text-white' };
    return { title: '🐣 반가운 리딩 꿈나무', color: 'from-amber-300 to-orange-400 text-amber-950' };
  };

  const level = getLevelInfo(student.stickers.length);

  return (
    <div id="sticker-book-container" className="max-w-6xl mx-auto px-4 py-6">
      {/* Top Banner */}
      <div className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-md border-2 border-[#FCD34D] border-b-8 border-[#E5E7EB] mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#FDE68A] flex items-center justify-center text-4xl shadow-inner border border-[#FCD34D]">
            {student.avatar}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-black px-3 py-1 rounded-full bg-gradient-to-r ${level.color} shadow-2xs`}>
                {level.title}
              </span>
              <span className="text-xs font-bold text-[#B45309]">
                {student.grade}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#92400E] tracking-tight mt-1">
              {student.name}의 보물 스티커북 📖✨
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#FFFBEB] px-4 py-2 rounded-2xl border-2 border-[#FDE68A] text-center">
            <div className="text-xs font-bold text-[#92400E]">모은 스티커</div>
            <div className="font-['Fredoka'] text-2xl font-black text-[#92400E]">
              {student.stickers.length} <span className="text-sm font-semibold text-slate-500">/ {ALL_STICKERS.length}</span>
            </div>
          </div>

          <button
            id="back-to-reading-btn"
            onClick={onBackToReading}
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-xs sm:text-sm shadow-sm transition-transform active:scale-95 border border-[#FDE68A]"
          >
            <BookOpen className="w-4 h-4" />
            <span>영어 리딩하러 가기! 🚀</span>
          </button>
        </div>
      </div>

      {/* Interactive Sticker Collection Board */}
      <div className={`rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-md border-4 transition-colors duration-500 mb-8 relative min-h-[300px] overflow-hidden ${getThemeBackground()}`}>
        {/* Theme Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 opacity-80 text-[#92400E]" />
            <span className="text-xs font-extrabold tracking-wide text-[#92400E]">
              🎨 스티커 전시대 테마 변경:
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-white/80 backdrop-blur-xs p-1.5 rounded-2xl border border-[#FDE68A]">
            <button
              id="theme-forest-btn"
              onClick={() => setBoardTheme('forest')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                boardTheme === 'forest' ? 'bg-[#10B981] text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              🌳 신나는 숲속
            </button>
            <button
              id="theme-space-btn"
              onClick={() => setBoardTheme('space')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                boardTheme === 'space' ? 'bg-[#4F46E5] text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              🚀 신비한 우주
            </button>
            <button
              id="theme-magic-btn"
              onClick={() => setBoardTheme('magic')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                boardTheme === 'magic' ? 'bg-pink-500 text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              🏰 마법의 궁전
            </button>
          </div>
        </div>

        {/* Board Content: Show earned stickers */}
        {earnedStickers.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-5xl mb-3 animate-bounce">🎁</div>
            <h4 className="text-lg font-black text-[#92400E]">
              아직 모은 스티커가 없어요!
            </h4>
            <p className="text-xs text-[#B45309] max-w-sm mx-auto mt-1 mb-4 font-medium">
              영어 지문을 씩씩하게 읽고 정확도 70%를 넘기면 멋진 캐릭터 스티커를 받을 수 있어요!
            </p>
            <button
              id="empty-board-reading-btn"
              onClick={onBackToReading}
              className="px-6 py-3 rounded-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-xs shadow-sm border border-[#FDE68A]"
            >
              첫 스티커 받으러 가기! ⭐
            </button>
          </div>
        ) : (
          <div>
            <div className="text-xs font-extrabold text-[#92400E] mb-4">
              ✨ 내가 모은 소중한 스티커 컬렉션 (총 {earnedStickers.length}개):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {earnedStickers.map((sticker) => (
                <div
                  key={sticker.id}
                  id={`placed-sticker-${sticker.id}`}
                  onClick={() => playStickerPop()}
                  className="bg-white/95 backdrop-blur-md rounded-2xl p-4 text-center border-2 border-white shadow-md hover:scale-110 hover:rotate-3 transition-all cursor-pointer group"
                >
                  <div className="text-4xl mb-1 filter drop-shadow-sm group-hover:animate-bounce">
                    {sticker.emoji}
                  </div>
                  <div className="text-xs font-black text-[#1F2937] truncate">
                    {sticker.name}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {sticker.category === 'animals' ? '동물' : sticker.category === 'space' ? '우주' : sticker.category === 'magic' ? '마법' : '달콤'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Catalog of All Available Stickers & Lock Status */}
      <div className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-md border-2 border-[#FCD34D] border-b-8 border-[#E5E7EB]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-xl font-black text-[#92400E] tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-[#F59E0B]" />
              <span>전체 스티커 도감</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              발음 연습을 계속하면 잠겨있는 모든 스티커를 모을 수 있어요!
            </p>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {[
              { key: 'all', label: '전체' },
              { key: 'animals', label: '🐶 동물' },
              { key: 'space', label: '🚀 우주' },
              { key: 'magic', label: '⭐ 마법' },
              { key: 'sweets', label: '🧁 달콤' },
            ].map((tab) => (
              <button
                key={tab.key}
                id={`sticker-filter-${tab.key}`}
                onClick={() => setActiveCategory(tab.key as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeCategory === tab.key
                    ? 'bg-[#FACC15] text-[#713F12] shadow-xs'
                    : 'bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sticker Grid with Unlocked / Locked States */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredStickers.map((sticker) => {
            const isUnlocked = earnedStickerIds.has(sticker.id);

            return (
              <div
                key={sticker.id}
                id={`catalog-sticker-${sticker.id}`}
                className={`rounded-2xl p-4 text-center border-2 transition-all ${
                  isUnlocked
                    ? 'bg-[#FFFBEB] border-[#FDE68A] shadow-sm hover:scale-105'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="text-4xl mb-2 filter">
                  {isUnlocked ? sticker.emoji : '🔒'}
                </div>
                <div className="text-xs font-extrabold text-[#1F2937] truncate">
                  {isUnlocked ? sticker.name : '??? (도전 과제)'}
                </div>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2">
                  {isUnlocked ? sticker.description : '발음 70% 이상 달성 시 획득!'}
                </p>
                {isUnlocked ? (
                  <span className="inline-block mt-2 text-[9px] font-black px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                    획득 완료 🎉
                  </span>
                ) : (
                  <span className="inline-block mt-2 text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                    도전 중
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
