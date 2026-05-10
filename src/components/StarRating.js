import React, { useState, useEffect } from "react"
import { doc, setDoc, getDoc, updateDoc, increment } from "firebase/firestore"
import { db } from "../firebase"
import { useAuth } from "../contexts/AuthContext"

const StarRating = ({ initiativeId }) => {
  const { user } = useAuth()
  const [hovered, setHovered] = useState(0)
  const [userRating, setUserRating] = useState(0)
  const [avgRating, setAvgRating] = useState(0)
  const [ratingCount, setRatingCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadRatingData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initiativeId, user])

  const loadRatingData = async () => {
    try {
      // Load initiative rating stats
      const initiativeRef = doc(db, "initiatives", initiativeId)
      const initiativeSnap = await getDoc(initiativeRef)
      if (initiativeSnap.exists()) {
        const data = initiativeSnap.data()
        const total = data.totalRating || 0
        const count = data.ratingCount || 0
        setAvgRating(count > 0 ? total / count : 0)
        setRatingCount(count)
      }

      // Load user's own rating
      if (user) {
        const ratingRef = doc(
          db,
          "initiatives",
          initiativeId,
          "ratings",
          user.uid,
        )
        const ratingSnap = await getDoc(ratingRef)
        if (ratingSnap.exists()) {
          setUserRating(ratingSnap.data().score)
        } else {
          setUserRating(0)
        }
      }
    } catch (err) {
      console.error("Error loading ratings:", err)
    }
  }

  const handleRate = async (score) => {
    if (!user || submitting) return

    setSubmitting(true)
    try {
      const ratingRef = doc(
        db,
        "initiatives",
        initiativeId,
        "ratings",
        user.uid,
      )
      const initiativeRef = doc(db, "initiatives", initiativeId)
      const ratingSnap = await getDoc(ratingRef)

      if (ratingSnap.exists()) {
        // Update existing rating
        const oldScore = ratingSnap.data().score
        await setDoc(ratingRef, { score })
        await updateDoc(initiativeRef, {
          totalRating: increment(score - oldScore),
        })
      } else {
        // New rating
        await setDoc(ratingRef, { score })
        await updateDoc(initiativeRef, {
          totalRating: increment(score),
          ratingCount: increment(1),
        })
      }

      setUserRating(score)
      await loadRatingData()
    } catch (err) {
      console.error("Error submitting rating:", err)
    } finally {
      setSubmitting(false)
    }
  }

  const displayRating = hovered || userRating

  return (
    <div className="star-rating-container">
      <div className="stars-row">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`star ${star <= displayRating ? "star-filled" : "star-empty"} ${user ? "star-clickable" : ""}`}
            onClick={() => handleRate(star)}
            onMouseEnter={() => user && setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            title={
              user
                ? `Оцінити: ${star}`
                : "Увійдіть, щоб оцінити"
            }
          >
            {star <= displayRating ? "★" : "☆"}
          </span>
        ))}
      </div>
      <div className="rating-info">
        <span className="avg-rating">
          {avgRating > 0 ? avgRating.toFixed(1) : "—"}
        </span>
        <span className="rating-count">
          ({ratingCount} {ratingCount === 1 ? "оцінка" : ratingCount >= 2 && ratingCount <= 4 ? "оцінки" : "оцінок"})
        </span>
      </div>
      {!user && (
        <p className="rating-hint">Увійдіть, щоб залишити оцінку</p>
      )}
    </div>
  )
}

export default StarRating
