import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    const fetchMe = useCallback(async () => {
        try {
            const { data } = await api.get('/auth/me')
            setUser(data)
            return data
        } catch (err) {
            setUser(null)
            localStorage.removeItem('token')
            throw err
        }
    }, [])

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            setLoading(false)
            return
        }
        fetchMe().finally(() => setLoading(false))
    }, [fetchMe])

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password })
        localStorage.setItem('token', data.token)
        setUser(data.user)
        return data.user
    }

    const signup = async (universityName, email, password) => {
        const { data } = await api.post('/auth/signup', { universityName, email, password })
        localStorage.setItem('token', data.token)
        setUser(data.user)
        return data.user
    }

    const logout = () => {
        localStorage.removeItem('token')
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
    return ctx
}
