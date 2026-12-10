import * as THREE from 'three';

/**
 * High-resolution procedural PBR maps (albedo + bump/roughness) and
 * futuristic animated-style interface textures for the FUTUREVERSE AAA studio.
 */

export function createFloorTextures() {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#0d1322';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const plankRows = 4;
  const plankH = size / plankRows;

  for (let row = 0; row < plankRows; row += 1) {
    const y = row * plankH;
    const offset = row % 2 === 0 ? 0 : size * 0.5;

    for (let col = -1; col < 2; col += 1) {
      const x = col * size + offset;
      const shade = 16 + ((row * 5 + col) % 4) * 3;
      ctx.fillStyle = `rgb(${shade}, ${shade + 7}, ${shade + 19})`;
      ctx.fillRect(x + 2, y + 2, size - 4, plankH - 4);

      bCtx.fillStyle = '#b4b4b4';
      bCtx.fillRect(x + 2, y + 2, size - 4, plankH - 4);

      // Subtle architectural brushed slate grain
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
      bCtx.strokeStyle = 'rgba(135, 135, 135, 0.45)';
      ctx.lineWidth = 1;
      for (let g = 8; g < plankH - 6; g += 9) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + g);
        ctx.lineTo(x + size - 6, y + g + ((g % 3) - 1));
        ctx.stroke();

        bCtx.beginPath();
        bCtx.moveTo(x + 4, y + g);
        bCtx.lineTo(x + size - 6, y + g + ((g % 3) - 1));
        bCtx.stroke();
      }
    }

    // Grout seam
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, y, size, 3);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, y, size, 3);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 5);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 5);

  return { map, bumpMap };
}

export function createWallTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#11182b';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1200; i += 1) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle architectural panel seam lines
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.04)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRugTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a0f1c';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const alt = (x + y) % 8 === 0;
      ctx.fillStyle = alt ? 'rgba(148, 163, 184, 0.05)' : 'rgba(0, 0, 0, 0.14)';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDeskSurfaceTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < size; i += 3) {
    const alpha = i % 9 === 0 ? 0.045 : 0.015;
    ctx.fillStyle = `rgba(148, 163, 184, ${alpha})`;
    ctx.fillRect(0, i, size, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createAvatarFaceTexture() {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Natural warm-medium skin tone gradient
  const skinGrad = ctx.createLinearGradient(0, 0, 0, height);
  skinGrad.addColorStop(0, '#d6a17c');
  skinGrad.addColorStop(0.6, '#cc9570');
  skinGrad.addColorStop(1, '#b8825e');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle cheekbone & jawline shading
  ctx.fillStyle = 'rgba(92, 54, 34, 0.14)';
  ctx.fillRect(0, 175, width, 81);

  // Eyebrows (centered around x = 128 on front face UV)
  ctx.fillStyle = '#141824';
  ctx.fillRect(92, 96, 26, 6);
  ctx.fillRect(138, 96, 26, 6);

  // Eyes (sclera + iris + pupil + specular catchlight)
  [105, 151].forEach((ex) => {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(ex, 116, 10, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(ex, 116, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(ex, 116, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 1.5, 114.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle nose shadow
  ctx.strokeStyle = 'rgba(110, 68, 45, 0.32)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(128, 116);
  ctx.lineTo(126, 144);
  ctx.lineTo(132, 146);
  ctx.stroke();

  // Confident neutral mouth
  ctx.strokeStyle = '#7c4a38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(114, 166);
  ctx.quadraticCurveTo(128, 171, 142, 166);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMainMonitorTexture() {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#040814');
  bg.addColorStop(0.55, '#09142c');
  bg.addColorStop(1, '#140c2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(0, 0, width, 42);
  ctx.fillStyle = '#00d4ff';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('MONITOR 02 // MY PROJECTS — CLICK TO OPEN', 22, 26);
  ctx.fillStyle = '#a78bfa';
  ctx.fillText('ANMOL KUMAR   |   ACTIVE', width - 255, 26);

  const projects = [
    {
      x: 32,
      y: 68,
      title: 'StudyMate AI',
      stack: 'React Native • Expo • TS • FastAPI • Python',
      desc: 'AI-powered Android learning & smart study productivity app.',
      accent: '#00d4ff',
    },
    {
      x: 522,
      y: 68,
      title: 'KisanSetu',
      stack: 'Hackathon Project • Supply Pooling • AI Pricing',
      desc: 'Farmer-to-market platform for transparent agri trading.',
      accent: '#10b981',
    },
    {
      x: 32,
      y: 282,
      title: 'Sanskari AI Assistant',
      stack: 'Python • Gemini Live • LiveKit • PyQt6 • SQLite',
      desc: 'Voice conversation, automation & screen analysis desktop AI.',
      accent: '#8b5cf6',
    },
    {
      x: 522,
      y: 282,
      title: 'Calculator & FUTUREVERSE',
      stack: 'Python • CustomTkinter • SymPy | React • R3F',
      desc: 'Multi-functional desktop suite + 3D interactive portfolio.',
      accent: '#38bdf8',
    },
  ];

  projects.forEach((p) => {
    ctx.fillStyle = 'rgba(10, 18, 36, 0.92)';
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.fillRect(p.x, p.y, 468, 192);
    ctx.strokeRect(p.x, p.y, 468, 192);

    ctx.fillStyle = p.accent;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('PORTFOLIO PROJECT // CLICK MONITOR', p.x + 22, p.y + 34);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(p.title, p.x + 22, p.y + 76);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    ctx.fillText(p.desc, p.x + 22, p.y + 114);

    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(p.stack, p.x + 22, p.y + 160);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createLeftMonitorTexture() {
  const width = 640;
  const height = 400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060a17';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(0, 212, 255, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  ctx.fillStyle = '#00d4ff';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('MONITOR 01 // ABOUT ME', 32, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('ANMOL KUMAR', 32, 98);

  ctx.fillStyle = '#a78bfa';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ASPIRING FULL-STACK DEVELOPER', 32, 130);

  const lines = [
    'DEGREE:    BCA Student (Sityog Institute / AKU)',
    'LOCATION:  Bihar, India (2nd Year)',
    'SKILLS:    Python, C, HTML, CSS, Git, GitHub',
    'LEARNING:  JavaScript & Full Stack Web Dev',
  ];
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px monospace';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 32, 184 + idx * 34);
  });

  ctx.fillStyle = 'rgba(0, 212, 255, 0.16)';
  ctx.fillRect(32, 326, 250, 38);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('CLICK TO OPEN ABOUT ME', 48, 350);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSideMonitorTexture() {
  const width = 512;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(139, 92, 246, 0.52)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('MONITOR 03 // DEV DASHBOARD', 36, 58);

  const cards = [
    { label: 'TECHNICAL SKILLS', val: 'Python • C • HTML/CSS • Git', color: '#00d4ff' },
    { label: 'EDUCATION', val: 'BCA (2025-28) • ADCA • BSEB', color: '#8b5cf6' },
    { label: 'ACHIEVEMENTS', val: 'HackSphere 2.0 & 2K25', color: '#38bdf8' },
    { label: 'CERTIFICATES', val: '8 Verified Certificates', color: '#a78bfa' },
    { label: 'GITHUB', val: 'github.com/Anmolkumar108', color: '#00d4ff' },
  ];

  cards.forEach((c, i) => {
    const y = 98 + i * 116;
    ctx.fillStyle = '#0b1224';
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 1.5;
    ctx.fillRect(34, y, width - 68, 94);
    ctx.strokeRect(34, y, width - 68, 94);

    ctx.fillStyle = c.color;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(c.label, 52, y + 32);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '18px sans-serif';
    ctx.fillText(c.val, 52, y + 66);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px monospace';
  ctx.fillText('CLICK MONITOR FOR FULLSCREEN OS', 36, 718);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWallFrameTexture({
  title,
  subtitle,
  badge,
  accent = '#00d4ff',
  variant = 'certificate',
  hasPhoto = false,
}) {
  const width = 1024;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const drawWrapped = (text, x, startY, maxWidth, lineHeight, font, color, align = 'left') => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    const words = String(text || '').split(' ');
    let line = '';
    let y = startY;
    for (let i = 0; i < words.length; i += 1) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  };

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#050914');
  grad.addColorStop(1, '#0e1730');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  if (variant === 'profile') {
    ctx.fillStyle = accent;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(badge || 'ABOUT ME // DEVELOPER PROFILE', width / 2, 92);

    if (!hasPhoto) {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(width / 2, 310, 130, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.strokeRect(width / 2 - 148, 132, 296, 360);
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText(title, width / 2, 575);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(subtitle, width / 2, 628);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '24px monospace';
    ctx.fillText('BCA STUDENT  •  BIHAR, INDIA  •  CLICK TO VIEW', width / 2, 684);
    ctx.textAlign = 'left';
  } else if (variant === 'art') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    for (let r = 70; r <= 230; r += 48) {
      ctx.beginPath();
      ctx.arc(width / 2, height / 2 - 24, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(title, 76, height - 84);
  } else {
    // High-contrast Certificate / Degree frame readable from across the studio
    ctx.fillStyle = accent;
    ctx.fillRect(68, 72, width - 136, 54);
    ctx.fillStyle = '#040814';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(badge || 'CERTIFICATE', 88, 108);

    const nextY = drawWrapped(
      title,
      72,
      235,
      width - 144,
      78,
      'bold 62px sans-serif',
      '#ffffff'
    );

    drawWrapped(
      subtitle,
      72,
      Math.max(nextY + 26, 390),
      width - 144,
      44,
      'bold 30px sans-serif',
      '#cbd5e1'
    );

    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(72, height - 150);
    ctx.lineTo(width - 220, height - 150);
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = 'bold 24px monospace';
    ctx.fillText('CLICK CERTIFICATE TO INSPECT  ↗', 72, height - 96);

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(width - 126, height - 122, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#040814';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('✓', width - 126, height - 112);
    ctx.textAlign = 'left';
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createDigitalClockTexture() {
  const width = 512;
  const height = 192;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const updateClock = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const sep = now.getSeconds() % 2 === 0 ? ':' : ' ';
    const dateLabel = now
      .toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })
      .toUpperCase();

    ctx.fillStyle = '#040711';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(0, 212, 255, 0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 78px monospace';
    ctx.fillText(`${hh}${sep}${mm}`, 42, 118);

    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('FUTUREVERSE', 308, 76);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText(`${dateLabel} • LIVE`, 308, 112);

    texture.needsUpdate = true;
  };

  updateClock();
  texture.userData.updateClock = updateClock;
  return texture;
}

export function createNeonPlaqueTexture(text, subtext) {
  const width = 640;
  const height = 140;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#070b16';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(0, 212, 255, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, width - 12, height - 12);

  ctx.fillStyle = '#00d4ff';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, 72);

  if (subtext) {
    ctx.fillStyle = '#a78bfa';
    ctx.font = '16px monospace';
    ctx.fillText(subtext, width / 2, 110);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWelcomeHoloTexture() {
  const width = 1024;
  const height = 400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, 'rgba(4, 10, 24, 0.94)');
  bg.addColorStop(0.5, 'rgba(11, 20, 44, 0.88)');
  bg.addColorStop(1, 'rgba(20, 10, 42, 0.94)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Fine holographic grid overlay
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Outer glowing border & corner accents
  ctx.strokeStyle = '#00d4ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.fillStyle = '#a78bfa';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText("HELLO, I'M — FUTUREVERSE STUDIO", width / 2, 86);

  // Neon gradient typography for ANMOL KUMAR
  const textGrad = ctx.createLinearGradient(220, 140, 800, 220);
  textGrad.addColorStop(0, '#ffffff');
  textGrad.addColorStop(0.45, '#00d4ff');
  textGrad.addColorStop(1, '#c084fc');
  ctx.fillStyle = textGrad;
  ctx.font = 'bold 78px sans-serif';
  ctx.fillText('ANMOL KUMAR', width / 2, 196);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('ASPIRING FULL-STACK DEVELOPER', width / 2, 254);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px monospace';
  ctx.fillText('BCA STUDENT  ·  SECOND YEAR  ·  BIHAR, INDIA', width / 2, 324);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createIdCardTexture() {
  const width = 384;
  const height = 240;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0a1122';
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#00d4ff';
  ctx.fillRect(0, 0, width, 44);
  ctx.fillStyle = '#04060e';
  ctx.font = 'bold 17px monospace';
  ctx.fillText('FUTUREVERSE // DEVELOPER ID', 18, 28);

  ctx.fillStyle = '#172554';
  ctx.fillRect(20, 66, 86, 108);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(63, 104, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(63, 152, 30, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('ANMOL KUMAR', 124, 94);
  ctx.fillStyle = '#a78bfa';
  ctx.font = '14px monospace';
  ctx.fillText('ASPIRING FULL-STACK DEV', 124, 122);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '13px monospace';
  ctx.fillText('BCA STUDENT • BIHAR, INDIA', 124, 152);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('github.com/Anmolkumar108', 124, 178);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSkillHoloTexture({
  title,
  tag,
  badge,
  items = [],
  statusLabel = 'PRACTICING',
  accent = '#00d4ff',
  layout = 'bars',
}) {
  const width = 560;
  const height = 340;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#050b1c');
  grad.addColorStop(1, '#111633');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  ctx.fillStyle = accent;
  ctx.font = 'bold 15px monospace';
  ctx.fillText(tag, 32, 48);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(title, 32, 92);

  if (layout === 'radar') {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(445, 170, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0, 212, 255, 0.16)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(badge, 445, 179);
    ctx.textAlign = 'left';
  } else {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(402, 42, 124, 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(badge, 464, 79);
    ctx.textAlign = 'left';
  }

  items.slice(0, 4).forEach((item, idx) => {
    const y = 124 + idx * 38;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(32, y, 316, 30);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px monospace';
    ctx.fillText(`• ${item}`, 44, y + 20);
  });

  // Honest Status Pill (no invented percentages)
  ctx.fillStyle = '#0b152a';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.fillRect(32, 286, width - 64, 28);
  ctx.strokeRect(32, 286, width - 64, 28);
  ctx.fillStyle = accent;
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`STATUS: ${statusLabel}  •  CLICK PANEL TO INSPECT`, 48, 305);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createProjectHoloTexture({
  index,
  title,
  category,
  status,
  stack,
  summary,
  accent = '#00d4ff',
}) {
  const width = 1024;
  const height = 620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#050a18');
  grad.addColorStop(1, '#101531');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  // Top Header Ribbon (crisp high-contrast label visible across the room)
  ctx.fillStyle = accent;
  ctx.fillRect(46, 46, width - 92, 62);
  ctx.fillStyle = '#040814';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`PROJECT 0${index}  //  ${category.toUpperCase()}`, 68, 86);

  ctx.textAlign = 'right';
  ctx.fillText(status.toUpperCase(), width - 68, 86);
  ctx.textAlign = 'left';

  // Huge Crisp Project Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(title, 52, 200);

  // Clean word-wrapped summary (2-3 bold lines)
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#e2e8f0';
  const words = String(summary || '').split(' ');
  let line = '';
  let lineY = 278;
  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > width - 108 && line) {
      ctx.fillText(line, 52, lineY);
      line = words[i];
      lineY += 44;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, 52, lineY);
  }

  // Tech Stack Box
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.fillRect(48, height - 165, width - 96, 62);
  ctx.strokeRect(48, height - 165, width - 96, 62);
  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(stack, 70, height - 125);

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px monospace';
  ctx.fillText('CLICK DISPLAY FOR FULL DETAILS  ↗', 52, height - 56);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createEducationTimelineTexture() {
  const width = 768;
  const height = 320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060c1d';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('EDUCATION // MY ACADEMIC JOURNEY', 34, 52);

  ctx.strokeStyle = '#00d4ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 165);
  ctx.lineTo(width - 60, 165);
  ctx.stroke();

  const milestones = [
    { x: 112, year: '2023', label: 'Class 10th (BSEB)' },
    { x: 294, year: '2025', label: 'Class 12th (BSEB)' },
    { x: 476, year: 'COMP.', label: 'ADCA Diploma' },
    { x: 656, year: '2025-28', label: 'BCA (AKU Patna)' },
  ];

  milestones.forEach((m, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#00d4ff' : '#8b5cf6';
    ctx.beginPath();
    ctx.arc(m.x, 165, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 19px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(m.year, m.x, 126);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    ctx.fillText(m.label, m.x, 214);
  });
  ctx.textAlign = 'left';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createAchievementHoloTexture({
  title,
  date,
  recognition,
  accent = '#00d4ff',
}) {
  const width = 420;
  const height = 220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#050b19';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, width - 20, height - 20);

  ctx.fillStyle = accent;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('HACKATHON PARTICIPATION', 26, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText(title, 26, 94);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px monospace';
  ctx.fillText(`${date} • 24 HOURS`, 26, 134);

  ctx.fillStyle = '#a78bfa';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(recognition, 26, 174);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createContactTerminalTexture() {
  const width = 512;
  const height = 340;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#050b19';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#00d4ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  ctx.fillStyle = '#00d4ff';
  ctx.font = 'bold 19px monospace';
  ctx.fillText("LET'S CONNECT // ANMOL KUMAR", 32, 54);

  const rows = [
    { label: 'EMAIL', val: 'akanmolbhumihar09@gmail.com', color: '#38bdf8' },
    { label: 'GITHUB', val: 'github.com/Anmolkumar108', color: '#c4b5fd' },
    { label: 'LINKEDIN / LC', val: 'anmol-kumar | anmolsingh001', color: '#00d4ff' },
  ];

  rows.forEach((r, idx) => {
    const y = 104 + idx * 70;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(32, y, width - 64, 52);
    ctx.fillStyle = r.color;
    ctx.font = 'bold 14px monospace';
    ctx.fillText(r.label, 48, y + 22);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '16px monospace';
    ctx.fillText(r.val, 48, y + 42);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createBookPageTexture(side = 'left') {
  const width = 512;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Crisp luminous parchment-tech folio background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, side === 'left' ? '#e8f4fc' : '#f1edfe');
  grad.addColorStop(1, '#f8fafc');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = side === 'left' ? '#0284c7' : '#7c3aed';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, width - 44, height - 44);

  ctx.fillStyle = side === 'left' ? '#0369a1' : '#5b21b6';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(
    side === 'left' ? 'ANMOL KUMAR // EDUCATION' : 'ACADEMIC ARCHIVE // AKU',
    42,
    66
  );

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 84);
  ctx.lineTo(width - 42, 84);
  ctx.stroke();

  if (side === 'left') {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('BCA • SITYOG', 42, 140);
    ctx.fillStyle = '#334155';
    ctx.font = '20px monospace';
    ctx.fillText('2025 – 2028  |  AKU PATNA', 42, 174);

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(width / 2, 280, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width / 2, 280, 42, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CS / DEV', width / 2, 288);
    ctx.textAlign = 'left';

    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i === 0 ? '#0284c7' : 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(42, 390 + i * 28, i === 5 ? 260 : width - 84, 8);
    }
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('MILESTONES', 42, 138);

    const chapters = [
      '01 • BCA (2nd Year • AKU)',
      '02 • ADCA (Completed)',
      '03 • Class 12th (BSEB 62.2%)',
      '04 • Class 10th (BSEB 66.8%)',
    ];
    chapters.forEach((ch, idx) => {
      const y = 188 + idx * 78;
      ctx.fillStyle = idx % 2 === 0 ? '#e0f2fe' : '#ede9fe';
      ctx.fillRect(42, y, width - 84, 54);
      ctx.strokeStyle = idx % 2 === 0 ? '#0284c7' : '#7c3aed';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, y, width - 84, 54);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 21px monospace';
      ctx.fillText(ch, 58, y + 34);
    });
  }

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(side === 'left' ? 'PAGE 01' : 'PAGE 02', width - 120, height - 44);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
