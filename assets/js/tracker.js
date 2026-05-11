let courseData = null;
let currentCourse = null;
let currentTee = null;
let measurePoints = [];
let activeDrag = null;

function trackerNotice(type, msg) {
  const el = document.getElementById('trackerNotice');
  if (el) el.innerHTML = `<div class="notice ${type}">${msg}</div>`;
}

function getSelectedCourse() {
  return courseData.courses.find(item => item.id === document.getElementById('courseSelect').value);
}

function getSelectedTee(course = getSelectedCourse()) {
  return course?.tees[Number(document.getElementById('teeSelect').value)] || null;
}

function populateCourses() {
  const courseSelect = document.getElementById('courseSelect');
  const teeSelect = document.getElementById('teeSelect');

  courseSelect.innerHTML = courseData.courses
    .map(course => `<option value="${course.id}">${course.name} — ${course.location}</option>`)
    .join('');

  function updateTees() {
    const selectedCourse = getSelectedCourse();
    teeSelect.innerHTML = selectedCourse.tees.map((tee, index) =>
      `<option value="${index}">${tee.name} • Rating ${tee.rating} • Slope ${tee.slope} • ${tee.yards} yds</option>`
    ).join('');
    refreshTrackerSummary();
  }

  courseSelect.addEventListener('change', updateTees);
  teeSelect.addEventListener('change', refreshTrackerSummary);
  updateTees();
}

function populateCourseShowcase() {
  const wrap = document.getElementById('trackerCourseCards');
  if (!wrap) return;
  wrap.innerHTML = courseData.courses.map(renderCourseCard).join('');
}

function populateHoleSelect() {
  const select = document.getElementById('holeSelect');
  if (!select || !currentCourse || !currentTee) return;
  select.innerHTML = currentCourse.holes.map((hole, index) => {
    const yards = currentTee.holeYards[index];
    return `<option value="${index}">Hole ${hole.number} • Par ${hole.par} • ${yards} yds</option>`;
  }).join('');
}

function refreshTrackerSummary() {
  currentCourse = getSelectedCourse();
  currentTee = getSelectedTee(currentCourse);
  if (!currentCourse || !currentTee) return;

  const summary = document.getElementById('trackerSummary');
  if (summary) {
    summary.innerHTML = `
      <div class="detail-chips">
        <span class="badge">${currentCourse.location}</span>
        <span class="badge">${currentTee.name} tee</span>
        <span class="badge">${currentTee.yards} total yards</span>
        <span class="badge">Rating ${currentTee.rating}</span>
        <span class="badge">Slope ${currentTee.slope}</span>
      </div>
      <p class="visual-note mt-18">${currentCourse.description}</p>
    `;
  }

  populateHoleSelect();
  renderHoleExplorer();
}

function holeLayoutFor(par, holeNumber) {
  const seed = (holeNumber % 4) + 1;
  if (par === 3) {
    return {
      fairwayWidth: '34%',
      water: seed % 2 === 0,
      creek: seed % 3 === 0,
      trees: true,
      bunkers: ['b1', 'b2', 'greenside-left'],
      label: 'Precision hole',
      safeMiss: 'Front-middle of green',
      idealClub: 'Use your stock carry club and aim center-green.',
      layupText: 'No layup needed. Favor center unless the pin is clearly open.',
      carryText: 'Front carry matters most here.',
      recommendClub: '7-iron to 5-iron range, depending on tee and wind.',
      launchWindow: 'Mid-high launch with controlled spin',
      shape: 'Straight or gentle fade',
      tracerFrom: { x: 51, y: 88 },
      tracerTo: { x: 55, y: 26 },
      heatmap: { primary: 'green-center', secondary: 'front-middle' },
      flag: { left: '50%', top: '18px' },
      target: { left: '54%', top: '108px' },
      tee: { left: '48%', bottom: '24px' }
    };
  }
  if (par === 5) {
    return {
      fairwayWidth: '48%',
      water: seed % 2 === 1,
      creek: true,
      trees: true,
      bunkers: ['b1', 'b2', 'b3', 'greenside-right'],
      label: 'Three-shot planner',
      safeMiss: 'Wide fairway side, then favorite wedge yardage',
      idealClub: 'Select tee club based on second-shot angle, not just total distance.',
      layupText: 'Plan a layup to your best wedge number before hitting the tee shot.',
      carryText: 'Check hazard carry before attacking in two.',
      recommendClub: 'Driver or 3-wood off tee, then layup hybrid / wedge plan.',
      launchWindow: 'Mid launch, chase fairway first',
      shape: 'Controlled draw or stock straight ball',
      tracerFrom: { x: 51, y: 88 },
      tracerTo: { x: 46, y: 38 },
      heatmap: { primary: 'right-fairway', secondary: 'wedge-zone' },
      flag: { left: '50%', top: '16px' },
      target: { left: '46%', top: '144px' },
      tee: { left: '49%', bottom: '24px' }
    };
  }
  return {
    fairwayWidth: '42%',
    water: true,
    creek: seed % 2 === 0,
    trees: true,
    bunkers: ['b1', 'b2', 'fairway-right'],
    label: 'Position hole',
    safeMiss: 'Fat side of fairway and fat side of green',
    idealClub: 'Pick the tee ball that keeps the approach clean and visible.',
    layupText: 'If the approach is blocked by trouble, play to the easiest angle.',
    carryText: 'Know the front-edge number and trouble carry.',
    recommendClub: '3-wood / hybrid for position, then scoring iron in.',
    launchWindow: 'Mid launch with control',
    shape: 'Stock fade or straight ball',
    tracerFrom: { x: 51, y: 88 },
    tracerTo: { x: 60, y: 34 },
    heatmap: { primary: 'left-center', secondary: 'safe-green' },
    flag: { left: '50%', top: '16px' },
    target: { left: '57%', top: '118px' },
    tee: { left: '49%', bottom: '24px' }
  };
}


function renderTrackmanHud(hole, yards, layout) {
  const hud = document.getElementById('trackmanHud');
  if (!hud) return;
  const carryTarget = Math.max(80, Math.round(yards * 0.67));
  const apex = Math.max(18, Math.round(yards * 0.08));
  const descent = Math.max(32, Math.round(yards * 0.14));
  hud.innerHTML = `
    <div class="hud-card">
      <span class="hud-label">Hole type</span>
      <strong>${layout.label}</strong>
    </div>
    <div class="hud-card">
      <span class="hud-label">Recommended club</span>
      <strong>${layout.recommendClub}</strong>
    </div>
    <div class="hud-card">
      <span class="hud-label">Carry goal</span>
      <strong>${carryTarget} yds</strong>
    </div>
    <div class="hud-card">
      <span class="hud-label">Shot shape</span>
      <strong>${layout.shape}</strong>
    </div>
    <div class="hud-card">
      <span class="hud-label">Launch window</span>
      <strong>${layout.launchWindow}</strong>
    </div>
    <div class="hud-card">
      <span class="hud-label">Apex / descent</span>
      <strong>${apex} yd • ${descent}°</strong>
    </div>
  `;
}

function renderClubOverlay(layout, hole, yards) {
  const panel = document.getElementById('clubOverlayPanel');
  if (!panel) return;
  const front = Math.max(60, Math.round(yards * 0.88));
  const center = Math.round(yards * 0.95);
  const back = yards;
  const hazardCarry = Math.max(95, Math.round(yards * (hole.par === 5 ? 0.36 : 0.28)));
  panel.innerHTML = `
    <div class="club-overlay-grid">
      <div>
        <h3>Club recommendation</h3>
        <p class="visual-note">Use the markers to test conservative and aggressive landing zones. The numbers below update from the current hole distance.</p>
        <ul class="clean">
          <li><strong>Best play:</strong> ${layout.recommendClub}</li>
          <li><strong>Target plan:</strong> ${layout.idealClub}</li>
          <li><strong>Safe miss:</strong> ${layout.safeMiss}</li>
          <li><strong>Hazard carry guide:</strong> about ${hazardCarry} yds</li>
        </ul>
      </div>
      <div class="club-mini-stack">
        <div class="club-mini-card">
          <span class="hud-label">Front / center / back</span>
          <strong>${front} • ${center} • ${back} yds</strong>
        </div>
        <div class="club-mini-card">
          <span class="hud-label">Landing window</span>
          <strong>${layout.heatmap.primary}</strong>
        </div>
        <div class="club-mini-card">
          <span class="hud-label">Approach profile</span>
          <strong>${hole.par === 3 ? 'Direct approach' : hole.par === 5 ? 'Layup or go decision' : 'Position then attack'}</strong>
        </div>
      </div>
    </div>
  `;
}



function renderAdvancedHolePanel(layout, hole, yards) {
  const panel = document.getElementById('holeAdvancedPanel');
  if (!panel) return;
  const frontCarry = Math.max(85, Math.round(yards * 0.58));
  const primaryWindow = Math.max(28, Math.round(yards * 0.18));
  const greenDepth = Math.max(24, Math.round(yards * 0.09));
  const note = hole.par === 3
    ? 'Use the drag markers to compare center-green play against a more aggressive flag line.'
    : hole.par === 5
      ? 'Drag the red marker to test different layup windows and compare the second-shot difficulty.'
      : 'Drag the red marker to compare a safer fairway number with a more aggressive position.';
  panel.innerHTML = `
    <div class="advanced-hole-grid">
      <div class="adv-hole-card">
        <span class="hud-label">Front carry estimate</span>
        <strong>${frontCarry} yds</strong>
      </div>
      <div class="adv-hole-card">
        <span class="hud-label">Preferred landing width</span>
        <strong>${primaryWindow} yds</strong>
      </div>
      <div class="adv-hole-card">
        <span class="hud-label">Estimated green depth</span>
        <strong>${greenDepth} yds</strong>
      </div>
      <div class="adv-hole-card adv-hole-note">
        <span class="hud-label">Use the map</span>
        <strong>${note}</strong>
      </div>
    </div>
  `;
}


function renderHoleExplorer() {
  if (!currentCourse || !currentTee) return;
  const holeIndex = Number(document.getElementById('holeSelect')?.value || 0);
  const hole = currentCourse.holes[holeIndex];
  const yards = currentTee.holeYards[holeIndex];
  const layout = holeLayoutFor(hole.par, hole.number);
  const stage = document.getElementById('holeStageWrap');
  const tip = document.getElementById('holeTip');
  const meta = document.getElementById('holeMeta');
  const readout = document.getElementById('measureReadout');
  const strategyBox = document.getElementById('holeStrategyBox');
  const legendBox = document.getElementById('holeLegendBox');

  renderTrackmanHud(hole, yards, layout);
  renderClubOverlay(layout, hole, yards);
  renderAdvancedHolePanel(layout, hole, yards);

  if (meta) {
    meta.innerHTML = `
      <span class="badge">Hole ${hole.number}</span>
      <span class="badge">Par ${hole.par}</span>
      <span class="badge">${yards} yards</span>
      <span class="badge">${layout.label}</span>
    `;
  }
  if (tip) tip.textContent = hole.tip;
  if (readout) readout.innerHTML = `Click any two spots on the hole map to measure a custom distance.<small>The blue tee marker, red target marker, and black flag are draggable so you can test landing zones and approach numbers.</small>`;

  if (strategyBox) {
    strategyBox.innerHTML = `
      <h3>Shot plan</h3>
      <ul class="clean">
        <li><strong>Ideal decision:</strong> ${layout.idealClub}</li>
        <li><strong>Safe miss:</strong> ${layout.safeMiss}</li>
        <li><strong>Layup note:</strong> ${layout.layupText}</li>
        <li><strong>Carry check:</strong> ${layout.carryText}</li>
      </ul>
    `;
  }

  if (legendBox) {
    legendBox.innerHTML = `
      <h3>Hole legend</h3>
      <div class="legend-list">
        <div class="legend-row"><i class="legend-swatch fairway"></i><span>Fairway landing area</span></div>
        <div class="legend-row"><i class="legend-swatch heat"></i><span>Heatmap target zone</span></div>
        <div class="legend-row"><i class="legend-swatch bunker-swatch"></i><span>Bunkers / sand</span></div>
        <div class="legend-row"><i class="legend-swatch water"></i><span>Water / creek</span></div>
        <div class="legend-row"><i class="legend-swatch tree"></i><span>Tree line / rough</span></div>
      </div>
    `;
  }

  stage.innerHTML = `
    <div class="hole-stage trackman-stage" id="holeStage" data-yards="${yards}">
      <div class="sky-haze"></div>
      <div class="hole-path" style="width:${layout.fairwayWidth}"></div>
      <div class="green-patch"></div>
      <div class="tee-box"></div>
      <div class="rough-edge left"></div>
      <div class="rough-edge right"></div>
      <div class="heat-zone heat-primary ${layout.heatmap.primary}"></div>
      <div class="heat-zone heat-secondary ${layout.heatmap.secondary}"></div>
      <div class="bunker b1"></div>
      <div class="bunker b2"></div>
      ${layout.bunkers.includes('b3') ? '<div class="bunker b3"></div>' : ''}
      ${layout.bunkers.includes('greenside-left') ? '<div class="bunker greenside-left"></div>' : ''}
      ${layout.bunkers.includes('greenside-right') ? '<div class="bunker greenside-right"></div>' : ''}
      ${layout.bunkers.includes('fairway-right') ? '<div class="bunker fairway-right"></div>' : ''}
      ${layout.water ? '<div class="water-pocket w1"></div><div class="water-shine"></div>' : ''}
      ${layout.creek ? '<div class="creek-band"></div>' : ''}
      ${layout.trees ? '<div class="tree-cluster t1"></div><div class="tree-cluster t2"></div><div class="tree-cluster t3"></div>' : ''}
      <div class="yard-chip top">${yards} yds total</div>
      <div class="yard-chip bottom">Tee → Green</div>
      <div class="carry-chip carry-a">Carry zone</div>
      <div class="carry-chip carry-b">Layup zone</div>
      ${layout.water ? '<div class="hazard-label water-label">Water</div>' : ''}
      ${layout.creek ? '<div class="hazard-label creek-label">Creek</div>' : ''}
      <div class="hazard-label bunker-label">Bunker</div>
      <div class="map-pin tee" data-pin="tee" style="left:${layout.tee.left};bottom:${layout.tee.bottom}"></div>
      <div class="map-pin target" data-pin="target" style="left:${layout.target.left};top:${layout.target.top}"></div>
      <div class="map-pin flag" data-pin="flag" style="left:${layout.flag.left};top:${layout.flag.top}"></div>
      <div id="measureLayer"></div>
      <div class="map-overlay" id="mapOverlay"></div>
    </div>
  `;

  measurePoints = [];
  bindMapInteractions();
  updateMarkerDistances();
}

function positionToXY(el, container) {
  const rect = el.getBoundingClientRect();
  const parentRect = container.getBoundingClientRect();
  return {
    x: rect.left - parentRect.left + rect.width / 2,
    y: rect.top - parentRect.top + rect.height / 2
  };
}

function formatDistanceLabel(yards) {
  return yards < 20 ? `${Math.round(yards * 3)} ft` : `${yards.toFixed(1)} yds`;
}

function updateMarkerDistances() {
  const stage = document.getElementById('holeStage');
  const tee = stage?.querySelector('[data-pin="tee"]');
  const target = stage?.querySelector('[data-pin="target"]');
  const flag = stage?.querySelector('[data-pin="flag"]');
  if (!stage || !tee || !target || !flag) return;

  const teePt = positionToXY(tee, stage);
  const targetPt = positionToXY(target, stage);
  const flagPt = positionToXY(flag, stage);
  const totalYards = Number(stage.dataset.yards || 0);
  const scale = totalYards / Math.max(stage.clientHeight - 30, 1);
  const teeToTarget = Math.hypot(targetPt.x - teePt.x, targetPt.y - teePt.y) * scale;
  const targetToFlag = Math.hypot(flagPt.x - targetPt.x, flagPt.y - targetPt.y) * scale;

  const readout = document.getElementById('measureReadout');
  if (readout) {
    readout.innerHTML = `Tee to target: <strong>${formatDistanceLabel(teeToTarget)}</strong> • Target to flag: <strong>${formatDistanceLabel(targetToFlag)}</strong><small>Use the red target marker as a landing-zone planner. Compare a safe layup, aggressive line, or hazard carry by dragging markers or clicking two spots.</small>`;
  }
}

function drawMeasuredPoints() {
  const stage = document.getElementById('holeStage');
  const layer = document.getElementById('measureLayer');
  if (!stage || !layer) return;
  layer.innerHTML = '';
  measurePoints.forEach(point => {
    const dot = document.createElement('div');
    dot.className = 'measure-dot';
    dot.style.left = `${point.x}px`;
    dot.style.top = `${point.y}px`;
    layer.appendChild(dot);
  });

  if (measurePoints.length === 2) {
    const [a, b] = measurePoints;
    const line = document.createElement('div');
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    line.className = 'measure-line';
    line.style.left = `${a.x}px`;
    line.style.top = `${a.y}px`;
    line.style.width = `${length}px`;
    line.style.transform = `rotate(${angle}deg)`;
    layer.appendChild(line);

    const scale = Number(stage.dataset.yards || 0) / Math.max(stage.clientHeight - 30, 1);
    const yards = length * scale;

    const label = document.createElement('div');
    label.className = 'measure-distance-tag';
    label.textContent = formatDistanceLabel(yards);
    label.style.left = `${(a.x + b.x) / 2}px`;
    label.style.top = `${(a.y + b.y) / 2}px`;
    layer.appendChild(label);

    const readout = document.getElementById('measureReadout');
    if (readout) {
      readout.innerHTML = `Measured distance: <strong>${formatDistanceLabel(yards)}</strong><small>Click again to start a new measurement. Distances are approximate and scale with the selected hole yardage.</small>`;
    }
  }
}

function bindMapInteractions() {
  const stage = document.getElementById('holeStage');
  const overlay = document.getElementById('mapOverlay');
  if (!stage || !overlay) return;

  overlay.addEventListener('click', event => {
    if (activeDrag) return;
    const rect = stage.getBoundingClientRect();
    const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    if (measurePoints.length === 2) measurePoints = [];
    measurePoints.push(point);
    drawMeasuredPoints();
  });

  stage.querySelectorAll('.map-pin').forEach(pin => {
    pin.addEventListener('pointerdown', event => {
      event.preventDefault();
      activeDrag = pin;
      pin.setPointerCapture(event.pointerId);
    });

    pin.addEventListener('pointermove', event => {
      if (activeDrag !== pin) return;
      const rect = stage.getBoundingClientRect();
      const x = Math.min(Math.max(event.clientX - rect.left, 10), rect.width - 10);
      const y = Math.min(Math.max(event.clientY - rect.top, 10), rect.height - 10);
      pin.style.left = `${(x / rect.width) * 100}%`;
      pin.style.top = `${(y / rect.height) * 100}%`;
      pin.style.bottom = 'auto';
      updateMarkerDistances();
    });

    const stopDrag = () => { activeDrag = null; updateMarkerDistances(); };
    pin.addEventListener('pointerup', stopDrag);
    pin.addEventListener('pointercancel', stopDrag);
  });
}

function renderScorecard() {
  currentCourse = getSelectedCourse();
  currentTee = getSelectedTee(currentCourse);
  const wrap = document.getElementById('scorecardWrap');
  wrap.classList.remove('hidden');
  wrap.innerHTML = `
    <div class="notice info">Par and yardage are locked from the selected course and tee. GIR and Fairway Hit use checkboxes. Score starts at par and putts start at 2 so you can change them with typing or the number arrows.</div>
    <div class="scorecard-key helper"><strong>Quick help:</strong> GIR = green in regulation. Fairway Hit applies only on par 4s and par 5s.</div>
    <div class="card list-card mt-18">
      <div class="scorecard-shell">
        <table class="data-table">
          <thead>
            <tr>
              <th>Hole</th><th>Par</th><th>Yards</th><th>Score</th><th>Putts</th><th>GIR</th><th>Fairway Hit</th>
            </tr>
          </thead>
          <tbody>
            ${currentCourse.holes.map((hole, index) => `
              <tr class="scorecard-row">
                <td><strong>${hole.number}</strong></td>
                <td><span class="readonly-pill">${hole.par}</span></td>
                <td><span class="readonly-pill">${currentTee.holeYards[index]}</span></td>
                <td><input class="table-number" type="number" min="1" max="12" step="1" value="${hole.par}" data-hole="${hole.number}" data-field="score"></td>
                <td><input class="table-number" type="number" min="0" max="6" step="1" value="2" data-hole="${hole.number}" data-field="putts"></td>
                <td class="table-stat"><input type="checkbox" data-hole="${hole.number}" data-field="gir"></td>
                <td class="table-stat">${hole.par === 4 || hole.par === 5 ? `<input type="checkbox" data-hole="${hole.number}" data-field="fairwayHit">` : '<span class="helper">—</span>'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="inline-actions">
        <button class="btn" id="saveRoundBtn">Save Round</button>
      </div>
    </div>
  `;
  document.getElementById('saveRoundBtn').addEventListener('click', saveRound);
}

function saveRound() {
  currentCourse = getSelectedCourse();
  currentTee = getSelectedTee(currentCourse);
  const user = getStoredUser();
  const date = document.getElementById('roundDate').value || new Date().toISOString().slice(0, 10);
  const playerName = document.getElementById('playerName').value || user?.name || 'Player';

  const holes = currentCourse.holes.map((hole, index) => {
    const score = document.querySelector(`[data-hole="${hole.number}"][data-field="score"]`).value;
    const putts = document.querySelector(`[data-hole="${hole.number}"][data-field="putts"]`).value;
    const gir = document.querySelector(`[data-hole="${hole.number}"][data-field="gir"]`).checked;
    const fairwayElement = document.querySelector(`[data-hole="${hole.number}"][data-field="fairwayHit"]`);
    return {
      number: hole.number,
      par: hole.par,
      yards: currentTee.holeYards[index],
      score: Number(score || 0),
      putts: Number(putts || 0),
      gir,
      fairwayOpportunity: hole.par === 4 || hole.par === 5,
      fairwayHit: fairwayElement ? fairwayElement.checked : false
    };
  });

  if (holes.some(h => !h.score || h.putts < 0)) {
    trackerNotice('error', 'Please keep a valid score and putting number for every hole before saving.');
    return;
  }

  const round = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    userEmail: user?.email || 'guest',
    playerName,
    date,
    courseId: currentCourse.id,
    courseName: currentCourse.name,
    location: currentCourse.location,
    teeName: currentTee.name,
    courseRating: currentTee.rating,
    slope: currentTee.slope,
    totalYards: currentTee.yards,
    holes
  };

  const rounds = getRounds();
  rounds.push(round);
  saveRounds(rounds);
  trackerNotice('success', 'Round saved successfully. Open History or Dashboard to review your stats.');
  alert('Round saved successfully.');
}

document.addEventListener('DOMContentLoaded', async () => {
  courseData = await loadCourseData();

  populateCourseShowcase();

  const user = getStoredUser();
  const roundDate = document.getElementById('roundDate');
  const playerName = document.getElementById('playerName');
  const courseSelect = document.getElementById('courseSelect');
  const teeSelect = document.getElementById('teeSelect');
  const holeSelect = document.getElementById('holeSelect');
  const buildBtn = document.getElementById('buildScorecardBtn');

  if (courseSelect && teeSelect && roundDate && playerName && holeSelect && buildBtn) {
    if (!user) {
      trackerNotice('warn', 'You can explore the tracker in demo mode, but saving rounds is most useful after sign-in.');
    } else {
      playerName.value = user.name || '';
    }
    roundDate.value = new Date().toISOString().slice(0, 10);
    populateCourses();
    holeSelect.addEventListener('change', renderHoleExplorer);
    buildBtn.addEventListener('click', renderScorecard);
  }
});
