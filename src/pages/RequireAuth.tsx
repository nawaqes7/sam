import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Spinner } from '@/components/ui'

export function RequireAuth({ children, admin, role }: { children: React.ReactNode; admin?: boolean; role?: string }) {
  const needAdmin = admin || role === 'admin'
  const { user, ready } = useAuth()
  if (!ready) return <Spinner label="Checking session" />
  if (!user) return <Navigate to="/signin" replace />
  if (needAdmin && user.role !== 'admin') {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your account does not have the admin role.</p>
        <Link to="/" className="mt-4 inline-block text-sm text-primary hover:underline">Back home</Link>
      </div>
    )
  }
  return <>{children}</>
}

export default RequireAuth
