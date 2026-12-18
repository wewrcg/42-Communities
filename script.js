// === НАСТРОЙКИ GOOGLE ФОРМЫ ===
const FORM_ID = '1FAIpQLSeyBj1jBqBEYe0f6VUB6pIvZIrxC1BmP3U7ivlj73EHiljLOA';
const GOOGLE_FORM_URL = ['https://', 'docs.google.', 'com/forms/d/e/', FORM_ID, '/formResponse'].join('');
const ENTRY_NAME = 'entry.816947390';
const ENTRY_CITY = 'entry.77763773';
const ENTRY_LINK = 'entry.695738054';

let allCommunities = [];

const listEl = document.getElementById('communitiesList');
const searchInput = document.getElementById('searchInput');
const cityFilter = document.getElementById('cityFilter');

// 1. Загружаем список из JSON
async function loadCommunities() {
  try {
    const response = await fetch('communities.json');
    allCommunities = await response.json();
    populateCities(allCommunities);
    renderCards(allCommunities);
  } catch (error) {
    listEl.innerHTML = '<p>Не удалось загрузить список сообществ.</p>';
  }
}

// 2. Заполняем выпадающий список городов
function populateCities(data) {
  const cities = [...new Set(data.map(item => item.city))].sort();
  cities.forEach(city => {
    const option = document.createElement('option');
    option.value = city;
    option.textContent = city;
    cityFilter.appendChild(option);
  });
}

// 3. Отрисовываем карточки
function renderCards(data) {
  listEl.innerHTML = '';
  if (data.length === 0) {
    listEl.innerHTML = '<p>Ничего не найдено.</p>';
    return;
  }

  data.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div>
        <span class="city-badge">${escapeHtml(item.city)}</span>
        <h3>${escapeHtml(item.name)}</h3>
      </div>
      <a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">Перейти в Telegram</a>
    `;
    listEl.appendChild(card);
  });
}

// Фильтрация при поиске или выборе города
function filterData() {
  const query = searchInput.value.toLowerCase();
  const selectedCity = cityFilter.value;

  const filtered = allCommunities.filter(item => {
    const matchesQuery = item.name.toLowerCase().includes(query) || item.city.toLowerCase().includes(query);
    const matchesCity = selectedCity === 'all' || item.city === selectedCity;
    return matchesQuery && matchesCity;
  });

  renderCards(filtered);
}

searchInput.addEventListener('input', filterData);
cityFilter.addEventListener('change', filterData);

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// === УПРАВЛЕНИЕ МОДАЛЬНЫМ ОКНОМ ===
const modalOverlay = document.getElementById('modalOverlay');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const statusMsg = document.getElementById('formStatus');

function openModal() {
  statusMsg.textContent = '';
  modalOverlay.classList.add('active');
}

function closeModal() {
  modalOverlay.classList.remove('active');
}

openModalBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);

// Закрытие по клику на темный фон вокруг окна
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Закрытие по клавише Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
    closeModal();
  }
});

// 4. Отправка формы в Google Forms
const form = document.getElementById('addCommunityForm');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const city = document.getElementById('city').value.trim();
  const link = document.getElementById('link').value.trim();

  const formData = new FormData();
  formData.append(ENTRY_NAME, name);
  formData.append(ENTRY_CITY, city);
  formData.append(ENTRY_LINK, link);

  submitBtn.disabled = true;
  statusMsg.style.color = '#94a3b8';
  statusMsg.textContent = 'Отправка...';

  try {
    await fetch(GOOGLE_FORM_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: formData
    });

    statusMsg.style.color = '#4ade80';
    statusMsg.textContent = 'Спасибо! Заявка отправлена на модерацию.';
    form.reset();

    // Автоматически закрываем окно через 1.5 секунды
    setTimeout(closeModal, 1500);
  } catch (err) {
    statusMsg.style.color = '#f87171';
    statusMsg.textContent = 'Ошибка при отправке. Попробуйте позже.';
  } finally {
    submitBtn.disabled = false;
  }
});

// Запуск
loadCommunities();
