import React, { useState } from "react"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { auth } from "../firebase"

const AuthModal = ({ onClose }) => {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (isRegister && password !== confirmPassword) {
      setError("Паролі не збігаються")
      return
    }

    if (password.length < 6) {
      setError("Пароль має бути не менше 6 символів")
      return
    }

    setLoading(true)

    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password)
      } else {
        await signInWithEmailAndPassword(auth, email, password)
      }
      onClose()
    } catch (err) {
      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Цей email вже зареєстровано")
          break
        case "auth/invalid-email":
          setError("Невірний формат email")
          break
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Невірний email або пароль")
          break
        case "auth/user-not-found":
          setError("Користувача з таким email не знайдено")
          break
        default:
          setError("Помилка: " + err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setIsRegister(!isRegister)
    setError("")
    setPassword("")
    setConfirmPassword("")
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          &times;
        </button>

        <div className="modal-header">
          <div className="modal-icon">🤝</div>
          <h2>{isRegister ? "Реєстрація" : "Вхід"}</h2>
          <p className="modal-subtitle">
            {isRegister
              ? "Створіть акаунт, щоб приєднатися"
              : "Увійдіть, щоб продовжити"}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${!isRegister ? "active" : ""}`}
            onClick={() => switchMode()}
            type="button"
          >
            Вхід
          </button>
          <button
            className={`auth-tab ${isRegister ? "active" : ""}`}
            onClick={() => switchMode()}
            type="button"
          >
            Реєстрація
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="auth-email">📧 Email</label>
            <input
              id="auth-email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">🔒 Пароль</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Мінімум 6 символів"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label htmlFor="auth-confirm">🔒 Підтвердіть пароль</label>
              <input
                id="auth-confirm"
                type="password"
                placeholder="Повторіть пароль"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="btn auth-submit" disabled={loading}>
            {loading
              ? "Завантаження..."
              : isRegister
                ? "Зареєструватися"
                : "Увійти"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Вже маєте акаунт?" : "Немає акаунту?"}{" "}
          <span onClick={switchMode}>
            {isRegister ? "Увійти" : "Зареєструватися"}
          </span>
        </p>
      </div>
    </div>
  )
}

export default AuthModal
