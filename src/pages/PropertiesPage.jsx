import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PropertyForm } from '../components/PropertyForm'

// 家賃を日本語ロケールでフォーマット（例：150,000円/月）
function formatRent(rent) {
  return rent.toLocaleString('ja-JP') + '円/月'
}

export function PropertiesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)       // 新規登録モーダルの表示状態
  const [editingProperty, setEditingProperty] = useState(null) // 編集中の物件（nullなら非表示）

  // Supabaseから自分の物件一覧を取得（RLSにより自動的に自分の物件だけ返る）
  const fetchProperties = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError('物件の取得に失敗しました: ' + error.message)
    } else {
      setProperties(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchProperties()
  }, [fetchProperties])

  // 物件の新規登録（INSERT）
  const handleCreate = async (formData) => {
    const { error } = await supabase
      .from('properties')
      .insert({ ...formData, user_id: user.id })

    if (error) throw error
    setShowForm(false)
    fetchProperties()
  }

  // 物件の更新（UPDATE）
  const handleUpdate = async (formData) => {
    const { error } = await supabase
      .from('properties')
      .update(formData)
      .eq('id', editingProperty.id)

    if (error) throw error
    setEditingProperty(null)
    fetchProperties()
  }

  // 物件の削除（DELETE）
  const handleDelete = async (id) => {
    if (!window.confirm('この物件を削除しますか？')) return

    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id)

    if (error) {
      setError('削除に失敗しました: ' + error.message)
      return
    }
    // 削除成功時はリストから即座に除外（再フェッチ不要でUXが向上）
    setProperties((prev) => prev.filter((p) => p.id !== id))
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="properties-container">
      {/* ヘッダー */}
      <header className="properties-header">
        <div className="header-content">
          <h1 className="header-title">不動産管理システム</h1>
          <div className="header-user">
            <span className="user-email">{user?.email}</span>
            <button onClick={handleLogout} className="btn-logout">
              ログアウト
            </button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="properties-main">
        <div className="properties-header-row">
          <div className="properties-title-group">
            <h2 className="properties-title">物件一覧</h2>
            {!loading && (
              <span className="properties-count">{properties.length}件</span>
            )}
          </div>
          <button className="btn-add" onClick={() => setShowForm(true)}>
            ＋ 新規登録
          </button>
        </div>

        {error && (
          <p className="error-message" style={{ marginBottom: '16px' }}>
            {error}
          </p>
        )}

        {/* ローディング */}
        {loading && <div className="loading-inline">読み込み中...</div>}

        {/* 物件が0件の場合 */}
        {!loading && properties.length === 0 && !error && (
          <div className="empty-state">
            <p className="empty-state-text">登録された物件はありません</p>
            <button className="btn-primary" onClick={() => setShowForm(true)}>
              最初の物件を登録する
            </button>
          </div>
        )}

        {/* 物件カード一覧 */}
        {!loading && properties.length > 0 && (
          <div className="properties-grid">
            {properties.map((property) => (
              <div key={property.id} className="property-card">
                <div className="property-card-header">
                  <span className="property-type">{property.layout}</span>
                  <div className="property-actions">
                    <button
                      className="btn-edit"
                      onClick={() => setEditingProperty(property)}
                    >
                      編集
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(property.id)}
                    >
                      削除
                    </button>
                  </div>
                </div>

                <h3 className="property-name">{property.name}</h3>

                <div className="property-details">
                  <div className="property-detail">
                    <span className="detail-label">エリア</span>
                    <span className="detail-value">{property.area}</span>
                  </div>
                </div>

                <div className="property-rent">{formatRent(property.rent)}</div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 新規登録モーダル */}
      {showForm && (
        <PropertyForm
          onSubmit={handleCreate}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* 編集モーダル */}
      {editingProperty && (
        <PropertyForm
          property={editingProperty}
          onSubmit={handleUpdate}
          onClose={() => setEditingProperty(null)}
        />
      )}
    </div>
  )
}
