<template>
  <div v-if="!examStarted" class="max-w-3xl mx-auto">
    <div class="bg-white rounded-xl shadow-md p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-6">考试配置</h2>
      
      <div class="space-y-4 mb-6">
        <div>
          <label class="block text-gray-700 font-medium mb-2">总题数：{{ examConfig.totalQuestions }} 题</label>
        </div>
        <div>
          <label class="block text-gray-700 font-medium mb-2">考试时长：{{ examConfig.duration / 60 }} 分钟</label>
        </div>
        <div>
          <label class="block text-gray-700 font-medium mb-2">章节比例：</label>
          <div class="grid grid-cols-2 gap-2">
            <div v-for="(ratio, chapter) in examConfig.chapterRatios" :key="chapter" class="text-sm text-gray-600">
              • {{ chapter }}：{{ ratio }}%
            </div>
          </div>
        </div>
      </div>

      <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
        <p class="text-yellow-800 text-sm">
          ⚠️ 注意：考试开始后将开始计时，请确保网络稳定。考试期间请勿刷新页面。
        </p>
      </div>

      <button
        @click="startExam"
        class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold transition-colors"
      >
        开始考试
      </button>
    </div>
  </div>

  <div v-else class="flex flex-col h-[calc(100vh-160px)]">
    <div class="bg-white rounded-xl shadow-md p-4 mb-4 flex justify-between items-center">
      <div class="flex items-center space-x-4">
        <span class="text-gray-600">进度：{{ answeredCount }}/{{ questions.length }}</span>
        <span class="text-gray-600">已标记：{{ markedCount }}</span>
      </div>
      <div class="flex items-center space-x-2">
        <span class="text-lg font-bold" :class="timeLeft < 300 ? 'text-red-500 animate-pulse' : 'text-gray-800'">
          剩余时间：{{ formatTime(timeLeft) }}
        </span>
        <button
          @click="showSubmitConfirm = true"
          class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          交卷
        </button>
      </div>
    </div>

    <div class="flex flex-1 gap-4 min-h-0">
      <div class="w-64 bg-white rounded-xl shadow-md p-4 flex-shrink-0 overflow-y-auto">
        <h3 class="font-semibold text-gray-800 mb-3">题号导航</h3>
        <div class="grid grid-cols-5 gap-2">
          <button
            v-for="(q, index) in questions"
            :key="q.id"
            @click="currentIndex = index"
            class="w-8 h-8 rounded text-sm font-medium transition-colors"
            :class="getQuestionClass(index)"
          >
            {{ index + 1 }}
          </button>
        </div>
        <div class="mt-4 space-y-1 text-xs">
          <div class="flex items-center">
            <span class="w-4 h-4 rounded bg-gray-200 mr-2"></span>
            <span>未答</span>
          </div>
          <div class="flex items-center">
            <span class="w-4 h-4 rounded bg-green-500 mr-2"></span>
            <span>已答</span>
          </div>
          <div class="flex items-center">
            <span class="w-4 h-4 rounded bg-yellow-500 mr-2"></span>
            <span>标记</span>
          </div>
        </div>
      </div>

      <div class="flex-1 bg-white rounded-xl shadow-md p-6 overflow-y-auto">
        <div v-if="currentQuestion" class="h-full flex flex-col">
          <div class="flex justify-between items-start mb-4">
            <div>
              <span class="text-blue-600 font-medium text-sm">第 {{ currentIndex + 1 }} 题</span>
              <span class="mx-2 text-gray-300">|</span>
              <span class="text-gray-500 text-sm">{{ currentQuestion.chapter }}</span>
              <span class="mx-2 text-gray-300">|</span>
              <span class="text-gray-500 text-sm" :class="{
                'text-green-600': currentQuestion.difficulty === '简单',
                'text-yellow-600': currentQuestion.difficulty === '中等',
                'text-red-600': currentQuestion.difficulty === '困难'
              }">{{ currentQuestion.difficulty }}</span>
            </div>
            <button
              @click="toggleMark"
              class="px-3 py-1 rounded text-sm transition-colors"
              :class="currentQuestion.marked ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
            >
              {{ currentQuestion.marked ? '已标记' : '标记' }}
            </button>
          </div>

          <div class="text-lg text-gray-800 mb-6">
            {{ currentQuestion.question }}
          </div>

          <div class="space-y-3 flex-1">
            <div
              v-for="(option, key) in currentQuestion.options"
              :key="key"
              @click="selectAnswer(key as 'A' | 'B' | 'C' | 'D')"
              class="p-4 border-2 rounded-lg cursor-pointer transition-all"
              :class="{
                'border-blue-500 bg-blue-50': currentQuestion.userAnswer === key,
                'border-gray-200 hover:border-blue-300 hover:bg-gray-50': currentQuestion.userAnswer !== key
              }"
            >
              <span class="font-semibold mr-2">{{ key }}.</span>
              <span>{{ option }}</span>
            </div>
          </div>

          <div class="flex justify-between mt-6 pt-4 border-t">
            <button
              @click="prevQuestion"
              :disabled="currentIndex === 0"
              class="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一题
            </button>
            <button
              @click="nextQuestion"
              :disabled="currentIndex === questions.length - 1"
              class="px-6 py-2 bg-blue-500 text-white rounded-lg transition-colors hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ currentIndex === questions.length - 1 ? '最后一题' : '下一题' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div v-if="showSubmitConfirm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4">
      <h3 class="text-xl font-bold text-gray-800 mb-4">确认交卷</h3>
      <div class="space-y-2 mb-6">
        <p class="text-gray-600">已答题数：<span class="font-semibold text-green-600">{{ answeredCount }}</span></p>
        <p class="text-gray-600">未答题数：<span class="font-semibold text-red-600">{{ questions.length - answeredCount }}</span></p>
        <p class="text-gray-600">标记题数：<span class="font-semibold text-yellow-600">{{ markedCount }}</span></p>
      </div>
      <div v-if="questions.length - answeredCount > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
        <p class="text-yellow-800 text-sm">
          ⚠️ 您还有 {{ questions.length - answeredCount }} 道题未作答，确定要交卷吗？
        </p>
      </div>
      <div class="flex space-x-4">
        <button
          @click="showSubmitConfirm = false"
          class="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg transition-colors hover:bg-gray-200"
        >
          继续答题
        </button>
        <button
          @click="submitExam"
          class="flex-1 py-2 bg-green-500 text-white rounded-lg transition-colors hover:bg-green-600"
        >
          确认交卷
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import type { ExamQuestion } from '@/types'
import { 
  generateExamPaper, 
  getDefaultExamConfig, 
  formatTime,
  calculateExamResult,
  saveExamResult,
  saveWrongQuestions
} from '@/utils'

const router = useRouter()

const examConfig = ref(getDefaultExamConfig())
const examStarted = ref(false)
const questions = ref<ExamQuestion[]>([])
const currentIndex = ref(0)
const timeLeft = ref(examConfig.value.duration)
const startTime = ref(0)
const showSubmitConfirm = ref(false)

let timer: number | null = null

const currentQuestion = computed(() => questions.value[currentIndex.value])

const answeredCount = computed(() => {
  return questions.value.filter(q => q.userAnswer).length
})

const markedCount = computed(() => {
  return questions.value.filter(q => q.marked).length
})

const getQuestionClass = (index: number) => {
  const q = questions.value[index]
  if (index === currentIndex.value) {
    return 'border-2 border-blue-500 bg-blue-100 text-blue-700'
  }
  if (q.marked) {
    return 'bg-yellow-500 text-white'
  }
  if (q.userAnswer) {
    return 'bg-green-500 text-white'
  }
  return 'bg-gray-200 text-gray-700 hover:bg-gray-300'
}

const startExam = () => {
  questions.value = generateExamPaper(examConfig.value)
  examStarted.value = true
  startTime.value = Date.now()
  startTimer()
}

const startTimer = () => {
  timer = window.setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--
    } else {
      submitExam()
    }
  }, 1000)
}

const stopTimer = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const selectAnswer = (answer: 'A' | 'B' | 'C' | 'D') => {
  questions.value[currentIndex.value].userAnswer = answer
}

const toggleMark = () => {
  questions.value[currentIndex.value].marked = !questions.value[currentIndex.value].marked
}

const prevQuestion = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
  }
}

const nextQuestion = () => {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
  }
}

const submitExam = () => {
  stopTimer()
  const timeUsed = examConfig.value.duration - timeLeft.value
  const result = calculateExamResult(questions.value, timeUsed, examConfig.value.duration)
  
  saveExamResult(result)
  if (result.wrongQuestions.length > 0) {
    saveWrongQuestions(result.wrongQuestions)
  }

  localStorage.setItem('lastExamResult', JSON.stringify(result))
  router.push('/exam-result')
}

onUnmounted(() => {
  stopTimer()
})
</script>