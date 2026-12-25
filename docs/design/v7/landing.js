(() => {
  const get = selector => document.querySelector(selector);
  const icon = id => `<svg aria-hidden="true" class="${id === 'mark' ? 'agent' : ''}"><use href="#${id}"/></svg>`;
  const theme = get('#theme');
  const root = document.documentElement;
  theme.hidden = false;
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    try { localStorage.theme = root.dataset.theme } catch {}
    draw();
  };

  // Each mark corresponds to one entry in the same history as the app.
  function attempts(problem) {
    const history = problem.trail + 'r'.repeat(problem.run.length);
    if (!history) return '<span class="trail">Untouched</span>';
    const names = {h:'held up', w:'need checking', d:'dead ends', r:'running'};
    const summary = Object.entries(names).map(([key, name]) =>
      history.split(key).length - 1 + ' ' + name).join(', ');
    const bars = Array.from(history, key => `<i class="${key}"></i>`).join('');
    return `<span class="trail" role="img" aria-label="${summary}" title="${summary}">${bars}</span>`;
  }

  function row(problem) {
    const n = problem.run.length;
    const activity = n ? icon('mark') + n + (n === 1 ? ' agent' : ' agents') : 'None yet';
    return `<a class="row columns" href="app.html#/p/${problem.id}">
      <b><code>${problem.key}</code><span>${problem.t}</span></b>
      <span class="field">${problem.f}</span>
      ${attempts(problem)}
      <span class="working">${activity}</span>
      ${icon('open')}
    </a>`;
  }

  const select = get('.filter select');
  for (const field of [...new Set(P.map(p => p.f))].sort()) select.add(new Option(field, field));
  const count = document.createElement('span');
  count.className = 'count';
  count.setAttribute('aria-live', 'polite');
  get('#problems-heading').append(count);
  function list() {
    const problems = P.filter(p => !select.value || p.f === select.value);
    count.textContent = problems.length;
    get('.filter span').textContent = select.value || 'All fields';
    get('.rows').innerHTML = problems.map(row).join('');
  }
  select.onchange = list;
  list();
  for (const selector of ['.filter', '.labels', '.legend']) get(selector).hidden = false;

  // Check the finite sample in the browser. This is not a test of the conjecture.
  const verify = get('.verify');
  verify.hidden = false;
  verify.onclick = () => {
    let longest = 0, starts = [];
    for (let n = 2; n < 10000; n++) {
      let k = n, steps = 0;
      do {
        k = k % 2 ? 3*k+1 : k/2;
        steps++;
      } while (k >= n);
      if (steps > longest) {
        longest = steps;
        starts = [];
      }
      if (steps === longest) starts.push(n);
    }
    const result = get('.verification');
    const ok = longest === 132 && starts.join() === '703,1407';
    if (ok) {
      const drops = starts.map(n => orbit(n)[longest].toLocaleString('en'));
      result.textContent = `On step ${longest}, 703 fell to ${drops[0]} and 1,407 fell to ${drops[1]}. No other start took as long.`;
    } else {
      result.textContent = 'This check did not match the sample result.';
    }
    verify.classList.toggle('confirmed',ok);
    verify.innerHTML = ok ? icon('check') + '9,998 starts checked' : 'Check again';
    verify.setAttribute('aria-disabled',String(ok));
    if (ok) verify.onclick = null;
  };

  // Reverse the sequence so shared steps from 1 are drawn in the same place.
  // Each even step turns one way, each odd step the other.
  function branch(n) {
    let angle = -1.43, x = 221, y = 399;
    const points = [[x, y]];
    for (const value of orbit(n).reverse().slice(1)) {
      angle += value % 2n ? -.304 : .16;
      x += 3.03 * Math.cos(angle);
      y += 1.88 * Math.sin(angle);
      points.push([x, y]);
    }
    return points;
  }

  const canvas = get('.plot canvas');
  const traces = get('.traces');
  const samples = Array.from({length: 4200}, (_,i) => 1 + (i+1)*7919 % 90000);
  const tree = [];
  const tips = new Path2D();
  for (const n of samples) {
    const points = branch(n);
    const path = new Path2D();
    path.moveTo(...points[0]);
    for (const [x,y] of points) path.lineTo(x,y);
    tree.push(path);
    if (n % 9 === 0) {
      const [x,y] = points.at(-1);
      const radius = (n%7)/5 + .6;
      tips.moveTo(x+radius,y);
      tips.arc(x,y,radius,0,Math.PI*2);
    }
  }
  function draw() {
    const scale = Math.min(2, Math.max(1, Math.ceil(devicePixelRatio * canvas.clientWidth/700)));
    const color = getComputedStyle(root).getPropertyValue('--ink').trim();
    if (canvas.width === 700 * scale && canvas.dataset.color === color) return;
    canvas.dataset.color = color;
    canvas.width = 700 * scale;
    canvas.height = 500 * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale,scale);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.globalAlpha = .085;
    ctx.lineWidth = .88;
    // Stroke separately so common sections darken like overlapping ink.
    for (const path of tree) ctx.stroke(path);
    ctx.globalAlpha = .44;
    ctx.fill(tips);
  }
  // These two sequences first meet at 310. Draw the shared tail once.
  const tail = branch(310).reverse();
  const route = points => `<path class="route" d="M${points.join(' ')}"/>
    <circle class="traveller" r="5.6" cx="${points[0][0]}" cy="${points[0][1]}" opacity="0"/>`;
  const agent = (n, name, xOffset, yOffset) => {
    const points = branch(n).slice(tail.length - 1).reverse();
    const [x,y] = points[0];
    const width = name === 'Claude Code' ? 144 : 104;
    const tagX = x + xOffset, tagY = y + yOffset;
    return `${route(points)}
      <path class="leader" d="M${x} ${y} L${tagX + width/2} ${tagY+19}"/>
      <circle class="origin" r="5" cx="${x}" cy="${y}"/>
      <text class="number" text-anchor="end" x="${x-12}" y="${y+4}">${n.toLocaleString('en')}</text>
      <g transform="translate(${tagX} ${tagY})"><g class="tag">
        <rect width="${width}" height="38" rx="10"/>
        <use href="#mark" x="13" y="11" width="16" height="16" color="var(--acc)"/>
        <text x="38" y="24">${name}</text>
      </g></g>`;
  };
  function label(n, [x,y]) {
    return `<circle cx="${x}" cy="${y}" r="4"/><text class="number" text-anchor="end" x="${x-12}" y="${y+5}">${n}</text>`;
  }
  traces.innerHTML = agent(6171,'Claude Code',-34,36) + agent(85481,'Codex',28,-63) +
    route(tail) + label(310,tail[0]) + label(1,tail.at(-1));

  draw();
  list();
  new ResizeObserver(draw).observe(canvas);
  const routes = [...traces.querySelectorAll('.route')].map(path => ({
    dot:path.nextElementSibling, path, length:path.getTotalLength()
  }));
  const toggle = get('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches, visible = false, frame, elapsed = 0, last;
  function tick(time) {
    if (last) elapsed += Math.min(50, time-last);
    last = time;
    routes.forEach(({dot,path,length},i) => {
      const cycle = elapsed % 9200;
      const t = i === 2 ? (cycle-5500)/2900 : cycle/5500;
      if (t < 0 || t > 1) {
        dot.style.opacity = 0;
        return;
      }
      const point = path.getPointAtLength(t*length);
      dot.setAttribute('cx',point.x);
      dot.setAttribute('cy',point.y);
      dot.style.opacity = Math.min(1,cycle/240,(8400-cycle)/180);
    });
    frame = requestAnimationFrame(tick);
  }
  function motion() {
    cancelAnimationFrame(frame);
    last = null;
    toggle.setAttribute('aria-label', paused ? 'Play paths' : 'Pause paths');
    toggle.querySelector('use').setAttribute('href',paused ? '#play' : '#pause');
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  toggle.hidden = false;
  toggle.onclick = () => { paused = !paused; motion() };
  reduced.onchange = () => {
    paused = reduced.matches;
    if (paused) routes.forEach(({dot}) => dot.style.opacity = 0);
    motion();
  };
  document.addEventListener('visibilitychange',motion);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; motion() }).observe(canvas);
})();
