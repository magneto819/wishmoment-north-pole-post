const WIDTH = 1200;
const BASE_HEIGHT = 900;
const MAX_PIXELS = 16_000_000;
const MARGIN = 86;
const TEXT_WIDTH = WIDTH - 2 * MARGIN;
const serif = 'Georgia, "Songti SC", "Noto Serif CJK SC", SimSun, serif';
const sans = '"Avenir Next", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif';
const green = '#214738';
const red = '#a63f30';
const gold = '#a57d38';
const paper = '#faf1dc';
const fineLine = '#cfbfa1';

const graphemeSegmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function graphemes(text) {
  if (graphemeSegmenter) {
    return Array.from(graphemeSegmenter.segment(text), part => part.segment);
  }
  // Keep combining marks, emoji modifiers and joined emoji intact on older browsers.
  return text.match(/(?:\p{Regional_Indicator}{2}|[\s\S])(?:[\p{M}\p{Emoji_Modifier}\u{E0020}-\u{E007F}]|\u200D[\s\S])*/gu) || [];
}

const cjk = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const opening = /^[（(【《「『〈〔“‘]$/u;
const closing = /^[、。，．？！：；）】》」』〉〕”’％,.!?:;%)]$/u;

function canBreak(left, right) {
  if (opening.test(left) || closing.test(right)) return false;
  return /\s|[-‐–—/]/u.test(left) || cjk.test(left) || cjk.test(right);
}

function wrap(ctx, text, width) {
  const lines = [];
  for (const paragraph of text.split(/\r\n|[\r\n\u2028\u2029]/u)) {
    const chars = graphemes(paragraph);
    if (!chars.length) lines.push('');
    let start = 0;
    while (start < chars.length) {
      let end = start;
      let breakAt = start;
      let line = '';
      while (end < chars.length) {
        const next = line + chars[end];
        if (ctx.measureText(next).width > width) break;
        line = next;
        end++;
        if (end < chars.length && canBreak(chars[end - 1], chars[end])) breakAt = end;
      }
      if (end === start) throw new RangeError('A character is wider than the postcard.');
      if (end < chars.length && breakAt > start) end = breakAt;
      lines.push(chars.slice(start, end).join(''));
      start = end;
    }
  }
  return lines;
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function star(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + 1, y - 1, x + size, y);
  ctx.quadraticCurveTo(x + 1, y + 1, x, y + size);
  ctx.quadraticCurveTo(x - 1, y + 1, x - size, y);
  ctx.quadraticCurveTo(x - 1, y - 1, x, y - size);
  ctx.fill();
}

function stripeEdge(ctx, x, y, angle, length) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.rect(0, 0, length, 13);
  ctx.clip();
  for (let at = -26, count = 0; at < length; at += 53, count++) {
    ctx.fillStyle = count % 2 ? green : red;
    ctx.beginPath();
    ctx.moveTo(at, 0);
    ctx.lineTo(at + 25, 0);
    ctx.lineTo(at + 12, 13);
    ctx.lineTo(at - 13, 13);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function stationery(ctx, height) {
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, WIDTH, height);
  stripeEdge(ctx, 0, 0, 0, WIDTH);
  stripeEdge(ctx, WIDTH, 0, Math.PI / 2, height);
  stripeEdge(ctx, WIDTH, height, Math.PI, WIDTH);
  stripeEdge(ctx, 0, height, -Math.PI / 2, height);
  ctx.strokeStyle = fineLine;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(31, 31, WIDTH - 62, height - 62);
}

function lettering(ctx, text, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function postmark(ctx, zh) {
  ctx.strokeStyle = green;
  ctx.lineWidth = 2;
  for (const radius of [38, 32]) {
    ctx.beginPath();
    ctx.arc(1081, 101, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const y of [87, 98, 109]) {
    ctx.beginPath();
    ctx.moveTo(951, y);
    ctx.bezierCurveTo(978, y - 12, 994, y + 12, 1023, y);
    ctx.quadraticCurveTo(1032, y - 4, 1048, y);
    ctx.stroke();
  }
  star(ctx, 1081, 84, 5, red);
  lettering(ctx, zh ? '北极' : 'N · P', 1081, 110, `bold 19px ${serif}`, green, 'center');
}

function illustratedHeader(ctx, image, iw, ih, zh) {
  star(ctx, 86, 91, 12, red);
  lettering(ctx, zh ? '北 极 邮 局' : 'NORTH POLE POST', 108, 99, `bold 24px ${sans}`, green);
  postmark(ctx, zh);
  const x = 78, y = 146, w = 526, h = 316;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale, sh = h / scale;
  ctx.drawImage(image, (iw - sw) / 2, (ih - sh) * .44, sw, sh, x, y, w, h);
  ctx.strokeStyle = '#a9936b';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 5, y - 5, w + 10, h + 10);

  const center = 863;
  line(ctx, 677, 198, 833, 198, fineLine, 1.6);
  star(ctx, center, 198, 14, gold);
  line(ctx, 893, 198, 1049, 198, fineLine, 1.6);
  if (zh) {
    lettering(ctx, '圣诞快乐', center, 325, `bold 88px ${serif}`, green, 'center');
    lettering(ctx, 'Merry Christmas', center, 390, `italic 37px ${serif}`, red, 'center');
  } else {
    lettering(ctx, 'Merry', center, 302, `italic 84px ${serif}`, red, 'center');
    lettering(ctx, 'Christmas', center, 389, `bold 84px ${serif}`, green, 'center');
  }
  line(ctx, 86, 507, WIDTH - 86, 507, fineLine, 1.5);
}

/** Paint at export resolution. The supplied image must be decoded and same-origin. */
export function drawPostcard(canvas, image, { name, message, language }) {
  if (typeof name !== 'string' || !name.trim() || graphemes(name).length > 40) {
    throw new RangeError('The postcard needs a nickname of 1–40 characters.');
  }
  if (typeof message !== 'string' || !message.trim() || graphemes(message).length > 500) {
    throw new RangeError('The postcard needs a message of 1–500 characters.');
  }
  const iw = image?.naturalWidth ?? image?.width;
  const ih = image?.naturalHeight ?? image?.height;
  if (!(iw > 0 && ih > 0)) throw new Error('The postcard illustration is not ready.');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not open a postcard canvas.');

  const zh = /^zh(?:-|$)/i.test(language);
  const nameFont = `bold 46px ${serif}`;
  const bodyFont = `38px ${serif}`;
  ctx.font = nameFont;
  const nameLines = wrap(ctx, zh ? `${name}，` : `Dear ${name},`, TEXT_WIDTH);
  ctx.font = bodyFont;
  const messageLines = wrap(ctx, message, TEXT_WIDTH);
  const bodyStart = 568 + 59 * nameLines.length + 13;
  let nextY = bodyStart;
  const baselines = messageLines.map(text => {
    const y = nextY;
    nextY += text.length ? 53 : 24;
    return y;
  });
  const height = Math.max(BASE_HEIGHT, nextY + 82);
  if (WIDTH * height > MAX_PIXELS) throw new RangeError('This postcard exceeds the canvas size limit. Use fewer line breaks.');
  if (canvas.width !== WIDTH) canvas.width = WIDTH;
  if (canvas.height !== height) canvas.height = height;
  if (canvas.width !== WIDTH || canvas.height !== height) throw new Error('This browser cannot allocate the postcard at this size.');

  ctx.save();
  try {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    stationery(ctx, height);
    illustratedHeader(ctx, image, iw, ih, zh);
    nameLines.forEach((text, i) => lettering(ctx, text, MARGIN, 568 + 59 * i, nameFont, red));
    messageLines.forEach((text, i) => lettering(ctx, text, MARGIN, baselines[i], bodyFont, green));
    const footerY = height - 69;
    line(ctx, MARGIN, footerY, WIDTH - MARGIN, footerY, fineLine);
    star(ctx, WIDTH / 2, footerY + 17, 6, gold);
    // Some mobile browsers accept the dimensions but silently fail to allocate the bitmap.
    if (ctx.getImageData(1, 1, 1, 1).data[3] !== 255) throw new Error('This browser could not render the full postcard.');
  } finally {
    ctx.restore();
  }
  return { width: WIDTH, height };
}
