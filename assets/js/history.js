function renderHistory() {
  requireAuth();
  const wrap = document.getElementById('historyWrap');
  const rounds = getUserRounds().slice().reverse();

  if (!rounds.length) {
    wrap.innerHTML = `<div class="empty-card card">No rounds saved yet. Start with the Round Tracker page.</div>`;
    return;
  }

  wrap.innerHTML = `
    <div class="history-shell card list-card">
      <table class="data-table">
        <thead>
          <tr><th>Date</th><th>Course</th><th>Tee</th><th>Total Yards</th><th>Score</th><th>To Par</th><th>Putts</th></tr>
        </thead>
        <tbody>
          ${rounds.map(round => {
            const totals = calcRoundTotals(round);
            return `<tr>
              <td>${round.date}</td>
              <td><strong>${round.courseName}</strong><div class="helper">${round.location}</div></td>
              <td>${round.teeName}</td>
              <td>${round.totalYards || '--'}</td>
              <td>${totals.totalScore}</td>
              <td>${formatSigned(totals.scoreToPar)}</td>
              <td>${totals.putts}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', renderHistory);
