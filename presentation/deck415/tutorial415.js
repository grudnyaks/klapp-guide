// KLAPP Pro 4.15 — туториалы: косметолога (tut_user415.js) и тренера (tut_trainer415.js), каждый в 16:9 (H) и вертикально для телефона (V).
// node deck415/tutorial415.js → /tmp/d415/tut/*.pptx. Экраны: /tmp/d415/mock (shots415.py) и /tmp/d412/mock (shots412.py, shots_dev412.py — пересняты на 4.15),
// бланки img_* — /tmp/d415/shots, /tmp/d412/shots. Вёрстка — как в tutorial412.js + слайд-сценарий (до 6 шагов «где → что»).
const pptxgen = require('pptxgenjs');
const fs = require('fs');
const glob = p => require('child_process').execSync('ls -d ' + p).toString().trim().split('\n')[0];
const { applyTheme } = require(glob('/root/.claude/skills/synced/*/pptx/scripts') + '/apply_theme.js');
const SZ = Object.assign(JSON.parse(fs.readFileSync('/tmp/d412/sizes.json')), JSON.parse(fs.readFileSync('/tmp/d415/sizes.json')));
const MOCKS = ['/tmp/d415/mock/', '/tmp/d412/mock/'], SHOTS = ['/tmp/d415/shots/', '/tmp/d412/shots/'], OUT = '/tmp/d415/tut/';
fs.mkdirSync(OUT, { recursive: true });
const THEME = { name: 'KLAPP Pro', headFontFace: 'Jost', bodyFontFace: 'Jost',
  colors: { dk1: '111111', lt1: 'FFFFFF', dk2: '1C1C1E', lt2: 'F3F3F1', accent1: 'FF4438', accent2: '6B6B66', accent3: 'B5B5B0', accent4: 'FFECEA', accent5: '2E2E30', accent6: 'FFD27A', hlink: 'FF4438', folHlink: 'B5332A' } };
function findPic(name) {
  if (name.startsWith('img_')) { for (const d of SHOTS) for (const e of ['.png', '.jpg']) if (fs.existsSync(d + name + e)) return d + name + e; }
  else for (const d of MOCKS) if (fs.existsSync(d + name + '.png')) return d + name + '.png';
  throw new Error('нет экрана ' + name);
}

function build(mode, C0) {
  const V = mode === 'V';
  const pres = new pptxgen();
  if (V) { pres.defineLayout({ name: 'PHONE', width: 5.625, height: 10 }); pres.layout = 'PHONE'; } else pres.layout = 'LAYOUT_WIDE';
  const W = V ? 5.625 : 13.333, H = V ? 10 : 7.5, MX = V ? 0.4 : 0.6;
  pres.theme = { headFontFace: 'Jost', bodyFontFace: 'Jost' };
  pres.author = 'Сергей Грудняк (GRU)'; pres.title = C0.cover.t;
  const foot = { text: { text: C0.foot, options: { x: MX, y: H - 0.45, w: 4, h: 0.25, fontSize: V ? 8 : 9, color: '6B6B66', fontFace: 'Roboto Mono' } } };
  pres.defineSlideMaster({ title: 'CONTENT', background: { color: 'FFFFFF' },
    objects: [foot, { placeholder: { options: { name: 'kick', type: 'body', x: MX, y: V ? 0.4 : 0.45, w: W - 2 * MX, h: 0.3, fontFace: 'Roboto Mono', fontSize: V ? 10 : 11, color: 'FF4438', charSpacing: 1, align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: V ? 0.72 : 0.8, w: V ? W - 2 * MX : 5.6, h: V ? 1.0 : 1.3, fontFace: 'Jost', fontSize: V ? 22 : 30, color: '111111', valign: 'top', align: 'left', margin: 0 }, text: '' } }],
    slideNumber: { x: W - MX - 0.5, y: H - 0.45, w: 0.5, h: 0.25, fontSize: 9, color: '6B6B66', align: 'right' } });
  pres.defineSlideMaster({ title: 'SECTION', background: { color: 'FF4438' },
    objects: [{ placeholder: { options: { name: 'num', type: 'body', x: MX, y: V ? 2.6 : 1.6, w: 3, h: 1, fontFace: 'Roboto Mono', fontSize: 54, color: 'FFFFFF', align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: MX, y: V ? 3.8 : 2.9, w: V ? W - 2 * MX : 7.4, h: 1.6, fontFace: 'Jost', fontSize: V ? 34 : 44, color: 'FFFFFF', valign: 'top', align: 'left', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'sub', type: 'body', x: MX, y: V ? 5.2 : 4.6, w: V ? W - 2 * MX : 6.5, h: 1.2, fontFace: 'Jost', fontSize: V ? 15 : 17, color: 'FFFFFF', valign: 'top', align: 'left', margin: 0 }, text: '' } }] });
  const widthOf = (name, h) => h * SZ[name][0] / SZ[name][1];
  const pic = (s, name, x, y, h) => {
    const path = findPic(name), isImg = name.startsWith('img_'), w = widthOf(name, h);
    if (isImg) s.addShape(pres.shapes.RECTANGLE, { x: x - 0.02, y: y - 0.02, w: w + 0.04, h: h + 0.04, fill: { color: 'FFFFFF' }, line: { color: 'D8D8D4', width: 0.75 }, shadow: { type: 'outer', color: '000000', opacity: 0.18, blur: 8, offset: 3, angle: 90 }, objectName: 'Бланк ' + name });
    s.addImage({ path, x, y, w, h, altText: isImg ? 'Бланк приложения KLAPP Pro' : 'Экран приложения KLAPP Pro', objectName: 'Экран ' + name });
    return w;
  };
  // ряд экранов: в V — по центру сверху (y, высота ph), в H — справа
  const row = (s, pics, V_y, V_ph, H_room, H_y = 0.95, H_ph = 5.75) => {
    if (V) {
      const gap = 0.2, ws = pics.map(n => widthOf(n, V_ph)); const tot = ws.reduce((a, b) => a + b, 0) + gap * (pics.length - 1);
      let k = 1; if (tot > W - 0.4) k = (W - 0.4) / tot;
      let x = (W - tot * k) / 2; pics.forEach((n, i) => { pic(s, n, x, V_y, V_ph * k); x += (ws[i] + gap) * k; });
    } else {
      let ph = H_ph; const gap = 0.25; let ws = pics.map(n => widthOf(n, ph)); let tot = ws.reduce((a, b) => a + b, 0) + gap * (pics.length - 1);
      if (tot > H_room) { const k = (H_room - gap * (pics.length - 1)) / (tot - gap * (pics.length - 1)); ph *= k; ws = ws.map(w => w * k); tot = H_room; }
      let x = W - MX - tot, y = H_y + (H_ph - ph) / 2; pics.forEach((n, i) => { pic(s, n, x, y, ph); x += ws[i] + gap; });
    }
  };
  const num = (s, i, x, y, d = 0.34) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: 'FF4438' }, line: { color: 'FF4438' }, objectName: 'Шаг ' + (i + 1) });
    s.addText(String(i + 1), { x, y, w: d, h: d, fontFace: 'Roboto Mono', fontSize: d < 0.34 ? 10 : 12, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0, isTextBox: true, objectName: 'Номер шага ' + (i + 1) });
  };

  // обложка
  pres.addSection({ title: 'Обложка' });
  { const s = pres.addSlide({ masterName: 'SECTION', sectionTitle: 'Обложка' });
    s.addText(C0.cover.kick, { x: MX, y: V ? 3.0 : 2.2, w: V ? W - 2 * MX : 6, h: 0.4, fontFace: 'Roboto Mono', fontSize: V ? 11 : 13, color: 'FFFFFF', margin: 0, isTextBox: true, objectName: 'Надзаголовок' });
    s.addText(C0.cover.t, { placeholder: 'title' });
    s.addText(C0.cover.sub, { placeholder: 'sub' });
    const h = V ? 3.4 : 5.6; const w = widthOf(C0.cover.pic, h); s.addImage({ path: findPic(C0.cover.pic), x: V ? (W - w) / 2 : W - MX - w - 0.4, y: V ? 6.3 : 1.0, w, h, altText: 'Экран KLAPP Pro', objectName: 'Экран обложка' });
    s.addNotes(C0.cover.n); }
  // содержание
  { const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'Обложка' });
    s.addText('СОДЕРЖАНИЕ', { placeholder: 'kick' }); s.addText(C0.tocT, { placeholder: 'title' });
    const n = C0.PARTS.length, stepY = V ? Math.min(1.35, 7.4 / n) : Math.min(0.95, 4.9 / n);
    C0.PARTS.forEach(([nn, t, d], i) => {
      const y = (V ? 2.0 : 2.15) + i * stepY;
      s.addText(nn, { x: MX, y, w: 0.9, h: 0.5, fontFace: 'Roboto Mono', fontSize: V ? 20 : 22, color: 'FF4438', margin: 0, isTextBox: true, objectName: 'Номер ' + nn });
      s.addText([{ text: t, options: { fontSize: V ? 15 : 17, color: '111111', breakLine: true } }, { text: d, options: { fontSize: V ? 11 : 12, color: '6B6B66' } }],
        { x: MX + (V ? 0.9 : 1.1), y: y - 0.02, w: V ? W - 2 * MX - 0.9 : 5.4, h: stepY - 0.05, valign: 'top', margin: 0, isTextBox: true, objectName: 'Часть ' + nn });
    });
    if (!V) { const h = 5.6, w = widthOf(C0.tocPic, h); s.addImage({ path: findPic(C0.tocPic), x: W - MX - w - 0.6, y: 1.0, w, h, altText: 'Экран KLAPP Pro', objectName: 'Экран содержание' }); }
    s.addNotes('Части: ' + C0.PARTS.map(p => p[1].toLowerCase()).join(', ') + '.'); }

  let part = -1;
  for (const d of C0.SL) {
    if (d.p !== part) {
      part = d.p; const [n, t, sub] = C0.PARTS[part];
      pres.addSection({ title: t });
      const s = pres.addSlide({ masterName: 'SECTION', sectionTitle: t });
      s.addText(n, { placeholder: 'num' }); s.addText(t, { placeholder: 'title' }); s.addText(sub, { placeholder: 'sub' });
      s.addNotes('Часть ' + n + ': ' + t.toLowerCase() + '. ' + sub + '.');
    }
    const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: C0.PARTS[part][1] });
    s.addText(d.k, { placeholder: 'kick' }); s.addText(d.t, { placeholder: 'title' });
    if (d.sc) {
      // сценарий: шаги «где → что» слева (H) / сверху (V), экраны справа (H) / внизу (V)
      const F = d.f, nF = F.length;
      if (V) {
        const y0 = 1.85, st = Math.min(0.78, 4.6 / nF), tw = W - 2 * MX - 0.45;
        F.forEach(([where, what], i) => { const y = y0 + i * st; num(s, i, MX, y + 0.02, 0.3);
          s.addText([{ text: where.toUpperCase(), options: { fontFace: 'Roboto Mono', fontSize: 8.5, color: 'FF4438', charSpacing: 0.5, breakLine: true } }, { text: what, options: { fontSize: 11, color: '111111' } }],
            { x: MX + 0.45, y, w: tw, h: st - 0.04, valign: 'top', margin: 0, isTextBox: true, objectName: 'Шаг сценария ' + (i + 1) }); });
        const pics = d.pics.slice(0, 2); row(s, pics, y0 + nF * st + 0.2, Math.min(3.4, 9.3 - (y0 + nF * st + 0.2)));
      } else {
        const y0 = 2.3, st = Math.min(0.82, 4.55 / nF), tw = 5.4;
        F.forEach(([where, what], i) => { const y = y0 + i * st; num(s, i, MX, y + 0.03);
          if (i < nF - 1) s.addShape(pres.shapes.LINE, { x: MX + 0.17, y: y + 0.4, w: 0, h: st - 0.42, line: { color: 'FFB5AF', width: 1.25 }, objectName: 'Линия ' + (i + 1) });
          s.addText([{ text: where.toUpperCase(), options: { fontFace: 'Roboto Mono', fontSize: 9.5, color: 'FF4438', charSpacing: 0.5, breakLine: true } }, { text: what, options: { fontSize: 13, color: '111111' } }],
            { x: MX + 0.55, y, w: tw, h: st - 0.04, valign: 'top', margin: 0, isTextBox: true, objectName: 'Шаг сценария ' + (i + 1) }); });
        row(s, d.pics, 0, 0, W - MX - 6.75);
      }
      s.addNotes(d.n); continue;
    }
    const pics = V && d.pics.length > 2 ? d.pics.slice(0, 2) : d.pics;
    if (V) row(s, pics, 1.85, pics.length === 1 ? 5.0 : 4.4); else row(s, pics, 0, 0, W - MX - 6.55);
    const y0 = V ? 6.65 : 2.35, step = V ? 0.98 : 1.3, tw = V ? W - 2 * MX - 0.55 : 5.0;
    d.s.forEach(([h, t], i) => {
      const y = y0 + i * step; num(s, i, MX, y + 0.03);
      s.addText([{ text: h, options: { fontSize: V ? 14 : 16, color: '111111', breakLine: true } }, { text: t, options: { fontSize: V ? 11.5 : 13, color: '6B6B66' } }],
        { x: MX + 0.55, y, w: tw, h: step - 0.08, valign: 'top', margin: 0, paraSpaceAfter: 2, isTextBox: true, objectName: 'Текст шага ' + (i + 1) });
    });
    s.addNotes(d.n);
  }
  // финал
  { const last = C0.PARTS[C0.PARTS.length - 1][1]; const s = pres.addSlide({ masterName: 'SECTION', sectionTitle: last });
    s.addText(C0.fin.kick, { x: MX, y: V ? 3.0 : 2.2, w: 5, h: 0.4, fontFace: 'Roboto Mono', fontSize: V ? 12 : 13, color: 'FFFFFF', margin: 0, isTextBox: true, objectName: 'Надзаголовок' });
    s.addText(C0.fin.t, { placeholder: 'title' });
    s.addText(C0.fin.lines.map((t, i) => ({ text: t, options: { breakLine: i < C0.fin.lines.length - 1 } })), { placeholder: 'sub' });
    const h = V ? 3.2 : 5.6; const w = widthOf(C0.fin.pic, h); s.addImage({ path: findPic(C0.fin.pic), x: V ? (W - w) / 2 : W - MX - w - 0.4, y: V ? 6.4 : 1.0, w, h, altText: 'Экран KLAPP Pro', objectName: 'Экран финал' });
    s.addNotes(C0.fin.n); }
  return pres;
}

(async () => {
  for (const src of ['./tut_user415.js', './tut_trainer415.js']) {
    const C0 = require(src);
    for (const [mode, suf] of [['H', '_16x9.pptx'], ['V', '_telefon.pptx']]) {
      const f = OUT + C0.file + suf; const pres = build(mode, C0); await pres.writeFile({ fileName: f }); await applyTheme(f, THEME); console.log(f);
    }
  }
})();
