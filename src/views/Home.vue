<template>
  <div class="space-y-6">
    <div class="bg-white rounded-xl shadow-md p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">欢迎使用矿山安全培训在线考试系统</h2>
      <p class="text-gray-600 mb-6">
        本系统包含瓦斯防治、顶板管理、机电运输、通风安全、应急救援五个章节的考试内容，
        支持在线考试、错题练习、成绩查询等功能。
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <router-link
          to="/exam"
          class="bg-blue-500 hover:bg-blue-600 text-white p-6 rounded-lg text-center transition-colors"
        >
          <div class="text-3xl mb-2">📝</div>
          <div class="font-semibold">开始考试</div>
          <div class="text-sm opacity-80">50道题，60分钟</div>
        </router-link>
        <router-link
          to="/practice"
          class="bg-green-500 hover:bg-green-600 text-white p-6 rounded-lg text-center transition-colors"
        >
          <div class="text-3xl mb-2">📚</div>
          <div class="font-semibold">练习模式</div>
          <div class="text-sm opacity-80">逐题练习，即时反馈</div>
        </router-link>
        <router-link
          to="/wrong-book"
          class="bg-orange-500 hover:bg-orange-600 text-white p-6 rounded-lg text-center transition-colors"
        >
          <div class="text-3xl mb-2">📕</div>
          <div class="font-semibold">错题本</div>
          <div class="text-sm opacity-80">复习历史错题</div>
        </router-link>
        <router-link
          to="/history"
          class="bg-purple-500 hover:bg-purple-600 text-white p-6 rounded-lg text-center transition-colors"
        >
          <div class="text-3xl mb-2">📊</div>
          <div class="font-semibold">考试记录</div>
          <div class="text-sm opacity-80">查看历史成绩</div>
        </router-link>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-bold text-gray-800 mb-4">考试说明</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 class="font-semibold text-gray-700 mb-2">一、考试规则</h4>
          <ul class="space-y-1 text-gray-600 text-sm">
            <li>• 考试时间：60分钟，超时自动交卷</li>
            <li>• 题目数量：50道单选题，每题2分</li>
            <li>• 及格分数：80分</li>
            <li>• 考试过程中可标记题目回头检查</li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold text-gray-700 mb-2">二、章节分布</h4>
          <ul class="space-y-1 text-gray-600 text-sm">
            <li>• 瓦斯防治：30%</li>
            <li>• 顶板管理：20%</li>
            <li>• 机电运输：20%</li>
            <li>• 通风安全：15%</li>
            <li>• 应急救援：15%</li>
          </ul>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-md p-6">
      <h3 class="text-lg font-bold text-gray-800 mb-4">题库概况</h3>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div v-for="chapter in chapterStats" :key="chapter.name" class="text-center p-4 bg-gray-50 rounded-lg">
          <div class="text-2xl font-bold text-blue-600">{{ chapter.count }}</div>
          <div class="text-sm text-gray-600">{{ chapter.name }}</div>
        </div>
      </div>
      <div class="mt-4 text-center text-gray-500 text-sm">
        共 {{ totalQuestions }} 道题目，其中简单{{ easyCount }}道、中等{{ mediumCount }}道、困难{{ hardCount }}道
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getAllQuestions, CHAPTERS_LIST } from '@/utils'

const allQuestions = getAllQuestions()

const totalQuestions = allQuestions.length

const chapterStats = computed(() => {
  return CHAPTERS_LIST.map(chapter => ({
    name: chapter,
    count: allQuestions.filter(q => q.chapter === chapter).length
  }))
})

const easyCount = allQuestions.filter(q => q.difficulty === '简单').length
const mediumCount = allQuestions.filter(q => q.difficulty === '中等').length
const hardCount = allQuestions.filter(q => q.difficulty === '困难').length
</script>