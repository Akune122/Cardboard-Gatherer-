// Intégration Firebase (Firestore + Analytics) pour Cardboard Gatherer.
// Remplace les valeurs ci-dessous par la configuration de ton application Web Firebase
// (Console Firebase -> Paramètres du projet -> Vos applications -> Config).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import { getAnalytics, isSupported, logEvent } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js';
import { addDoc, collection, getFirestore, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBv_1WxUH8EEKxrAR3oXC3Dyc2kfL-5XEA',
  authDomain: 'cardboard-gatherer.firebaseapp.com',
  projectId: 'cardboard-gatherer',
  storageBucket: 'cardboard-gatherer.firebasestorage.app',
  messagingSenderId: '628654150474',
  appId: '1:628654150474:web:5cf8f3211819d94169a7b3',
  measurementId: 'G-L1J7L9VB1V'
};

const isConfigured = Boolean(
  FIREBASE_CONFIG.apiKey &&
  !FIREBASE_CONFIG.apiKey.includes('A_REMPLACER') &&
  FIREBASE_CONFIG.projectId &&
  !FIREBASE_CONFIG.projectId.includes('A_REMPLACER')
);

const clean = (value, max = 80) => String(value || '').trim().slice(0, max);

// Récupère les paramètres UTM (?utm_source=discord&utm_medium=post&utm_campaign=lancement)
// et les conserve pour toute la session.
function getAttribution() {
  const KEY = 'cg_attribution';
  const params = new URLSearchParams(location.search);
  const fromUrl = params.get('utm_source');

  if (fromUrl) {
    const attr = {
      source: clean(fromUrl.toLowerCase()),
      medium: clean((params.get('utm_medium') || '').toLowerCase()),
      campaign: clean((params.get('utm_campaign') || '').toLowerCase()),
      referrer: clean(document.referrer, 160)
    };
    try { sessionStorage.setItem(KEY, JSON.stringify(attr)); } catch {}
    return attr;
  }

  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch {}

  let source = 'direct';
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== location.hostname) source = clean(host.toLowerCase());
    } catch {}
  }

  const attr = { source, medium: '', campaign: '', referrer: clean(document.referrer, 160) };
  try { sessionStorage.setItem(KEY, JSON.stringify(attr)); } catch {}
  return attr;
}

const attribution = getAttribution();
const sessionState = { usedDemo: false, lastBooster: '' };
let db = null;
let analytics = null;

async function init() {
  if (!isConfigured) return;
  try {
    const app = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);

    // Firebase Analytics (peut être bloqué par certains bloqueurs de pub : on ne bloque pas Firestore)
    if (FIREBASE_CONFIG.measurementId && !FIREBASE_CONFIG.measurementId.includes('A_REMPLACER')) {
      try {
        if (await isSupported()) analytics = getAnalytics(app);
      } catch {}
    }

    // Comptabilise 1 visite par session dans Firestore (fiable même avec un bloqueur de pub).
    // Ignoré en ouverture locale file:// pour ne pas fausser les statistiques.
    const VISIT_KEY = 'cg_visit_logged';
    if (location.protocol !== 'file:' && !sessionStorage.getItem(VISIT_KEY)) {
      sessionStorage.setItem(VISIT_KEY, '1');
      addDoc(collection(db, 'visits'), {
        visitedAt: serverTimestamp(),
        source: attribution.source,
        medium: attribution.medium,
        campaign: attribution.campaign,
        referrer: attribution.referrer
      }).catch(() => {
        try { sessionStorage.removeItem(VISIT_KEY); } catch {}
      });
    }
  } catch (err) {
    console.warn('[Cardboard Gatherer] Initialisation Firebase impossible :', err);
  }
}

const ready = init();

function track(eventName, params = {}) {
  if (eventName === 'scan_demo_click') sessionState.usedDemo = true;
  if (eventName === 'booster_select' && params.booster) sessionState.lastBooster = clean(params.booster, 32);

  if (!analytics) return;
  try {
    logEvent(analytics, eventName, { ...params, utm_source: attribution.source });
  } catch {}
}

async function registerEmail(rawEmail) {
  await ready;
  if (!isConfigured || !db) return { ok: false, reason: 'unconfigured' };

  const email = clean(rawEmail, 160).toLowerCase();
  const STORAGE_KEY = 'cg_waitlist_emails';
  let known = [];
  try { known = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch {}
  if (known.includes(email)) return { ok: true, duplicate: true };

  await addDoc(collection(db, 'waitlist'), {
    email,
    createdAt: serverTimestamp(),
    source: attribution.source,
    medium: attribution.medium,
    campaign: attribution.campaign,
    referrer: attribution.referrer,
    usedDemo: sessionState.usedDemo,
    lastBooster: sessionState.lastBooster
  });

  try {
    known.push(email);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(known.slice(-10)));
  } catch {}

  track('waitlist_signup', {
    used_demo: sessionState.usedDemo,
    last_booster: sessionState.lastBooster || 'none'
  });

  return { ok: true, duplicate: false };
}

window.cgTrack = track;
window.cgFirebase = { isConfigured, ready, registerEmail, track };
