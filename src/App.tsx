import React, { useState } from 'react';
import { Header } from './components/Header';
import { PassageSelector } from './components/PassageSelector';
import { AudioListeningPlayer } from './components/AudioListeningPlayer';
import { VoiceRecorder } from './components/VoiceRecorder';
import { DifficultWordGuideModal } from './components/DifficultWordGuideModal';
import { InstantFeedbackModal } from './components/InstantFeedbackModal';
import { StickerBookView } from './components/StickerBookView';
import { TeacherDashboard } from './components/TeacherDashboard';
import { CuteCharacterMascot } from './components/CuteCharacterMascot';

import { DEFAULT_PASSAGES } from './data/defaultPassages';
import { DEFAULT_STUDENTS, INITIAL_SUBMISSIONS } from './data/defaultStudents';
import { getRandomSticker } from './data/stickers';
import { Passage, Student, Submission, DifficultWord, EvaluationResult } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'student' | 'teacher' | 'stickers'>('student');
  const [passages, setPassages] = useState<Passage[]>(DEFAULT_PASSAGES);
  const [activePassage, setActivePassage] = useState<Passage>(DEFAULT_PASSAGES[0]);
  const [students, setStudents] = useState<Student[]>(DEFAULT_STUDENTS);
  const [activeStudent, setActiveStudent] = useState<Student>(DEFAULT_STUDENTS[0]);
  const [submissions, setSubmissions] = useState<Submission[]>(INITIAL_SUBMISSIONS);

  // Modals state
  const [activeWordGuide, setActiveWordGuide] = useState<DifficultWord | null>(null);
  const [activeEvaluationResult, setActiveEvaluationResult] = useState<EvaluationResult | null>(null);

  // Compute unsubmitted count for the current active passage
  const submittedStudentIds = new Set(
    submissions.filter((s) => s.passageId === activePassage.id).map((s) => s.studentId)
  );
  const unsubmittedCount = students.filter((st) => !submittedStudentIds.has(st.id)).length;

  // Handle student recording submission
  const handleEvaluationComplete = (
    result: EvaluationResult,
    audioBase64: string,
    audioBlobUrl: string
  ) => {
    // If accuracy >= 70%, pick a reward sticker
    let rewardSticker = result.stickerReward;
    if (result.earnedSticker && !rewardSticker) {
      rewardSticker = getRandomSticker();
      result.stickerReward = rewardSticker;
    }

    const newSubmission: Submission = {
      id: `sub-${Date.now()}`,
      studentId: activeStudent.id,
      studentName: activeStudent.name,
      studentAvatar: activeStudent.avatar,
      studentGrade: activeStudent.grade,
      passageId: activePassage.id,
      passageTitle: activePassage.title,
      submittedAt: '방금 전',
      audioBase64,
      audioDurationSec: activePassage.estimatedDurationSec,
      accuracy: result.accuracy,
      fluency: result.fluency,
      overallScore: result.overallScore,
      earnedSticker: result.earnedSticker,
      stickerReward: rewardSticker,
      positivePraise: result.positivePraise,
      characterAdvice: result.characterAdvice,
      wordEvaluations: result.wordEvaluations,
      teacherReviewed: false,
    };

    // Update submissions
    setSubmissions((prev) => [newSubmission, ...prev]);

    // Update student's sticker collection & stats
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id === activeStudent.id) {
          const updatedStickers = result.earnedSticker && rewardSticker
            ? [
                ...st.stickers,
                {
                  stickerId: rewardSticker.id,
                  unlockedAt: new Date().toISOString(),
                  posX: Math.floor(15 + Math.random() * 70),
                  posY: Math.floor(20 + Math.random() * 60),
                },
              ]
            : st.stickers;

          const updatedStudent: Student = {
            ...st,
            stickers: updatedStickers,
            totalSubmissions: st.totalSubmissions + 1,
            avgAccuracy: Math.round((st.avgAccuracy * st.totalSubmissions + result.accuracy) / (st.totalSubmissions + 1)),
            streakDays: Math.max(1, st.streakDays + 1),
          };

          setActiveStudent(updatedStudent);
          return updatedStudent;
        }
        return st;
      })
    );

    // Show instant feedback modal
    setActiveEvaluationResult(result);

    // Sync with server
    fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSubmission),
    }).catch((err) => console.debug('Sync submission failed', err));
  };

  // Handle teacher feedback update
  const handleUpdateSubmissionFeedback = (
    submissionId: string,
    feedback: string,
    stamp?: string
  ) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id === submissionId) {
          return {
            ...sub,
            teacherFeedback: feedback,
            teacherStamp: stamp as any,
            teacherReviewed: true,
          };
        }
        return sub;
      })
    );
  };

  return (
    <div className="min-h-screen flex flex-col font-['Noto_Sans_KR']">
      {/* Top Header */}
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeStudent={activeStudent}
        allStudents={students}
        onSelectStudent={(st) => setActiveStudent(st)}
        unsubmittedCount={unsubmittedCount}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {currentView === 'student' && (
          <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Cute Mascot Companion Bar */}
            <CuteCharacterMascot />

            {/* Passage Selection Carousel */}
            <PassageSelector
              passages={passages}
              selectedPassage={activePassage}
              onSelectPassage={(p) => setActivePassage(p)}
              submissions={submissions}
              activeStudentId={activeStudent.id}
            />

            {/* Step 1: English Audio Listening Player */}
            <AudioListeningPlayer
              passage={activePassage}
              onOpenWordGuide={(word) => setActiveWordGuide(word)}
            />

            {/* Step 2: Voice Recorder & Submission */}
            <VoiceRecorder
              passage={activePassage}
              student={activeStudent}
              onEvaluationComplete={handleEvaluationComplete}
            />
          </div>
        )}

        {currentView === 'stickers' && (
          <StickerBookView
            student={activeStudent}
            onBackToReading={() => setCurrentView('student')}
          />
        )}

        {currentView === 'teacher' && (
          <TeacherDashboard
            students={students}
            submissions={submissions}
            passages={passages}
            activePassage={activePassage}
            onSelectPassage={(p) => setActivePassage(p)}
            onUpdateSubmissionFeedback={handleUpdateSubmissionFeedback}
          />
        )}
      </main>

      {/* Difficult Word Guide Modal */}
      {activeWordGuide && (
        <DifficultWordGuideModal
          word={activeWordGuide}
          onClose={() => setActiveWordGuide(null)}
        />
      )}

      {/* Instant Feedback Modal */}
      {activeEvaluationResult && (
        <InstantFeedbackModal
          result={activeEvaluationResult}
          passage={activePassage}
          student={activeStudent}
          onClose={() => setActiveEvaluationResult(null)}
          onGoToStickerBook={() => {
            setActiveEvaluationResult(null);
            setCurrentView('stickers');
          }}
          onRetry={() => {
            setActiveEvaluationResult(null);
          }}
        />
      )}
    </div>
  );
}
