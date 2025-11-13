const API_KEY = '2485ad89';
const BASE_URL = 'https://www.omdbapi.com/';

const titleInput = document.getElementById('titleInput');
const yearInput = document.getElementById('yearInput');
const searchBtn = document.getElementById('searchBtn');
const sampleBtn = document.getElementById('sampleBtn');
const pkOnly = document.getElementById('pkOnly');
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

function renderList(items) {
  if (!items || !items.length) {
    resultsEl.innerHTML = '';
    hideResults();
    setStatus('No results.');
    return;
  }
  const html = items.map(item => {
    const href = item.imdbID ? `movie.html?id=${item.imdbID}` : '#';
    return `
      <article class="card">
        <a href="${href}">
          <img src="${posterOrPlaceholder(item.Poster)}" alt="${item.Title || ''}" />
        </a>
        <div class="body">
          <div class="meta">
            <span class="badge">${item.Type || 'N/A'}</span>
            <span>${item.Year || ''}</span>
          </div>
          <h3><a class="link" href="${href}">${item.Title || ''}</a></h3>
        </div>
      </article>
    `;
  }).join('');
  resultsEl.innerHTML = html;
  showResults();
}

function renderDetails(d) {
  const imdb = d.imdbID ? `https://www.imdb.com/title/${d.imdbID}/` : '#';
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

async function searchByTitle(title, year) {
  setStatus('Searching...');
  hideResults();
  try {
    const data = await fetchJSON({ s: title, y: year });
    const items = data.Search || [];
    if (pkOnly && pkOnly.checked) {
      setStatus('Filtering Pakistani titles...');
      const settled = await Promise.allSettled(items.map(it => fetchJSON({ i: it.imdbID })));
      const detailed = settled.filter(s => s.status === 'fulfilled').map(s => s.value);
      const filtered = detailed.filter(d => (d.Country || '').toLowerCase().includes('pakistan'));
      renderList(filtered);
      setStatus(`Showing ${filtered.length} Pakistani of ${items.length} results`);
    } else {
      renderList(items);
      setStatus(`Found ${data.totalResults || items.length || 0} results`);
    }
  } catch (e) {
    setStatus(e.message, true);
    hideResults();
  }
}

function loadSample() {
  window.location.href = 'movie.html?id=tt3896198';
}

searchBtn.addEventListener('click', () => {
  const title = titleInput.value.trim();
  const year = yearInput.value.trim();
  if (!title) { setStatus('Enter a title to search.', true); return; }
  searchByTitle(title, year);
});

sampleBtn.addEventListener('click', loadSample);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

window.addEventListener('DOMContentLoaded', () => {
  setStatus('Search for a title or click "Load Sample".');
});
