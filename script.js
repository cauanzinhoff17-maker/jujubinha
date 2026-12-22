(() => {
  'use strict';

  // Data de início do relacionamento: 03/11/2026.
  const start = new Date('2026-11-03T00:00:00-03:00');
  const $ = (id) => document.getElementById(id);

  function calendarDifference(from, to) {
    if (to < from) return { years: 0, months: 0, days: 0 };
    let years = to.getFullYear() - from.getFullYear();
    let months = to.getMonth() - from.getMonth();
    let days = to.getDate() - from.getDate();
    if (days < 0) {
      months -= 1;
      const daysInPreviousMonth = new Date(to.getFullYear(), to.getMonth(), 0).getDate();
      days += daysInPreviousMonth;
    }
    if (months < 0) { years -= 1; months += 12; }
    return { years, months, days };
  }

  function updateCounter() {
    const now = new Date();
    const diff = calendarDifference(start, now);
    const elapsed = Math.max(0, now.getTime() - start.getTime());
    const totalSeconds = Math.floor(elapsed / 1000);
    const hours = Math.floor(totalSeconds / 3600) % 24;
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const seconds = totalSeconds % 60;
    if ($('years')) $('years').textContent = diff.years;
    if ($('months')) $('months').textContent = diff.months;
    if ($('days')) $('days').textContent = diff.days;
    if ($('clock')) $('clock').textContent = [hours, minutes, seconds].map(n => String(n).padStart(2, '0')).join(':');
  }
  updateCounter();
  window.setInterval(updateCounter, 1000);

  // Fotos locais: se algum arquivo for removido por engano, a página mostra
  // um aviso elegante em vez de deixar um espaço quebrado.
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.classList.add('image-missing');
      const fallback = document.createElement('span');
      fallback.className = 'image-fallback';
      fallback.textContent = 'Nossa lembrança 💜';
      img.insertAdjacentElement('afterend', fallback);
    }, { once: true });
  });

  // Música: o iPhone exige uma interação explícita antes de iniciar o áudio.
  const playerFrame = $('youtubeMusic');
  const toggle = $('audioToggle');
  let playing = false;
  function youtubeCommand(command) {
    if (!playerFrame || !playerFrame.contentWindow) return;
    playerFrame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: command, args: [] }), '*');
  }
  function setAudio() {
    playing = !playing;
    youtubeCommand(playing ? 'playVideo' : 'pauseVideo');
    if (toggle) {
      toggle.textContent = playing ? 'Ⅱ' : '♫';
      toggle.setAttribute('aria-label', playing ? 'Pausar música' : 'Ativar música');
      toggle.setAttribute('title', playing ? 'Pausar música' : 'Ativar música');
    }
  }
  if (toggle) toggle.addEventListener('click', setAudio);

  // Revelação suave das cenas conforme a rolagem, sem esconder conteúdo
  // quando IntersectionObserver não estiver disponível.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll('.scene').forEach(scene => observer.observe(scene));
  } else {
    document.querySelectorAll('.scene').forEach(scene => scene.classList.add('in-view'));
  }
})();
