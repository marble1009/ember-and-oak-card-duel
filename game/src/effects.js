// Ember & Oak — table feel: drifting ember motes over the tavern, floating
// combat numbers, portrait hit reactions and the victory confetti burst.
// Pure presentation; nothing here touches duel state.
export function startEmberMotes(canvas) {
  const ctx2d = canvas.getContext('2d');
  let w; let h;
  const resize = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const motes = Array.from({ length: 55 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2,
    speed: 0.00025 + Math.random() * 0.0008, sway: Math.random() * Math.PI * 2,
  }));
  (function frame(t) {
    ctx2d.clearRect(0, 0, w, h);
    for (const m of motes) {
      m.y -= m.speed;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      const x = (m.x + Math.sin(t / 1600 + m.sway) * 0.008) * w;
      const flicker = 0.45 + 0.4 * Math.sin(t / 300 + m.sway * 3);
      ctx2d.beginPath();
      ctx2d.arc(x, m.y * h, m.r, 0, Math.PI * 2);
      ctx2d.fillStyle = `rgba(255, ${150 + Math.floor(60 * flicker)}, 60, ${0.25 + 0.45 * flicker})`;
      ctx2d.fill();
    }
    requestAnimationFrame(frame);
  })(0);
}

// A floating combat number over a portrait element.
export function spawnFloater(container, targetEl, text, cls, jitter = 0) {
  const rect = targetEl.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = `floater ${cls}`;
  f.textContent = text;
  f.style.left = `${rect.left + rect.width / 2 + jitter}px`;
  f.style.top = `${rect.top + rect.height / 2}px`;
  container.appendChild(f);
  setTimeout(() => f.remove(), 1200);
  return f;
}

export function portraitHitReaction(el) {
  el.classList.remove('shake', 'flash');
  void el.offsetWidth; // restart the animation
  el.classList.add('shake', 'flash');
}

// Golden confetti for the victory panel; pieces are plain divs so the
// screenshot sheet shows the flourish without any image assets.
export function confettiBurst(container, pieces = 42) {
  const colors = ['#ffd76a', '#ff7a3c', '#7ed957', '#4db2ff', '#c77dff'];
  for (let i = 0; i < pieces; i++) {
    const p = document.createElement('div');
    p.className = 'confetti';
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = `${Math.random() * 0.5}s`;
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(p);
    setTimeout(() => p.remove(), 3400);
  }
}
