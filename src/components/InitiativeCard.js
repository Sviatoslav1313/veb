import React from "react"
import StarRating from "./StarRating"

const InitiativeCard = ({ item, onJoin }) => {
  return (
    <article className={`card ${item.isJoined ? "joined-card" : ""}`}>
      <div className="card-image">
        <img src={item.image} alt={item.title} />
        <span className="badge">{item.category}</span>
        {item.isJoined && <span className="badge joined">Ви приєдналися</span>}
      </div>
      <div className="card-content">
        <h3>{item.title}</h3>
        <div className="info">
          <p>
            📅 <strong>Дата:</strong> {item.date}
          </p>
          <p>
            📍 <strong>Місце:</strong> {item.location}
          </p>
          <p>
            👥 <strong>Волонтерів потрібно:</strong> {item.needed}
          </p>
        </div>
        <p className="description">{item.description}</p>

        <StarRating initiativeId={item.id} />

        <button
          className="btn"
          onClick={() => onJoin && onJoin(item.id)}
          disabled={item.isJoined || item.needed <= 0}
        >
          {item.isJoined
            ? "Ви приєдналися"
            : item.needed <= 0
              ? "Місць немає"
              : "Приєднатися"}
        </button>
      </div>
    </article>
  )
}

export default InitiativeCard
