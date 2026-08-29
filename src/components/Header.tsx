import React from 'react';
import { Sparkles, BookOpen, Award, GraduationCap, Volume2, User } from 'lucide-react';
import { Student } from '../types';

interface HeaderProps {
  currentView: 'student' | 'teacher' | 'stickers';
  setCurrentView: (view: 'student' | 'teacher' | 'stickers') => void;
  activeStudent: Student;
  allStudents: Student[];
  onSelectStudent: (student: Student) => void;
  unsubmittedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  activeStudent,
  allStudents,
  onSelectStudent,
  unsubmittedCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FFFBEB]/90 backdrop-blur-md px-4 sm:px-6 pt-4 pb-2">
      <div className="max-w-7xl mx-auto bg-white p-3.5 sm:p-4 rounded-3xl shadow-sm border-2 border-[#FCD34D] flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Title */}
        <div className="flex items-center gap-3">
          <div
            id="brand-logo"
            onClick={() => setCurrentView('student')}
            className="cursor-pointer flex items-center justify-center w-12 h-12 bg-[#FDE68A] rounded-2xl text-2xl shadow-inner hover:scale-105 transition-transform"
          >
            <span>🐻</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1
                id="main-app-title"
                onClick={() => setCurrentView('student')}
                className="cursor-pointer font-bold text-lg sm:text-xl text-[#92400E] tracking-tight flex items-center gap-2"
              >
                <span>안녕, {activeStudent.name}야! 오늘의 영어 모험 📚</span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                  {activeStudent.grade}
                </span>
              </h1>
            </div>
            <p className="text-xs text-[#B45309] font-medium hidden sm:block">
              신나게 영어 오디오를 듣고 씩씩하게 읽어볼까? ✨
            </p>
          </div>
        </div>

        {/* View Switchers & Actions */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Sticker Badge */}
          <div
            onClick={() => setCurrentView('stickers')}
            className="cursor-pointer bg-[#FEF3C7] px-3.5 py-1.5 sm:py-2 rounded-full flex items-center gap-2 border border-[#FDE68A] hover:scale-105 transition-transform"
          >
            <span className="text-lg">✨</span>
            <span className="font-bold text-xs sm:text-sm text-[#92400E]">
              스티커 {activeStudent.stickers.length}개
            </span>
          </div>

          <div className="flex items-center gap-1.5 bg-[#FFFBEB] p-1 rounded-2xl border border-[#FCD34D]/60">
            <button
              id="nav-student-mode-btn"
              onClick={() => setCurrentView('student')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                currentView === 'student'
                  ? 'bg-[#FACC15] text-[#713F12] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#713F12]" />
              <span>리딩 학습</span>
            </button>

            <button
              id="nav-sticker-book-btn"
              onClick={() => setCurrentView('stickers')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                currentView === 'stickers'
                  ? 'bg-[#FACC15] text-[#713F12] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-4 h-4 text-rose-500" />
              <span>스티커북</span>
            </button>

            <button
              id="nav-teacher-mode-btn"
              onClick={() => setCurrentView('teacher')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                currentView === 'teacher'
                  ? 'bg-[#4ADE80] text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>선생님 메뉴</span>
              {unsubmittedCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  미제출 {unsubmittedCount}
                </span>
              )}
            </button>
          </div>

          {/* Student Selector Pill */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl px-2.5 py-1 shadow-2xs">
            <span className="text-lg">{activeStudent.avatar}</span>
            <select
              id="student-switcher-select"
              aria-label="학생 변경"
              value={activeStudent.id}
              onChange={(e) => {
                const found = allStudents.find((s) => s.id === e.target.value);
                if (found) onSelectStudent(found);
              }}
              className="text-xs bg-transparent border-none text-slate-700 font-bold cursor-pointer focus:ring-2 focus:ring-amber-400 outline-hidden"
            >
              {allStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.grade})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
