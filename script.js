const addBtn = document.getElementById('add-btn');
const modal = document.getElementById('modal');
const closeBtn = document.querySelector('.close-btn');
const jobForm = document.getElementById('job-form');
const columns = document.querySelectorAll('.column');
const wishlistColumn = document.getElementById('col-wishlist');
document.addEventListener('DOMContentLoaded', loadFromLocalStorage);

let draggedCard = null;
let editingCard = null;

// Modal logic
addBtn.addEventListener('click', () => {
    editingCard = null; 
    jobForm.reset();
    modal.classList.add('active');
    modal.classList.remove('hidden');
});

closeBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    setTimeout(() => modal.classList.add('hidden'), 300); 
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.classList.add('hidden'), 300);
    }
});

// Add new job
jobForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const position = document.getElementById('position').value;
    const company = document.getElementById('company').value;

    if (editingCard) {
        editingCard.querySelector('.card-title').innerText = position;
        editingCard.querySelector('.company-name').innerText = company;
        
        editingCard = null;
    } else {
        const card = createCardElement(position, company);
        wishlistColumn.appendChild(card);
    }

    saveToLacalStorage();
    jobForm.reset();
    modal.classList.remove('active');
    setTimeout(() => modal.classList.add('hidden'), 300);
});

// Function factory
function createCardElement(position, company, initialDate = null) {
    const div = document.createElement('div');
    div.classList.add('card');
    div.setAttribute('draggable', 'true');

    const date = initialDate || new Date().toLocaleDateString('uk-UA');

    div.innerHTML = `
        <button class="delete-btn" title="Видалити">&times;</button>
        <h3 class="card-title">${position}</h3>
        <p class="company-name">${company}</p>
        <span class="date">${date}</span>
    `;

    const deleteBtn = div.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
        
        const isConfirmed = confirm(`Видалити вакансію "${position}" в "${company}"?`);

        if (isConfirmed) {
            div.remove(); 
            saveToLacalStorage(); 
        }
    });

    div.addEventListener('dblclick', () => {
        editingCard = div;
        
        document.getElementById('position').value = div.querySelector('.card-title').innerText;
        document.getElementById('company').value = div.querySelector('.company-name').innerText;
        
        modal.classList.add('active');
        modal.classList.remove('hidden');
    });

    attachDragEvents(div);
    return div;
}

//Drag and drop logic
document.querySelectorAll('.card').forEach(attachDragEvents);

function attachDragEvents(card) {
    card.addEventListener('dragstart', () => {
        draggedCard = card; 
        setTimeout(() => {
            card.style.opacity = '0.5'; 
        }, 0);
    });

    card.addEventListener('dragend', () => {
        draggedCard = null; 
        card.style.opacity = '1'; 
    });
}

// Logic for Seacks
columns.forEach(column => {
    column.addEventListener('dragover', (e) => {
        e.preventDefault(); 
        column.style.background = '#e3e4e6';
    });

    column.addEventListener('dragleave', () => {
        column.style.background = ''; 
    });

    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.style.background = ''; 

        const container = column.querySelector('.task-container');
        
        if (draggedCard && container) {
            container.appendChild(draggedCard); 
        }

        saveToLacalStorage();
    });
});

// Local storage
function saveToLacalStorage() {
    updateCounters();
    const data = {};

    document.querySelectorAll('.task-container').forEach(container => {
        const columnId = container.id;
        const cards = [];

        container.querySelectorAll('.card').forEach(card => {
            cards.push({
                position: card.querySelector('.card-title').innerText,
                company: card.querySelector('.company-name').innerText,
                date: card.querySelector('.date').innerText
            });
        });

        data[columnId] = cards;
    });

    localStorage.setItem('jobTrackerData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const dataJSON = localStorage.getItem('jobTrackerData');

    if (!dataJSON) ruturn;

    const data = JSON.parse(dataJSON);

    Object.keys(data).forEach(columnId => {
        const container = document.getElementById(columnId);
        const cardsData = data[columnId];

        container.innerHTML = '';

        cardsData.forEach(cardData => {
            const cardElement = createCardElement(cardData.position, cardData.company, cardData.date);
            container.appendChild(cardElement);
        });
    });
    updateCounters();
}

function updateCounters() {
    const columnsConfig = [
        { colId: 'col-wishlist', countId: 'count-wishlist' },
        { colId: 'col-interview', countId: 'count-interview' },
        { colId: 'col-done', countId: 'count-done' }
    ];

    columnsConfig.forEach(config => {
        const container = document.getElementById(config.colId);
        const counterSpan = document.getElementById(config.countId);

        const count = container.children.length;

        counterSpan.innerText = count;
    });
}