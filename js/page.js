// Contenu et interactions de la page (hors 3D).

{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const eur = n => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

  const topbar = $('topbar');
  if (topbar) {
    const onScroll = () => topbar.classList.toggle('stuck', scrollY > 24);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* Problèmes des collectionneurs et réponse de l'app */
  $('pains').innerHTML = [
    ['Tout noter à la main, ça décourage', "Entre le nom, le numéro et l'extension, chaque carte prend du temps. On commence un tableau, on fait des erreurs, puis on abandonne.", 'Une photo suffit', "L'app reconnaît la carte et l'ajoute à ton inventaire. Tu n'as rien à taper."],
    ['On ne sait pas ce que valent ses cartes', "Les prix bougent tout le temps et il faut les chercher carte par carte. Résultat, on vend trop bas ou on rate le bon moment.", 'La cote toujours à jour', "Tu vois la valeur de chaque carte et de toute ta collection, avec une alerte quand un prix bouge."],
    ["On rachète des cartes qu'on a déjà", "Rééditions, illustrations différentes, classeurs restés à la maison : devant un vendeur, difficile d'être sûr de ce qu'on possède.", 'Une alerte avant le doublon', "L'app te dit si tu as déjà la carte, ou s'il s'agit d'une autre version."]
  ].map(([pain, why, fix, txt]) => `<div class="row"><h3>${pain}</h3><p>${why}</p><p class="fix"><b>${fix}</b>${txt}</p></div>`).join('');

  /* Démo : cartes inventées. n = numéro dans l'extension de 12 cartes */
  const fox = { n: 4, name: 'Renard-lanterne', eur: 12.5, c: '#ff8a3d', art: '<path fill="#fff3d6" d="M14 12l8 10h16l8-10 3 22-19 16-19-16z"/><circle cx="24" cy="31" r="2.5"/><circle cx="36" cy="31" r="2.5"/><path d="M27 41h6l-3 4z"/>' };
  const cards = [
    { n: 1, name: "Lame d'aube", eur: 3.2, c: '#ffc9d6', art: '<circle cx="30" cy="34" r="17" fill="#ff5470"/><path fill="#fff" d="M30 6l5 30h-10z"/><path d="M19 36h22v4H19zM28 40h4v12h-4z"/>' },
    fox,
    { n: 5, name: 'Golem de craie', eur: 0.8, c: '#b9c4d6', art: '<path fill="#fff" d="M20 10h20v14H20zM12 26h36v16H12zM16 44h11v10H16zM33 44h11v10H33z"/><path d="M24 15h4v4h-4zM32 15h4v4h-4z"/>' },
    { n: 7, name: 'Grande marée', eur: 6.9, c: '#7fd6f2', art: '<path fill="#1464b4" d="M4 54V36C10 14 34 8 46 22c-10-2-16 4-13 12 4 8 14 8 23 4v16z"/><circle cx="48" cy="12" r="5" fill="#fff"/>' },
    { n: 8, name: 'Oracle de sel', eur: 24, c: '#c9b6ff', art: '<path fill="#fff" d="M5 31q25-28 50 0-25 28-50 0z"/><circle cx="30" cy="31" r="11" fill="#5a35c8"/><circle cx="30" cy="31" r="5"/>' },
    { n: 10, name: 'Titan moussu', eur: 1.5, c: '#a9dd8c', art: '<path fill="#2c7a43" d="M4 54l17-38 11 20 8-12 16 30z"/><path fill="#fff" d="M21 16l6 11-6 4-6-2z"/>' },
    { ...fox, dup: true },
    { n: 11, name: "Nuée d'encre", eur: 4.1, c: '#f4e7a1', art: '<circle cx="22" cy="24" r="12"/><circle cx="39" cy="20" r="8"/><circle cx="38" cy="38" r="13"/><circle cx="17" cy="43" r="6"/><circle cx="35" cy="35" r="3" fill="#fff"/><circle cx="43" cy="35" r="3" fill="#fff"/>' }
  ];
  const tilt = [-3, 2, -1.5, 4, 2.5, -4, 3, -2];
  $('mat').insertAdjacentHTML('beforeend', cards.map((c, i) => `<div class="tc" style="--r:${tilt[i]}deg"><svg viewBox="0 0 76 106" role="img" aria-label="${c.name}"><path fill="#fff" d="M0 0h76v106H0z"/><path fill="${c.c}" d="M4 4h68v98H4z"/><path fill="#fff" fill-opacity=".45" d="M8 18h60v60H8z"/><svg x="8" y="18" width="60" height="60" viewBox="0 0 60 60" fill="#15131c">${c.art}</svg><text x="8" y="14" font-size="7.4" font-weight="700" font-family="Figtree,sans-serif" fill="#15131c">${c.name}</text><path fill="#15131c" fill-opacity=".55" d="M8 84h56v2.5H8zM8 90h44v2.5H8z"/></svg></div>`).join(''));
  const uniq = cards.filter(c => !c.dup);
  $('list').innerHTML = uniq.map(c => `<li data-n="${c.n}"><span>${c.name}<small></small></span><b></b></li>`).join('');
  const tiles = [...document.querySelectorAll('.tc')];

  function show(seen) {
    let total = 0;
    cards.forEach((c, i) => {
      if (seen.has(i)) total += c.eur;
      tiles[i].className = 'tc' + (seen.has(i) ? ' ok' + (c.dup ? ' dup' : '') : '');
    });
    for (const li of $('list').children) {
      const got = cards.filter((c, i) => c.n == li.dataset.n && seen.has(i));
      li.classList.toggle('off', !got.length);
      li.querySelector('small').textContent = got.length > 1 ? '×' + got.length : '';
      li.querySelector('b').textContent = eur(got.reduce((s, c) => s + c.eur, 0));
    }
    const have = new Set([...seen].map(i => cards[i].n));
    $('total').textContent = eur(total);
    $('alert').classList.toggle('off', !(seen.has(1) && seen.has(6)));
    $('prog').textContent = `Extension Aurore : ${have.size} cartes sur 12, ${12 - have.size} manquantes`;
    $('slots').innerHTML = [...Array(12)].map((_, i) => `<i class="${have.has(i + 1) ? 'on' : ''}"></i>`).join('');
  }
  show(new Set(cards.keys()));

  $('scan').onclick = () => {
    window.cgTrack?.('scan_demo_click');
    if (calm) return show(new Set(cards.keys()));
    const btn = $('scan'), mat = $('mat'), beam = mat.querySelector('.beam'), w = mat.clientWidth, T = 2600;
    const seen = new Set(), t0 = performance.now();
    const mid = tiles.map(t => t.offsetLeft + t.offsetWidth * .6);
    btn.disabled = true; btn.textContent = 'Scan en cours'; show(seen);
    const step = now => {
      const x = Math.min(1, (now - t0) / T) * w;
      beam.style.opacity = 1; beam.style.transform = `translateX(${x}px)`;
      const before = seen.size;
      mid.forEach((m, i) => { if (x >= m) seen.add(i); });
      if (seen.size > before) show(seen);
      if (x < w) return requestAnimationFrame(step);
      beam.style.opacity = 0; btn.disabled = false; btn.textContent = 'Relancer le scan';
    };
    requestAnimationFrame(step);
  };

  document.querySelectorAll('[data-track]').forEach(el => {
    el.addEventListener('click', () => {
      window.cgTrack?.('cta_click', { target: el.dataset.track });
      if (el.getAttribute('href') === '#liste') {
        setTimeout(() => $('mail')?.focus({ preventScroll: true }), 450);
      }
    });
  });

  const waitForFirebase = (timeoutMs = 5000) => new Promise(resolve => {
    if (window.cgFirebase) return resolve(window.cgFirebase);
    const t0 = Date.now();
    const timer = setInterval(() => {
      if (window.cgFirebase || Date.now() - t0 >= timeoutMs) {
        clearInterval(timer);
        resolve(window.cgFirebase || null);
      }
    }, 100);
  });

  $('form').onsubmit = async e => {
    e.preventDefault();
    const mail = $('mail'), msg = $('msg'), submit = e.target.querySelector('button[type="submit"]');
    if (!mail.checkValidity()) { msg.textContent = 'Vérifie ton adresse, par exemple toi@exemple.fr.'; mail.focus(); return; }

    submit.disabled = true;
    msg.textContent = 'Envoi en cours…';
    try {
      const fb = await waitForFirebase();
      if (!fb || !fb.isConfigured) throw new Error('firebase_unavailable');
      const res = await fb.registerEmail(mail.value);
      if (!res.ok) throw new Error(res.reason || 'error');
      msg.textContent = res.duplicate
        ? "Cette adresse est déjà inscrite pour la bêta-test."
        : "C'est réservé ! Tu recevras ton lien d'invitation dès l'ouverture de la bêta.";
      e.target.reset();
    } catch (err) {
      console.error('[Cardboard Gatherer] Erreur inscription :', err);
      msg.textContent = "L'envoi a échoué. Réessaie dans un instant.";
    } finally {
      submit.disabled = false;
    }
  };
}
