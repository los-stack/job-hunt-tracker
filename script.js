const addBtn = document.getElementById("add-btn")
const modal = document.getElementById("modal")
const filterModal = document.getElementById("filter-modal")
const closeBtn = document.querySelector(".close-btn")
const closeFilterBtn = document.getElementById("close-filter")
const jobForm = document.getElementById("job-form")
const searchInput = document.getElementById("search-input")
const filterBtn = document.getElementById("filter-btn")
const exportBtn = document.getElementById("export-btn")
const cancelBtn = document.getElementById("cancel-btn")
const resetFiltersBtn = document.getElementById("reset-filters")

let draggedCard = null
let editingCard = null
const allJobs = []

document.addEventListener("DOMContentLoaded", () => {
  loadFromLocalStorage()
  updateAllStats()
  attachEventListeners()
})

function attachEventListeners() {
  addBtn.addEventListener("click", openAddModal)
  closeBtn.addEventListener("click", closeModal)
  cancelBtn.addEventListener("click", closeModal)

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal()
  })

  filterBtn.addEventListener("click", () => {
    filterModal.classList.add("active")
    filterModal.classList.remove("hidden")
  })

  closeFilterBtn.addEventListener("click", () => {
    filterModal.classList.remove("active")
    setTimeout(() => filterModal.classList.add("hidden"), 200)
  })

  filterModal.addEventListener("click", (e) => {
    if (e.target === filterModal) {
      filterModal.classList.remove("active")
      setTimeout(() => filterModal.classList.add("hidden"), 200)
    }
  })

  jobForm.addEventListener("submit", handleFormSubmit)

  searchInput.addEventListener("input", handleSearch)

  document.querySelectorAll(".filter-type, .filter-priority").forEach((checkbox) => {
    checkbox.addEventListener("change", applyFilters)
  })

  resetFiltersBtn.addEventListener("click", resetFilters)

  exportBtn.addEventListener("click", exportData)

  document.querySelectorAll(".column").forEach((column) => {
    column.addEventListener("dragover", handleDragOver)
    column.addEventListener("dragleave", handleDragLeave)
    column.addEventListener("drop", handleDrop)
  })
}

// Modal Functions
function openAddModal() {
  editingCard = null
  jobForm.reset()
  document.getElementById("modal-title").textContent = "Додати вакансію"
  modal.classList.add("active")
  modal.classList.remove("hidden")
}

function openEditModal(card, jobData) {
  editingCard = card
  document.getElementById("modal-title").textContent = "Редагувати вакансію"

  document.getElementById("position").value = jobData.position
  document.getElementById("company").value = jobData.company
  document.getElementById("salary").value = jobData.salary || ""
  document.getElementById("location").value = jobData.location || ""
  document.getElementById("type").value = jobData.type
  document.getElementById("priority").value = jobData.priority
  document.getElementById("link").value = jobData.link || ""
  document.getElementById("notes").value = jobData.notes || ""

  modal.classList.add("active")
  modal.classList.remove("hidden")
}

function closeModal() {
  modal.classList.remove("active")
  setTimeout(() => {
    modal.classList.add("hidden")
    jobForm.reset()
    editingCard = null
  }, 200)
}

// Form Submit
function handleFormSubmit(e) {
  e.preventDefault()

  const jobData = {
    position: document.getElementById("position").value,
    company: document.getElementById("company").value,
    salary: document.getElementById("salary").value,
    location: document.getElementById("location").value,
    type: document.getElementById("type").value,
    priority: document.getElementById("priority").value,
    link: document.getElementById("link").value,
    notes: document.getElementById("notes").value,
    date: editingCard ? editingCard.dataset.date : new Date().toISOString(),
  }

  if (editingCard) {
    updateCard(editingCard, jobData)
  } else {
    const card = createCardElement(jobData, "wishlist")
    document.getElementById("col-wishlist").appendChild(card)
  }

  saveToLocalStorage()
  updateAllStats()
  closeModal()
}

// Create Card
function createCardElement(jobData, status) {
  const card = document.createElement("div")
  card.className = "card"
  card.draggable = true
  card.dataset.status = status
  card.dataset.date = jobData.date
  card.dataset.id = Date.now() + Math.random()

  const detailsHTML = []

  if (jobData.salary) {
    detailsHTML.push(`
            <div class="card-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
                ${jobData.salary}
            </div>
        `)
  }

  if (jobData.location) {
    detailsHTML.push(`
            <div class="card-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                </svg>
                ${jobData.location}
            </div>
        `)
  }

  if (jobData.link) {
    detailsHTML.push(`
            <div class="card-detail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                </svg>
                <a href="${jobData.link}" target="_blank" onclick="event.stopPropagation()">Посилання</a>
            </div>
        `)
  }

  const date = new Date(jobData.date).toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  card.innerHTML = `
        <div class="card-priority ${jobData.priority}"></div>
        <h3 class="card-title">${jobData.position}</h3>
        <p class="company-name">${jobData.company}</p>
        
        ${detailsHTML.length > 0 ? `<div class="card-details">${detailsHTML.join("")}</div>` : ""}
        
        ${jobData.notes ? `<p class="card-detail" style="font-size: 0.8rem; color: var(--text-muted); margin-top: 0.5rem;">${jobData.notes}</p>` : ""}
        
        <div class="tags">
            <span class="tag ${jobData.type}">${getTypeLabel(jobData.type)}</span>
        </div>

        <div class="card-footer">
            <span class="date">${date}</span>
            <div class="card-actions">
                <button class="card-action-btn edit" title="Редагувати">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                </button>
                <button class="card-action-btn delete" title="Видалити">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        </div>
    `

  // Event listeners
  card.querySelector(".edit").addEventListener("click", (e) => {
    e.stopPropagation()
    openEditModal(card, jobData)
  })

  card.querySelector(".delete").addEventListener("click", (e) => {
    e.stopPropagation()
    if (confirm(`Видалити вакансію "${jobData.position}" в "${jobData.company}"?`)) {
      card.remove()
      saveToLocalStorage()
      updateAllStats()
    }
  })

  card.addEventListener("dblclick", () => {
    openEditModal(card, jobData)
  })

  attachDragEvents(card)
  return card
}

function updateCard(card, jobData) {
  const oldStatus = card.dataset.status
  card.dataset.date = jobData.date

  const newCard = createCardElement(jobData, oldStatus)
  newCard.dataset.id = card.dataset.id
  card.replaceWith(newCard)
}

function getTypeLabel(type) {
  const labels = {
    remote: "🏠 Remote",
    office: "🏢 Office",
    hybrid: "🔄 Hybrid",
  }
  return labels[type] || type
}

// Drag and Drop
function attachDragEvents(card) {
  card.addEventListener("dragstart", (e) => {
    draggedCard = card
    card.classList.add("dragging")
    e.dataTransfer.effectAllowed = "move"
  })

  card.addEventListener("dragend", () => {
    draggedCard = null
    card.classList.remove("dragging")
  })
}

function handleDragOver(e) {
  e.preventDefault()
  e.dataTransfer.dropEffect = "move"
  this.classList.add("drag-over")
}

function handleDragLeave() {
  this.classList.remove("drag-over")
}

function handleDrop(e) {
  e.preventDefault()
  this.classList.remove("drag-over")

  if (!draggedCard) return

  const container = this.querySelector(".task-container")
  const newStatus = this.dataset.status

  container.appendChild(draggedCard)
  draggedCard.dataset.status = newStatus

  saveToLocalStorage()
  updateAllStats()
}

// Search and Filter
function handleSearch() {
  const query = searchInput.value.toLowerCase()
  applyFilters(query)
}

function applyFilters(searchQuery = null) {
  const query = searchQuery !== null ? searchQuery : searchInput.value.toLowerCase()

  const selectedTypes = Array.from(document.querySelectorAll(".filter-type:checked")).map((cb) => cb.value)
  const selectedPriorities = Array.from(document.querySelectorAll(".filter-priority:checked")).map((cb) => cb.value)

  document.querySelectorAll(".card").forEach((card) => {
    const position = card.querySelector(".card-title").textContent.toLowerCase()
    const company = card.querySelector(".company-name").textContent.toLowerCase()
    const type = card.querySelector(".tag").classList[1]
    const priority = card.querySelector(".card-priority").classList[1]

    const matchesSearch = position.includes(query) || company.includes(query)
    const matchesType = selectedTypes.includes(type)
    const matchesPriority = selectedPriorities.includes(priority)

    card.style.display = matchesSearch && matchesType && matchesPriority ? "block" : "none"
  })
}

function resetFilters() {
  searchInput.value = ""
  document.querySelectorAll(".filter-type, .filter-priority").forEach((cb) => (cb.checked = true))
  applyFilters()
}

// Local Storage
function saveToLocalStorage() {
  const data = {}

  document.querySelectorAll(".task-container").forEach((container) => {
    const columnId = container.id.replace("col-", "")
    const cards = []

    container.querySelectorAll(".card").forEach((card) => {
      const jobData = {
        position: card.querySelector(".card-title").textContent,
        company: card.querySelector(".company-name").textContent,
        type: card.querySelector(".tag").classList[1],
        priority: card.querySelector(".card-priority").classList[1],
        date: card.dataset.date,
      }

      const detailElements = card.querySelectorAll(".card-detail")
      detailElements.forEach((detail) => {
        const text = detail.textContent.trim()
        const link = detail.querySelector("a")

        if (link) {
          jobData.link = link.href
        } else if (text.includes("$") || text.includes("₴")) {
          jobData.salary = text
        } else if (!text.includes("http")) {
          jobData.location = text
        }
      })

      const notesElement = card.querySelector(".card-detail[style]")
      if (notesElement) {
        jobData.notes = notesElement.textContent
      }

      cards.push(jobData)
    })

    data[columnId] = cards
  })

  localStorage.setItem("jobTrackerData", JSON.stringify(data))
}

function loadFromLocalStorage() {
  const dataJSON = localStorage.getItem("jobTrackerData")
  if (!dataJSON) return

  try {
    const data = JSON.parse(dataJSON)

    Object.keys(data).forEach((status) => {
      const container = document.getElementById(`col-${status}`)
      if (!container) return

      container.innerHTML = ""

      data[status].forEach((jobData) => {
        const card = createCardElement(jobData, status)
        container.appendChild(card)
      })
    })
  } catch (error) {
    console.error("Error loading data:", error)
  }
}

// Statistics
function updateAllStats() {
  ;["wishlist", "applied", "interview", "offer", "rejected"].forEach((status) => {
    const container = document.getElementById(`col-${status}`)
    const counter = document.getElementById(`count-${status}`)
    if (container && counter) {
      counter.textContent = container.children.length
    }
  })

  const allCards = document.querySelectorAll(".card")
  document.getElementById("total-count").textContent = allCards.length

  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)

  let weekCount = 0
  allCards.forEach((card) => {
    const cardDate = new Date(card.dataset.date)
    if (cardDate >= weekAgo) weekCount++
  })
  document.getElementById("week-count").textContent = weekCount

  const offerContainer = document.getElementById("col-offer")
  document.getElementById("offer-count").textContent = offerContainer ? offerContainer.children.length : 0
}

function exportData() {
  const data = localStorage.getItem("jobTrackerData")
  if (!data) {
    alert("Немає даних для експорту")
    return
  }

  const blob = new Blob([data], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `job-tracker-${new Date().toISOString().split("T")[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
