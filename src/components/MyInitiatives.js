import React from "react"
import InitiativeCard from "./InitiativeCard"

const MyInitiatives = ({ items }) => {
  const joinedItems = items.filter((item) => item.isJoined)

  return (
    <section className="my-initiatives-section">
      <h2 className="section-title">Мої ініціативи</h2>
      <div className="grid-container">
        {joinedItems.length > 0 ? (
          joinedItems.map((item) => (
            <InitiativeCard key={item.id} item={item} />
          ))
        ) : (
          <p style={{ textAlign: "center", gridColumn: "1/-1" }}>
            Ви ще не приєдналися до жодного проєкту.
          </p>
        )}
      </div>
    </section>
  )
}

export default MyInitiatives
