export type Chapter = '瓦斯防治' | '顶板管理' | '机电运输' | '通风安全' | '应急救援'

export type Difficulty = '简单' | '中等' | '困难'

export interface Question {
  id: string
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  answer: 'A' | 'B' | 'C' | 'D'
  difficulty: Difficulty
  chapter: Chapter
  explanation: string
}

export interface ExamConfig {
  totalQuestions: number
  chapterRatios: {
    [key in Chapter]: number
  }
  duration: number
}

export interface ExamQuestion extends Question {
  userAnswer?: 'A' | 'B' | 'C' | 'D'
  marked?: boolean
}

export interface ExamResult {
  id: string
  timestamp: number
  totalScore: number
  passScore: number
  passed: boolean
  totalQuestions: number
  correctCount: number
  wrongCount: number
  duration: number
  timeUsed: number
  chapterScores: {
    [key in Chapter]: {
      total: number
      correct: number
      rate: number
    }
  }
  wrongQuestions: WrongQuestion[]
}

export interface WrongQuestion {
  id: string
  question: string
  options: {
    A: string
    B: string
    C: string
    D: string
  }
  answer: 'A' | 'B' | 'C' | 'D'
  userAnswer: 'A' | 'B' | 'C' | 'D'
  difficulty: Difficulty
  chapter: Chapter
  explanation: string
  wrongTime: number
}

export interface ExamRecord {
  id: string
  timestamp: number
  dateStr: string
  score: number
  totalScore: number
  timeUsed: number
  chapterRates: {
    [key in Chapter]: number
  }
}