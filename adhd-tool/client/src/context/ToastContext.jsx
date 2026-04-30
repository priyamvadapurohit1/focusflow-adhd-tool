import { createContext, useContext, useState, useCallback } from 'react'

const Ctx = createContext(null)
const ICONS = { success: '✅', error: '❌', info: '💡' }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const toast = useCallback((title, msg, type = 'success', ms = 3500) => {
    const id = Date.now()
    setToasts(t => [...t, { id, title, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), ms)
  }, [])
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span className="toast-icon">{ICONS[t.type]}</span>
            <div className="toast-body">
              <div className="toast-title">{t.title}</div>
              {t.msg && <div className="toast-msg">{t.msg}</div>}
            </div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
