import React, { useState, useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom"
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  setDoc,
  getDocs,
} from "firebase/firestore"
import { signOut } from "firebase/auth"
import { db, auth } from "./firebase"
import { useAuth } from "./contexts/AuthContext"
import AvailableInitiatives from "./components/AvailableInitiatives"
import MyInitiatives from "./components/MyInitiatives"
import About from "./components/About"
import AuthModal from "./components/AuthModal"
import "./App.css"

/* ---------- seed data (writes once if collection is empty) ---------- */
const SEED_DATA = [
  {
    id: "init_1",
    title: "Притулок 'Хвостики'",
    date: "25.02.2026",
    location: "Львів, вул. Зелена",
    needed: 5,
    category: "Тварини",
    image:
      "https://odessa.kinolog.com.ua/wp-content/uploads/2019/03/vygul-sobak-v-odesse.jpg",
    description:
      "Допомога у вигулі собак та впорядкуванні території притулку після зими.",
    totalRating: 0,
    ratingCount: 0,
  },
  {
    id: "init_2",
    title: "Чисте місто",
    date: "01.03.2026",
    location: "Стрийський парк",
    needed: 20,
    category: "Екологія",
    image:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=500&q=80",
    description:
      "Велика еко-акція зі збору пластику та сортування сміття в парку.",
    totalRating: 0,
    ratingCount: 0,
  },
  {
    id: "init_3",
    title: "Турбота про літніх",
    date: "Щосуботи",
    location: "Будинок опіки",
    needed: 3,
    category: "Соціальне",
    image: "https://static.ukrinform.com/photos/2016_06/1466149012-9362.jpg",
    description:
      "Організація чаювання та спілкування з мешканцями будинку опіки.",
    totalRating: 0,
    ratingCount: 0,
  },
]

const seedFirestore = async () => {
  try {
    console.log("Seeding Firestore...")
    for (const item of SEED_DATA) {
      const { id, ...data } = item
      await setDoc(doc(db, "initiatives", id), data, { merge: true })
      console.log("Seeded:", id)
    }
    console.log("Firestore seeded successfully!")
  } catch (err) {
    console.error("Seed error:", err)
  }
}

/* ---------- App ---------- */
function App() {
  const { user } = useAuth()
  const [initiatives, setInitiatives] = useState([])
  const [showAuth, setShowAuth] = useState(false)

  /* seed once if collection is empty, then listen */
  useEffect(() => {
    let unsub = () => {}

    const init = async () => {
      try {
        // Check if collection is empty
        const snapshot = await getDocs(collection(db, "initiatives"))
        if (snapshot.empty) {
          await seedFirestore()
        }
      } catch (err) {
        console.error("Init/seed error:", err)
      }

      // Now subscribe to real-time updates
      unsub = onSnapshot(
        collection(db, "initiatives"),
        (snapshot) => {
          const items = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }))
          setInitiatives(items)
        },
        (err) => {
          console.error("Firestore listener error:", err)
        },
      )
    }

    init()
    return () => unsub()
  }, [])

  /* join initiative → update Firestore */
  const handleJoin = async (id) => {
    if (!user) {
      setShowAuth(true)
      return
    }

    const initiative = initiatives.find((i) => i.id === id)
    if (!initiative || initiative.needed <= 0) return

    try {
      const ref = doc(db, "initiatives", id)
      await updateDoc(ref, {
        needed: initiative.needed - 1,
      })
    } catch (err) {
      console.error("Join error:", err)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
    } catch (err) {
      console.error("Logout error:", err)
    }
  }

  return (
    <Router>
      <header>
        <div className="logo">
          Volunteer<span>Hub</span>
        </div>
        <nav>
          <Link to="/">Доступні ініціативи</Link>
          <Link to="/my">Мої ініціативи</Link>
          <Link to="/about">Про нас</Link>
        </nav>
        <div className="auth-buttons">
          {user ? (
            <div className="user-info">
              <span className="user-email" title={user.email}>
                👤 {user.email}
              </span>
              <button className="btn-auth btn-logout" onClick={handleLogout}>
                Вийти
              </button>
            </div>
          ) : (
            <button
              className="btn-auth btn-login"
              onClick={() => setShowAuth(true)}
            >
              Увійти
            </button>
          )}
        </div>
      </header>

      <div className="hero">
        <h1>Змінюй світ разом з нами</h1>
        <p>
          Приєднуйся до волонтерських проєктів та допомагай громаді в реальному
          часі.
        </p>
      </div>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <AvailableInitiatives items={initiatives} onJoin={handleJoin} />
            }
          />
          <Route path="/my" element={<MyInitiatives items={initiatives} />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>

      <footer>
        <p>&copy; 2026 VolunteerHub. Створено Крутьом Святославом.</p>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </Router>
  )
}

export default App
