/* =========================================================================
   UFIC — 보고서 데이터 로딩 / 카드 렌더링 / PDF 뷰어
   data/reports.json 하나만 고치면 목록이 갱신됩니다.
   ========================================================================= */

const UFIC = (() => {
  const DATA_URL = 'data/reports.json';
  let cache = null;

  /** reports.json을 한 번만 읽어 캐시합니다. */
  async function load() {
    if (cache) return cache;
    const res = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`reports.json을 불러오지 못했습니다 (HTTP ${res.status})`);
    const json = await res.json();
    cache = (json.reports || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return cache;
  }

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const fmtDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${y}.${m}.${d}`;
  };

  /** 상승여력 부호에 따라 색을 바꿉니다 (색만으로 의미를 전달하지 않도록 부호도 함께 표기). */
  function upsideClass(v) {
    if (!v) return '';
    if (String(v).trim().startsWith('-')) return ' figure__value--down';
    return ' figure__value--up';
  }

  function cardHTML(r) {
    return `
      <button class="report-card reveal" type="button"
              data-report-id="${esc(r.id)}"
              aria-label="${esc(r.company)} 보고서 열기: ${esc(r.title)}">
        <div class="report-card__cover">
          <span class="report-card__pick">YOU PICK, UFIC</span>
          <div>
            <p class="report-card__company">${esc(r.company)}</p>
            <p class="report-card__ticker">(${esc(r.ticker)})</p>
          </div>
          <span class="report-card__opinion" data-op="${esc(r.opinion)}">${esc(r.opinion)}</span>
        </div>
        <div class="report-card__body">
          <div class="report-card__meta">
            <span class="tag">${esc(r.sector)}</span>
            <span class="tag">${esc(r.cohort)}</span>
            <span style="margin-left:auto; align-self:center;">${esc(fmtDate(r.date))}</span>
          </div>
          <h3 class="report-card__title">${esc(r.title)}</h3>
          <div class="report-card__figures">
            <div>
              <p class="figure__label">목표주가</p>
              <p class="figure__value">${esc(r.targetPrice)}</p>
            </div>
            <div>
              <p class="figure__label">현재주가</p>
              <p class="figure__value">${esc(r.currentPrice)}</p>
            </div>
            <div>
              <p class="figure__label">상승여력</p>
              <p class="figure__value${upsideClass(r.upside)}">${esc(r.upside)}</p>
            </div>
          </div>
        </div>
      </button>`;
  }

  /** 컨테이너에 카드를 그립니다. data-limit이 있으면 그 개수만. */
  function render(container, list) {
    if (!container) return;
    const limit = parseInt(container.dataset.limit || '0', 10);
    const items = limit > 0 ? list.slice(0, limit) : list;

    if (!items.length) {
      container.innerHTML = `<p class="empty-state">조건에 맞는 보고서가 없습니다.</p>`;
      return;
    }
    container.innerHTML = items.map(cardHTML).join('');
    // 새로 그린 카드에도 등장 애니메이션을 적용
    if (window.UFICMotion?.observe) window.UFICMotion.observe(container.querySelectorAll('.reveal'));
  }

  /* ----------------------------- PDF 뷰어 ----------------------------- */

  let viewerEl = null;
  let lastFocused = null;

  function ensureViewer() {
    if (viewerEl) return viewerEl;
    viewerEl = document.createElement('div');
    viewerEl.className = 'viewer';
    viewerEl.hidden = true;
    viewerEl.setAttribute('role', 'dialog');
    viewerEl.setAttribute('aria-modal', 'true');
    viewerEl.setAttribute('aria-label', '보고서 뷰어');
    viewerEl.innerHTML = `
      <div class="viewer__bar">
        <div style="min-width:0;">
          <p class="viewer__title" data-role="title"></p>
          <p class="viewer__sub" data-role="sub"></p>
        </div>
        <div class="viewer__actions">
          <a class="viewer__btn" data-role="download" download>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>
            </svg>
            <span>다운로드</span>
          </a>
          <button class="viewer__btn" data-role="close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19"/>
            </svg>
            <span>닫기</span>
          </button>
        </div>
      </div>
      <iframe class="viewer__frame" data-role="frame" title="PDF 보고서"></iframe>
      <div class="viewer__mobile-note" data-role="mobileNote">
        <p>모바일 브라우저에서는 PDF를 새 탭에서 여는 편이 훨씬 잘 보입니다.</p>
        <a class="btn btn--accent" data-role="mobileOpen" target="_blank" rel="noopener">새 탭에서 보고서 열기</a>
      </div>`;
    document.body.appendChild(viewerEl);

    viewerEl.querySelector('[data-role="close"]').addEventListener('click', close);
    viewerEl.addEventListener('click', (e) => { if (e.target === viewerEl) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !viewerEl.hidden) close();
    });
    return viewerEl;
  }

  const isMobile = () => window.matchMedia('(max-width: 820px)').matches
    || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  function open(report) {
    const v = ensureViewer();
    lastFocused = document.activeElement;

    v.querySelector('[data-role="title"]').textContent = `${report.company} — ${report.title}`;
    v.querySelector('[data-role="sub"]').textContent =
      `${report.cohort} · ${fmtDate(report.date)} · ${(report.authors || []).join(', ')}`;

    const dl = v.querySelector('[data-role="download"]');
    dl.href = report.file;
    dl.setAttribute('download', '');

    const frame = v.querySelector('[data-role="frame"]');
    const note = v.querySelector('[data-role="mobileNote"]');

    if (isMobile()) {
      frame.style.display = 'none';
      frame.removeAttribute('src');
      note.style.display = 'flex';
      v.querySelector('[data-role="mobileOpen"]').href = report.file;
    } else {
      note.style.display = 'none';
      frame.style.display = 'block';
      frame.src = `${report.file}#view=FitH`;
    }

    v.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => { v.dataset.open = 'true'; });
    v.querySelector('[data-role="close"]').focus();
  }

  function close() {
    if (!viewerEl) return;
    viewerEl.dataset.open = 'false';
    document.body.style.overflow = '';
    setTimeout(() => {
      viewerEl.hidden = true;
      viewerEl.querySelector('[data-role="frame"]').removeAttribute('src'); // 메모리 해제
    }, 260);
    lastFocused?.focus();
  }

  /** 카드 클릭을 위임 처리합니다. */
  function bindCardClicks(root, getList) {
    root.addEventListener('click', (e) => {
      const card = e.target.closest('[data-report-id]');
      if (!card) return;
      const report = getList().find((r) => r.id === card.dataset.reportId);
      if (report) open(report);
    });
  }

  return { load, render, open, close, bindCardClicks, fmtDate, esc };
})();

// 최상위 const는 window의 프로퍼티가 되지 않으므로 명시적으로 노출합니다.
window.UFIC = UFIC;
