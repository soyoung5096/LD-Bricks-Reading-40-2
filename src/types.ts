export type CharacterId = 'buddy' | 'pinky' | 'choco' | 'ollie';

export interface DifficultWord {
  word: string;
  meaning: string;
  phonetic: string;
  pronunciationTip: string;
  characterId: CharacterId;
  characterName: string;
  characterEmoji: string;
  mouthTip: string;
  funFact: string;
}

export interface Passage {
  id: string;
  title: string;
  koreanTitle: string;
  gradeLevel: '초등 1~2학년' | '초등 2~3학년' | '초등 3~4학년' | '초등 5~6학년' | string;
  category: '동물' | '자연' | '일상' | '모험' | '우주';
  coverEmoji: string;
  fullText: string;
  sentences: string[];
  difficultWords: DifficultWord[];
  estimatedDurationSec: number;
}

export interface Sticker {
  id: string;
  name: string;
  emoji: string;
  category: 'animals' | 'space' | 'magic' | 'sweets' | 'nature';
  rarity: 'common' | 'rare' | 'legendary';
  description: string;
  badgeColor: string;
}

export interface WordEvaluation {
  word: string;
  cleanWord: string;
  status: 'perfect' | 'good' | 'practice';
  accuracy: number;
  tip?: string;
}

export interface Submission {
  id: string;
  studentId: string;
  studentName: string;
  studentAvatar: string;
  studentGrade: string;
  passageId: string;
  passageTitle: string;
  submittedAt: string;
  audioBase64?: string;
  audioDurationSec?: number;
  accuracy: number; // 0 - 100
  fluency: number; // 0 - 100
  overallScore: number; // 0 - 100
  earnedSticker: boolean;
  stickerReward?: Sticker;
  positivePraise: string;
  characterAdvice: {
    characterName: string;
    characterEmoji: string;
    message: string;
  };
  wordEvaluations: WordEvaluation[];
  teacherFeedback?: string;
  teacherStamp?: '참 잘했어요!' | '발음이 또박또박 멋져요!' | '자신감 최고!' | '노력하는 모습이 감동이에요!';
  teacherReviewed?: boolean;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  avatar: string;
  stickers: Array<{
    stickerId: string;
    unlockedAt: string;
    posX?: number;
    posY?: number;
  }>;
  totalSubmissions: number;
  avgAccuracy: number;
  streakDays: number;
}

export interface EvaluationResult {
  accuracy: number;
  fluency: number;
  overallScore: number;
  earnedSticker: boolean;
  stickerReward?: Sticker;
  positivePraise: string;
  characterAdvice: {
    characterName: string;
    characterEmoji: string;
    message: string;
  };
  wordEvaluations: WordEvaluation[];
  transcribedText: string;
}
