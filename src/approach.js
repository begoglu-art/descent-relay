// The same limits drive the instruments and the physical touchdown decision.
function flightEnvelope(w, s) {
  const offset = w.pad - s.x;
  const tolerance = w.width / 2 - 23;
  const aligned = Math.abs(offset) <= tolerance;
  const drift = Math.abs(s.vx) <= w.maxVx;
  const descent = s.vy >= -2 && s.vy <= w.maxVy;
  const tilt = Math.abs(s.angle) <= w.maxAngle;
  return {offset, tolerance, aligned, drift, descent, tilt, safe: aligned && drift && descent && tilt};
}

function impact(w, s, hit = null) {
  const e = flightEnvelope(w, s);
  const onPad = !hit || (hit.pad && s.y + 21 >= w.padY - 4);
  return {
    ok: onPad && e.safe,
    reason: hit?.rock ? 'CAVE ROCK IMPACT' : !onPad ? 'TERRAIN IMPACT' :
      !e.aligned ? 'MISSED PLATFORM' : !e.descent ? (s.vy < -2 ? 'STILL CLIMBING' : 'VERTICAL SPEED TOO HIGH') :
      !e.drift ? 'LATERAL SPEED TOO HIGH' : 'ALIGN THE SHIP'
  };
}

function approachFor(w, s) {
  if (!s || state !== 'play' || paused || boardOpen || docked) return null;
  const above = w.padY - s.y - 21;
  if (above >= 10 * SCALE || above < -4 || Math.abs(w.pad - s.x) > 17 * SCALE) return null;
  const e = flightEnvelope(w, s);
  // These are current instrument readings. A physical contact still takes precedence.
  const cue = !e.aligned ? (e.offset > 0 ? 'PAD RIGHT' : 'PAD LEFT') :
    !e.descent ? (s.vy < -2 ? 'COAST' : 'BRAKE') :
    !e.drift ? (s.vx > 0 ? 'DRIFT RIGHT' : 'DRIFT LEFT') : !e.tilt ? 'LEVEL OUT' : 'ON TARGET';
  return {...e, cue, above};
}

function padGuide(data) {
  if (Math.abs(data.offset) < .05 * SCALE) return 'CENTERED';
  return 'CENTER ' + (data.offset > 0 ? '→ ' : '← ') + (Math.abs(data.offset) / SCALE).toFixed(1) + ' m';
}

function activeApproach() {
  return approachFor(worlds[stage], ship);
}

// Show unsafe values rounded away from the limit so that e.g. 5.11 / 5.1 never reads as a pass.
function approachValue(value, ok, decimals = 1) {
  const unit = 10 ** decimals;
  const n = (ok ? Math.round(Math.abs(value) * unit) : Math.ceil(Math.abs(value) * unit)) / unit;
  return (n ? (value < 0 ? '−' : '+') : '') + n.toFixed(decimals);
}

function drawApproach(w, s, data, view) {
  const small = view.width < 575;
  const width = Math.min(view.width - 12, 540);
  const x = (view.width - width) / 2;
  const top = view.width < 500 ? 51 : 55;
  const height = small ? 61 : 71;
  const cell = width / 3;
  const ok = '#8df4ce', warn = '#ffb576', pale = '#c2d9ea';
  ctx.save();
  ctx.translate(x, top);
  ctx.fillStyle = '#081622f5';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(0, 0, width, height, 8);
  else ctx.rect(0, 0, width, height);
  ctx.fill();
  ctx.strokeStyle = data.safe ? '#5bc9ad' : '#a27b5c';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = data.safe ? ok : warn;
  ctx.font = 'bold ' + (small ? 12 : 13) + 'px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const cue = data.aligned ? data.cue : 'OFF PAD  ' + (data.offset > 0 ? '→' : '←');
  ctx.fillText(cue, 10, 15, width * .48);
  ctx.textAlign = 'right';
  ctx.fillStyle = pale;
  ctx.fillText('FINAL  ·  ' + (Math.max(0, data.above) / SCALE).toFixed(1) + ' m', width - 10, 15);
  const cols = [
    ['DESCENT', s.vy / SCALE, w.maxVy / SCALE, data.descent, 1],
    ['DRIFT', s.vx / SCALE, w.maxVx / SCALE, data.drift, 1],
    ['TILT', s.angle * 180 / Math.PI, Math.round(w.maxAngle * 1800 / Math.PI) / 10, data.tilt, w.terrainKind === 1 ? 1 : 0]
  ];
  for (let i = 0; i < cols.length; i++) {
    const [label, val, limit, pass, decimals] = cols[i];
    const mid = cell * (i + .5);
    const col = pass ? ok : warn;
    ctx.textAlign = 'center';
    ctx.fillStyle = pale;
    ctx.font = 'bold ' + (small ? 11 : 12) + 'px system-ui, sans-serif';
    ctx.fillText(label + (i < 2 ? ' m/s' : ' °'), mid, small ? 31 : 35, cell - 10);
    ctx.fillStyle = col;
    ctx.font = 'bold ' + (small ? 14 : 16) + 'px ui-monospace, monospace';
    ctx.fillText((pass ? '✓ ' : '! ') + approachValue(val, pass, decimals) + ' / ' + limit.toFixed(decimals), mid, height - 12, cell - 8);
    const edge = i * cell + 9, span = cell - 18;
    ctx.fillStyle = '#334858';
    ctx.fillRect(edge, height - 7, span, 3);
    ctx.fillStyle = col;
    const dot = edge + (clamp(val / limit, -1, 1) + 1) * span / 2;
    ctx.fillRect(dot - 2, height - 8, 4, 5);
  }
  ctx.restore();
}
