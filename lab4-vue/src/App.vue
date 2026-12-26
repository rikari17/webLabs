<script setup>
import { ref } from 'vue'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL
const REQUEST_TIMEOUT_MS = 10000

const users = ref([])
const isLoading = ref(false)
const error = ref(null)

async function loadUsers() {
  isLoading.value = true
  error.value = null

  try {
    if (!API_URL) throw new Error('Не задана переменная окружения VITE_API_URL')

    const { data } = await axios.get(API_URL, { timeout: REQUEST_TIMEOUT_MS })
    if (!Array.isArray(data)) throw new Error('Некорректный формат данных')
    users.value = data
  } catch (err) {
    let msg = err.message
    if (err.response) msg = `HTTP ${err.response.status}`
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      msg = 'Превышено время ожидания'
    }
    error.value = 'Не удалось загрузить данные: ' + msg
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="container">
    <h1>Пользователи</h1>

    <div class="controls">
      <button @click="loadUsers" :disabled="isLoading">
        {{ isLoading ? 'Загрузка…' : 'Загрузить пользователей' }}
      </button>
    </div>

    <p v-if="isLoading" class="loader">Загрузка...</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>

    <section aria-label="Список пользователей">
      <ul class="user-list">
        <li v-for="user in users" :key="user.id">
          <article class="user-card">
            <h2>{{ user.name }}</h2>
            <p>Email: {{ user.email }}</p>
            <p>Город: {{ user.address?.city ?? '—' }}</p>
          </article>
        </li>
      </ul>
    </section>
  </main>
</template>