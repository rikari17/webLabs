import { useState } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL
const REQUEST_TIMEOUT_MS = 10000

function App() {
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadUsers = async () => {
    setIsLoading(true)
    setError(null)

    try {
      if (!API_URL) throw new Error('Не задана переменная окружения VITE_API_URL')

      // axios сам парсит JSON и сам бросает ошибку при статусе 4xx/5xx
      const { data } = await axios.get(API_URL, { timeout: REQUEST_TIMEOUT_MS })
      if (!Array.isArray(data)) throw new Error('Некорректный формат данных')

      setUsers(data)
    } catch (err) {
      let msg = err.message
      if (err.response) msg = `HTTP ${err.response.status}`
      if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
        msg = 'Превышено время ожидания'
      }
      setError('Не удалось загрузить данные: ' + msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="container">
      <h1>Пользователи</h1>

      <div className="controls">
        <button onClick={loadUsers} disabled={isLoading}>
          {isLoading ? 'Загрузка…' : 'Загрузить пользователей'}
        </button>
      </div>

      {isLoading && <p className="loader">Загрузка...</p>}
      {error && <p className="error" role="alert">{error}</p>}

      <ul className="user-list">
        {users.map(user => (
          <li key={user.id} className="user-card">
            <h2>{user.name}</h2>
            <p>Email: {user.email}</p>
            <p>Город: {user.address?.city ?? '—'}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App