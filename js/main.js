/* =========================================================================
   UFIC — 헤더 / 히어로 슬라이더 / 스크롤 리빌 / 카운터
   모든 모션은 prefers-reduced-motion을 존중합니다.
   ========================================================================= */

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ------------------------- 연도 자동 표기 ------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --------------------------- 헤더 상태 --------------------------- */
  const header = document.getElementById('header');
  const hero = document.getElementById('hero');

  function syncHeader() {
    if (!header) return;
    // 히어로가 없는 페이지(reports.html)는 항상 solid
    const threshold = hero ? window.innerHeight - 120 : 40;
    const solid = window.scrollY > threshold;
    header.classList.toggle('site-header--solid', solid);
    header.classList.toggle('site-header--over', !solid && !!hero);
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* -------------------------- 모바일 메뉴 -------------------------- */
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.dataset.open === 'true';
      nav.dataset.open = String(!open);
      navToggle.setAttribute('aria-expanded', String(!open));
      // 메뉴가 열리면 배경이 흰색이므로 헤더도 solid로
      if (!open) header.classList.add('site-header--solid');
      else syncHeader();
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        nav.dataset.open = 'false';
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------ 스크롤 리빌 ------------------------
     GSAP이 있으면 stagger 리빌, 없으면 IntersectionObserver 페이드.
     둘 다 실패해도 .reveal은 CSS에서 보이도록 되어 있습니다.
  --------------------------------------------------------------- */
  function revealFallback(nodes) {
    nodes.forEach((el) => el.classList.add('is-in'));
  }

  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      io.unobserve(el);
      if (reduced || !hasGSAP) { el.classList.add('is-in'); return; }
      gsap.fromTo(el,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out',
          onStart: () => el.classList.add('is-in') });
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }) : null;

  function observe(nodes) {
    const list = Array.from(nodes || []);
    if (!io || reduced) { revealFallback(list); return; }
    list.forEach((el) => io.observe(el));

    // 안전장치: 어떤 이유로든 관찰자가 동작하지 않으면(오프스크린 렌더링,
    // 백그라운드 탭, 구형 웹뷰 등) 콘텐츠가 영영 보이지 않게 됩니다.
    // 2.5초 뒤에도 남아 있는 요소는 무조건 드러냅니다.
    setTimeout(() => {
      list.forEach((el) => {
        if (!el.classList.contains('is-in')) {
          io.unobserve(el);
          el.classList.add('is-in');
          el.style.opacity = '';
          el.style.transform = '';
        }
      });
    }, 2500);
  }
  window.UFICMotion = { observe };
  observe(document.querySelectorAll('.reveal'));

  /* --------------------------- 숫자 카운터 --------------------------- */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    if (reduced || !hasGSAP) { el.textContent = target.toLocaleString('ko-KR'); return; }

    el.textContent = '0';
    const obj = { v: 0 };
    let started = false;

    function run() {
      if (started) return;
      started = true;
      once.disconnect();
      gsap.to(obj, {
        v: target, duration: 1.6, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('ko-KR'); }
      });
    }

    const once = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) run();
    }, { threshold: 0.4 });
    once.observe(el);

    // 관찰자나 requestAnimationFrame이 멈춘 환경(백그라운드 탭, 오프스크린
    // 렌더링)에서도 '0'이 남아 있지 않도록 최종값을 그대로 씁니다.
    setTimeout(() => {
      if (started) return;
      started = true;
      once.disconnect();
      el.textContent = target.toLocaleString('ko-KR');
    }, 2500);
  });

  /* ---------------------- 히어로 배경 패럴랙스 ---------------------- */
  if (hero && hasGSAP && window.ScrollTrigger && !reduced) {
    gsap.to(hero.querySelectorAll('[data-parallax]'), {
      yPercent: 12, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.5 }
    });
  }

  /* --------------------------- 히어로 슬라이더 --------------------------- */
  const slides = hero ? Array.from(hero.querySelectorAll('.hero__slide')) : [];
  if (slides.length > 1) {
    const dots = Array.from(hero.querySelectorAll('.hero__dot'));
    const counter = document.getElementById('slideNow');
    const DURATION = 6000;
    let index = 0;
    let timer = null;
    let paused = false;

    function fillDot(i, instant) {
      const fill = dots[i]?.querySelector('.hero__dot-fill');
      if (!fill) return;
      if (hasGSAP && !reduced && !instant) {
        gsap.fromTo(fill, { width: '0%' }, { width: '100%', duration: DURATION / 1000, ease: 'none' });
      } else {
        fill.style.width = instant ? '100%' : '0%';
      }
    }
    function clearDots() {
      dots.forEach((d) => {
        const f = d.querySelector('.hero__dot-fill');
        if (hasGSAP) gsap.killTweensOf(f);
        f.style.width = '0%';
      });
    }

    function go(next) {
      index = (next + slides.length) % slides.length;

      slides.forEach((s, i) => {
        const active = i === index;
        s.dataset.active = String(active);
        s.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === index)));
      if (counter) counter.textContent = String(index + 1).padStart(2, '0');

      // 활성 슬라이드 텍스트를 순차적으로 등장시킵니다
      if (hasGSAP && !reduced) {
        const targets = slides[index].querySelectorAll('.hero__eyebrow, .hero__title, .hero__desc, .hero__actions');
        gsap.fromTo(targets,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.09, ease: 'power2.out', delay: 0.15, overwrite: true });
      }

      clearDots();
      if (!reduced && !paused) fillDot(index);
    }

    function start() {
      stop();
      if (reduced) return;               // 모션 축소 시 자동 전환 없음
      timer = setInterval(() => go(index + 1), DURATION);
    }
    function stop() { if (timer) clearInterval(timer); timer = null; }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { go(i); start(); });
    });

    // 탭이 백그라운드일 때는 돌리지 않습니다
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { paused = true; stop(); }
      else { paused = false; start(); fillDot(index); }
    });

    // 마우스가 올라가 있으면 정지 (읽는 중에 넘어가지 않도록)
    hero.addEventListener('mouseenter', () => { paused = true; stop(); });
    hero.addEventListener('mouseleave', () => { paused = false; start(); fillDot(index); });

    // 키보드 좌우 이동
    hero.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { go(index + 1); start(); }
      if (e.key === 'ArrowLeft')  { go(index - 1); start(); }
    });

    go(0);
    start();
  }

  /* --------------------- 메인 페이지 최신 보고서 --------------------- */
  const latest = document.getElementById('latestReports');
  if (latest && window.UFIC) {
    let list = [];
    UFIC.load()
      .then((data) => { list = data; UFIC.render(latest, data); })
      .catch((err) => {
        latest.innerHTML = `<p class="empty-state">보고서 목록을 불러오지 못했습니다.<br>
          <small>${UFIC.esc(err.message)}</small></p>`;
      });
    UFIC.bindCardClicks(latest, () => list);
  }
})();
