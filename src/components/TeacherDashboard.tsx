import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  CheckCircle2,
  Clock,
  Volume2,
  Star,
  Sparkles,
  Send,
  Bell,
  Search,
  Filter,
  Check,
  Award,
  BookOpen,
  PlusCircle,
  FileText,
} from 'lucide-react';
import { Student, Submission, Passage } from '../types';
import { playEnglishAudio } from '../utils/speechSynthesis';

interface TeacherDashboardProps {
  students: Student[];
  submissions: Submission[];
  passages: Passage[];
  activePassage: Passage;
  onSelectPassage: (passage: Passage) => void;
  onAddCustomPassage?: (passage: Passage) => void;
  onUpdateSubmissionFeedback: (submissionId: string, feedback: string, stamp?: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  students,
  submissions,
  passages,
  activePassage,
  onSelectPassage,
  onUpdateSubmissionFeedback,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'submitted' | 'unsubmitted'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [feedbackInput, setFeedbackInput] = useState('');
  const [selectedStamp, setSelectedStamp] = useState<string>('참 잘했어요!');
  const [reminderSentMap, setReminderSentMap] = useState<Record<string, boolean>>({});
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Group submitted vs unsubmitted for the active passage
  const submittedStudentIds = new Set(
    submissions.filter((s) => s.passageId === activePassage.id).map((s) => s.studentId)
  );

  const submittedStudents = students.filter((st) => submittedStudentIds.has(st.id));
  const unsubmittedStudents = students.filter((st) => !submittedStudentIds.has(st.id));

  // Compute stats
  const totalStudentsCount = students.length;
  const submittedCount = submittedStudents.length;
  const unsubmittedCount = unsubmittedStudents.length;
  const submissionRate = Math.round((submittedCount / Math.max(1, totalStudentsCount)) * 100);

  const activePassageSubmissions = submissions.filter((s) => s.passageId === activePassage.id);
  const avgAccuracy = activePassageSubmissions.length
    ? Math.round(
        activePassageSubmissions.reduce((acc, curr) => acc + curr.accuracy, 0) /
          activePassageSubmissions.length
      )
    : 0;
  const avgFluency = activePassageSubmissions.length
    ? Math.round(
        activePassageSubmissions.reduce((acc, curr) => acc + curr.fluency, 0) /
          activePassageSubmissions.length
      )
    : 0;

  // Filter students based on search and tab
  const displayedStudents = students.filter((student) => {
    const isSubmitted = submittedStudentIds.has(student.id);
    if (filterTab === 'submitted' && !isSubmitted) return false;
    if (filterTab === 'unsubmitted' && isSubmitted) return false;

    if (searchQuery.trim()) {
      return (
        student.name.includes(searchQuery.trim()) ||
        student.grade.includes(searchQuery.trim())
      );
    }
    return true;
  });

  const handlePlayStudentAudio = (sub: Submission) => {
    if (sub.audioBase64) {
      const audio = new Audio(sub.audioBase64);
      setPlayingAudioId(sub.id);
      audio.onended = () => setPlayingAudioId(null);
      audio.onerror = () => setPlayingAudioId(null);
      audio.play();
    } else {
      // Synthesized reading playback as fallback
      setPlayingAudioId(sub.id);
      playEnglishAudio(activePassage.fullText, {
        rate: 0.85,
        pitch: 1.1,
        onEnd: () => setPlayingAudioId(null),
      });
    }
  };

  const handleSendReminder = (studentId: string) => {
    setReminderSentMap((prev) => ({ ...prev, [studentId]: true }));
    setTimeout(() => {
      // Keep state sent
    }, 100);
  };

  const handleOpenFeedbackModal = (sub: Submission) => {
    setSelectedSubmission(sub);
    setFeedbackInput(sub.teacherFeedback || '');
    setSelectedStamp(sub.teacherStamp || '참 잘했어요!');
  };

  const handleSaveFeedback = () => {
    if (!selectedSubmission) return;
    onUpdateSubmissionFeedback(
      selectedSubmission.id,
      feedbackInput,
      selectedStamp
    );
    setSelectedSubmission(null);
  };

  const STAMP_OPTIONS = [
    '참 잘했어요! 🌸',
    '발음이 또박또박 멋져요! 🌟',
    '자신감 최고! 🚀',
    '노력하는 모습이 감동이에요! 💖',
    '원어민 성우 같아요! 🎤',
  ];

  return (
    <div id="teacher-dashboard-container" className="max-w-7xl mx-auto px-4 py-6">
      {/* Header with Title and Assignment Switcher */}
      <div className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 shadow-md border-2 border-[#FCD34D] border-b-8 border-[#E5E7EB] mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#92400E] text-white flex items-center justify-center shadow-md">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                선생님 전용 관리 대시보드
              </span>
              <span className="text-xs font-bold text-[#B45309]">2학년 1반</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#92400E] tracking-tight mt-1">
              영어 리딩 제출 현황 & 발음 평가
            </h2>
          </div>
        </div>

        {/* Current Active Assignment Passage Selector */}
        <div className="flex items-center gap-2 bg-[#FFFBEB] p-2.5 rounded-2xl border-2 border-[#FDE68A]">
          <BookOpen className="w-4 h-4 text-[#92400E] ml-1" />
          <span className="text-xs font-bold text-[#92400E]">평가 대상 지문:</span>
          <select
            id="teacher-passage-select"
            value={activePassage.id}
            onChange={(e) => {
              const p = passages.find((item) => item.id === e.target.value);
              if (p) onSelectPassage(p);
            }}
            className="text-xs font-bold bg-white border border-[#FDE68A] rounded-xl px-3 py-1.5 text-[#92400E] shadow-2xs cursor-pointer focus:ring-2 focus:ring-amber-400 outline-hidden"
          >
            {passages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.coverEmoji} {p.title} ({p.koreanTitle})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Card 1: Total Students */}
        <div className="bg-white rounded-3xl p-5 shadow-xs border-2 border-[#FDE68A] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#B45309]">학급 총 학생</div>
            <div className="text-2xl font-black text-[#1F2937]">{totalStudentsCount}명</div>
          </div>
        </div>

        {/* Card 2: Submitted vs Unsubmitted */}
        <div className="bg-white rounded-3xl p-5 shadow-xs border-2 border-[#FDE68A] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF5] text-[#065F46] flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-[#10B981]" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#B45309]">제출 / 미제출 현황</div>
            <div className="text-xl font-black text-[#1F2937]">
              <span className="text-[#065F46]">{submittedCount}명 제출</span>
              <span className="text-xs text-rose-700 font-bold ml-1.5">({unsubmittedCount}명 미제출)</span>
            </div>
            <div className="text-[11px] font-semibold text-slate-600">제출률 {submissionRate}%</div>
          </div>
        </div>

        {/* Card 3: Avg Pronunciation Accuracy */}
        <div className="bg-white rounded-3xl p-5 shadow-xs border-2 border-[#FDE68A] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center">
            <Star className="w-6 h-6 text-[#F59E0B] fill-[#F59E0B]" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#B45309]">학급 평균 발음 정확도</div>
            <div className="text-2xl font-black text-[#D97706] font-['Fredoka']">
              {avgAccuracy ? `${avgAccuracy}%` : '-'}
            </div>
            <div className="text-[11px] font-semibold text-[#92400E]">
              {avgAccuracy >= 80 ? '아주 우수함 ⭐' : '성실히 연습 중 🌱'}
            </div>
          </div>
        </div>

        {/* Card 4: Avg Fluency */}
        <div className="bg-white rounded-3xl p-5 shadow-xs border-2 border-[#FDE68A] flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-[#0D9488]" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#B45309]">학급 평균 유창성</div>
            <div className="text-2xl font-black text-[#0F766E] font-['Fredoka']">
              {avgFluency ? `${avgFluency}%` : '-'}
            </div>
            <div className="text-[11px] font-semibold text-[#0F766E]">자연스러운 리듬감 🚀</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-[32px] p-4 sm:p-5 shadow-xs border-2 border-[#FDE68A] mb-6 flex flex-wrap items-center justify-between gap-3">
        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <button
            id="filter-all-btn"
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              filterTab === 'all'
                ? 'bg-[#FACC15] text-[#713F12] shadow-xs'
                : 'bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
            }`}
          >
            전체 학생 ({students.length})
          </button>
          <button
            id="filter-submitted-btn"
            onClick={() => setFilterTab('submitted')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              filterTab === 'submitted'
                ? 'bg-[#10B981] text-white shadow-xs'
                : 'bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>제출 완료 ({submittedCount})</span>
          </button>
          <button
            id="filter-unsubmitted-btn"
            onClick={() => setFilterTab('unsubmitted')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
              filterTab === 'unsubmitted'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>미제출자 ({unsubmittedCount})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            id="teacher-student-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="학생 이름 검색 (예: 민준)"
            className="w-full pl-9 pr-3 py-2 text-xs bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl focus:bg-white focus:ring-2 focus:ring-amber-400 outline-hidden text-[#92400E]"
          />
        </div>
      </div>

      {/* Main Student Submissions & Unsubmitted Roster Cards */}
      <div className="space-y-4">
        {displayedStudents.map((student) => {
          const submission = submissions.find(
            (s) => s.studentId === student.id && s.passageId === activePassage.id
          );
          const isSubmitted = Boolean(submission);
          const isReminderSent = reminderSentMap[student.id];

          return (
            <div
              key={student.id}
              id={`student-record-${student.id}`}
              className={`bg-white rounded-[32px] p-5 sm:p-6 shadow-xs border-2 transition-all ${
                isSubmitted
                  ? 'border-[#A7F3D0] hover:border-[#6EE7B7]'
                  : 'border-[#FECDD3] bg-[#FFF1F2]/40 hover:border-rose-300'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                {/* Student Info */}
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-[#FDE68A] border border-[#FCD34D] flex items-center justify-center text-3xl shadow-xs">
                    {student.avatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base sm:text-lg font-black text-[#1F2937]">
                        {student.name}
                      </h3>
                      <span className="text-xs font-semibold text-slate-500">
                        {student.grade}
                      </span>
                      {isSubmitted ? (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                          제출 완료 ✅
                        </span>
                      ) : (
                        <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300">
                          미제출 ⏳
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span>⭐ 스티커 {student.stickers.length}개 보유</span>
                      <span>•</span>
                      <span>연속 학습 {student.streakDays}일</span>
                    </div>
                  </div>
                </div>

                {/* Status-specific Action / Summary */}
                {isSubmitted && submission ? (
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Scores */}
                    <div className="flex items-center gap-2">
                      <div className="text-center bg-[#FFFBEB] px-3 py-1.5 rounded-xl border border-[#FDE68A]">
                        <div className="text-[10px] font-bold text-[#92400E]">발음 정확도</div>
                        <div className="font-['Fredoka'] text-lg font-black text-[#D97706]">
                          {submission.accuracy}%
                        </div>
                      </div>
                      <div className="text-center bg-[#FFFBEB] px-3 py-1.5 rounded-xl border border-[#FDE68A]">
                        <div className="text-[10px] font-bold text-[#92400E]">유창성</div>
                        <div className="font-['Fredoka'] text-lg font-black text-[#D97706]">
                          {submission.fluency}%
                        </div>
                      </div>
                    </div>

                    {/* Listen Audio Button */}
                    <button
                      id={`play-sub-audio-${submission.id}`}
                      onClick={() => handlePlayStudentAudio(submission)}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-black shadow-xs transition-all ${
                        playingAudioId === submission.id
                          ? 'bg-[#2563EB] text-white animate-pulse'
                          : 'bg-[#EFF6FF] hover:bg-blue-100 text-[#2563EB] border border-[#BFDBFE]'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{playingAudioId === submission.id ? '재생 중...' : '학생 녹음 듣기 🎧'}</span>
                    </button>

                    {/* Teacher Stamp & Feedback Button */}
                    <button
                      id={`edit-feedback-${submission.id}`}
                      onClick={() => handleOpenFeedbackModal(submission)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] border border-[#FCD34D] text-xs font-black transition-all"
                    >
                      <Award className="w-4 h-4 text-[#D97706]" />
                      <span>{submission.teacherStamp ? '선생님 칭찬 확인/수정' : '칭찬 스탬프 달기 ✍️'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      id={`send-reminder-${student.id}`}
                      onClick={() => handleSendReminder(student.id)}
                      disabled={isReminderSent}
                      className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-black transition-all shadow-xs ${
                        isReminderSent
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-rose-500 hover:bg-rose-600 text-white active:scale-95'
                      }`}
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>{isReminderSent ? '친절한 알림 발송됨! ✨' : '리딩 독려 알림 보내기 🔔'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Detail view for submitted student */}
              {isSubmitted && submission && (
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* AI Instant Feedback summary */}
                  <div className="bg-[#FFFBEB] p-3.5 rounded-2xl border border-[#FDE68A]">
                    <div className="font-extrabold text-[#92400E] mb-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>AI 즉각 칭찬 피드백:</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed font-medium">
                      "{submission.positivePraise}"
                    </p>
                  </div>

                  {/* Teacher Feedback Stamp display */}
                  <div className="bg-[#F0FDFA] p-3.5 rounded-2xl border border-[#5EEAD4] flex flex-col justify-between">
                    <div>
                      <div className="font-extrabold text-[#134E4A] mb-1 flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-[#0F766E]" />
                        <span>선생님 코멘트 & 칭찬 스탬프:</span>
                      </div>
                      {submission.teacherStamp || submission.teacherFeedback ? (
                        <div>
                          {submission.teacherStamp && (
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#0F766E] text-white font-black text-[11px] mb-1">
                              🏷️ {submission.teacherStamp}
                            </span>
                          )}
                          <p className="text-slate-700 font-medium">
                            {submission.teacherFeedback || '오늘도 정말 훌륭하게 완독했어요!'}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">
                          아직 작성된 선생님 피드백이 없습니다. 우측 상단 버튼을 눌러 스탬프를 남겨주세요.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Teacher Feedback & Stamp Editor Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            id="teacher-feedback-modal"
            className="bg-white rounded-[36px] sm:rounded-[40px] p-6 sm:p-8 max-w-lg w-full shadow-2xl border-4 border-[#FCD34D] relative"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center text-2xl border border-[#FDE68A]">
                {selectedSubmission.studentAvatar}
              </div>
              <div>
                <h3 className="text-lg font-black text-[#92400E]">
                  {selectedSubmission.studentName} 학생에게 칭찬 보내기
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedSubmission.passageTitle} • 정확도 {selectedSubmission.accuracy}%
                </p>
              </div>
            </div>

            {/* Stamp Selection */}
            <div className="mb-4">
              <label className="block text-xs font-extrabold text-[#92400E] mb-2">
                선생님 칭찬 스탬프 선택:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {STAMP_OPTIONS.map((stamp) => (
                  <button
                    key={stamp}
                    type="button"
                    onClick={() => setSelectedStamp(stamp)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold text-left border transition-all ${
                      selectedStamp === stamp
                        ? 'bg-[#FACC15] text-[#713F12] border-[#FDE68A] shadow-xs'
                        : 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] hover:bg-[#FEF3C7]'
                    }`}
                  >
                    {stamp}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Teacher Note Input */}
            <div className="mb-6">
              <label className="block text-xs font-extrabold text-[#92400E] mb-1">
                따뜻한 한마디 코멘트 (선택):
              </label>
              <textarea
                value={feedbackInput}
                onChange={(e) => setFeedbackInput(e.target.value)}
                placeholder="예: 민준아, 목소리가 정말 크고 발음이 또박또박 훌륭했어! 최고야!"
                rows={3}
                className="w-full p-3 text-xs bg-[#FFFBEB] border border-[#FDE68A] rounded-2xl focus:bg-white focus:ring-2 focus:ring-amber-400 outline-hidden text-slate-800"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedSubmission(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs"
              >
                취소
              </button>
              <button
                type="button"
                id="save-teacher-feedback-btn"
                onClick={handleSaveFeedback}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#713F12] font-black text-xs shadow-sm border border-[#FDE68A]"
              >
                <Check className="w-4 h-4" />
                <span>칭찬 스탬프 저장하기</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
