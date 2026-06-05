<template>
  <div class="max-w-6xl mx-auto space-y-6">
    <div class="bg-white rounded-xl shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-gray-800">考试记录</h2>
        <div class="flex items-center space-x-4">
          <label class="text-gray-600">排序：</label>
          <select 
            v-model="sortOrder" 
            class="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="desc">最新在前</option>
            <option value="asc">最早在前</option>
          </select>
        </div>
      </div>

      <div v-if="records.length === 0" class="text-center py-12">
        <div class="text-6xl mb-4">📝</div>
        <p class="text-gray-500">暂无考试记录</p>
        <router-link to="/exam" class="inline-block mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg">
          开始第一次考试
        </router-link>
      </div>

      <div v-else>
        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 class="text-lg font-bold text-gray-800 mb-4">成绩趋势</h3>
          <div ref="chartRef" style="height: 300px;"></div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-gray-50">
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">序号</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">考试时间</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">得分</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">用时</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">结果</th>
                <th class="px-4 py-3 text-left text-sm font-semibold text-gray-600">各章节正确率</th>
              </tr>
            </thead>
            <tbody>
              <tr 
                v-for="(record, index) in sortedRecords" 
                :key="record.id"
                class="border-b border-gray-100 hover:bg-gray-50"
              >
                <td class="px-4 py-3 text-sm text-gray-600">{{ index + 1 }}</td>
                <td class="px-4 py-3 text-sm text-gray-800">{{ record.dateStr }}</td>
                <td class="px-4 py-3">
                  <span class="text-lg font-bold" :class="record.score >= 80 ? 'text-green-600' : 'text-red-600'">
                    {{ record.score }}
                  </span>
                  <span class="text-sm text-gray-500">/{{ record.totalScore }}</span>
                </td>
                <td class="px-4 py-3 text-sm text-gray-600">{{ formatTime(record.timeUsed) }}</td>
                <td class="px-4 py-3">
                  <span 
                    class="px-2 py-1 rounded text-xs font-medium"
                    :class="record.score >= 80 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                  >
                    {{ record.score >= 80 ? '及格' : '未及格' }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <span 
                      v-for="(rate, chapter) in record.chapterRates" 
                      :key="chapter"
                      class="text-xs px-2 py-1 rounded"
                      :class="getRateBgClass(rate)"
                    >
                      {{ chapter.slice(0, 2) }}: {{ (rate * 100).toFixed(0) }}%
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="mt-6 pt-4 border-t">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div class="text-2xl font-bold text-gray-800">{{ records.length }}</div>
              <div class="text-sm text-gray-500">总考试次数</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-green-600">{{ passCount }}</div>
              <div class="text-sm text-gray-500">及格次数</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-blue-600">{{ avgScore }}</div>
              <div class="text-sm text-gray-500">平均分</div>
            </div>
            <div>
              <div class="text-2xl font-bold text-purple-600">{{ maxScore }}</div>
              <div class="text-sm text-gray-500">最高分</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { ExamRecord } from '@/types'
import { getExamRecords, formatTime } from '@/utils'

const records = ref<ExamRecord[]>([])
const sortOrder = ref<'desc' | 'asc'>('desc')
const chartRef = ref<HTMLElement | null>(null)
let chart: echarts.ECharts | null = null

const sortedRecords = computed(() => {
  const sorted = [...records.value]
  if (sortOrder.value === 'desc') {
    return sorted.sort((a, b) => b.timestamp - a.timestamp)
  }
  return sorted.sort((a, b) => a.timestamp - b.timestamp)
})

const passCount = computed(() => {
  return records.value.filter(r => r.score >= 80).length
})

const avgScore = computed(() => {
  if (records.value.length === 0) return '0'
  const sum = records.value.reduce((acc, r) => acc + r.score, 0)
  return (sum / records.value.length).toFixed(1)
})

const maxScore = computed(() => {
  if (records.value.length === 0) return '0'
  return Math.max(...records.value.map(r => r.score)).toString()
})

onMounted(() => {
  records.value = getExamRecords()
  if (records.value.length > 0) {
    setTimeout(() => initChart(), 100)
  }
})

const initChart = () => {
  if (!chartRef.value || records.value.length === 0) return
  
  chart = echarts.init(chartRef.value)
  
  const chartData = [...records.value].sort((a, b) => a.timestamp - b.timestamp)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: chartData.map((_, i) => `第${i + 1}次`)
    },
    yAxis: {
      type: 'value',
      max: 100,
      min: 0
    },
    series: [
      {
        name: '得分',
        type: 'line',
        smooth: true,
        data: chartData.map(r => r.score),
        areaStyle: {
          color: 'rgba(59, 130, 246, 0.1)'
        },
        lineStyle: {
          color: '#3b82f6',
          width: 2
        },
        itemStyle: {
          color: '#3b82f6'
        },
        markLine: {
          data: [{
            yAxis: 80,
            name: '及格线',
            lineStyle: {
              color: '#ef4444',
              type: 'dashed'
            },
            label: {
              formatter: '及格线 80'
            }
          }]
        }
      }
    ]
  }
  
  chart.setOption(option)
}

const getRateBgClass = (rate: number) => {
  if (rate >= 0.8) return 'bg-green-100 text-green-700'
  if (rate >= 0.6) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

watch(() => window.innerWidth, () => {
  chart?.resize()
})
</script>