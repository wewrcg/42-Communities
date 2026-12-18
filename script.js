// === НАСТРОЙКИ TELEGRAM БОТА ===
// Вставь сюда данные своего бота (как их получить — расскажу следующим шагом)
const BOT_TOKEN = '9019277920:AAGH7_Yu1yWqCu9uIM-PaBrAVkjTDin68eI';
const CHAT_ID = '1850881750';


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

// Защита от вставки вредоносного кода
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 4. Отправка формы в Telegram
// 4. Отправка формы в Telegram
const form = document.getElementById('addCommunityForm');
const statusMsg = document.getElementById('formStatus');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const city = document.getElementById('city').value.trim();
  const link = document.getElementById('link').value.trim();

  // Экранируем спецсимволы (<, >, &), чтобы HTML-разметка Telegram не ломалась
  const safeName = escapeHtml(name);
  const safeCity = escapeHtml(city);
  const safeLink = escapeHtml(link);
  const jsonSnippet = escapeHtml(JSON.stringify({ name, city, link }, null, 2));

  const message = `🔔 <b>Новая заявка на сайт!</b>\n\n<b>Название:</b> ${safeName}\n<b>Город:</b> ${safeCity}\n<b>Ссылка:</b> ${safeLink}\n\n📋 <b>Готовый кусок для JSON:</b>\n<pre>${jsonSnippet}</pre>`;

  submitBtn.disabled = true;
  statusMsg.style.color = '#64748b';
  statusMsg.textContent = 'Отправка...';

  try {
    const tgDomain = ['https://', 'api.', 'telegram.', 'org/bot'].join('');
    const res = await fetch(tgDomain + BOT_TOKEN + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });

    const data = await res.json();

    if (res.ok && data.ok) {
      statusMsg.style.color = 'green';
      statusMsg.textContent = 'Спасибо! Заявка отправлена на модерацию.';
      form.reset();
    } else {
      throw new Error(data.description || 'Ошибка Telegram API');
    }
  } catch (err) {
    statusMsg.style.color = 'red';
    statusMsg.textContent = 'Ошибка: ' + err.message;
  } finally {
    submitBtn.disabled = false;
  }
});

// Запуск
loadCommunities();
