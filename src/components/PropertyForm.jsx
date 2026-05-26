import { useState, useEffect } from 'react'

// 物件の新規登録・編集に使う共通モーダルフォーム
// property が渡された場合は編集モード、なければ新規登録モード
export function PropertyForm({ property, onSubmit, onClose }) {
  const [name, setName] = useState('')
  const [rent, setRent] = useState('')
  const [area, setArea] = useState('')
  const [layout, setLayout] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // 編集モードの場合、既存データをフォームに初期セット
  useEffect(() => {
    if (property) {
      setName(property.name)
      setRent(property.rent.toString())
      setArea(property.area)
      setLayout(property.layout)
    }
  }, [property])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await onSubmit({
        name,
        rent: parseInt(rent, 10),
        area,
        layout,
      })
    } catch {
      setError('保存に失敗しました。もう一度お試しください。')
    } finally {
      setLoading(false)
    }
  }

  // オーバーレイクリックで閉じる
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">
            {property ? '物件を編集' : '新規物件登録'}
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="閉じる">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="property-form">
          <div className="form-group">
            <label htmlFor="p-name">物件名</label>
            <input
              id="p-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例：グランドメゾン渋谷"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-rent">家賃（円）</label>
            <input
              id="p-rent"
              type="number"
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              placeholder="例：150000"
              min="1"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-area">エリア</label>
            <input
              id="p-area"
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="例：渋谷区"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-layout">間取り</label>
            <input
              id="p-layout"
              type="text"
              value={layout}
              onChange={(e) => setLayout(e.target.value)}
              placeholder="例：1LDK"
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              キャンセル
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '保存中...' : property ? '更新する' : '登録する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
