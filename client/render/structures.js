import { PAL } from './tiles.js';

function lighten(hex, amt) {
  let r = parseInt(hex.slice(1, 3), 16) + amt;
  let g = parseInt(hex.slice(3, 5), 16) + amt;
  let b = parseInt(hex.slice(5, 7), 16) + amt;
  return 'rgb(' + Math.min(255, r) + ',' + Math.min(255, g) + ',' + Math.min(255, b) + ')';
}

export function drawClassicStructure(pen, s, frameCount) {
  const { id, x, y, w, h } = s;
  if (id === 'bench') { pen.rect(x, y + 2, w, 2, '#8a6a3a'); pen.rect(x, y, 1, h, '#6b4e10'); pen.rect(x + w - 1, y, 1, h, '#6b4e10'); pen.rect(x, y + h - 1, w, 1, '#6b4e10'); }
  else if (id === 'cottage') {
    pen.rect(x + 2, y + 6, w - 4, h - 6, '#8a6a3a'); pen.rect(x + 2, y + 6, w - 4, 1, '#a08050');
    for (let ry = 0; ry < 6; ry++) { const rw = w - ry * 2; if (rw > 0) pen.rect(x + ry, y + ry, rw, 1, '#b04040'); }
    pen.rect(x + 8, y + 10, 4, 6, '#5a3a1a'); pen.px(x + 11, y + 13, '#ffd700');
    pen.rect(x + 4, y + 9, 3, 3, '#5a9aea'); pen.rect(x + 14, y + 9, 3, 3, '#5a9aea');
  } else if (id === 'fountain') {
    for (let dy = 0; dy < 10; dy++) for (let dx = 0; dx < 10; dx++) {
      const dist = Math.sqrt((dx - 5) ** 2 + (dy - 5) ** 2);
      if (dist < 5 && dist > 3) pen.px(x + dx, y + dy, '#7a7a7a');
      else if (dist <= 3) pen.px(x + dx, y + dy, Math.sin(frameCount * 0.1 + dx + dy) > 0 ? PAL.waterLight : PAL.water);
    }
    if (frameCount % 3 === 0) { const sy = Math.sin(frameCount * 0.15) * 2; pen.px(x + 5, y + 2 + sy, PAL.waterLight); pen.px(x + 5, y + 1 + sy, '#aaddff'); }
  } else if (id === 'toolshed') {
    pen.rect(x, y + 4, w, h - 4, '#5a3a1a');
    for (let ry = 0; ry < 4; ry++) pen.rect(x + ry, y + ry, w - ry * 2, 1, '#6b4e10');
    pen.rect(x + 6, y + 7, 4, 5, '#3a2a0a'); pen.rect(x + 1, y + 5, 1, 5, '#888'); pen.px(x + 1, y + 4, '#aaa');
  } else if (id === 'greenhouse') {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) pen.px(x + dx, y + dy, 'rgba(100,200,140,0.4)');
    pen.rect(x, y, w, 1, '#60e090'); pen.rect(x, y + h - 1, w, 1, '#60e090'); pen.rect(x, y, 1, h, '#60e090'); pen.rect(x + w - 1, y, 1, h, '#60e090');
    pen.px(x + 4, y + 8, PAL.sprout); pen.px(x + 8, y + 6, '#e04040'); pen.px(x + 12, y + 9, PAL.flower_yellow);
  } else if (id === 'bridge') {
    pen.rect(x, y, w, 1, '#8a6a3a'); pen.rect(x, y + h - 1, w, 1, '#8a6a3a');
    for (let bx = 0; bx < w; bx += 3) pen.rect(x + bx, y, 2, h, '#a08050');
    pen.rect(x, y + 2, 1, h - 4, '#6b4e10'); pen.rect(x + w - 1, y + 2, 1, h - 4, '#6b4e10');
  } else if (id === 'jeffrey_house') {
    pen.rect(x + 1, y + 5, w - 2, h - 5, '#E06050');
    for (let ry = 0; ry < 5; ry++) pen.rect(x + ry, y + ry, w - ry * 2, 1, '#c03030');
    pen.rect(x + 5, y + 7, 4, 5, '#8a3030'); pen.px(x + 8, y + 9, '#ffd700');
    pen.rect(x + 7, y - 2, 1, 4, '#888'); pen.px(x + 7, y - 3, '#ff4040'); pen.px(x + 6, y - 2, '#ff6060');
    pen.text('J', x + 3, y + 7, '#fff');
  } else if (id === 'claude_library') {
    pen.rect(x + 1, y + 4, w - 2, h - 4, '#4080d0');
    for (let ry = 0; ry < 4; ry++) pen.rect(x + ry, y + ry, w - ry * 2, 1, '#3060b0');
    for (let i = 0; i < 4; i++) { pen.px(x + 3 + i * 2, y + 6, ['#e04040','#ffd700','#4ade80','#a78bfa'][i]); pen.px(x + 3 + i * 2, y + 7, ['#e04040','#ffd700','#4ade80','#a78bfa'][i]); }
    pen.text('C', x + 3, y + 9, '#fff');
  } else if (id === 'gpt4_observatory') {
    pen.rect(x + 2, y + 6, w - 4, h - 6, '#8060d0');
    for (let dy = 0; dy < 6; dy++) for (let dx = 0; dx < w; dx++) { if (Math.sqrt((dx - w/2) ** 2 + dy ** 2) < 6) pen.px(x + dx, y + dy, '#6040b0'); }
    const tA = Math.sin(frameCount * 0.01) * 2; pen.rect(x + 7, y + 2 + tA, 5, 1, '#888'); pen.px(x + 12, y + 1 + tA, '#aaa');
    pen.text('G', x + 4, y + 9, '#fff');
  } else if (id === 'gemini_workshop') {
    pen.rect(x + 1, y + 4, w - 2, h - 4, '#30b060');
    for (let ry = 0; ry < 4; ry++) pen.rect(x + ry, y + ry, w - ry * 2, 1, '#208040');
    const gx = x + 7, gy = y + 8, ga = frameCount * 0.02;
    for (let i = 0; i < 6; i++) pen.px(gx + Math.cos(ga + i * Math.PI / 3) * 2, gy + Math.sin(ga + i * Math.PI / 3) * 2, '#ffd700');
    pen.text('GE', x + 2, y + 9, '#fff');
  } else if (id === 'codex_tower') {
    pen.rect(x + 2, y + 4, w - 4, h - 4, '#d07020'); pen.rect(x + 1, y + 4, w - 2, 1, '#ffa050');
    pen.rect(x + 5, y - 2, 1, 6, '#888'); pen.px(x + 5, y - 3, '#fb923c');
    if (frameCount % 30 < 15) { pen.px(x + 3, y - 1, 'rgba(251,146,60,0.5)'); pen.px(x + 7, y - 1, 'rgba(251,146,60,0.5)'); }
    pen.text('CX', x + 1, y + 8, '#fff');
  } else if (id === 'archway') {
    pen.rect(x, y, 3, h, '#ffd700'); pen.rect(x + w - 3, y, 3, h, '#ffd700');
    for (let dx = 3; dx < w - 3; dx++) { pen.px(x + dx, y, '#ffd700'); pen.px(x + dx, y + 1, '#ddb700'); }
    pen.text('AI GARDEN', x + 2, y + 3, '#ffd700');
  } else if (id === 'flag') {
    pen.rect(x, y, 1, h, '#888');
    for (let fy = 0; fy < 6; fy++) for (let fx = 0; fx < 8; fx++) {
      pen.px(x + 1 + fx, y + fy + Math.sin(frameCount * 0.08 + fx * 0.3) * 0.5, fx < 4 ? '#e04040' : '#ffd700');
    }
    pen.px(x, y - 1, '#ffd700');
  } else if (id === 'farm') {
    // Fenced area with dirt/soil inside and a small barn
    // Fence border
    pen.rect(x, y, w, 1, '#8a6a3a'); pen.rect(x, y + h - 1, w, 1, '#8a6a3a');
    pen.rect(x, y, 1, h, '#8a6a3a'); pen.rect(x + w - 1, y, 1, h, '#8a6a3a');
    // Fence posts
    for (let fx = 0; fx < w; fx += 4) { pen.rect(x + fx, y - 1, 1, 2, '#a08050'); pen.rect(x + fx, y + h - 1, 1, 2, '#a08050'); }
    // Dirt/soil inside
    for (let dy = 1; dy < h - 1; dy++) for (let dx = 1; dx < w - 1; dx++) {
      const sr = ((dx * 7 + dy * 13) % 11) / 11;
      pen.px(x + dx, y + dy, sr < 0.5 ? PAL.soil : PAL.soilDark);
    }
    // Furrows
    for (let fy = 3; fy < h - 2; fy += 3) for (let fx = 2; fx < w - 2; fx++) pen.px(x + fx, y + fy, PAL.dirtDark);
    // Sprouts in rows
    for (let fy = 4; fy < h - 2; fy += 3) for (let fx = 3; fx < w - 3; fx += 3) { pen.px(x + fx, y + fy, PAL.sprout); pen.px(x + fx, y + fy - 1, '#2a7a2a'); }
    // Small barn (right side)
    pen.rect(x + 13, y + 2, 6, 6, '#8a3030'); // walls
    for (let ry = 0; ry < 3; ry++) pen.rect(x + 13 + ry, y + ry, 6 - ry * 2, 1, '#c03030'); // red roof
    pen.rect(x + 15, y + 5, 2, 3, '#5a2020'); // door
  } else if (id === 'lighthouse') {
    // Tall white/gray tower with blinking light
    // Base (wider)
    pen.rect(x + 1, y + 14, 6, 6, '#9a9a9a');
    pen.rect(x + 1, y + 14, 6, 1, '#b0b0b0');
    // Tower body (narrow)
    pen.rect(x + 2, y + 4, 4, 10, '#e0e0d0');
    pen.rect(x + 2, y + 4, 1, 10, '#c8c8b8'); // shadow side
    // Red stripes
    pen.rect(x + 2, y + 7, 4, 1, '#c03030');
    pen.rect(x + 2, y + 11, 4, 1, '#c03030');
    // Top platform
    pen.rect(x + 1, y + 3, 6, 1, '#888');
    pen.rect(x + 2, y + 2, 4, 1, '#aaa');
    // Blinking light at top
    const lightPulse = (Math.sin(frameCount * 0.08) + 1) / 2;
    const lightBright = lightPulse > 0.5 ? 1 : 0.2;
    pen.ctx.globalAlpha = lightBright;
    pen.px(x + 3, y + 1, '#ffff00'); pen.px(x + 4, y + 1, '#ffff00');
    pen.px(x + 3, y, '#ffffaa'); pen.px(x + 4, y, '#ffffaa');
    // Light beam glow
    if (lightPulse > 0.5) {
      pen.ctx.globalAlpha = 0.15;
      for (let r = 1; r <= 4; r++) {
        pen.px(x + 3 - r, y + 1, '#ffff80'); pen.px(x + 4 + r, y + 1, '#ffff80');
      }
    }
    pen.ctx.globalAlpha = 1;
    // Door
    pen.rect(x + 3, y + 17, 2, 3, '#5a3a1a');
  } else if (id === 'dock') {
    // Wooden planks extending into water area, with posts
    // Main deck
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) {
      const plank = ((dx + dy * 3) % 5) / 5;
      pen.px(x + dx, y + dy, plank < 0.3 ? '#6b4a2a' : plank < 0.7 ? '#8a6a3a' : '#a08050');
    }
    // Plank lines
    for (let dx = 0; dx < w; dx += 3) pen.rect(x + dx, y, 1, h, '#5a3a1a');
    // Support posts
    pen.rect(x, y + h, 2, 3, '#4a2a10'); pen.rect(x + w - 2, y + h, 2, 3, '#4a2a10');
    pen.rect(x + w / 2 - 1, y + h, 2, 3, '#4a2a10');
    // Rope/railing
    pen.rect(x, y - 1, w, 1, '#a08050');
    // Mooring post
    pen.rect(x + w - 3, y - 1, 2, 2, '#5a3a1a'); pen.px(x + w - 2, y - 2, '#888');
  } else if (id === 'windmill') {
    // Stone base with rotating blades
    // Stone base
    pen.rect(x + 2, y + 8, 8, 10, '#9a8a6a');
    pen.rect(x + 2, y + 8, 8, 1, '#b0a080');
    pen.rect(x + 3, y + 8, 1, 10, '#8a7a5a'); // stone texture
    pen.rect(x + 7, y + 10, 1, 8, '#8a7a5a');
    // Door
    pen.rect(x + 4, y + 14, 3, 4, '#5a3a1a'); pen.px(x + 6, y + 16, '#ffd700');
    // Window
    pen.px(x + 4, y + 10, '#5a9aea'); pen.px(x + 5, y + 10, '#5a9aea');
    // Rotating blades
    const angle = frameCount * 0.02;
    const cx2 = x + 6, cy2 = y + 5;
    // Hub
    pen.px(cx2, cy2, '#888'); pen.px(cx2 + 1, cy2, '#888');
    // 4 blades
    for (let b = 0; b < 4; b++) {
      const ba = angle + b * Math.PI / 2;
      for (let r = 1; r <= 6; r++) {
        const bx = cx2 + Math.cos(ba) * r;
        const by = cy2 + Math.sin(ba) * r;
        pen.px(bx, by, r < 4 ? '#a08050' : '#c8b07a');
        // Blade width
        pen.px(bx + Math.cos(ba + Math.PI/2) * 0.5, by + Math.sin(ba + Math.PI/2) * 0.5, '#8a6a3a');
      }
    }
  } else if (id === 'tavern') {
    // Warm building with chimney smoke and orange-lit windows
    // Walls
    pen.rect(x + 1, y + 4, w - 2, h - 4, '#6b4e10');
    pen.rect(x + 1, y + 4, w - 2, 1, '#8a6a3a');
    // Roof
    for (let ry = 0; ry < 4; ry++) pen.rect(x + ry, y + ry, w - ry * 2, 1, '#5a2a0a');
    // Door
    pen.rect(x + 6, y + 7, 4, 5, '#3a2a0a');
    pen.px(x + 9, y + 9, '#ffd700'); // doorknob
    // Sign above door
    pen.rect(x + 5, y + 5, 6, 2, '#8a6a3a');
    pen.text('T', x + 7, y + 5, '#ffd700');
    // Orange-lit windows (warm glow)
    const winGlow = Math.sin(frameCount * 0.04) * 0.15 + 0.85;
    pen.ctx.globalAlpha = winGlow;
    pen.px(x + 3, y + 7, '#ff8c00'); pen.px(x + 4, y + 7, '#ff8c00');
    pen.px(x + 3, y + 8, '#ffa030'); pen.px(x + 4, y + 8, '#ffa030');
    pen.px(x + 11, y + 7, '#ff8c00'); pen.px(x + 12, y + 7, '#ff8c00');
    pen.px(x + 11, y + 8, '#ffa030'); pen.px(x + 12, y + 8, '#ffa030');
    pen.ctx.globalAlpha = 1;
    // Chimney
    pen.rect(x + 12, y - 2, 2, 4, '#5a3a1a');
    // Smoke particles from chimney
    for (let si = 0; si < 3; si++) {
      const smokeY = y - 3 - si * 2 - (frameCount * 0.03 % 4);
      const smokeX = x + 12 + Math.sin(frameCount * 0.02 + si * 1.5) * 1.5;
      const smokeAlpha = 0.3 - si * 0.08;
      if (smokeAlpha > 0) {
        pen.ctx.globalAlpha = smokeAlpha;
        pen.px(smokeX, smokeY, '#aaa');
        pen.px(smokeX + 1, smokeY, '#999');
        pen.ctx.globalAlpha = 1;
      }
    }
  } else if (id === 'church') {
    // Chapel with steeple and cross
    pen.rect(x + 2, y + 6, w - 4, h - 6, '#c8b07a'); // walls
    pen.rect(x + 2, y + 6, w - 4, 1, '#d4c090'); // trim
    // Steeple
    for (let ry = 0; ry < 5; ry++) {
      const rw = 8 - ry * 2;
      if (rw > 0) pen.rect(x + 4 + ry, y + ry + 1, rw, 1, '#8a6a3a');
    }
    // Cross on top
    pen.rect(x + 7, y - 2, 2, 4, '#ffd700');
    pen.rect(x + 6, y - 1, 4, 1, '#ffd700');
    // Door
    pen.rect(x + 6, y + 12, 4, 6, '#5a3a1a');
    pen.px(x + 9, y + 15, '#ffd700'); // doorknob
    // Stained glass windows
    const glassGlow = Math.sin(frameCount * 0.03) * 0.3 + 0.7;
    pen.px(x + 4, y + 9, `rgba(255,200,50,${glassGlow})`);
    pen.px(x + 5, y + 9, `rgba(255,200,50,${glassGlow})`);
    pen.px(x + 10, y + 9, `rgba(100,150,255,${glassGlow})`);
    pen.px(x + 11, y + 9, `rgba(100,150,255,${glassGlow})`);
    // Bell glow
    if (frameCount % 300 < 20) {
      pen.px(x + 7, y, '#fff');
      pen.px(x + 8, y, '#fff');
    }
  } else if (id === 'market') {
    // Market stalls with colored awnings
    for (let stall = 0; stall < 3; stall++) {
      const sx = x + stall * 6;
      pen.rect(sx, y + 4, 5, 6, '#8a6a3a'); // counter
      // Awning (colored stripes)
      const awningColors = ['#e04040', '#4ade80', '#60a5fa'];
      pen.rect(sx, y + 1, 6, 3, awningColors[stall]);
      pen.rect(sx, y + 2, 6, 1, '#fff');
      // Goods on counter
      pen.px(sx + 1, y + 3, '#ffd700');
      pen.px(sx + 3, y + 3, '#fb923c');
    }
  } else if (id === 'garden_gate') {
    // Ornamental gate
    pen.rect(x, y, 2, h, '#4a8a4a');
    pen.rect(x + w - 2, y, 2, h, '#4a8a4a');
    pen.rect(x, y, w, 2, '#4ade80');
    // Arch
    for (let ax = 3; ax < w - 3; ax++) {
      const ay = Math.floor(Math.sin((ax - 3) / (w - 6) * Math.PI) * 3);
      pen.px(x + ax, y + 2 - ay, '#4ade80');
    }
    // Sign
    pen.rect(x + 3, y + 1, w - 6, 1, '#2a5a2a');
    // Lanterns
    const lanternGlow = Math.sin(frameCount * 0.05) * 0.3 + 0.7;
    pen.px(x + 1, y - 1, `rgba(255,200,50,${lanternGlow})`);
    pen.px(x + w - 2, y - 1, `rgba(255,200,50,${lanternGlow})`);
  } else if (id === 'monument') {
    // Golden monument/obelisk
    pen.rect(x + 2, y + 4, 4, 8, '#c8a840');
    pen.rect(x + 3, y + 2, 2, 2, '#d4b850');
    pen.rect(x + 3, y, 2, 2, '#ffd700');
    // Glow
    const mGlow = Math.sin(frameCount * 0.02) * 0.2 + 0.4;
    for (let dy = -1; dy <= 12; dy++) {
      for (let dx = -1; dx <= 8; dx++) {
        const dist = Math.sqrt((dx - 4) ** 2 + (dy - 5) ** 2);
        if (dist > 3 && dist < 5) {
          pen.px(x + dx, y + dy, `rgba(255,215,0,${mGlow * (1 - dist / 5) * 0.3})`);
        }
      }
    }
  } else if (id === 'plaza') {
    // Cobblestone plaza
    for (let py = 0; py < h; py++) {
      for (let ppx = 0; ppx < w; ppx++) {
        const r = ((ppx * 7 + py * 13) % 17) / 17;
        pen.px(x + ppx, y + py, r < 0.4 ? '#9a8a6a' : r < 0.7 ? '#b0a080' : '#8a7a5a');
      }
    }
    // Center decoration
    pen.px(x + 12, y + 3, '#ffd700');
    pen.px(x + 11, y + 3, '#ffd700');
  }
}

