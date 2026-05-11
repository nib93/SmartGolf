const STORAGE_KEYS = {
  user: 'golfUser',
  rounds: 'golfRounds',
  registeredUser: 'registeredUser'
};
const THEME_KEY = 'golfTheme';

function getStoredUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.user);
  return raw ? JSON.parse(raw) : null;
}

function setStoredUser(user) {
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

function getRegisteredUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.registeredUser);
  return raw ? JSON.parse(raw) : null;
}

function setRegisteredUser(user) {
  localStorage.setItem(STORAGE_KEYS.registeredUser, JSON.stringify(user));
}

function signOutUser() {
  localStorage.removeItem(STORAGE_KEYS.user);
  window.location.href = 'index.html';
}

function getRounds() {
  const raw = localStorage.getItem(STORAGE_KEYS.rounds);
  return raw ? JSON.parse(raw) : [];
}

function saveRounds(rounds) {
  localStorage.setItem(STORAGE_KEYS.rounds, JSON.stringify(rounds));
}

function getUserRounds() {
  const user = getStoredUser();
  const rounds = getRounds();
  if (!user?.email) return rounds;
  return rounds.filter(round => !round.userEmail || round.userEmail === user.email);
}

function requireAuth() {
  if (!getStoredUser()) {
    alert('Please sign in first to view this page.');
    window.location.href = 'signin.html';
  }
}

function currentYear() {
  return new Date().getFullYear();
}

async function loadCourseData() {
  const response = await fetch('assets/data/courses.json');
  return response.json();
}

function formatNumber(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '--';
  return Number(value).toFixed(digits);
}

function formatSigned(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '--';
  const num = Number(value);
  return `${num > 0 ? '+' : ''}${num}`;
}

function calcRoundTotals(round) {
  const totalScore = round.holes.reduce((sum, h) => sum + Number(h.score || 0), 0);
  const totalPar = round.holes.reduce((sum, h) => sum + Number(h.par || 0), 0);
  const fairways = round.holes.filter(h => h.fairwayOpportunity).length;
  const fairwaysHit = round.holes.filter(h => h.fairwayHit).length;
  const greensHit = round.holes.filter(h => h.gir).length;
  const putts = round.holes.reduce((sum, h) => sum + Number(h.putts || 0), 0);
  return {
    totalScore,
    totalPar,
    fairways,
    fairwaysHit,
    gir: greensHit,
    putts,
    scoreToPar: totalScore - totalPar
  };
}

function calculateHandicapIndex(rounds) {
  const recent = rounds.slice(-20);
  const differentials = recent.map(round => {
    const totals = calcRoundTotals(round);
    const rating = Number(round.courseRating || 70);
    const slope = Number(round.slope || 113);
    return ((totals.totalScore - rating) * 113) / slope;
  }).sort((a, b) => a - b);

  const useCount = recent.length >= 20 ? 8 : recent.length >= 12 ? 4 : recent.length >= 8 ? 2 : recent.length >= 3 ? 1 : 0;
  if (!useCount) return null;
  const avg = differentials.slice(0, useCount).reduce((a, b) => a + b, 0) / useCount;
  return avg * 0.96;
}

function calculateAggregateStats(rounds) {
  if (!rounds.length) {
    return {
      averageScore: null,
      girPct: null,
      fairwayPct: null,
      puttsPerRound: null,
      handicapIndex: null,
      trend: [],
      roundsPlayed: 0
    };
  }

  const totals = rounds.map(calcRoundTotals);
  const averageScore = totals.reduce((a, b) => a + b.totalScore, 0) / rounds.length;
  const totalFairways = totals.reduce((a, b) => a + b.fairways, 0);
  const totalFairwaysHit = totals.reduce((a, b) => a + b.fairwaysHit, 0);
  const totalGir = totals.reduce((a, b) => a + b.gir, 0);
  const totalPutts = totals.reduce((a, b) => a + b.putts, 0);

  return {
    averageScore,
    girPct: totalGir / (rounds.length * 18) * 100,
    fairwayPct: totalFairways ? totalFairwaysHit / totalFairways * 100 : 0,
    puttsPerRound: totalPutts / rounds.length,
    handicapIndex: calculateHandicapIndex(rounds),
    trend: rounds.slice(-8).map(r => ({ date: r.date, score: calcRoundTotals(r).totalScore })),
    roundsPlayed: rounds.length
  };
}

function calculateParBreakdown(rounds) {
  const breakdown = {
    3: { score: 0, par: 0, holes: 0 },
    4: { score: 0, par: 0, holes: 0 },
    5: { score: 0, par: 0, holes: 0 }
  };
  rounds.forEach(round => {
    round.holes.forEach(hole => {
      if (breakdown[hole.par]) {
        breakdown[hole.par].score += Number(hole.score);
        breakdown[hole.par].par += Number(hole.par);
        breakdown[hole.par].holes += 1;
      }
    });
  });
  return breakdown;
}

function buildSuggestionReport(rounds, bank) {
  const stats = calculateAggregateStats(rounds);
  const parBreakdown = calculateParBreakdown(rounds);
  const advice = [];
  const focusTags = [];

  const parRelative = Object.entries(parBreakdown).map(([par, info]) => ({
    par,
    relative: info.holes ? (info.score - info.par) / info.holes : -999
  })).sort((a, b) => b.relative - a.relative);

  const weakestPar = parRelative[0]?.par || '4';

  if ((stats.fairwayPct ?? 100) < 55) {
    focusTags.push('Driving accuracy');
    advice.push(bank.driving[0], bank.driving[1], bank.par4[0]);
  }
  if ((stats.girPct ?? 100) < 40) {
    focusTags.push('Approach play');
    advice.push(bank.greens[0], bank.greens[2]);
  }
  if ((stats.puttsPerRound ?? 0) > 34) {
    focusTags.push('Putting');
    advice.push(bank.putting[0], bank.putting[2]);
  }
  if ((stats.averageScore ?? 0) > 90) {
    focusTags.push('Short game');
    advice.push(bank.shortgame[0], bank.shortgame[2], bank.wedgePlay[0]);
  }

  advice.push(bank.courseManagement[0], bank.mentalGame[0], bank.fitness[0]);

  if (weakestPar === '3') advice.push(bank.par3[0]);
  if (weakestPar === '4') advice.push(bank.par4[1]);
  if (weakestPar === '5') advice.push(bank.par5[0]);

  advice.push(bank.hazards[0]);

  const uniqueAdvice = [...new Set(advice.filter(Boolean))].slice(0, 8);

  const primaryFocus =
    focusTags[0] ||
    (weakestPar === '3' ? 'Par 3 strategy' : weakestPar === '5' ? 'Par 5 planning' : 'Balanced scoring plan');

  const secondaryFocus =
    focusTags[1] ||
    (weakestPar === '3' ? 'Center-green targets' : weakestPar === '5' ? 'Layup and wedge distance' : 'Course management');

  return {
    stats,
    parBreakdown,
    weakestPar,
    primaryFocus,
    secondaryFocus,
    advice: uniqueAdvice
  };
}

function renderCourseCard(course) {
  return `
    <article class="course-card card">
      <div class="course-meta">
        <span class="badge">${course.location}</span>
        <span class="badge">${course.tees.length} tee options</span>
        <span class="badge">Par ${course.holes.reduce((sum, hole) => sum + hole.par, 0)}</span>
      </div>
      <h3>${course.name}</h3>
      <p class="course-desc">${course.description}</p>
      <div class="detail-chips mt-18">
        ${course.tees.map(tee => `<span class="badge">${tee.name}: ${tee.yards} yds</span>`).join('')}
      </div>
    </article>
  `;
}

function markActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a[href]').forEach(link => {
    if (link.getAttribute('href') === current) link.classList.add('active');
  });
}

function buildNav() {
  const user = getStoredUser();
  const authState = document.querySelector('[data-auth-state]');
  const navSignedIn = document.querySelectorAll('[data-nav-auth="in"]');
  const navSignedOut = document.querySelectorAll('[data-nav-auth="out"]');
  navSignedIn.forEach(el => el.classList.toggle('hidden', !user));
  navSignedOut.forEach(el => el.classList.toggle('hidden', !!user));
  if (authState) {
    authState.classList.add('auth-state');
    authState.innerHTML = user
      ? `<div class="profile-menu"><button class="auth-chip profile-toggle" type="button" aria-expanded="false">${user.name || user.email}</button><div class="profile-dropdown"><button class="profile-action" type="button" data-signout>Sign Out</button></div></div>`
      : `<span class="auth-chip auth-chip-guest">Guest</span>`;
  }
  const footerYear = document.querySelector('[data-year]');
  if (footerYear) footerYear.textContent = currentYear();
}

function bindSignOutButtons() {
  document.querySelectorAll('[data-signout]').forEach(btn => {
    btn.addEventListener('click', signOutUser);
  });
}


function bindProfileMenu() {
  const toggle = document.querySelector('.profile-toggle');
  const menu = document.querySelector('.profile-menu');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', event => {
    event.stopPropagation();
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}


function getStoredTheme() {
  return 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', 'light');
}

function bindThemeToggle() {
  return;
}

function shortenNavLabels() {
  document.querySelectorAll('.main-nav a, .main-nav .link-btn').forEach(el => {
    const text = (el.textContent || '').trim();
    if (text === 'Round Tracker') el.textContent = 'Tracker';
    if (text === 'Stats') el.textContent = 'Dashboard';
  });
}

function setupPage() {
  applyTheme('light');
  buildNav();
  shortenNavLabels();
  markActiveNav();
  bindSignOutButtons();
  bindProfileMenu();
  bindThemeToggle();
}

document.addEventListener('DOMContentLoaded', setupPage);
