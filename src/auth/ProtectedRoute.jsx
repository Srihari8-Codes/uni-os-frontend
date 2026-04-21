import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

/**
 * Wraps a route so only authenticated users with the correct role can access it.
 *
 * Usage:
 *   <ProtectedRoute role="ADMIN">
 *     <AdminDashboard />
 *   </ProtectedRoute>
 */
export default function ProtectedRoute({ role, children }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    // No token / not authenticated
    if (!user) {
        return <Navigate to="/login" replace />
    }

    // Wrong role
    if (role && user.role !== role) {
        return <Navigate to="/login" replace />
    }

    return children
}
