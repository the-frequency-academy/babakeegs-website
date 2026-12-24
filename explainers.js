/* 60-second explainer videos from Keegan.
   To add one, put the video next to its key:
   - a YouTube video or Short ID, e.g. "dQw4w9WgXcQ"
   - or a file on the site, e.g. "/vid/explain-breathwork.mp4"
   Cards with an empty value show nothing. */
const EXPLAINERS = {
  "start": "",
  "reiki-immersion": "",
  "plant-medicine": "",
  "sound-ceremony": "",
  "breathwork": "",
  "scalar-rife": "",
  "retreats": "",
  "trainings": "",
  "aura-oils": "",
  "dragons-den": "",
  "remote-reiki": "",
  "virtual-breathwork": "",
  "live-ceremony": "",
  "reiki-training": "",
  "mentorship": "",
  "integration": "",
  "custom-recording": "",
  "device-consult": "",
  "courses": ""
};

(function () {
  function open(src) {
    const box = document.createElement('div');
    box.className = 'xp-modal';
    const isFile = src.startsWith('/') || src.startsWith('http');
    box.innerHTML = '<div class="xp-in"><button class="xp-close" aria-label="Close">✕</button>' +
      (isFile
        ? '<video src="' + src + '" controls autoplay playsinline></video>'
        : '<iframe src="https://www.youtube-nocookie.com/embed/' + src + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Keegan explains"></iframe>') +
      '</div>';
    const close = () => box.remove();
    box.addEventListener('click', e => { if (e.target === box || e.target.classList.contains('xp-close')) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    document.body.appendChild(box);
  }
  document.querySelectorAll('[data-x]').forEach(el => {
    const src = (EXPLAINERS[el.dataset.x] || '').trim();
    if (!src) return;
    const b = document.createElement('button');
    b.className = 'xp-btn';
    b.type = 'button';
    b.innerHTML = '<span>▶</span> Keegan explains it · 60 sec';
    b.addEventListener('click', () => open(src));
    const h = el.querySelector('h3, h2');
    if (h) h.before(b); else el.prepend(b);
  });
})();
