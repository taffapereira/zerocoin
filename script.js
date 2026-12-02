const menuBtn = document.getElementById('mobileMenuBtn');
const mobileNav = document.getElementById('mobileNav');

if (menuBtn && mobileNav) {
  menuBtn.addEventListener('click', () => {
    const isOpen = !mobileNav.hidden;
    mobileNav.hidden = isOpen;
    menuBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

function escapeHtml(text) {
  return String(text || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderArticles(articles, selectedCategory) {
  const grid = document.getElementById('articlesGrid');
  if (!grid) return;

  const filtered = selectedCategory === 'Todas'
    ? articles
    : articles.filter((item) => item.category === selectedCategory);

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-radar">
        <p>Nenhuma edição publicada nesta editoria ainda.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map((item) => {
    const catClass = item.category === 'Brasil no Mundo' ? 'cat-badge cat-brasil-mundo' : 'cat-badge';
    return `
      <a href="${escapeHtml(item.url)}" class="article-card">
        <div class="article-thumb">
          <img src="${escapeHtml(item.cover_image)}" alt="${escapeHtml(item.title)}" loading="lazy">
        </div>
        <div class="article-body">
          <div class="article-meta">
            <span class="${catClass}">${escapeHtml(item.category)}</span>
            <span class="date-chip mono">${escapeHtml(item.date_br)}</span>
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.subtitle)}</p>
          <span class="article-read-link">Ler matéria completa →</span>
        </div>
      </a>
    `;
  }).join('');
}

async function initRadarFilters() {
  const filterBar = document.getElementById('filterBar');
  const grid = document.getElementById('articlesGrid');
  if (!filterBar || !grid) return;

  let articles = [];
  try {
    const res = await fetch('data/articles.json', { cache: 'no-store' });
    if (res.ok) {
      const payload = await res.json();
      if (Array.isArray(payload.articles)) {
        articles = payload.articles;
      }
    }
  } catch {
    return;
  }

  if (!articles.length) return;

  filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBar.querySelectorAll('.filter-btn').forEach((other) => {
        other.classList.remove('active');
        other.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      renderArticles(articles, btn.dataset.category || 'Todas');
    });
  });
}

initRadarFilters();
