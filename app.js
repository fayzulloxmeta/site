/**
 * SNAKE.IO — Yoqimtoy O'yinchoq Ilonlar Arenasi
 * Yumshoq o'yinchoq (plush/toy) uslubidagi ilonlar, silliq animatsiyalar, aqlli AI botlar va multiplayer tayyor arxitektura.
 */

// ==========================================
// 1. O'YIN KONFIGURATSIYASI VA O'YINCHOQ TURLARI
// ==========================================
const CONFIG = {
  ARENA_RADIUS: 2600,
  INITIAL_BOTS: 24,
  TARGET_FOOD_COUNT: 520,
  BASE_SPEED: 185,
  BOOST_SPEED: 335,
  TURN_SPEED: 4.1,
  SEGMENT_SPACING: 5.2,
  INITIAL_LENGTH: 22,
  MIN_BOOST_SCORE: 35,
  BOOST_DRAIN_RATE: 14
};

// Yoqimtoy o'yinchoq ranglari va naqshlari
const SNAKE_SKINS = [
  {
    id: 'mint_plush',
    name: 'Yalpiz Ayiqcha',
    primary: '#4ade80',
    secondary: '#16a34a',
    cheek: '#fda4af',
    stripe: '#fef08a',
    pattern: 'polka'
  },
  {
    id: 'strawberry_toy',
    name: 'Qulupnaycha',
    primary: '#fb7185',
    secondary: '#e11d48',
    cheek: '#fecdd3',
    stripe: '#fff1f2',
    pattern: 'hearts'
  },
  {
    id: 'lemon_ducky',
    name: 'Limon O‘rdak',
    primary: '#facc15',
    secondary: '#eab308',
    cheek: '#fb7185',
    stripe: '#ffffff',
    pattern: 'stripes'
  },
  {
    id: 'sky_bunny',
    name: 'Osmondagi Quyon',
    primary: '#38bdf8',
    secondary: '#0284c7',
    cheek: '#f9a8d4',
    stripe: '#e0f2fe',
    pattern: 'polka'
  },
  {
    id: 'grape_bear',
    name: 'Binafsha Konfet',
    primary: '#c084fc',
    secondary: '#9333ea',
    cheek: '#fda4af',
    stripe: '#fef08a',
    pattern: 'stars'
  },
  {
    id: 'peach_mochi',
    name: 'Shaftoli Mochi',
    primary: '#fdba74',
    secondary: '#ea580c',
    cheek: '#f43f5e',
    stripe: '#fff7ed',
    pattern: 'polka'
  },
  {
    id: 'marshmallow_cat',
    name: 'Zefir Mushukcha',
    primary: '#f8fafc',
    secondary: '#cbd5e1',
    cheek: '#fb7185',
    stripe: '#f9a8d4',
    pattern: 'hearts'
  },
  {
    id: 'caramel_pup',
    name: 'Karamel Kuchukcha',
    primary: '#d97706',
    secondary: '#92400e',
    cheek: '#fda4af',
    stripe: '#fef3c7',
    pattern: 'stripes'
  }
];

const FRUIT_TYPES = [
  { emoji: '🍓', color: '#fb7185', glow: 'rgba(251, 113, 133, 0.42)', value: 7, radius: 9.5 },
  { emoji: '🍬', color: '#f472b6', glow: 'rgba(244, 114, 182, 0.42)', value: 8, radius: 10 },
  { emoji: '🍭', color: '#c084fc', glow: 'rgba(192, 132, 252, 0.42)', value: 10, radius: 10.5 },
  { emoji: '🍑', color: '#fdba74', glow: 'rgba(253, 186, 116, 0.42)', value: 8, radius: 9.5 },
  { emoji: '🍉', color: '#4ade80', glow: 'rgba(74, 222, 128, 0.42)', value: 11, radius: 11 },
  { emoji: '🧁', color: '#f9a8d4', glow: 'rgba(249, 168, 212, 0.42)', value: 12, radius: 11 },
  { emoji: '🍊', color: '#fb923c', glow: 'rgba(251, 146, 60, 0.42)', value: 7, radius: 9 }
];

const BOT_NAMES = [
  'Pippa', 'Mochi', 'Bobo', 'Lulu', 'Kiki', 'Mimi',
  'Zuzu', 'Toto', 'Nini', 'Poko', 'Dodo', 'Choco',
  'Biscuit', 'Pudding', 'Gummy', 'Sunny', 'Berry', 'Cloudy',
  'Poppy', 'Coco', 'Milo', 'Toby', 'Daisy', 'Honey',
  'Jelly', 'Puffy', 'Sparkle', 'Teddy'
];

// ==========================================
// 2. WEB AUDIO API — OVOZ EFFEKTLARI VA MUSIQA
// ==========================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmInterval = null;
    this.noteStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
    return this.enabled;
  }

  playEat(isBig = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // O'yinchoq "pop/squeak" ovozi
    osc.type = 'sine';
    const baseFreq = isBig ? 480 : 620 + Math.random() * 160;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + 0.075);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playDie() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.4);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  startMusic() {
    if (!this.enabled || !this.ctx || this.bgmInterval) return;
    const notes = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66];
    this.bgmInterval = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      const freq = notes[this.noteStep % notes.length];
      this.noteStep++;

      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    }, 390);
  }

  stopMusic() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

// ==========================================
// 3. MULTIPLAYER UCHUN TAYYOR TARMOQ QATLAMI
// ==========================================
class GameNetworkManager {
  constructor() {
    this.mode = 'offline_bots'; // Kelajakda 'websocket' ga o'tkazish mumkin
    this.socket = null;
  }

  connect(serverUrl) {
    console.log('Multiplayer tayyor interfeys:', serverUrl);
  }

  sendPlayerInput(angle, isBoosting) {
    if (this.mode === 'websocket' && this.socket) {
      this.socket.send(JSON.stringify({ type: 'input', angle, isBoosting }));
    }
  }
}

// ==========================================
// 4. YOQIMTOY O'YINCHOQ ILON KLASSI
// ==========================================
class ToySnake {
  constructor({ id, name, x, y, angle, skin, isPlayer = false, initialScore = 100 }) {
    this.id = id;
    this.name = name;
    this.skin = skin;
    this.isPlayer = isPlayer;

    this.x = x;
    this.y = y;
    this.angle = angle;
    this.targetAngle = angle;

    this.score = initialScore;
    this.kills = 0;
    this.isBoosting = false;
    this.alive = true;
    this.spawnTime = performance.now();

    // Yumshoq o'yinchoq tebranishi va ko'z pirpirashi
    this.wigglePhase = Math.random() * Math.PI * 2;
    this.blinkTimer = Math.random() * 4;
    this.isBlinking = false;
    this.boostDropTimer = 0;

    // Bot AI xotirasi
    this.aiDecisionTimer = 0;

    // Tana segmentlari
    this.segments = [];
    const segCount = this.getTargetSegmentCount();
    for (let i = 0; i < segCount; i++) {
      this.segments.push({
        x: x - Math.cos(angle) * i * CONFIG.SEGMENT_SPACING,
        y: y - Math.sin(angle) * i * CONFIG.SEGMENT_SPACING
      });
    }
  }

  getRadius() {
    return Math.min(28, 13.5 + Math.sqrt(Math.max(0, this.score - 100)) * 0.23);
  }

  getTargetSegmentCount() {
    return Math.min(420, Math.floor(CONFIG.INITIAL_LENGTH + this.score / 7.5));
  }

  updateAI(dt, foods, snakes) {
    this.aiDecisionTimer -= dt;
    const headRadius = this.getRadius();
    const lookAhead = 155 + headRadius * 3.5;

    let dangerX = 0;
    let dangerY = 0;
    let dangerDetected = false;

    const distFromCenter = Math.hypot(this.x, this.y);
    if (distFromCenter > CONFIG.ARENA_RADIUS - 260) {
      const toCenterAngle = Math.atan2(-this.y, -this.x);
      dangerX += Math.cos(toCenterAngle) * 3.5;
      dangerY += Math.sin(toCenterAngle) * 3.5;
      dangerDetected = true;
    }

    for (let i = 0; i < snakes.length; i++) {
      const other = snakes[i];
      if (!other.alive || other.id === this.id) continue;

      const approxDist = Math.hypot(other.x - this.x, other.y - this.y);
      if (approxDist > 950) continue;

      const step = other.segments.length > 80 ? 3 : 2;
      for (let s = 0; s < other.segments.length; s += step) {
        const seg = other.segments[s];
        const dx = this.x - seg.x;
        const dy = this.y - seg.y;
        const d = Math.hypot(dx, dy);
        const safeDist = headRadius + other.getRadius() + lookAhead;

        if (d < safeDist && d > 0.01) {
          const weight = Math.pow((safeDist - d) / safeDist, 2) * 4.5;
          dangerX += (dx / d) * weight;
          dangerY += (dy / d) * weight;
          dangerDetected = true;
        }
      }
    }

    if (dangerDetected) {
      this.targetAngle = Math.atan2(dangerY, dangerX);
      this.isBoosting = this.score > 140 && Math.random() < 0.25;
      return;
    }

    if (this.aiDecisionTimer <= 0) {
      this.aiDecisionTimer = 0.14 + Math.random() * 0.12;
      let bestFood = null;
      let bestScore = -Infinity;

      for (let i = 0; i < foods.length; i++) {
        const f = foods[i];
        const dx = f.x - this.x;
        const dy = f.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 650) continue;

        const valueWeight = f.isRemains ? f.value * 4.5 : f.value * 1.4;
        const angleDiff = Math.abs(normalizeAngle(Math.atan2(dy, dx) - this.angle));
        const utility = valueWeight / (dist + 40) - angleDiff * 0.015;

        if (utility > bestScore) {
          bestScore = utility;
          bestFood = f;
        }
      }

      if (bestFood) {
        this.targetAngle = Math.atan2(bestFood.y - this.y, bestFood.x - this.x);
        this.isBoosting = bestFood.isRemains && this.score > 160 && Math.hypot(bestFood.x - this.x, bestFood.y - this.y) < 280;
      } else {
        this.targetAngle += (Math.random() - 0.5) * 0.7;
        this.isBoosting = false;
      }
    }
  }

  update(dt, foods) {
    if (!this.alive) return;

    if (this.isBoosting && this.score > CONFIG.MIN_BOOST_SCORE) {
      this.score = Math.max(CONFIG.MIN_BOOST_SCORE, this.score - CONFIG.BOOST_DRAIN_RATE * dt);
      this.boostDropTimer += dt;
      if (this.boostDropTimer >= 0.16) {
        this.boostDropTimer = 0;
        const tail = this.segments[this.segments.length - 1];
        if (tail) {
          foods.push(createFood(tail.x, tail.y, true, this.skin.primary));
        }
      }
    } else {
      this.isBoosting = false;
    }

    const diff = normalizeAngle(this.targetAngle - this.angle);
    const turnRate = CONFIG.TURN_SPEED * (this.isBoosting ? 0.9 : 1.0);
    const maxTurn = turnRate * dt;
    if (Math.abs(diff) <= maxTurn) {
      this.angle = this.targetAngle;
    } else {
      this.angle += Math.sign(diff) * maxTurn;
    }
    this.angle = normalizeAngle(this.angle);

    const speed = this.isBoosting ? CONFIG.BOOST_SPEED : CONFIG.BASE_SPEED;
    this.x += Math.cos(this.angle) * speed * dt;
    this.y += Math.sin(this.angle) * speed * dt;

    // Yumshoq tebranish va ko'z pirpiratish
    this.wigglePhase += dt * (this.isBoosting ? 14 : 8.5);
    this.blinkTimer += dt;
    if (this.blinkTimer > 3.2) {
      this.isBlinking = true;
      if (this.blinkTimer > 3.36) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    this.segments[0].x = this.x;
    this.segments[0].y = this.y;

    const spacing = CONFIG.SEGMENT_SPACING;
    for (let i = 1; i < this.segments.length; i++) {
      const prev = this.segments[i - 1];
      const curr = this.segments[i];
      const dx = prev.x - curr.x;
      const dy = prev.y - curr.y;
      const dist = Math.hypot(dx, dy);

      if (dist > spacing) {
        const segAngle = Math.atan2(dy, dx);
        curr.x = prev.x - Math.cos(segAngle) * spacing;
        curr.y = prev.y - Math.sin(segAngle) * spacing;
      }
    }

    const desiredCount = this.getTargetSegmentCount();
    while (this.segments.length < desiredCount) {
      const last = this.segments[this.segments.length - 1];
      this.segments.push({ x: last.x, y: last.y });
    }
    while (this.segments.length > desiredCount && this.segments.length > CONFIG.INITIAL_LENGTH) {
      this.segments.pop();
    }
  }

  draw(ctx) {
    if (!this.alive || this.segments.length === 0) return;

    const baseRadius = this.getRadius();
    const len = this.segments.length;

    // 1. Yumshoq o'yinchoq tana segmentlari (dumdan boshga qarab)
    for (let i = len - 1; i >= 1; i--) {
      const seg = this.segments[i];
      const prev = this.segments[i - 1];
      const segAngle = Math.atan2(prev.y - seg.y, prev.x - seg.x);

      const t = i / len;
      let radiusScale = 1.0;
      if (t > 0.62) {
        const tailT = (t - 0.62) / 0.38;
        radiusScale = Math.max(0.28, 1 - Math.pow(tailT, 1.2) * 0.72);
      }

      // Yumshoq o'yinchoq sakrash/tebranish effekti
      const waveOffset = Math.sin(this.wigglePhase - i * 0.38) * (baseRadius * 0.14) * Math.min(1, t * 2.5);
      const perpAngle = segAngle + Math.PI / 2;
      const drawX = seg.x + Math.cos(perpAngle) * waveOffset;
      const drawY = seg.y + Math.sin(perpAngle) * waveOffset;
      const r = baseRadius * radiusScale;

      // Yumshoq soya
      ctx.beginPath();
      ctx.arc(drawX + 3, drawY + 5, r * 1.02, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fill();

      // Plush / Vinyl o'yinchoq hajmi
      const grad = ctx.createRadialGradient(
        drawX - r * 0.32,
        drawY - r * 0.32,
        r * 0.12,
        drawX,
        drawY,
        r
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.22, this.skin.primary);
      grad.addColorStop(0.82, this.skin.primary);
      grad.addColorStop(1, this.skin.secondary);

      ctx.beginPath();
      ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // O'yinchoq naqshlari (no'xat, yurakcha, chiziq yoki yulduzcha)
      if (i % 4 === 0 && r > 5) {
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(segAngle);

        if (this.skin.pattern === 'polka') {
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
          ctx.fillStyle = this.skin.stripe;
          ctx.globalAlpha = 0.85;
          ctx.fill();
        } else if (this.skin.pattern === 'stripes') {
          ctx.beginPath();
          ctx.roundRect(-r * 0.22, -r * 0.78, r * 0.44, r * 1.56, r * 0.2);
          ctx.fillStyle = this.skin.stripe;
          ctx.globalAlpha = 0.75;
          ctx.fill();
        } else if (this.skin.pattern === 'hearts') {
          ctx.fillStyle = this.skin.stripe;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.arc(-r * 0.16, -r * 0.1, r * 0.2, 0, Math.PI * 2);
          ctx.arc(r * 0.16, -r * 0.1, r * 0.2, 0, Math.PI * 2);
          ctx.lineTo(0, r * 0.35);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = this.skin.stripe;
          ctx.globalAlpha = 0.8;
          ctx.fill();
        }

        ctx.restore();
      }

      // O'yinchoq yaltiroq "highlight" nuqtasi
      if (r > 5.5) {
        ctx.beginPath();
        ctx.ellipse(drawX - r * 0.3, drawY - r * 0.32, r * 0.36, r * 0.18, -0.55, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
        ctx.fill();
      }

      // Tezlashishda yorqin halqa
      if (this.isBoosting && i % 4 === 0) {
        ctx.beginPath();
        ctx.arc(drawX, drawY, r * 1.22, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }

    // 2. Dum uchida kichik yumshoq "pom-pom" uchi
    const tailSeg = this.segments[len - 1];
    ctx.beginPath();
    ctx.arc(tailSeg.x, tailSeg.y, Math.max(5, baseRadius * 0.34), 0, Math.PI * 2);
    ctx.fillStyle = this.skin.stripe;
    ctx.fill();

    // 3. Yoqimtoy o'yinchoq boshi
    this.drawToyHead(ctx, baseRadius);

    // 4. Ism yorlig'i
    ctx.save();
    ctx.font = this.isPlayer ? '700 14px Fredoka, sans-serif' : '600 12px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    const labelY = this.y - baseRadius - 15;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillText(this.name, this.x + 1, labelY + 1);
    ctx.fillStyle = this.isPlayer ? '#fef08a' : '#ffffff';
    ctx.fillText(this.name, this.x, labelY);
    ctx.restore();
  }

  drawToyHead(ctx, r) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const headR = r * 1.18;

    // Bosh soyasi
    ctx.beginPath();
    ctx.arc(3, 5, headR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fill();

    // Yumshoq dumaloq o'yinchoq bosh
    const grad = ctx.createRadialGradient(-headR * 0.3, -headR * 0.32, headR * 0.1, 0, 0, headR);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.25, this.skin.primary);
    grad.addColorStop(0.85, this.skin.primary);
    grad.addColorStop(1, this.skin.secondary);

    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Bosh ustidagi yorqin o'yinchoq nuri
    ctx.beginPath();
    ctx.ellipse(-headR * 0.3, -headR * 0.35, headR * 0.35, headR * 0.17, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fill();

    // Pushti yoqimtoy yonoqchalar (Blush)
    const cheekX = headR * 0.22;
    const cheekY = headR * 0.62;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.ellipse(cheekX, cheekY * side, headR * 0.22, headR * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = this.skin.cheek;
      ctx.globalAlpha = 0.75;
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Yoqimtoy katta o'yinchoq ko'zlar
    const eyeX = headR * 0.38;
    const eyeY = headR * 0.42;
    const eyeR = headR * 0.33;

    [-1, 1].forEach((side) => {
      const ey = eyeY * side;

      if (this.isBlinking) {
        ctx.beginPath();
        ctx.moveTo(eyeX - eyeR * 0.5, ey);
        ctx.lineTo(eyeX + eyeR * 0.5, ey);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        // Oq ko'z oqi
        ctx.beginPath();
        ctx.arc(eyeX, ey, eyeR, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#1e293b';
        ctx.stroke();

        // Qora qorachiq
        ctx.beginPath();
        ctx.arc(eyeX + eyeR * 0.18, ey, eyeR * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();

        // Ikkita yoqimtoy yaltiroq nuqta
        ctx.beginPath();
        ctx.arc(eyeX + eyeX * 0.08 + eyeR * 0.05, ey - eyeR * 0.22, eyeR * 0.24, 0, Math.PI * 2);
        ctx.arc(eyeX - eyeR * 0.05, ey + eyeR * 0.2, eyeR * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
    });

    // Shirin kichik tabassum (Smile)
    ctx.beginPath();
    ctx.arc(headR * 0.58, 0, headR * 0.24, -0.85, 0.85);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.restore();
  }
}

// ==========================================
// 5. YORDAMCHI FUNKSIYALAR VA OB'EKTLAR
// ==========================================
function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function randomPointInArena(margin = 120) {
  const r = Math.sqrt(Math.random()) * (CONFIG.ARENA_RADIUS - margin);
  const theta = Math.random() * Math.PI * 2;
  return {
    x: Math.cos(theta) * r,
    y: Math.sin(theta) * r
  };
}

function createFood(x, y, isRemains = false, customColor = null) {
  const type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
  return {
    x,
    y,
    emoji: type.emoji,
    color: customColor || type.color,
    glow: type.glow,
    value: isRemains ? 14 : type.value,
    radius: isRemains ? 11.5 : type.radius,
    isRemains,
    pulsePhase: Math.random() * Math.PI * 2
  };
}

// ==========================================
// 6. ASOSIY O'YIN ENGINE VA RENDERER
// ==========================================
class SnakeGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.minimapCanvas = document.getElementById('minimapCanvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    this.sound = new SoundEngine();
    this.network = new GameNetworkManager();

    this.selectedSkin = SNAKE_SKINS[0];
    this.player = null;
    this.snakes = [];
    this.foods = [];
    this.particles = [];

    this.camera = { x: 0, y: 0, zoom: 1 };
    this.pointer = { x: 0, y: 0, active: false };
    this.joystick = { active: false, angle: 0 };
    this.isRunning = false;
    this.lastTime = 0;
    this.hudTimer = 0;

    this.setupUI();
    this.setupInputs();
    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.initDemoWorld();
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setupUI() {
    const skinSelector = document.getElementById('skinSelector');
    skinSelector.innerHTML = '';

    SNAKE_SKINS.forEach((skin, idx) => {
      const card = document.createElement('div');
      card.className = 'skin-option' + (idx === 0 ? ' active' : '');
      card.innerHTML = `
        <div class="skin-preview-bar" style="background: radial-gradient(circle at 30% 30%, #ffffff 5%, ${skin.primary} 40%, ${skin.secondary} 100%);"></div>
        <span class="skin-name">${skin.name}</span>
      `;
      card.addEventListener('click', () => {
        document.querySelectorAll('.skin-option').forEach((el) => el.classList.remove('active'));
        card.classList.add('active');
        this.selectedSkin = skin;
      });
      skinSelector.appendChild(card);
    });

    document.getElementById('playBtn').addEventListener('click', () => this.startGame());
    document.getElementById('restartBtn').addEventListener('click', () => this.startGame());

    const soundBtn = document.getElementById('soundToggleBtn');
    soundBtn.addEventListener('click', () => {
      this.sound.init();
      const on = this.sound.toggle();
      soundBtn.textContent = on ? '🔊' : '🔇';
    });
  }

  setupInputs() {
    window.addEventListener('mousemove', (e) => {
      this.pointer.x = e.clientX - window.innerWidth / 2;
      this.pointer.y = e.clientY - window.innerHeight / 2;
      this.pointer.active = true;
    });

    window.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
      if (this.player && this.player.alive) {
        this.player.isBoosting = true;
      }
    });

    window.addEventListener('mouseup', () => {
      if (this.player) {
        this.player.isBoosting = false;
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        if (this.isRunning && this.player && this.player.alive) {
          e.preventDefault();
          this.player.isBoosting = true;
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && this.player) {
        this.player.isBoosting = false;
      }
    });

    const joyZone = document.getElementById('joystickZone');
    const joyStick = document.getElementById('joystickStick');
    const maxDist = 38;

    const handleTouchMove = (touch) => {
      const rect = joyZone.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = touch.clientX - centerX;
      const dy = touch.clientY - centerY;
      const dist = Math.min(maxDist, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);

      joyStick.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
      this.joystick.active = true;
      this.joystick.angle = angle;
    };

    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      handleTouchMove(e.touches[0]);
    }, { passive: false });

    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      handleTouchMove(e.touches[0]);
    }, { passive: false });

    const resetJoystick = () => {
      this.joystick.active = false;
      joyStick.style.transform = 'translate(0px, 0px)';
    };

    joyZone.addEventListener('touchend', resetJoystick);
    joyZone.addEventListener('touchcancel', resetJoystick);

    const mobileBoostBtn = document.getElementById('mobileBoostBtn');
    mobileBoostBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.player && this.player.alive) this.player.isBoosting = true;
    }, { passive: false });

    mobileBoostBtn.addEventListener('touchend', () => {
      if (this.player) this.player.isBoosting = false;
    });
  }

  initDemoWorld() {
    this.snakes = [];
    this.foods = [];
    this.particles = [];

    for (let i = 0; i < CONFIG.TARGET_FOOD_COUNT; i++) {
      const pt = randomPointInArena(80);
      this.foods.push(createFood(pt.x, pt.y, false));
    }

    for (let i = 0; i < CONFIG.INITIAL_BOTS; i++) {
      this.spawnBot(i);
    }
  }

  spawnBot(index) {
    const pt = randomPointInArena(300);
    const skin = SNAKE_SKINS[index % SNAKE_SKINS.length];
    const name = BOT_NAMES[index % BOT_NAMES.length] + (index >= BOT_NAMES.length ? `_${index}` : '');
    const initialScore = 100 + Math.floor(Math.random() * 240);

    const bot = new ToySnake({
      id: 'bot_' + Math.random().toString(36).slice(2, 9),
      name,
      x: pt.x,
      y: pt.y,
      angle: Math.random() * Math.PI * 2,
      skin,
      isPlayer: false,
      initialScore
    });
    this.snakes.push(bot);
  }

  startGame() {
    this.sound.init();
    this.sound.startMusic();

    const rawName = document.getElementById('playerNameInput').value.trim();
    const playerName = rawName || 'Pippa';

    this.initDemoWorld();

    this.player = new ToySnake({
      id: 'player_main',
      name: playerName,
      x: 0,
      y: 0,
      angle: 0,
      skin: this.selectedSkin,
      isPlayer: true,
      initialScore: 100
    });

    this.snakes.push(this.player);
    this.camera.x = 0;
    this.camera.y = 0;
    this.camera.zoom = 1;
    this.isRunning = true;

    document.getElementById('startMenu').classList.add('hidden');
    document.getElementById('gameOverMenu').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
  }

  killSnake(snake, killer = null, reason = 'Boshqa o‘yinchoqqa urildingiz!') {
    if (!snake.alive) return;
    snake.alive = false;

    if (killer && killer.alive) {
      killer.kills += 1;
    }

    for (let i = 0; i < snake.segments.length; i += 2) {
      const seg = snake.segments[i];
      const scatterX = seg.x + (Math.random() - 0.5) * 18;
      const scatterY = seg.y + (Math.random() - 0.5) * 18;
      this.foods.push(createFood(scatterX, scatterY, true, snake.skin.primary));
    }

    // Konfetti va o'yinchoq zarrachalari
    for (let p = 0; p < 30; p++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 210;
      this.particles.push({
        x: snake.x,
        y: snake.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 4 + Math.random() * 5,
        color: p % 3 === 0 ? snake.skin.primary : (p % 3 === 1 ? snake.skin.stripe : '#fde047'),
        life: 0.75 + Math.random() * 0.4
      });
    }

    if (snake.isPlayer) {
      this.sound.playDie();
      this.isRunning = false;
      const survivalSec = Math.max(1, Math.floor((performance.now() - snake.spawnTime) / 1000));

      document.getElementById('deathReason').textContent = reason;
      document.getElementById('finalScore').textContent = Math.floor(snake.score);
      document.getElementById('finalLength').textContent = snake.segments.length;
      document.getElementById('finalKills').textContent = snake.kills;
      document.getElementById('finalTime').textContent = `${survivalSec} soniya`;

      setTimeout(() => {
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('gameOverMenu').classList.remove('hidden');
      }, 650);
    } else {
      setTimeout(() => {
        if (this.snakes.filter((s) => s.alive && !s.isPlayer).length < CONFIG.INITIAL_BOTS) {
          this.spawnBot(Math.floor(Math.random() * BOT_NAMES.length));
        }
      }, 1500);
    }
  }

  update(dt) {
    if (this.player && this.player.alive) {
      if (this.joystick.active) {
        this.player.targetAngle = this.joystick.angle;
      } else if (this.pointer.active) {
        this.player.targetAngle = Math.atan2(this.pointer.y, this.pointer.x);
      }
      this.network.sendPlayerInput(this.player.targetAngle, this.player.isBoosting);
    }

    for (let i = 0; i < this.snakes.length; i++) {
      const snake = this.snakes[i];
      if (!snake.alive) continue;

      if (!snake.isPlayer) {
        snake.updateAI(dt, this.foods, this.snakes);
      }
      snake.update(dt, this.foods);

      const distFromCenter = Math.hypot(snake.x, snake.y);
      if (distFromCenter + snake.getRadius() >= CONFIG.ARENA_RADIUS) {
        this.killSnake(snake, null, 'Arena chegarasiga urildingiz!');
        continue;
      }

      const headR = snake.getRadius();
      const magnetRadius = headR * 2.25;

      for (let f = this.foods.length - 1; f >= 0; f--) {
        const food = this.foods[f];
        const dx = snake.x - food.x;
        const dy = snake.y - food.y;
        const dist = Math.hypot(dx, dy);

        if (dist < magnetRadius) {
          food.x += (dx / (dist || 1)) * 285 * dt;
          food.y += (dy / (dist || 1)) * 285 * dt;
        }

        if (dist < headR + food.radius * 0.78) {
          snake.score += food.value;
          if (snake.isPlayer) {
            this.sound.playEat(food.isRemains);
          }
          this.foods.splice(f, 1);
        }
      }
    }

    for (let i = 0; i < this.snakes.length; i++) {
      const attacker = this.snakes[i];
      if (!attacker.alive) continue;

      const attackerR = attacker.getRadius() * 0.82;

      for (let j = 0; j < this.snakes.length; j++) {
        if (i === j) continue;
        const target = this.snakes[j];
        if (!target.alive) continue;

        const targetR = target.getRadius() * 0.85;
        const hitDist = attackerR + targetR;

        for (let s = 2; s < target.segments.length; s++) {
          const seg = target.segments[s];
          const dx = attacker.x - seg.x;
          const dy = attacker.y - seg.y;
          if (dx * dx + dy * dy < hitDist * hitDist) {
            this.killSnake(attacker, target, `"${target.name}" o‘yinchoq iloniga urildingiz!`);
            break;
          }
        }
        if (!attacker.alive) break;
      }
    }

    this.snakes = this.snakes.filter((s) => s.alive);

    while (this.foods.length < CONFIG.TARGET_FOOD_COUNT) {
      const pt = randomPointInArena(90);
      this.foods.push(createFood(pt.x, pt.y, false));
    }

    for (let p = this.particles.length - 1; p >= 0; p--) {
      const pt = this.particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(p, 1);
      }
    }

    if (this.player && this.player.alive) {
      this.camera.x += (this.player.x - this.camera.x) * Math.min(1, dt * 8);
      this.camera.y += (this.player.y - this.camera.y) * Math.min(1, dt * 8);

      const targetZoom = Math.max(0.55, 1.05 - (this.player.getRadius() - 13.5) * 0.022);
      this.camera.zoom += (targetZoom - this.camera.zoom) * Math.min(1, dt * 3);
    } else if (this.snakes.length > 0) {
      const focus = this.snakes[0];
      this.camera.x += (focus.x - this.camera.x) * Math.min(1, dt * 4);
      this.camera.y += (focus.y - this.camera.y) * Math.min(1, dt * 4);
    }

    this.hudTimer += dt;
    if (this.hudTimer >= 0.2) {
      this.hudTimer = 0;
      this.updateHUD();
    }
  }

  updateHUD() {
    if (this.player && this.player.alive) {
      document.getElementById('scoreVal').textContent = Math.floor(this.player.score);
      document.getElementById('lengthVal').textContent = this.player.segments.length;
      document.getElementById('killsVal').textContent = this.player.kills;
    }

    const sorted = [...this.snakes].sort((a, b) => b.score - a.score);
    document.getElementById('aliveCount').textContent = `${sorted.length} tirik`;

    const lbList = document.getElementById('leaderboardList');
    lbList.innerHTML = '';

    sorted.slice(0, 10).forEach((s, idx) => {
      const li = document.createElement('li');
      li.className = 'lb-item' + (s.isPlayer ? ' is-player' : '');
      li.innerHTML = `
        <span class="lb-rank-name">
          <span>${idx + 1}.</span>
          <span class="lb-dot" style="background:${s.skin.primary}"></span>
          <span>${this.escapeHTML(s.name)}</span>
        </span>
        <span class="lb-score">${Math.floor(s.score)}</span>
      `;
      lbList.appendChild(li);
    });
  }

  escapeHTML(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  render() {
    const ctx = this.ctx;
    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.fillStyle = '#081810';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    this.drawArena(ctx);

    const viewHalfW = (w / 2) / this.camera.zoom + 120;
    const viewHalfH = (h / 2) / this.camera.zoom + 120;
    const minX = this.camera.x - viewHalfW;
    const maxX = this.camera.x + viewHalfW;
    const minY = this.camera.y - viewHalfH;
    const maxY = this.camera.y + viewHalfH;

    const timeSec = performance.now() / 1000;
    for (let i = 0; i < this.foods.length; i++) {
      const f = this.foods[i];
      if (f.x < minX || f.x > maxX || f.y < minY || f.y > maxY) continue;

      const pulse = 1 + Math.sin(timeSec * 4.5 + f.pulsePhase) * 0.14;
      const r = f.radius * pulse;

      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = f.glow;
      ctx.fill();

      if (f.isRemains) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, r * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = f.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x - r * 0.25, f.y - r * 0.25, r * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      } else {
        ctx.font = `${Math.round(r * 2.15)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(f.emoji, f.x, f.y);
      }
    }

    const sortedSnakes = [...this.snakes].sort((a, b) => a.score - b.score);
    for (let i = 0; i < sortedSnakes.length; i++) {
      sortedSnakes[i].draw(ctx);
    }

    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
    this.renderMinimap();
  }

  drawArena(ctx) {
    const R = CONFIG.ARENA_RADIUS;

    const bgGrad = ctx.createRadialGradient(0, 0, 200, 0, 0, R);
    bgGrad.addColorStop(0, '#163524');
    bgGrad.addColorStop(0.75, '#11291c');
    bgGrad.addColorStop(1, '#0b1c13');

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.clip();

    const gridSize = 90;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const startX = Math.floor((this.camera.x - (w / 2) / this.camera.zoom) / gridSize) * gridSize;
    const endX = this.camera.x + (w / 2) / this.camera.zoom + gridSize;
    const startY = Math.floor((this.camera.y - (h / 2) / this.camera.zoom) / gridSize) * gridSize;
    const endY = this.camera.y + (h / 2) / this.camera.zoom + gridSize;

    ctx.strokeStyle = 'rgba(167, 243, 208, 0.07)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = startX; x <= endX; x += gridSize) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }
    for (let y = startY; y <= endY; y += gridSize) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 14;
    ctx.shadowColor = '#fb7185';
    ctx.shadowBlur = 24;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  renderMinimap() {
    const mCtx = this.minimapCtx;
    const size = 150;
    const center = size / 2;
    const scale = (center - 8) / CONFIG.ARENA_RADIUS;

    mCtx.clearRect(0, 0, size, size);

    mCtx.beginPath();
    mCtx.arc(center, center, center - 2, 0, Math.PI * 2);
    mCtx.fillStyle = 'rgba(12, 29, 20, 0.92)';
    mCtx.fill();

    for (let i = 0; i < this.snakes.length; i++) {
      const s = this.snakes[i];
      if (!s.alive) continue;
      const mx = center + s.x * scale;
      const my = center + s.y * scale;

      mCtx.beginPath();
      mCtx.arc(mx, my, s.isPlayer ? 4.4 : 2.5, 0, Math.PI * 2);
      mCtx.fillStyle = s.isPlayer ? '#fde047' : s.skin.primary;
      mCtx.fill();
    }
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.snakeGame = new SnakeGame();
});