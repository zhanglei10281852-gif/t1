<template>
  <div class="max-w-4xl mx-auto">
    <div v-if="!practiceStarted" class="bg-white rounded-xl shadow-md p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-6">练习模式</h2>
      <p class="text-gray-600 mb-6">选择一个章节开始练习，做一道立即显示对错和解析。</p>
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          v-for="chapter in CHAPTERS_LIST"
          :key="chapter"
          @click="startPractice(chapter)"
          class="p-6 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
        >
          <div class="text-lg font-semibold text-gray-800 mb-2">{{ chapter }}</div>
          <div class="text-sm text-gray-500">{{ getQuestionsByChapter(chapter).length }} 道题</div>
        </button>
      </div>
    </div>

    <div v-else class="bg-white rounded-xl shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <div>
          <span class="text-blue-600 font-medium">{{ currentChapter }}</span>
          <span class="mx-2 text-gray-300">|</span>
          <span class="text-gray-600">进度：{{ currentIndex + 1 }}/{{ questions.length }}</span>
          <span class="mx-2 text-gray-300">|</span>
          <span class="text-green-600">正确：{{ correctCount }}</span>
          <span class="mx-2 text-gray-300">|</span>
          <span class="text-red-600">错误：{{ wrongCount }}</span>
        </div>
        <button
          @click="exitPractice"
          class="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
        >
          退出练习
        </button>
      </div>

      <div v-if="currentQuestion" class="space-y-6">
        <div class="flex items-center mb-3">
          <span 
            class="text-xs px-2 py-1 rounded mr-2"
            :class="{
              'bg-green-100 text-green-600': currentQuestion.difficulty === '简单',
              'bg-yellow-100 text-yellow-600': currentQuestion.difficulty === '中等',
              'bg-red-100 text-red-600': currentQuestion.difficulty === '困难'
            }"
          >
            {{ currentQuestion.difficulty }}
          </span>
        </div>

        <div class="text-lg text-gray-800">
          {{ currentQuestion.question }}
        </div>

        <div class="space-y-3">
          <div
            v-for="(option, key) in currentQuestion.options"
            :key="key"
            @click="!answered && selectAnswer(key as 'A' | 'B' | 'C' | 'D')"
            class="p-4 border-2 rounded-lg transition-all"
            :class="getOptionClass(key)"
          >
            <span class="font-semibold mr-2">{{ key }}.</span>
            <span>{{ option }}</span>
            <span v-if="answered && key === currentQuestion.answer" class="ml-2 text-green-600">✓ 正确答案</span>
            <span v-if="answered && key === userAnswer && key !== currentQuestion.answer" class="ml-2 text-red-600">✗ 你的答案</span>
          </div>
        </div>

        <div v-if="answered" class="mt-6">
          <div class="text-center mb-4">
            <span v-if="isCorrect" class="text-2xl text-green-600 font-bold">✅ 回答正确！</span>
            <span v-else class="text-2xl text-red-600 font-bold">❌ 回答错误</span>
          </div>
          <div class="bg-blue-50 border-l-4 border-blue-400 p-4 text-gray-700">
            <span class="font-medium">解析：</span>{{ currentQuestion.explanation }}
          </div>
        </div>

        <div class="flex justify-between pt-4 border-t">
          <button
            @click="prevQuestion"
            :disabled="currentIndex === 0"
            class="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一题
          </button>
          <button
            v-if="!answered"
            @click="showAnswer"
            class="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
          >
            查看答案
          </button>
          <button
            v-if="answered"
            @click="nextQuestion"
            class="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {{ currentIndex === questions.length - 1 ? '练习完成' : '下一题' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showCompleted" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl p-8 max-w-md w-full mx-4 text-center">
        <div class="text-6xl mb-4">🎉</div>
        <h3 class="text-2xl font-bold text-gray-800 mb-2">练习完成！</h3>
        <p class="text-gray-600 mb-6">
          共 {{ questions.length }} 题，正确 {{ correctCount }} 题，错误 {{ wrongCount }} 题
        </p>
        <div class="text-3xl font-bold text-blue-600 mb-6">
          正确率：{{ ((correctCount / questions.length) * 100).toFixed(0) }}%
        </div>
        <div class="flex space-x-4">
          <button
            @click="resetPractice"
            class="flex-1 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            重新练习
          </button>
          <button
            @click="exitPractice"
            class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            返回选择
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Question, Chapter } from '@/types'
import { getQuestionsByChapter, getRandomQuestions, CHAPTERS_LIST } from '@/utils'

const practiceStarted = ref(false)
const currentChapter = ref<Chapter | ''>('')
const questions = ref<Question[]>([])
const currentIndex = ref(0)
const userAnswer = ref<'A' | 'B' | 'C' | 'D' | null>(null)
const answered = ref(false)
const correctCount = ref(0)
const wrongCount = ref(0)
const showCompleted = ref(false)

const currentQuestion = computed(() => questions.value[currentIndex.value])

const isCorrect = computed(() => {
  if (!answered.value || !userAnswer.value || !currentQuestion.value) return false
  return userAnswer.value === currentQuestion.value.answer
})

const startPractice = (chapter: Chapter) => {
  currentChapter.value = chapter
  const chapterQuestions = getQuestionsByChapter(chapter)
  questions.value = getRandomQuestions(chapterQuestions, chapterQuestions.length)
  currentIndex.value = 0
  userAnswer.value = null
  answered.value = false
  correctCount.value = 0
  wrongCount.value = 0
  practiceStarted.value = true
}

const selectAnswer = (answer: 'A' | 'B' | 'C' | 'D') => {
  userAnswer.value = answer
  answered.value = true
  if (answer === currentQuestion.value?.answer) {
    correctCount.value++
  } else {
    wrongCount.value++
  }
}

const showAnswer = () => {
  answered.value = true
  wrongCount.value++
}

const getOptionClass = (key: string) => {
  if (!answered.value) {
    return userAnswer.value === key
      ? 'border-blue-500 bg-blue-50 cursor-pointer'
      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50 cursor-pointer'
  }
  
  if (key === currentQuestion.value?.answer) {
    return 'border-green-500 bg-green-50'
  }
  if (key === userAnswer.value && key !== currentQuestion.value?.answer) {
    return 'border-red-500 bg-red-50'
  }
  return 'border-gray-200 bg-gray-50 opacity-60'
}

const prevQuestion = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--
    userAnswer.value = null
    answered.value = false
  }
}

const nextQuestion = () => {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    userAnswer.value = null
    answered.value = false
  } else {
    showCompleted.value = true
  }
}

const resetPractice = () => {
  showCompleted.value = false
  if (currentChapter.value) {
    startPractice(currentChapter.value as Chapter)
  }
}

const exitPractice = () => {
  practiceStarted.value = false
  showCompleted.value = false
  currentChapter.value = ''
  questions.value = []
}
</script>