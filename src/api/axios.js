import axios from 'axios'

const api = axios.create({
    baseURL: 'http://103.249.82.251:8009',
    headers: {
        'Content-Type': 'application/json'
    }
})

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

export default api
