<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <div v-if="!result" class="bg-white rounded-xl shadow-md p-6 text-center">
      <p class="text-gray-600">未找到考试结果</p>
      <router-link to="/exam" class="inline-block mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg">
        返回考试
      </router-link>
    </div>

    <div v-else>
      <div class="bg-white rounded-xl shadow-md p-6">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold text-gray-800 mb-4">考试结果</h2>
          <div class="inline-flex items-center justify-center w-32 h-32 rounded-full mb-4"
               :class="result.passed ? 'bg-green-100' : 'bg-red-100'">
            <div>
              <div class="text-4xl font-bold" :class="result.passed ? 'text-green-600' : 'text-red-600'">
                {{ result.totalScore }}
              </div>
              <div class="text-sm text-gray-500">总分</div>
            </div>
          </div>
          <div class="flex justify-center space-x-8">
            <div class="text-center">
              <div class="text-2xl font-bold" :class="result.passed ? 'text-green-600' : 'text-red-600'">
                {{ result.passed ? '✅ 及格' : '❌ 未及格' }}
              </div>
              <div class="text-sm text-gray-500">及格线：{{ result.passScore }}分</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-gray-800">{{ result.correctCount }}/{{ result.totalQuestions }}</div>
              <div class="text-sm text-gray-500">正确题数</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-gray-800">{{ formatTime(result.timeUsed) }}</div>
              <div class="text-sm text-gray-500">用时</div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-bold text-gray-800 mb-4">各章节得分率</h3>
          <div ref="chartRef" style="height: 350px;"></div>
        </div>

        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-lg font-bold text-gray-800 mb-4">成绩详情</h3>
          <div class="space-y-3">
            <div v-for="(score, chapter) in result.chapterScores" :key="chapter" class="flex items-center">
              <span class="w-20 text-sm text-gray-600">{{ chapter }}</span>
              <div class="flex-1 mx-3 bg-gray-200 rounded-full h-4 overflow-hidden">
                <div 
                  class="h-full rounded-full transition-all duration-500"
                  :class="getRateColor(score.rate)"
                  :style="{ width: (score.rate * 100) + '%' }"
                ></div>
              </div>
              <span class="w-24 text-sm text-right text-gray-600">
                {{ score.correct }}/{{ score.total }} ({{ (score.rate * 100).toFixed(0) }}%)
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="result.wrongQuestions.length > 0" class="bg-white rounded-xl shadow-md p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">
          错题列表 ({{ result.wrongQuestions.length }} 题)
        </h3>
        <div class="space-y-4">
          <div 
            v-for="(q, index) in result.wrongQuestions" 
            :key="q.id"
            class="border border-gray-200 rounded-lg p-4"
          >
            <div class="flex items-start mb-3">
              <span class="bg-red-100 text-red-600 text-xs px-2 py-1 rounded mr-2">{{ q.chapter }}</span>
              <span class="text-gray-500 text-sm">{{ q.difficulty }}</span>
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

      <div class="flex justify-center space-x-4">
        <router-link 
          to="/exam" 
          class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          再考一次
        </router-link>
        <router-link 
          to="/wrong-book" 
          class="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
        >
          查看错题本
        </router-link>
        <router-link 
          to="/" 
          class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          返回首页
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { ExamResult } from '@/types'
import { formatTime, CHAPTERS_LIST } from '@/utils'

const result = ref<ExamResult | null>(null)
const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null

onMounted(() => {
  const saved = localStorage.getItem('lastExamResult')
  if (saved) {
    result.value = JSON.parse(saved)
    if (result.value) {
      initChart()
    }
  }
})

const initChart = () => {
  if (!chartRef.value || !result.value) return
  
  chart = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    radar: {
      indicator: CHAPTERS_LIST.map(chapter => ({
        name: chapter,
        max: 100
      })),
      center: ['50%', '50%'],
      radius: '65%'
    },
    series: [{
      type: 'radar',
      data: [{
        value: CHAPTERS_LIST.map(chapter => 
          Math.round((result.value?.chapterScores[chapter]?.rate || 0) * 100)
        ),
        name: '得分率',
        areaStyle: {
          color: 'rgba(59, 130, 246, 0.3)'
        },
        lineStyle: {
          color: '#3b82f6'
        },
        itemStyle: {
          color: '#3b82f6'
        }
      }]
    }]
  }
  
  chart.setOption(option)
}

const getRateColor = (rate: number) => {
  if (rate >= 0.8) return 'bg-green-500'
  if (rate >= 0.6) return 'bg-yellow-500'
  return 'bg-red-500'
}

watch(() => window.innerWidth, () => {
  chart?.resize()
})
</script>