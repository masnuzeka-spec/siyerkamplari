import { applyPreferences, getState, markIntroSeen } from './storage.js';
import { openIntroModal, renderBottomNav, renderHeader } from './layout.js';
import { renderHome } from './home.js';
import { renderEpisodeDetail, renderEpisodesList } from './episodes.js';
import { renderReadingPlan } from './reading.js';
import { renderQuizHub } from './quiz.js';
import { renderGame } from './game.js';
import { renderFavorites } from './favorites.js';

let currentRoute = 'home';

function navigate(route, params = {}) {
  currentRoute = route;
  const main = document.getElementById('app-main');
  if (!main) return;

  window.scrollTo({ top: 0, behavior: 'instant' });
  renderBottomNav(route, navigate);

  switch (route) {
    case 'episodes':
      renderEpisodesList(main, navigate);
      break;
    case 'episode':
      renderEpisodeDetail(main, params.day || 1, navigate);
      break;
    case 'reading':
      renderReadingPlan(main, navigate);
      break;
    case 'quiz':
      renderQuizHub(main, navigate, params.day || null, params.tab || null);
      break;
    case 'game':
      renderGame(main, navigate);
      break;
    case 'favorites':
      renderFavorites(main, navigate);
      break;
    case 'home':
    default:
      renderHome(main, navigate);
      break;
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./service-worker.js?v=2.0').catch(() => {});
  }
}

function boot() {
  applyPreferences();
  renderHeader(navigate);
  navigate('home');
  registerServiceWorker();

  if (!getState().introSeen) {
    setTimeout(() => {
      openIntroModal(() => markIntroSeen());
      markIntroSeen();
    }, 260);
  }
}

document.addEventListener('DOMContentLoaded', boot);
