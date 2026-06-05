<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div class="container mx-auto px-4 py-4">
        <h1 class="text-2xl font-bold">矿山安全培训在线考试系统</h1>
      </div>
    </header>
    <nav class="bg-white shadow-sm border-b">
      <div class="container mx-auto px-4">
        <div class="flex space-x-1">
          <router-link
            v-for="item in navItems"
            :key="item.path"
            :to="item.path"
            class="px-4 py-3 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors border-b-2"
            :class="{
              'border-blue-600 text-blue-600': $route.path === item.path,
              'border-transparent': $route.path !== item.path
            }"
          >
            {{ item.name }}
          </router-link>
        </div>
      </div>
    </nav>
    <main class="container mx-auto px-4 py-6">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
const navItems = [
  { path: '/', name: '首页' },
  { path: '/exam', name: '开始考试' },
  { path: '/practice', name: '练习模式' },
  { path: '/wrong-book', name: '错题本' },
  { path: '/history', name: '考试记录' }
]
</script>