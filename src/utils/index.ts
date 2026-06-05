import type { Question, Chapter, ExamQuestion, ExamConfig, ExamResult, WrongQuestion, ExamRecord } from '@/types'
import questionsData from '@/data/questions.json'

const CHAPTERS: Chapter[] = ['瓦斯防治', '顶板管理', '机电运输', '通风安全', '应急救援']

export const getAllQuestions = (): Question[] => {
  return questionsData as Question[]
}

export const getQuestionsByChapter = (chapter: Chapter): Question[] => {
  return getAllQuestions().filter(q => q.chapter === chapter)
}

export const getRandomQuestions = (questions: Question[], count: number): Question[] => {
  const shuffled = [...questions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export const generateExamPaper = (config: ExamConfig): ExamQuestion[] => {
  const allQuestions = getAllQuestions()
  const examQuestions: ExamQuestion[] = []

  CHAPTERS.forEach(chapter => {
    const chapterQuestions = allQuestions.filter(q => q.chapter === chapter)
    const ratio = config.chapterRatios[chapter] / 100
    const count = Math.round(config.totalQuestions * ratio)
    const selected = getRandomQuestions(chapterQuestions, count)
    examQuestions.push(...selected.map(q => ({ ...q, marked: false })))
  })

  return examQuestions.sort(() => Math.random() - 0.5).slice(0, config.totalQuestions)
}

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export const calculateExamResult = (
  questions: ExamQuestion[],
  timeUsed: number,
  duration: number
): ExamResult => {
  const totalQuestions = questions.length
  let correctCount = 0
  const wrongQuestions: WrongQuestion[] = []
  const chapterScores: ExamResult['chapterScores'] = {} as ExamResult['chapterScores']

  CHAPTERS.forEach(chapter => {
    chapterScores[chapter] = { total: 0, correct: 0, rate: 0 }
  })

  questions.forEach(q => {
    chapterScores[q.chapter].total++
    if (q.userAnswer === q.answer) {
      correctCount++
      chapterScores[q.chapter].correct++
    } else if (q.userAnswer) {
      wrongQuestions.push({
        id: q.id,
        question: q.question,
        options: q.options,
        answer: q.answer,
        userAnswer: q.userAnswer,
        difficulty: q.difficulty,
        chapter: q.chapter,
        explanation: q.explanation,
        wrongTime: Date.now()
      })
    }
  })

  CHAPTERS.forEach(chapter => {
    const cs = chapterScores[chapter]
    cs.rate = cs.total > 0 ? cs.correct / cs.total : 0
  })

  const totalScore = correctCount * 2
  const passScore = 80

  return {
    id: `exam-${Date.now()}`,
    timestamp: Date.now(),
    totalScore,
    passScore,
    passed: totalScore >= passScore,
    totalQuestions,
    correctCount,
    wrongCount: wrongQuestions.length,
    duration,
    timeUsed,
    chapterScores,
    wrongQuestions
  }
}

export const saveExamResult = (result: ExamResult): void => {
  const records = getExamRecords()
  const record: ExamRecord = {
    id: result.id,
    timestamp: result.timestamp,
    dateStr: new Date(result.timestamp).toLocaleString('zh-CN'),
    score: result.totalScore,
    totalScore: result.totalQuestions * 2,
    timeUsed: result.timeUsed,
    chapterRates: Object.fromEntries(
      Object.entries(result.chapterScores).map(([k, v]) => [k, v.rate])
    ) as ExamRecord['chapterRates']
  }
  records.unshift(record)
  localStorage.setItem('examRecords', JSON.stringify(records))
}

export const getExamRecords = (): ExamRecord[] => {
  const data = localStorage.getItem('examRecords')
  return data ? JSON.parse(data) : []
}

export const saveWrongQuestions = (questions: WrongQuestion[]): void => {
  const existing = getWrongQuestions()
  const existingIds = new Set(existing.map(q => q.id))
  const newQuestions = questions.filter(q => !existingIds.has(q.id))
  const updated = [...newQuestions, ...existing]
  localStorage.setItem('wrongQuestions', JSON.stringify(updated))
}

export const getWrongQuestions = (): WrongQuestion[] => {
  const data = localStorage.getItem('wrongQuestions')
  return data ? JSON.parse(data) : []
}

export const removeWrongQuestion = (id: string): void => {
  const questions = getWrongQuestions().filter(q => q.id !== id)
  localStorage.setItem('wrongQuestions', JSON.stringify(questions))
}

export const clearWrongQuestions = (): void => {
  localStorage.removeItem('wrongQuestions')
}

export const getDefaultExamConfig = (): ExamConfig => ({
  totalQuestions: 50,
  chapterRatios: {
    '瓦斯防治': 30,
    '顶板管理': 20,
    '机电运输': 20,
    '通风安全': 15,
    '应急救援': 15
  },
  duration: 60 * 60
})

export const CHAPTERS_LIST = CHAPTERS