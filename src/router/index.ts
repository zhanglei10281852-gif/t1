import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import Home from '@/views/Home.vue'
import Exam from '@/views/Exam.vue'
import ExamResult from '@/views/ExamResult.vue'
import Practice from '@/views/Practice.vue'
import WrongBook from '@/views/WrongBook.vue'
import History from '@/views/History.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', component: Home, name: 'Home' },
  { path: '/exam', component: Exam, name: 'Exam' },
  { path: '/exam-result', component: ExamResult, name: 'ExamResult' },
  { path: '/practice', component: Practice, name: 'Practice' },
  { path: '/wrong-book', component: WrongBook, name: 'WrongBook' },
  { path: '/history', component: History, name: 'History' }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router