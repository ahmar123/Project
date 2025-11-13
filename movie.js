const API_KEY = '2485ad89';
const BASE_URL = 'https://www.omdbapi.com/';

const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');

function setStatus(text, isError = false) {
  statusEl.textContent = text || '';
  statusEl.style.color = isError ? '#f87171' : '#9ca3af';
}

function showResults() { resultsEl.classList.remove('hidden'); }
function hideResults() { resultsEl.classList.add('hidden'); }

function posterOrPlaceholder(url) {
  if (!url || url === 'N/A') return 'https://via.placeholder.com/600x900.png?text=No+Poster';
  return url;
}

async function fetchJSON(params) {
  const url = new URL(BASE_URL);
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v); });
  url.searchParams.set('apikey', API_KEY);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (data.Response === 'False') throw new Error(data.Error || 'Unknown API error');
  return data;
}

function renderDetails(d) {
  resultsEl.innerHTML = `
    <article class="card details">
      <img src="${posterOrPlaceholder(d.Poster)}" alt="${d.Title || ''}" />
      <div class="body">
        <div class="meta">
          <span class="badge">${d.Type || 'N/A'}</span>
          <span>${d.Year || ''}</span>
          <span>Rated: ${d.Rated || 'N/A'}</span>
          <span>${d.Runtime || ''}</span>
        </div>
        <h2>${d.Title || ''}</h2>
        <p>${d.Plot || ''}</p>
        <div class="grid">
          <div class="muted">Genre</div><div>${d.Genre || ''}</div>
          <div class="muted">Director</div><div>${d.Director || ''}</div>
          <div class="muted">Writer</div><div>${d.Writer || ''}</div>
          <div class="muted">Actors</div><div>${d.Actors || ''}</div>
          <div class="muted">Language</div><div>${d.Language || ''}</div>
          <div class="muted">Country</div><div>${d.Country || ''}</div>
          <div class="muted">Awards</div><div>${d.Awards || ''}</div>
          <div class="muted">BoxOffice</div><div>${d.BoxOffice || ''}</div>
          <div class="muted">Ratings</div><div>${Array.isArray(d.Ratings) ? d.Ratings.map(r => `${r.Source}: ${r.Value}`).join(' • ') : ''}</div>
        </div>
      </div>
    </article>
  `;
  showResults();
}

async function loadDetailsById(id) {
  setStatus('Loading details...');
  hideResults();
  try {
    const data = await fetchJSON({ i: id, plot: 'full' });
    renderDetails(data);
    setStatus(`${data.Title || 'Details'} loaded`);
  } catch (e) {
    setStatus(e.message, true);
  }
}

function getQueryParam(key) {
  const url = new URL(window.location.href);
  return url.searchParams.get(key);
}

window.addEventListener('DOMContentLoaded', () => {
  const id = getQueryParam('id');
  if (!id) {
    setStatus('Missing movie id in URL (e.g., movie.html?id=tt3896198)', true);
    return;
  }
  loadDetailsById(id);
});
