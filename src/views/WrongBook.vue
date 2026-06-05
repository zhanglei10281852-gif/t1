<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <div class="bg-white rounded-xl shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-gray-800">错题本</h2>
        <div class="flex items-center space-x-4">
          <select 
            v-model="selectedChapter" 
            class="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">全部章节</option>
            <option v-for="chapter in CHAPTERS_LIST" :key="chapter" :value="chapter">
              {{ chapter }}
            </option>
          </select>
          <button 
            @click="confirmClear"
            class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            清空错题
          </button>
        </div>
      </div>

      <div v-if="filteredQuestions.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">🎉</div>
        <p class="text-gray-500">暂无错题记录，继续保持！</p>
      </div>

      <div v-else class="space-y-4">
        <div 
          v-for="(q, index) in filteredQuestions" 
          :key="q.id + q.wrongTime"
          class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center">
              <span class="bg-red-100 text-red-600 text-xs px-2 py-1 rounded mr-2">{{ q.chapter }}</span>
              <span class="text-gray-500 text-sm mr-2">{{ q.difficulty }}</span>
              <span class="text-gray-400 text-xs">
                错题时间：{{ new Date(q.wrongTime).toLocaleString('zh-CN') }}
              </span>
            </div>
            <button 
              @click="startRetry(q)"
              class="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
            >
              重新作答
            </button>
          </div>
          <div class="text-gray-800 mb-3">
            <span class="font-medium">第 {{ index + 1 }} 题：</span>{{ q.question }}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
            <div 
              v-for="(option, key) in q.options" 
              :key="key"
              class="p-2 rounded text-sm"
              :class="{
                'bg-green-100 text-green-800': key === q.answer,
                'bg-red-100 text-red-800': key === q.userAnswer && key !== q.answer,
                'bg-gray-50 text-gray-600': key !== q.answer && key !== q.userAnswer
              }"
            >
              <span class="font-medium">{{ key }}.</span> {{ option }}
              <span v-if="key === q.answer" class="ml-2 text-green-600">✓ 正确答案</span>
              <span v-if="key === q.userAnswer && key !== q.answer" class="ml-2 text-red-600">✗ 你的答案</span>
            </div>
          </div>
          <div class="bg-blue-50 border-l-4 border-blue-400 p-3 text-sm text-gray-700">
            <span class="font-medium">解析：</span>{{ q.explanation }}
          </div>
        </div>
      </div>
    </div>

    <div v-if="retryQuestion" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-bold text-gray-800">重新作答</h3>
          <button @click="closeRetry" class="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <div v-if="!retryAnswered">
          <div class="flex items-center mb-3">
            <span class="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded mr-2">{{ retryQuestion.chapter }}</span>
            <span class="text-gray-500 text-sm">{{ retryQuestion.difficulty }}</span>
          </div>
          <div class="text-gray-800 mb-4">
            {{ retryQuestion.question }}
          </div>
          <div class="space-y-3">
            <div 
              v-for="(option, key) in retryQuestion.options" 
              :key="key"
              @click="selectRetryAnswer(key as 'A' | 'B' | 'C' | 'D')"
              class="p-4 border-2 rounded-lg cursor-pointer transition-all"
              :class="{
                'border-blue-500 bg-blue-50': retryAnswer === key,
                'border-gray-200 hover:border-blue-300 hover:bg-gray-50': retryAnswer !== key
              }"
            >
              <span class="font-semibold mr-2">{{ key }}.</span>
              <span>{{ option }}</span>
            </div>
          </div>
          <button 
            @click="submitRetry"
            :disabled="!retryAnswer"
            class="mt-6 w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            提交答案
          </button>
        </div>

        <div v-else>
          <div class="text-center mb-6">
            <div v-if="retryCorrect" class="text-6xl mb-2">✅</div>
            <div v-else class="text-6xl mb-2">❌</div>
            <p class="text-lg font-semibold" :class="retryCorrect ? 'text-green-600' : 'text-red-600'">
              {{ retryCorrect ? '回答正确！' : '回答错误' }}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div 
              v-for="(option, key) in retryQuestion.options" 
              :key="key"
              class="p-3 rounded"
              :class="{
                'bg-green-100 text-green-800': key === retryQuestion.answer,
                'bg-red-100 text-red-800': key === retryAnswer && key !== retryQuestion.answer,
                'bg-gray-50 text-gray-600': key !== retryQuestion.answer && key !== retryAnswer
              }"
            >
              <span class="font-medium">{{ key }}.</span> {{ option }}
            </div>
          </div>
          <div class="bg-blue-50 border-l-4 border-blue-400 p-3 text-sm text-gray-700 mb-6">
            <span class="font-medium">解析：</span>{{ retryQuestion.explanation }}
          </div>
          <div class="flex space-x-4">
            <button 
              @click="closeRetry"
              class="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              关闭
            </button>
            <button 
              v-if="!retryCorrect"
              @click="resetRetry"
              class="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              再试一次
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showClearConfirm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4">
        <h3 class="text-xl font-bold text-gray-800 mb-4">确认清空</h3>
        <p class="text-gray-600 mb-6">确定要清空所有错题记录吗？此操作不可恢复。</p>
        <div class="flex space-x-4">
          <button 
            @click="showClearConfirm = false"
            class="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button 
            @click="clearAll"
            class="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            确认清空
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { WrongQuestion } from '@/types'
import { getWrongQuestions, clearWrongQuestions, removeWrongQuestion, CHAPTERS_LIST } from '@/utils'

const questions = ref<WrongQuestion[]>([])
const selectedChapter = ref<string>('all')
const showClearConfirm = ref(false)
const retryQuestion = ref<WrongQuestion | null>(null)
const retryAnswer = ref<'A' | 'B' | 'C' | 'D' | null>(null)
const retryAnswered = ref(false)
const retryCorrect = ref(false)

const filteredQuestions = computed(() => {
  if (selectedChapter.value === 'all') {
    return questions.value
  }
  return questions.value.filter(q => q.chapter === selectedChapter.value)
})

onMounted(() => {
  loadQuestions()
})

const loadQuestions = () => {
  questions.value = getWrongQuestions()
}

const confirmClear = () => {
  showClearConfirm.value = true
}

const clearAll = () => {
  clearWrongQuestions()
  questions.value = []
  showClearConfirm.value = false
}

const startRetry = (q: WrongQuestion) => {
  retryQuestion.value = q
  retryAnswer.value = null
  retryAnswered.value = false
  retryCorrect.value = false
}

const selectRetryAnswer = (answer: 'A' | 'B' | 'C' | 'D') => {
  retryAnswer.value = answer
}

const submitRetry = () => {
  if (!retryQuestion.value || !retryAnswer.value) return
  
  retryAnswered.value = true
  retryCorrect.value = retryAnswer.value === retryQuestion.value.answer
  
  if (retryCorrect.value) {
    removeWrongQuestion(retryQuestion.value.id)
    loadQuestions()
  }
}

const resetRetry = () => {
  retryAnswer.value = null
  retryAnswered.value = false
  retryCorrect.value = false
}

const closeRetry = () => {
  retryQuestion.value = null
  retryAnswer.value = null
  retryAnswered.value = false
  retryCorrect.value = false
}
</script>