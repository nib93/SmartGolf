let dashboardData = null;

function renderKpis(stats) {
  const kpiGrid = document.getElementById('kpiGrid');
  kpiGrid.innerHTML = `
    <div class="kpi-box card"><div class="eyebrow">Rounds played</div><div class="big">${stats.roundsPlayed}</div></div>
    <div class="kpi-box card"><div class="eyebrow">Scoring average</div><div class="big">${formatNumber(stats.averageScore, 1)}</div></div>
    <div class="kpi-box card"><div class="eyebrow">GIR %</div><div class="big">${formatNumber(stats.girPct, 1)}%</div></div>
    <div class="kpi-box card"><div class="eyebrow">Fairways hit %</div><div class="big">${formatNumber(stats.fairwayPct, 1)}%</div></div>
    <div class="kpi-box card"><div class="eyebrow">Putts / round</div><div class="big">${formatNumber(stats.puttsPerRound, 1)}</div></div>
    <div class="kpi-box card"><div class="eyebrow">Handicap index</div><div class="big">${formatNumber(stats.handicapIndex, 1)}</div></div>
  `;
}

function renderParBreakdown(rounds) {
  const data = calculateParBreakdown(rounds);
  const target = document.getElementById('parBreakdown');
  target.innerHTML = Object.entries(data).map(([par, info]) => {
    if (!info.holes) return `<div class="notice warn">No par ${par} data yet.</div>`;
    const relative = info.score - info.par;
    return `
      <div class="notice ${relative <= 0 ? 'success' : 'warn'}">
        <strong>Par ${par}s</strong>: ${info.score} total strokes across ${info.holes} holes (${relative > 0 ? '+' : ''}${relative} to par)
      </div>`;
  }).join('');
}

function drawTrend(trend) {
  const canvas = document.getElementById('trendCanvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const padding = 36;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1f6f3f';
  ctx.fillStyle = '#143d22';
  ctx.font = '13px Inter, Arial';

  if (!trend.length) {
    ctx.fillText('Save rounds to see trend data.', 22, 42);
    return;
  }

  const scores = trend.map(item => item.score);
  const min = Math.min(...scores) - 2;
  const max = Math.max(...scores) + 2;

  ctx.strokeStyle = '#d5e9d6';
  for (let i = 0; i < 5; i += 1) {
    const y = padding + i * ((canvas.height - padding * 2) / 4);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(canvas.width - padding, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#1f6f3f';
  ctx.beginPath();
  trend.forEach((point, index) => {
    const x = padding + index * ((canvas.width - padding * 2) / Math.max(1, trend.length - 1));
    const y = canvas.height - padding - ((point.score - min) / (max - min || 1)) * (canvas.height - padding * 2);
    if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();

  trend.forEach((point, index) => {
    const x = padding + index * ((canvas.width - padding * 2) / Math.max(1, trend.length - 1));
    const y = canvas.height - padding - ((point.score - min) / (max - min || 1)) * (canvas.height - padding * 2);
    ctx.beginPath();
    ctx.fillStyle = '#ffffff';
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1f6f3f';
    ctx.stroke();
    ctx.fillStyle = '#143d22';
    ctx.fillText(String(point.score), x - 8, y - 12);
  });
}

function renderSummary(rounds) {
  const target = document.getElementById('dashboardSummary');
  if (!target) return;
  if (!rounds.length) {
    target.innerHTML = `<div class="notice warn">No saved rounds yet. Use the Round Tracker to create your first round.</div>`;
    return;
  }
  const latest = rounds[rounds.length - 1];
  const totals = calcRoundTotals(latest);
  target.innerHTML = `
    <div class="detail-chips">
      <span class="badge">Latest round: ${latest.courseName}</span>
      <span class="badge">${latest.date}</span>
      <span class="badge">Score ${totals.totalScore}</span>
      <span class="badge">${formatSigned(totals.scoreToPar)} to par</span>
    </div>
    <p class="visual-note mt-18">Your dashboard blends scoring average, driving accuracy, GIR, putting, handicap support, and hole-type splits so you can spot where the biggest gains are available.</p>
  `;
}

function renderDashboardSuggestions(rounds) {
  const wrap = document.getElementById('dashboardSuggestionWrap');
  if (!wrap || !dashboardData) return;
  if (!rounds.length) {
    wrap.innerHTML = `<div class="notice warn">Save at least one round, then click the button for focused improvement suggestions.</div>`;
    return;
  }
  const report = buildSuggestionReport(rounds, dashboardData.suggestions);
  const weakestLabel = `Par ${report.weakestPar}s`;
  wrap.innerHTML = `
    <div class="card list-card suggestion-card">
      <div class="detail-chips">
        <span class="badge">Primary focus: ${report.primaryFocus}</span>
        <span class="badge">Secondary focus: ${report.secondaryFocus}</span>
        <span class="badge">Weakest split: ${weakestLabel}</span>
        <span class="badge">Based on ${report.stats.roundsPlayed} saved round(s)</span>
      </div>
      <div class="suggestion-layout mt-18">
        <div class="suggestion-panel">
          <h3>Advanced improvement plan</h3>
          <ul class="clean">${report.advice.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
        <div class="suggestion-panel soft-card">
          <h3>How to use this</h3>
          <ul class="clean">
            <li>Choose one scoring priority for the next 2 to 3 rounds so practice and on-course choices match.</li>
            <li>Use the Strategy page before the round, then compare whether your misses matched the plan afterward.</li>
            <li>Spend about 50% of practice time on the main weakness, 30% on short game, and 20% on maintenance.</li>
            <li>Do not change focus too quickly. Track whether the same category improved first.</li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', async () => {
  requireAuth();
  dashboardData = await loadCourseData();
  const rounds = getUserRounds();
  const stats = calculateAggregateStats(rounds);
  renderKpis(stats);
  renderSummary(rounds);
  renderParBreakdown(rounds);
  drawTrend(stats.trend);
  renderDashboardSuggestions([]);
  document.getElementById('generateDashboardSuggestionsBtn')?.addEventListener('click', () => renderDashboardSuggestions(rounds));
});
