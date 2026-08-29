import React from 'react';
import { BookOpen, Sparkles, CheckCircle2, ChevronRight, Clock } from 'lucide-react';
import { Passage, Submission } from '../types';

interface PassageSelectorProps {
  passages: Passage[];
  selectedPassage: Passage;
  onSelectPassage: (passage: Passage) => void;
  submissions: Submission[];
  activeStudentId: string;
}

export const PassageSelector: React.FC<PassageSelectorProps> = ({
  passages,
  selectedPassage,
  onSelectPassage,
  submissions,
  activeStudentId,
}) => {
  return (
    <div id="passage-selector-grid" className="mb-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-sm font-extrabold text-[#92400E] flex items-center gap-2">
          <span className="text-base">📖</span>
          <span>오늘 읽을 영어 이야기 선택</span>
        </h3>
        <span className="text-xs font-bold text-[#B45309]">
          총 {passages.length}개 지문 수록
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
        {passages.map((passage) => {
          const isSelected = passage.id === selectedPassage.id;
          const studentSubmission = submissions.find(
            (s) => s.passageId === passage.id && s.studentId === activeStudentId
          );

          return (
            <div
              key={passage.id}
              id={`passage-card-${passage.id}`}
              onClick={() => onSelectPassage(passage)}
              className={`p-4 rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#FEF3C7] border-[#FCD34D] border-b-4 border-b-[#F59E0B] shadow-sm scale-[1.02]'
                  : 'bg-white hover:bg-[#FFFBEB] border-[#E5E7EB] hover:border-[#FCD34D] shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl">{passage.coverEmoji}</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-lg bg-[#F3F4F6] text-[#4B5563]">
                    {passage.gradeLevel}
                  </span>
                </div>

                <h4 className="text-sm font-black text-slate-800 tracking-tight">
                  {passage.title}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {passage.koreanTitle}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100/80 flex items-center justify-between text-[11px]">
                {studentSubmission ? (
                  <span className="flex items-center gap-1 text-[#065F46] font-extrabold bg-[#ECFDF5] px-2 py-0.5 rounded-md border border-[#A7F3D0]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>완료 ({studentSubmission.accuracy}%)</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-slate-500 font-medium">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>약 {passage.estimatedDurationSec}초</span>
                  </span>
                )}

                {isSelected ? (
                  <span className="font-extrabold text-[#92400E]">읽는 중 ✨</span>
                ) : (
                  <span className="text-slate-400 group-hover:text-[#92400E] flex items-center font-bold">
                    선택 <ChevronRight className="w-3 h-3 ml-0.5" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
