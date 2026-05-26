import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// 未ログインのユーザーをログイン画面にリダイレクトするガードコンポーネント
export function PrivateRoute({ children }) {
  const { user, loading } = useAuth()

  // 認証状態の確認中はローディング表示
  if (loading) {
    return <div className="loading">読み込み中...</div>
  }

  // 未ログインの場合はログイン画面へ
  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
