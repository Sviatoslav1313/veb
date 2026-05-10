import React, { useState } from "react"
import InitiativeCard from "./InitiativeCard"

const AvailableInitiatives = ({ items, onJoin }) => {
  const [filter, setFilter] = useState("Всі")
  const [citySearch, setCitySearch] = useState("")
  const [sortOrder, setSortOrder] = useState("none")

  const parseDate = (dateStr) => {
    // Format: DD.MM.YYYY
    const parts = dateStr.split(".")
    if (parts.length === 3) {
      return new Date(parts[2], parts[1] - 1, parts[0])
    }
    return null
  }

  const filteredItems = items
    .filter((item) => {
      // Category filter
      if (filter !== "Всі" && item.category !== filter) return false
      // City search
      if (
        citySearch.trim() &&
        !item.location.toLowerCase().includes(citySearch.toLowerCase().trim())
      )
        return false
      return true
    })
    .sort((a, b) => {
      if (sortOrder === "none") return 0
      const dateA = parseDate(a.date)
      const dateB = parseDate(b.date)
      if (!dateA || !dateB) return 0
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA
    })

  return (
    <section id="available">
      <h2 className="section-title">Актуальні проєкти</h2>

      <div className="filters-panel">
        <div className="filter-group">
          <label htmlFor="filter-category">📂 Тип активності</label>
          <select
            id="filter-category"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="Всі">Всі категорії</option>
            <option value="Тварини">Тварини</option>
            <option value="Екологія">Екологія</option>
            <option value="Соціальне">Соціальне</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="filter-city">📍 Місто</label>
          <input
            id="filter-city"
            type="text"
            placeholder="Введіть місто..."
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="filter-sort">📅 Сортування за датою</label>
          <select
            id="filter-sort"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="none">Без сортування</option>
            <option value="asc">Спочатку найближчі</option>
            <option value="desc">Спочатку найпізніші</option>
          </select>
        </div>
      </div>

      <div className="grid-container">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <InitiativeCard key={item.id} item={item} onJoin={onJoin} />
          ))
        ) : (
          <p style={{ textAlign: "center", gridColumn: "1/-1", color: "#888" }}>
            Нічого не знайдено за вашими фільтрами.
          </p>
        )}
      </div>
    </section>
  )
}

export default AvailableInitiatives
