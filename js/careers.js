/* =========================================================================
   UFIC — CAREER 섹션 (출신 부원 재직 기업)
   data/careers.json 을 읽어 무한 스크롤 워드마크 띠를 그립니다.
   ========================================================================= */

(async () => {
  const root = document.getElementById('careerMarquee');
  if (!root) return;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  let data;
  try {
    const res = await fetch('data/careers.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    root.innerHTML = `<p class="empty-state">기업 목록을 불러오지 못했습니다. <small>${esc(err.message)}</small></p>`;
    return;
  }

  const firms = data.firms || [];
  if (!firms.length) {
    root.innerHTML = `<p class="empty-state">등록된 기업이 없습니다.</p>`;
    return;
  }

  // 두 줄로 나눠 서로 반대 방향으로 흐르게 합니다
  const mid = Math.ceil(firms.length / 2);
  const rows = [firms.slice(0, mid), firms.slice(mid)];

  const cell = (f) => `
    <span class="wordmark" title="${esc(f.type || '')}">
      <span class="wordmark__name">${esc(f.name)}</span>
    </span>`;

  // 끊김 없이 이어지도록 같은 줄을 두 번 이어 붙입니다
  const rowHTML = (items, dir) => `
    <div class="marquee__row" data-dir="${dir}">
      <div class="marquee__track">
        ${items.map(cell).join('')}${items.map(cell).join('')}
      </div>
    </div>`;

  const banner = data.unverified ? `
    <p class="marquee__notice" role="note">
      <strong>확인 필요</strong> — 아래 목록은 디자인 확인용 예시입니다.
      <code>data/careers.json</code> 을 실제 명단으로 교체하고
      <code>"unverified": false</code> 로 바꾸면 이 안내가 사라집니다.
    </p>` : '';

  root.innerHTML = banner + rows.map((r, i) => rowHTML(r, i === 0 ? 'left' : 'right')).join('');

  if (window.UFICMotion?.observe) {
    window.UFICMotion.observe(root.querySelectorAll('.reveal'));
  }
})();
