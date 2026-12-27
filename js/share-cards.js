/**
 * share-cards.js — 精致分享卡片（Canvas 2D 纯本地绘制，无外部字体 / 图片依赖）。
 *
 * 导出：
 *   drawDuoWeatherCard(opts) / createDuoWeatherCard(opts) -> Promise<HTMLCanvasElement>
 *   drawMemoCard(opts)       / createMemoCard(opts)       -> Promise<HTMLCanvasElement>
 *
 * 双人天气卡 opts:
 *   { mode:'duo', me:{ name, city, temp, unit:'°C', weather, high, low, icon? },
 *     friend:{ ... }, dateText }
 * 纪念日卡 opts:
 *   { mode:'memo', kind:'birthday'|'meet'|'love'|'promise'|'custom',
 *     title, subtitle, dateText, footerText, days? }
 *
 * 画布逻辑尺寸 1080×1350（导出即 1080×1350）。opts.size 可选，用于自定义导出尺寸。
 */

const C = {
  ink: '#0D2438',
  sub: '#466C8E',
  sky: '#E9F4FF',
  orange: '#FFAC1A',
  orangeSoft: '#FFF4E0',
  blue: '#286CEB',
  blueSoft: '#EAF3FF',
  white: '#FFFFFF',
  line: '#D6E7F8',
  cloudEdge: '#BFD8F0',
};

const FONT_STACK = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif";
const BASE_W = 1080;
const BASE_H = 1350;
const PAD_X = 104;

function font(weight, size) {
  return `${weight} ${size}px ${FONT_STACK}`;
}

function clampNum(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function resolveSize(size) {
  let w = BASE_W;
  let h = BASE_H;
  if (Array.isArray(size)) {
    w = Number(size[0]) || w;
    h = Number(size[1]) || h;
  } else if (size && typeof size === 'object') {
    w = Number(size.width || size.w || size[0]) || w;
    h = Number(size.height || size.h || size[1]) || h;
  } else if (typeof size === 'string') {
    const m = size.match(/(\d+)\s*[x×*]\s*(\d+)/i);
    if (m) {
      w = Number(m[1]) || w;
      h = Number(m[2]) || h;
    }
  }
  return { width: Math.max(320, Math.round(w)), height: Math.max(400, Math.round(h)) };
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function strokeArc(ctx, cx, cy, r, start, end, color, width, cap = 'round') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, start, end);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.stroke();
  ctx.restore();
}

// 单行文字：超出宽度时逐级缩小字号，仍放不下则省略号截断
function fitText(ctx, text, maxWidth, startSize, minSize, weight) {
  const str = String(text == null ? '' : text);
  let size = startSize;
  ctx.font = font(weight, size);
  while (size > minSize && ctx.measureText(str).width > maxWidth) {
    size -= 2;
    ctx.font = font(weight, size);
  }
  if (ctx.measureText(str).width <= maxWidth) return { text: str, size };
  let cut = str;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1);
  }
  return { text: `${cut}…`, size };
}

function drawFitText(ctx, text, x, y, maxWidth, startSize, minSize, weight, color, align = 'left') {
  const fitted = fitText(ctx, text, maxWidth, startSize, minSize, weight);
  ctx.save();
  ctx.font = font(weight, fitted.size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fitted.text, x, y);
  ctx.restore();
  return fitted;
}

// 多行换行（按字符断行，适合中文），超出 maxLines 时末行省略号收尾
function wrapLines(ctx, text, maxWidth, maxLines, weight, size) {
  const str = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!str) return [];
  ctx.font = font(weight, size);
  const lines = [];
  let cur = '';
  let truncated = false;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    const test = cur + ch;
    if (ctx.measureText(test).width > maxWidth && cur) {
      if (lines.length === maxLines - 1) {
        truncated = true;
        break;
      }
      lines.push(cur);
      cur = ch;
    } else {
      cur = test;
    }
  }
  if (!truncated && cur) lines.push(cur);
  if (truncated) {
    let last = cur;
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines.push(`${last}…`);
  }
  return lines;
}

function drawSpacedText(ctx, text, x, y, spacing, weight, size, color, align = 'left') {
  const str = String(text == null ? '' : text);
  ctx.save();
  ctx.font = font(weight, size);
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  const chars = Array.from(str);
  let total = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    total += w;
    return w;
  });
  total += spacing * Math.max(0, chars.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.textAlign = 'left';
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.restore();
}

function normTemp(temp, unit) {
  let raw = temp == null ? '' : String(temp).trim();
  const u = unit || '°C';
  raw = raw.replace(/°?\s*[cCＣfF]$/g, '').replace(/℃/g, '').replace(/°$/g, '').trim();
  if (!raw) raw = '--';
  return { num: raw, unit: u.startsWith('°') ? u : `°${u}` };
}

function formatDegree(v) {
  if (v == null || v === '') return '--';
  const s = String(v).trim().replace(/℃/g, '').replace(/°\s*[cCfF]$/, '').replace(/°$/, '').trim();
  if (!s) return '--';
  return `${s}°`;
}

function normWeather(weather) {
  const s = String(weather == null ? '' : weather).toLowerCase();
  if (/雷|thunder|storm|lightning|bolt/.test(s)) return 'thunder';
  if (/雪|snow|sleet|blizzard/.test(s)) return 'snow';
  if (/雨|rain|drizzle|shower/.test(s)) return 'rain';
  if (/雾|霾|fog|haze|mist|smog/.test(s)) return 'fog';
  if (/多云|晴间|少云|云|cloud|partly/.test(s)) return 'cloudy';
  if (/阴|overcast/.test(s)) return 'overcast';
  if (/晴|sun|clear/.test(s)) return 'sunny';
  return 'sunny';
}

/* ------------------------------------------------------------ 矢量天气图标 */

function drawSunGlyph(ctx, cx, cy, r, opts = {}) {
  const rays = opts.rays !== false;
  const rayLen = opts.rayLen != null ? opts.rayLen : r * 0.42;
  const rayGap = opts.rayGap != null ? opts.rayGap : r * 0.28;
  const rayWidth = opts.rayWidth != null ? opts.rayWidth : Math.max(2, r * 0.2);
  const glow = opts.glow !== false;

  ctx.save();
  if (glow) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 2.4);
    g.addColorStop(0, 'rgba(255,172,26,0.30)');
    g.addColorStop(0.55, 'rgba(255,172,26,0.10)');
    g.addColorStop(1, 'rgba(255,172,26,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const body = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.15, cx, cy, r * 1.15);
  body.addColorStop(0, '#FFD778');
  body.addColorStop(0.55, '#FFB63A');
  body.addColorStop(1, '#FF9A12');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  if (rays) {
    ctx.strokeStyle = '#FFAC1A';
    ctx.lineWidth = rayWidth;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
      const r0 = r + rayGap;
      const r1 = r + rayGap + rayLen;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function cloudPath(ctx, cx, cy, w) {
  const u = w / 100;
  ctx.beginPath();
  ctx.arc(cx - 24 * u, cy + 8 * u, 20 * u, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(cx - 1 * u, cy - 14 * u, 25 * u, Math.PI * 1.15, Math.PI * 1.85);
  ctx.arc(cx + 26 * u, cy + 8 * u, 20 * u, Math.PI * 1.5, Math.PI * 0.5);
  ctx.closePath();
}

function drawCloud(ctx, cx, cy, w, tone = 'light') {
  const u = w / 100;
  ctx.save();
  ctx.shadowColor = tone === 'back' ? 'rgba(40,108,235,0.10)' : 'rgba(40,108,235,0.20)';
  ctx.shadowBlur = 16 * u;
  ctx.shadowOffsetY = 8 * u;
  cloudPath(ctx, cx, cy, w);
  const g = ctx.createLinearGradient(cx, cy - 34 * u, cx, cy + 30 * u);
  if (tone === 'back') {
    g.addColorStop(0, '#F2F8FF');
    g.addColorStop(1, '#D3E6FA');
  } else {
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(1, '#D7E9FB');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  ctx.save();
  cloudPath(ctx, cx, cy, w);
  ctx.strokeStyle = tone === 'back' ? '#C9DFF5' : C.cloudEdge;
  ctx.lineWidth = Math.max(1.5, 2.4 * u);
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawWeatherIcon(ctx, type, cx, cy, size) {
  const u = size / 100;
  ctx.save();
  ctx.translate(cx, cy);

  if (type === 'sunny') {
    drawSunGlyph(ctx, 0, 0, 21 * u, { rayLen: 10 * u, rayGap: 7 * u, rayWidth: 5.5 * u });
  } else if (type === 'cloudy') {
    drawSunGlyph(ctx, 17 * u, -17 * u, 16 * u, { rayLen: 8 * u, rayGap: 5 * u, rayWidth: 4.6 * u });
    drawCloud(ctx, -5 * u, 12 * u, 84 * u, 'light');
  } else if (type === 'overcast') {
    drawCloud(ctx, 13 * u, -10 * u, 72 * u, 'back');
    drawCloud(ctx, -7 * u, 15 * u, 88 * u, 'light');
  } else if (type === 'rain') {
    drawCloud(ctx, 0, -14 * u, 90 * u, 'light');
    const drops = [-23, 0, 23];
    const grad = ctx.createLinearGradient(0, 16 * u, 0, 42 * u);
    grad.addColorStop(0, '#5C9BF5');
    grad.addColorStop(1, '#286CEB');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 6.5 * u;
    ctx.lineCap = 'round';
    drops.forEach((dx, i) => {
      const top = i === 1 ? 14 * u : 20 * u;
      ctx.beginPath();
      ctx.moveTo(dx * u + 2 * u, top);
      ctx.lineTo(dx * u - 4 * u, top + 18 * u);
      ctx.stroke();
    });
  } else if (type === 'snow') {
    drawCloud(ctx, 0, -14 * u, 90 * u, 'light');
    const flakes = [[-24, 29], [0, 36], [24, 29]];
    ctx.strokeStyle = '#63A9F6';
    ctx.lineWidth = 3.6 * u;
    ctx.lineCap = 'round';
    flakes.forEach(([fx, fy]) => {
      const r = 7.5 * u;
      for (let k = 0; k < 3; k += 1) {
        const a = (Math.PI / 3) * k + Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(fx * u - Math.cos(a) * r, fy * u - Math.sin(a) * r);
        ctx.lineTo(fx * u + Math.cos(a) * r, fy * u + Math.sin(a) * r);
        ctx.stroke();
      }
    });
  } else if (type === 'thunder') {
    drawCloud(ctx, 0, -16 * u, 90 * u, 'back');
    const bolt = [[4, -4], [-12, 20], [-2, 20], [-9, 44], [15, 13], [4, 13], [12, -4]];
    const g = ctx.createLinearGradient(0, -4 * u, 0, 44 * u);
    g.addColorStop(0, '#FFD06B');
    g.addColorStop(1, '#FF9A12');
    ctx.beginPath();
    bolt.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * u, py * u);
      else ctx.lineTo(px * u, py * u);
    });
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.shadowColor = 'rgba(255,172,26,0.35)';
    ctx.shadowBlur = 10 * u;
    ctx.fill();
    ctx.shadowColor = 'transparent';
  } else if (type === 'fog') {
    drawCloud(ctx, 0, -18 * u, 84 * u, 'back');
    ctx.strokeStyle = '#9CC4E8';
    ctx.lineWidth = 6 * u;
    ctx.lineCap = 'round';
    const rows = [[-30, 30, 20], [-20, 34, 35], [-28, 16, 50]];
    rows.forEach(([x0, x1, y]) => {
      ctx.beginPath();
      ctx.moveTo(x0 * u, y * u);
      ctx.lineTo(x1 * u, y * u);
      ctx.stroke();
    });
  } else {
    drawSunGlyph(ctx, 0, 0, 21 * u, { rayLen: 10 * u, rayGap: 7 * u, rayWidth: 5.5 * u });
  }
  ctx.restore();
}

/* ------------------------------------------------------------ 画布与通用版式 */

function setupCanvas(size) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    throw new Error('share-cards.js 需要浏览器 DOM 环境（document.createElement）才能绘制卡片');
  }
  const dim = resolveSize(size);
  const canvas = document.createElement('canvas');
  canvas.width = dim.width;
  canvas.height = dim.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法获取 Canvas 2D 上下文');
  const scale = dim.width / BASE_W;
  const W = BASE_W;
  const H = dim.height / scale;
  ctx.scale(scale, scale);
  return { canvas, ctx, W, H };
}

async function waitFonts() {
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  } catch (e) {
    // 字体加载失败时退回系统字体继续绘制
  }
}

function drawCardBase(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#F7FBFF');
  bg.addColorStop(0.55, '#EFF7FF');
  bg.addColorStop(1, '#E9F4FF');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  let glow = ctx.createRadialGradient(W * 0.1, H * 0.04, 0, W * 0.1, H * 0.04, W * 0.66);
  glow.addColorStop(0, 'rgba(255,255,255,0.95)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  glow = ctx.createRadialGradient(W * 0.95, H * 0.92, 0, W * 0.95, H * 0.92, W * 0.62);
  glow.addColorStop(0, 'rgba(40,108,235,0.12)');
  glow.addColorStop(1, 'rgba(40,108,235,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  glow = ctx.createRadialGradient(W * 0.9, H * 0.06, 0, W * 0.9, H * 0.06, W * 0.4);
  glow.addColorStop(0, 'rgba(255,172,26,0.10)');
  glow.addColorStop(1, 'rgba(255,172,26,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const rect = { x: 48, y: 48, w: W - 96, h: H - 96, r: 56 };
  rect.right = rect.x + rect.w;
  rect.bottom = rect.y + rect.h;

  ctx.save();
  ctx.shadowColor = 'rgba(13,36,56,0.16)';
  ctx.shadowBlur = 56;
  ctx.shadowOffsetY = 24;
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rect.r);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rect.r);
  ctx.strokeStyle = 'rgba(40,108,235,0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  return rect;
}

function clipCard(ctx, rect) {
  ctx.save();
  roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rect.r);
  ctx.clip();
}

// 右上角同心弧（避开日期文字：日期右边界为 rect.right - 150）
function drawCornerTopRight(ctx, rect) {
  const cx = rect.right - 6;
  const cy = rect.y + 6;
  strokeArc(ctx, cx, cy, 146, Math.PI * 0.46, Math.PI * 1.02, 'rgba(40,108,235,0.10)', 3, 'round');
  strokeArc(ctx, cx, cy, 116, Math.PI * 0.50, Math.PI * 0.98, 'rgba(40,108,235,0.18)', 3, 'round');

  const g = ctx.createLinearGradient(cx - 84, cy + 84, cx, cy);
  g.addColorStop(0, '#FFC24A');
  g.addColorStop(0.55, C.orange);
  g.addColorStop(1, '#FF9A12');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 84, Math.PI * 0.52, Math.PI * 0.96);
  ctx.strokeStyle = g;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  const a = Math.PI * 0.52;
  const ex = cx + Math.cos(a) * 84;
  const ey = cy + Math.sin(a) * 84;
  ctx.beginPath();
  ctx.arc(ex, ey, 7, 0, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex, ey, 4, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();
}

// 左下角同心弧（收敛在角落，不压底部分隔线与品牌字）
function drawCornerBottomLeft(ctx, rect) {
  const cx = rect.x + 6;
  const cy = rect.bottom - 6;
  strokeArc(ctx, cx, cy, 112, -Math.PI * 0.46, -Math.PI * 0.04, 'rgba(40,108,235,0.10)', 3, 'round');
  strokeArc(ctx, cx, cy, 78, -Math.PI * 0.44, -Math.PI * 0.06, 'rgba(255,172,26,0.42)', 5, 'round');
}

function measurePill(ctx, text, size, weight, padX, hasDot) {
  ctx.font = font(weight, size);
  const tw = ctx.measureText(String(text)).width;
  return Math.ceil(padX * 2 + tw + (hasDot ? 20 : 0));
}

// 胶囊标签；align 决定 x 是左边界 / 中心 / 右边界，y 为顶部
function drawPill(ctx, x, y, opt) {
  const {
    text, size = 28, weight = 700, height = 60, padX = 24,
    bg = C.blueSoft, color = C.blue, dot = null, dotColor = C.blue,
    align = 'left', stroke = null, maxWidth = 0,
  } = opt;
  let label = String(text == null ? '' : text);
  let fs = size;
  const hasDot = Boolean(dot);
  let w = measurePill(ctx, label, fs, weight, padX, hasDot);
  if (maxWidth > 0 && w > maxWidth) {
    const fitted = fitText(ctx, label, Math.max(20, maxWidth - padX * 2 - (hasDot ? 20 : 0)), fs, 18, weight);
    label = fitted.text;
    fs = fitted.size;
    w = Math.min(maxWidth, measurePill(ctx, label, fs, weight, padX, hasDot));
  }
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.save();
  roundRectPath(ctx, px, y, w, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.font = font(weight, fs);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  let tx = px + padX;
  if (hasDot) {
    ctx.beginPath();
    ctx.arc(tx + 7, y + height / 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
    tx += 20;
  }
  ctx.fillStyle = color;
  ctx.fillText(label, tx, y + height / 2 + 2);
  ctx.restore();
  return w;
}

function drawHeader(ctx, rect, opt) {
  const top = rect.y + 76;
  drawPill(ctx, rect.x + PAD_X, top, {
    text: opt.pillText, dot: true, dotColor: opt.dotColor || C.blue,
    bg: opt.pillBg || C.blueSoft, color: opt.pillColor || C.blue,
    size: 28, weight: 700, height: 60, padX: 24, maxWidth: 420,
  });
  // 右侧留出 150px 给右上角装饰弧，日期文字不会被弧线穿过
  drawFitText(ctx, opt.dateText || '', rect.right - 150, top + 39, 440, 30, 22, 500, C.sub, 'right');
}

// 居中的品牌落款：APEXON 天气
function drawBrand(ctx, cx, y, size = 26) {
  const spacing = 4;
  ctx.save();
  ctx.font = font(700, size);
  const chars = Array.from('APEXON');
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const wordW = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  ctx.font = font(500, Math.round(size * 0.92));
  const tail = ' 天气';
  const tailW = ctx.measureText(tail).width;
  const startX = cx - (wordW + tailW) / 2;
  ctx.restore();

  drawSpacedText(ctx, 'APEXON', startX, y, spacing, 700, size, C.blue, 'left');
  ctx.save();
  ctx.font = font(500, Math.round(size * 0.92));
  ctx.fillStyle = C.sub;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(tail, startX + wordW, y);
  ctx.restore();
}

function drawDivider(ctx, rect, lineY) {
  const x0 = rect.x + PAD_X;
  const x1 = rect.right - PAD_X;
  const grad = ctx.createLinearGradient(x0, 0, x1, 0);
  grad.addColorStop(0, 'rgba(214,231,248,0)');
  grad.addColorStop(0.18, '#D6E7F8');
  grad.addColorStop(0.82, '#D6E7F8');
  grad.addColorStop(1, 'rgba(214,231,248,0)');
  ctx.save();
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, lineY);
  ctx.lineTo(x1, lineY);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(540, lineY, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(540, lineY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();
  ctx.restore();
}

function drawFooter(ctx, rect) {
  const lineY = rect.bottom - 136;
  const baseY = rect.bottom - 68;
  drawDivider(ctx, rect, lineY);
  drawBrand(ctx, 540, baseY, 26);
}

// 中间连接徽章：白圆 + 浅蓝底环 + 橙色弧线 + 小太阳
function drawLinkMedallion(ctx, cx, cy, r = 64) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.2);
  glow.addColorStop(0, 'rgba(255,172,26,0.16)');
  glow.addColorStop(1, 'rgba(255,172,26,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'rgba(13,36,56,0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.restore();

  strokeArc(ctx, cx, cy, r, 0, Math.PI * 2, C.sky, 10, 'round');
  strokeArc(ctx, cx, cy, r, Math.PI * 0.52, Math.PI * 0.96, 'rgba(40,108,235,0.32)', 4, 'round');

  const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, '#FFC24A');
  g.addColorStop(0.55, C.orange);
  g.addColorStop(1, '#FF9A12');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI * 0.86, Math.PI * 0.34);
  ctx.strokeStyle = g;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  const endA = Math.PI * 0.34;
  ctx.beginPath();
  ctx.arc(cx + Math.cos(endA) * r, cy + Math.sin(endA) * r, 7, 0, Math.PI * 2);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + Math.cos(endA) * r, cy + Math.sin(endA) * r, 4, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();

  drawSunGlyph(ctx, cx, cy, r * 0.25, { rayLen: r * 0.14, rayGap: r * 0.09, rayWidth: r * 0.075, glow: false });
}

function normalizePerson(p, fallbackName) {
  const src = p && typeof p === 'object' ? p : {};
  const name = String(src.name || fallbackName || '').trim();
  const city = String(src.city || src.name || fallbackName || '').trim();
  return {
    name,
    city,
    temp: normTemp(src.temp, src.unit || '°C'),
    weather: String(src.weather == null ? '' : src.weather).trim(),
    weatherType: normWeather(src.weather),
    high: formatDegree(src.high),
    low: formatDegree(src.low),
  };
}

function drawBigTemp(ctx, cx, baseY, temp, maxWidth) {
  const { num, unit } = temp;
  let numSize = 190;
  let unitSize = 58;
  const gap = 6;
  const measure = () => {
    ctx.font = font(700, numSize);
    const nw = ctx.measureText(num).width;
    ctx.font = font(600, unitSize);
    const uw = ctx.measureText(unit).width;
    return { nw, uw, total: nw + gap + uw };
  };
  let m = measure();
  while (m.total > maxWidth && numSize > 88) {
    numSize -= 6;
    unitSize = Math.max(32, Math.round(numSize * 0.31));
    m = measure();
  }
  const startX = cx - m.total / 2;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = font(700, numSize);
  ctx.fillText(num, startX, baseY);
  ctx.fillStyle = C.sub;
  ctx.font = font(600, unitSize);
  ctx.fillText(unit, startX + m.nw + gap, baseY - numSize * 0.64);
  ctx.restore();
}

/* ------------------------------------------------------------ 双人天气卡 */

export async function drawDuoWeatherCard(opts = {}) {
  const { canvas, ctx, W, H } = setupCanvas(opts.size);
  await waitFonts();

  const rect = drawCardBase(ctx, W, H);
  const me = normalizePerson(opts.me, '我');
  const friend = normalizePerson(opts.friend, 'TA');

  // 卡片内装饰（裁切在圆角内）
  clipCard(ctx, rect);
  let wash = ctx.createRadialGradient(540, rect.y + 40, 0, 540, rect.y + 40, 520);
  wash.addColorStop(0, 'rgba(233,244,255,0.95)');
  wash.addColorStop(0.6, 'rgba(233,244,255,0.35)');
  wash.addColorStop(1, 'rgba(233,244,255,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(rect.x, rect.y, rect.w, 560);
  drawCornerTopRight(ctx, rect);
  drawCornerBottomLeft(ctx, rect);
  ctx.restore();

  drawHeader(ctx, rect, {
    pillText: '两地天气',
    dotColor: C.blue,
    pillBg: C.blueSoft,
    pillColor: C.blue,
    dateText: opts.dateText || '',
  });

  const y0 = rect.y + 170;
  const footerH = 158;
  const y1 = rect.bottom - footerH;
  const heroH = y1 - y0;
  const nameY = y0 + 38;
  const cityY = y0 + 104;
  const iconY = y0 + 282;
  const tempBase = y0 + 634;
  const weatherY = y0 + 708;
  const pillCenterY = y0 + 800;
  const leftX = 540 - 228;
  const rightX = 540 + 228;
  const colW = 384;

  // 中轴细线（上、下）
  const lineTop = rect.y + 76 + 60 + 28;
  const vGrad = (yA, yB, fadeAtTop) => {
    const g = ctx.createLinearGradient(0, yA, 0, yB);
    g.addColorStop(0, fadeAtTop ? 'rgba(214,231,248,0)' : '#D6E7F8');
    g.addColorStop(1, fadeAtTop ? '#D6E7F8' : 'rgba(214,231,248,0)');
    return g;
  };
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = vGrad(lineTop, iconY - 96, true);
  ctx.beginPath();
  ctx.moveTo(540, lineTop);
  ctx.lineTo(540, iconY - 96);
  ctx.stroke();
  ctx.strokeStyle = vGrad(iconY + 96, pillCenterY - 54, false);
  ctx.beginPath();
  ctx.moveTo(540, iconY + 96);
  ctx.lineTo(540, pillCenterY - 54);
  ctx.stroke();
  ctx.restore();

  // 两侧到徽章的细线
  const drawSideLine = (xNear, dir) => {
    const xFar = xNear + dir * 40;
    const g = ctx.createLinearGradient(xFar, 0, xNear, 0);
    g.addColorStop(0, 'rgba(198,222,245,0)');
    g.addColorStop(1, '#C6DEF5');
    ctx.save();
    ctx.strokeStyle = g;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xFar, iconY);
    ctx.lineTo(xNear, iconY);
    ctx.stroke();
    ctx.restore();
  };
  drawSideLine(466, 1);
  drawSideLine(614, -1);

  drawLinkMedallion(ctx, 540, iconY, 64);

  const drawPerson = (p, cx) => {
    // 名字（可缩小 / 截断）
    drawFitText(ctx, p.name, cx, nameY, colW - 40, 36, 24, 600, C.blue, 'center');
    // 城市
    drawFitText(ctx, p.city, cx, cityY, colW - 12, 54, 32, 700, C.ink, 'center');
    // 天气图标
    drawWeatherIcon(ctx, p.weatherType, cx, iconY, 218);
    // 大温度
    drawBigTemp(ctx, cx, tempBase, p.temp, colW - 12);
    // 天气文字
    drawFitText(ctx, p.weather, cx, weatherY, colW - 20, 38, 24, 500, C.sub, 'center');
    // 高低温胶囊
    const label = `最高 ${p.high}   最低 ${p.low}`;
    drawPill(ctx, cx, pillCenterY - 28, {
      text: label, size: 28, weight: 500, height: 56, padX: 28,
      bg: '#F2F8FF', color: C.sub, align: 'center', maxWidth: colW,
    });
  };
  drawPerson(me, leftX);
  drawPerson(friend, rightX);

  drawFooter(ctx, rect);

  return canvas;
}

export const createDuoWeatherCard = drawDuoWeatherCard;

/* ------------------------------------------------------------ 纪念日卡 */

const MEMO_KINDS = {
  birthday: { label: '生日', glyph: 'cake' },
  meet: { label: '相遇', glyph: 'handshake' },
  love: { label: '恋爱', glyph: 'heart' },
  promise: { label: '约定', glyph: 'flag' },
  custom: { label: '纪念日', glyph: 'star' },
};

function starPath(ctx, cx, cy, outer, inner, points = 5, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rot + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function sparkle4(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCakeGlyph(ctx, cx, cy, u) {
  // 盘子投影
  ctx.beginPath();
  ctx.ellipse(cx, cy + 60 * u, 56 * u, 8 * u, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40,108,235,0.14)';
  ctx.fill();

  // 蛋糕体
  roundRectPath(ctx, cx - 46 * u, cy - 6 * u, 92 * u, 58 * u, 14 * u);
  const body = ctx.createLinearGradient(cx, cy - 6 * u, cx, cy + 52 * u);
  body.addColorStop(0, '#4A8DF6');
  body.addColorStop(1, '#286CEB');
  ctx.fillStyle = body;
  ctx.fill();

  // 蛋糕体上的小糖点
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  [[-26, 30], [0, 38], [26, 30]].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.arc(cx + dx * u, cy + dy * u, 4 * u, 0, Math.PI * 2);
    ctx.fill();
  });

  // 奶油滴
  [-32, 0, 32].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(cx + dx * u, cy + 10 * u, 8 * u, 0, Math.PI * 2);
    ctx.fillStyle = '#F8FBFF';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + dx * u, cy + 10 * u, 8 * u, 0, Math.PI);
    ctx.strokeStyle = '#C9DFF5';
    ctx.lineWidth = 2.2 * u;
    ctx.stroke();
  });

  // 奶油层
  roundRectPath(ctx, cx - 54 * u, cy - 20 * u, 108 * u, 30 * u, 15 * u);
  ctx.fillStyle = '#F8FBFF';
  ctx.fill();
  ctx.strokeStyle = '#C9DFF5';
  ctx.lineWidth = 2.2 * u;
  ctx.stroke();

  // 奶油上的橙点
  ctx.fillStyle = C.orange;
  [-28, 0, 28].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(cx + dx * u, cy - 5 * u, 4.2 * u, 0, Math.PI * 2);
    ctx.fill();
  });

  // 蜡烛
  roundRectPath(ctx, cx - 6 * u, cy - 46 * u, 12 * u, 30 * u, 6 * u);
  const candle = ctx.createLinearGradient(cx - 6 * u, 0, cx + 6 * u, 0);
  candle.addColorStop(0, '#FFC24A');
  candle.addColorStop(1, '#FF9A12');
  ctx.fillStyle = candle;
  ctx.fill();

  // 火苗光晕
  const glow = ctx.createRadialGradient(cx, cy - 60 * u, 0, cx, cy - 60 * u, 36 * u);
  glow.addColorStop(0, 'rgba(255,172,26,0.40)');
  glow.addColorStop(1, 'rgba(255,172,26,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy - 60 * u, 36 * u, 0, Math.PI * 2);
  ctx.fill();

  // 火苗
  const flame = ctx.createLinearGradient(cx, cy - 80 * u, cx, cy - 44 * u);
  flame.addColorStop(0, '#FFD778');
  flame.addColorStop(1, '#FF9A12');
  ctx.beginPath();
  ctx.moveTo(cx, cy - 80 * u);
  ctx.bezierCurveTo(cx + 14 * u, cy - 64 * u, cx + 12 * u, cy - 48 * u, cx, cy - 44 * u);
  ctx.bezierCurveTo(cx - 12 * u, cy - 48 * u, cx - 14 * u, cy - 64 * u, cx, cy - 80 * u);
  ctx.closePath();
  ctx.fillStyle = flame;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, cy - 66 * u);
  ctx.bezierCurveTo(cx + 6 * u, cy - 57 * u, cx + 5 * u, cy - 50 * u, cx, cy - 48 * u);
  ctx.bezierCurveTo(cx - 5 * u, cy - 50 * u, cx - 6 * u, cy - 57 * u, cx, cy - 66 * u);
  ctx.closePath();
  ctx.fillStyle = '#FFF4D2';
  ctx.fill();
}

function drawHandshakeGlyph(ctx, cx, cy, u0) {
  const u = u0 * 1.16;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 1);

  const drawArm = (side) => {
    ctx.save();
    ctx.translate(side * 18 * u, 14 * u);
    ctx.rotate(side * -0.26);
    // 袖子
    const sx = side < 0 ? -64 * u : 22 * u;
    roundRectPath(ctx, sx, -17 * u, 42 * u, 34 * u, 10 * u);
    const sleeve = ctx.createLinearGradient(0, -17 * u, 0, 17 * u);
    if (side < 0) {
      sleeve.addColorStop(0, '#4A8DF6');
      sleeve.addColorStop(1, '#286CEB');
    } else {
      sleeve.addColorStop(0, '#FFC24A');
      sleeve.addColorStop(1, '#FF9A12');
    }
    ctx.fillStyle = sleeve;
    ctx.fill();
    // 袖口
    const cuffX = side < 0 ? -29 * u : 22 * u;
    roundRectPath(ctx, cuffX, -15.5 * u, 7 * u, 31 * u, 3.5 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
    // 手掌
    roundRectPath(ctx, -24 * u, -14.5 * u, 47 * u, 29 * u, 14.5 * u);
    ctx.fillStyle = side < 0 ? '#FFE0B8' : '#FFECD2';
    ctx.fill();
    ctx.strokeStyle = '#F0B266';
    ctx.lineWidth = 2.2 * u;
    ctx.stroke();
    ctx.restore();
  };
  drawArm(-1);
  drawArm(1);

  // 相握处的手指缝（右手的指节压在左手上）
  ctx.strokeStyle = 'rgba(196,132,54,0.6)';
  ctx.lineWidth = 2.4 * u;
  ctx.lineCap = 'round';
  [[-8, 12], [1, 14], [10, 12]].forEach(([dx, len]) => {
    ctx.beginPath();
    ctx.moveTo(dx * u, 11 * u);
    ctx.lineTo((dx + 2) * u, (11 + len) * u);
    ctx.stroke();
  });

  // 上方的小太阳
  drawSunGlyph(ctx, 0, -36 * u, 11 * u, { rayLen: 6 * u, rayGap: 4.5 * u, rayWidth: 3.6 * u, glow: false });
  ctx.restore();
}

function drawHeartGlyph(ctx, cx, cy, u) {
  const s = 44 * u;
  const g = ctx.createLinearGradient(cx, cy - s, cx, cy + s);
  g.addColorStop(0, '#4A8DF6');
  g.addColorStop(1, '#286CEB');
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.92);
  ctx.bezierCurveTo(cx - s * 1.52, cy - s * 0.1, cx - s * 0.92, cy - s * 1.18, cx, cy - s * 0.34);
  ctx.bezierCurveTo(cx + s * 0.92, cy - s * 1.18, cx + s * 1.52, cy - s * 0.1, cx, cy + s * 0.92);
  ctx.closePath();
  ctx.shadowColor = 'rgba(40,108,235,0.28)';
  ctx.shadowBlur = 18 * u;
  ctx.shadowOffsetY = 8 * u;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 5.5 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 17 * u, cy - 15 * u, 15 * u, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();

  drawSunGlyph(ctx, cx + 40 * u, cy - 40 * u, 10 * u, { rayLen: 5.5 * u, rayGap: 4 * u, rayWidth: 3.4 * u, glow: false });
}

function drawFlagGlyph(ctx, cx, cy, u) {
  // 旗杆底部投影
  ctx.beginPath();
  ctx.ellipse(cx - 26 * u, cy + 64 * u, 22 * u, 6 * u, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(40,108,235,0.14)';
  ctx.fill();

  // 旗杆
  roundRectPath(ctx, cx - 30 * u, cy - 66 * u, 8 * u, 132 * u, 4 * u);
  const pole = ctx.createLinearGradient(cx - 30 * u, 0, cx - 22 * u, 0);
  pole.addColorStop(0, '#4A8DF6');
  pole.addColorStop(1, '#286CEB');
  ctx.fillStyle = pole;
  ctx.fill();

  // 杆顶圆球
  ctx.beginPath();
  ctx.arc(cx - 26 * u, cy - 70 * u, 9 * u, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();

  // 旗面（带波浪）
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 22 * u, cy - 58 * u);
  ctx.bezierCurveTo(cx - 2 * u, cy - 68 * u, cx + 20 * u, cy - 46 * u, cx + 56 * u, cy - 54 * u);
  ctx.lineTo(cx + 56 * u, cy - 8 * u);
  ctx.bezierCurveTo(cx + 20 * u, cy + 0 * u, cx - 2 * u, cy - 22 * u, cx - 22 * u, cy - 12 * u);
  ctx.closePath();
  const flagGrad = ctx.createLinearGradient(cx - 22 * u, cy - 58 * u, cx + 56 * u, cy);
  flagGrad.addColorStop(0, '#4A8DF6');
  flagGrad.addColorStop(1, '#286CEB');
  ctx.shadowColor = 'rgba(40,108,235,0.26)';
  ctx.shadowBlur = 16 * u;
  ctx.shadowOffsetY = 7 * u;
  ctx.fillStyle = flagGrad;
  ctx.fill();
  ctx.restore();

  // 旗面上的小太阳
  drawSunGlyph(ctx, cx + 18 * u, cy - 33 * u, 8.5 * u, { rayLen: 5 * u, rayGap: 3.8 * u, rayWidth: 3 * u, glow: false });
  // 旗面高光
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 3.4 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 14 * u, cy - 48 * u);
  ctx.quadraticCurveTo(cx + 6 * u, cy - 50 * u, cx + 20 * u, cy - 44 * u);
  ctx.stroke();
}

function drawStarGlyph(ctx, cx, cy, u) {
  const glow = ctx.createRadialGradient(cx, cy, 10 * u, cx, cy, 78 * u);
  glow.addColorStop(0, 'rgba(255,172,26,0.32)');
  glow.addColorStop(1, 'rgba(255,172,26,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 78 * u, 0, Math.PI * 2);
  ctx.fill();

  const g = ctx.createLinearGradient(cx, cy - 56 * u, cx, cy + 56 * u);
  g.addColorStop(0, '#FFD778');
  g.addColorStop(0.55, '#FFB63A');
  g.addColorStop(1, '#FF9A12');
  ctx.save();
  ctx.lineJoin = 'round';
  starPath(ctx, cx, cy + 2 * u, 56 * u, 25 * u);
  ctx.shadowColor = 'rgba(255,154,18,0.35)';
  ctx.shadowBlur = 18 * u;
  ctx.shadowOffsetY = 8 * u;
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 10 * u;
  ctx.strokeStyle = g;
  ctx.stroke();
  ctx.restore();

  // 高光
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4 * u;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 12 * u, cy - 12 * u);
  ctx.quadraticCurveTo(cx - 6 * u, cy - 20 * u, cx + 2 * u, cy - 22 * u);
  ctx.stroke();

  sparkle4(ctx, cx + 50 * u, cy - 46 * u, 13 * u, C.orange);
  sparkle4(ctx, cx - 52 * u, cy + 38 * u, 9 * u, 'rgba(40,108,235,0.55)');
  sparkle4(ctx, cx + 44 * u, cy + 44 * u, 6 * u, 'rgba(255,172,26,0.7)');
}

function drawMemoGlyph(ctx, glyph, cx, cy, R) {
  const u = R / 100;
  ctx.save();
  if (glyph === 'cake') drawCakeGlyph(ctx, cx, cy, u);
  else if (glyph === 'handshake') drawHandshakeGlyph(ctx, cx, cy, u);
  else if (glyph === 'heart') drawHeartGlyph(ctx, cx, cy, u);
  else if (glyph === 'flag') drawFlagGlyph(ctx, cx, cy, u);
  else drawStarGlyph(ctx, cx, cy, u);
  ctx.restore();
}

function drawMemoEmblem(ctx, cx, cy, R, glyph) {
  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 2.1);
  glow.addColorStop(0, 'rgba(255,172,26,0.16)');
  glow.addColorStop(0.6, 'rgba(233,244,255,0.6)');
  glow.addColorStop(1, 'rgba(233,244,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'rgba(13,36,56,0.10)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 12, 0, Math.PI * 2);
  ctx.fillStyle = '#F8FBFF';
  ctx.fill();
  ctx.restore();

  strokeArc(ctx, cx, cy, R, 0, Math.PI * 2, C.sky, 16, 'round');
  strokeArc(ctx, cx, cy, R, Math.PI * 0.52, Math.PI * 0.98, 'rgba(40,108,235,0.34)', 5, 'round');

  const g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  g.addColorStop(0, '#FFC24A');
  g.addColorStop(0.55, C.orange);
  g.addColorStop(1, '#FF9A12');
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI * 0.86, Math.PI * 0.32);
  ctx.strokeStyle = g;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  const endA = Math.PI * 0.32;
  const ex = cx + Math.cos(endA) * R;
  const ey = cy + Math.sin(endA) * R;
  ctx.beginPath();
  ctx.arc(ex, ey, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = C.orange;
  ctx.fill();

  drawMemoGlyph(ctx, glyph, cx, cy, R * 0.72);
}

export async function drawMemoCard(opts = {}) {
  const { canvas, ctx, W, H } = setupCanvas(opts.size);
  await waitFonts();

  const rect = drawCardBase(ctx, W, H);
  const kindKey = String(opts.kind || 'custom').toLowerCase();
  const kind = MEMO_KINDS[kindKey] || MEMO_KINDS.custom;
  const title = String(opts.title == null ? '' : opts.title).trim() || kind.label;
  const subtitle = String(opts.subtitle == null ? '' : opts.subtitle).trim();
  const footerText = String(opts.footerText == null ? '' : opts.footerText).trim();
  const rawDays = opts.days != null ? opts.days
    : opts.dayCount != null ? opts.dayCount
      : opts.dayNumber != null ? opts.dayNumber
        : opts.nthDay != null ? opts.nthDay
          : opts.daysCount != null ? opts.daysCount : null;
  const days = rawDays == null || rawDays === '' ? null : rawDays;

  // 卡片内装饰
  clipCard(ctx, rect);
  const wash = ctx.createRadialGradient(540, rect.y + 280, 0, 540, rect.y + 280, 560);
  wash.addColorStop(0, 'rgba(233,244,255,0.95)');
  wash.addColorStop(0.55, 'rgba(233,244,255,0.4)');
  wash.addColorStop(1, 'rgba(233,244,255,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(rect.x, rect.y, rect.w, 780);
  drawCornerTopRight(ctx, rect);
  drawCornerBottomLeft(ctx, rect);
  ctx.restore();

  drawHeader(ctx, rect, {
    pillText: kind.label,
    dotColor: C.orange,
    pillBg: C.orangeSoft,
    pillColor: C.ink,
    dateText: opts.dateText || '',
  });

  const y0 = rect.y + 170;
  const footerReserve = footerText ? 200 : 150;
  const y1 = rect.bottom - footerReserve;
  const heroH = y1 - y0;

  // 徽章
  const R = 136;
  const emblemY = y0 + heroH * 0.185 + 14;
  drawMemoEmblem(ctx, 540, emblemY, R, kind.glyph);

  // 标题（自动缩字号 / 最多两行）
  const maxTextW = rect.w - 220;
  let titleSize = 104;
  ctx.font = font(700, titleSize);
  let titleLines;
  if (ctx.measureText(title).width <= maxTextW) {
    titleLines = [title];
  } else {
    ctx.font = font(700, 96);
    if (ctx.measureText(title).width <= maxTextW) {
      titleSize = 96;
      titleLines = [title];
    } else {
      titleSize = 82;
      titleLines = wrapLines(ctx, title, maxTextW, 2, 700, titleSize);
    }
  }
  const titleCenterY = y0 + heroH * 0.56;
  const titleLineH = titleSize * 1.2;
  const titleBlockH = titleLines.length * titleLineH;
  ctx.save();
  ctx.font = font(700, titleSize);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  titleLines.forEach((line, i) => {
    const base = titleCenterY - titleBlockH / 2 + titleSize * 0.9 + i * titleLineH;
    ctx.fillText(line, 540, base);
  });
  ctx.restore();

  // 副标题
  const subSize = 40;
  const subLines = subtitle ? wrapLines(ctx, subtitle, maxTextW - 20, 2, 500, subSize) : [];
  const subLineH = subSize * 1.42;
  const subCenterY = y0 + heroH * (days != null ? 0.765 : 0.79);
  const subBlockH = subLines.length * subLineH;
  ctx.save();
  ctx.font = font(500, subSize);
  ctx.fillStyle = C.sub;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  subLines.forEach((line, i) => {
    const base = subCenterY - subBlockH / 2 + subSize * 0.88 + i * subLineH;
    ctx.fillText(line, 540, base);
  });
  ctx.restore();

  // 「第 N 天」
  if (days != null) {
    const label = `第 ${days} 天`;
    const dayY = y0 + heroH * 0.9;
    drawPill(ctx, 540, dayY - 38, {
      text: label, size: 38, weight: 700, height: 76, padX: 40,
      bg: C.orangeSoft, color: C.ink, dot: true, dotColor: C.orange,
      stroke: 'rgba(255,172,26,0.55)', align: 'center', maxWidth: maxTextW,
    });
  }

  // 底部：细线 + footerText + 品牌
  const lineY = footerText ? rect.bottom - 186 : rect.bottom - 128;
  drawDivider(ctx, rect, lineY);

  if (footerText) {
    const fSize = 32;
    const fLines = wrapLines(ctx, footerText, maxTextW, 2, 500, fSize);
    ctx.save();
    ctx.font = font(500, fSize);
    ctx.fillStyle = C.sub;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    fLines.forEach((line, i) => {
      ctx.fillText(line, 540, lineY + 52 + i * (fSize * 1.42));
    });
    ctx.restore();
    drawBrand(ctx, 540, rect.bottom - 40, 24);
  } else {
    drawBrand(ctx, 540, rect.bottom - 56, 26);
  }

  return canvas;
}

export const createMemoCard = drawMemoCard;
