// Общие детали двух презентаций KLAPP Pro 4.19 (руководству и команде): фирменный стиль, макеты, карточки, телефоны.
const pptxgen = require('pptxgenjs');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const Fi = require('react-icons/fi');
const SIZES = require('./img/sizes.json');

const COL = { red: 'FF4438', ink: '111111', grey: 'F4F4F2', mid: '6B6B6B', line: 'E2E2DE', white: 'FFFFFF', dk2: '1E1E1E', soft: 'FFE9E6', dmid: '9A9A9A' };
const THEME = {
  name: 'KLAPP Pro', headFontFace: 'Jost', bodyFontFace: 'Jost',
  colors: { dk1: COL.ink, lt1: COL.white, dk2: COL.dk2, lt2: COL.grey, accent1: COL.red, accent2: COL.ink, accent3: COL.mid,
            accent4: 'FFB3AA', accent5: '2E2E2E', accent6: 'C9C9C4', hlink: COL.red, folHlink: COL.mid },
};
const MONO = 'Roboto Mono';
const W = 13.333, H = 7.5, MX = 0.6;
const VER = '4.19';

const iconCache = {};
async function icon(name, color) {
  const k = name + color;
  if (iconCache[k]) return iconCache[k];
  const svg = RDS.renderToStaticMarkup(React.createElement(Fi[name], { color: '#' + color, size: 256, strokeWidth: 1.6 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return (iconCache[k] = 'image/png;base64,' + buf.toString('base64'));
}

function newDeck(title) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Сергей Грудняк';
  pres.company = 'Beauty Alliance';
  pres.title = title;
  pres.theme = { headFontFace: 'Jost', bodyFontFace: 'Jost' };
  const foot = (c, label) => [
    { text: { text: label, options: { x: MX, y: 7.0, w: 6, h: 0.28, fontSize: 10, color: c, margin: 0 } } },
  ];
  const titlePh = (c) => ({ placeholder: { options: { name: 'title', type: 'title', x: MX, y: 0.82, w: W - 2 * MX, h: 0.95,
    fontFace: 'Jost', fontSize: 32, color: c, align: 'left', valign: 'top', margin: 0, autoFit: false }, text: '' } });
  pres.defineSlideMaster({ title: 'LIGHT', background: { color: COL.white },
    objects: [titlePh(COL.ink), ...foot(COL.mid, 'KLAPP Pro · ' + VER)],
    slideNumber: { x: W - MX - 0.6, y: 7.0, w: 0.6, h: 0.28, fontFace: 'Jost', fontSize: 10, color: COL.mid, align: 'right' } });
  pres.defineSlideMaster({ title: 'DARK', background: { color: COL.ink },
    objects: [titlePh(COL.white), ...foot(COL.dmid, 'KLAPP Pro · ' + VER)],
    slideNumber: { x: W - MX - 0.6, y: 7.0, w: 0.6, h: 0.28, fontFace: 'Jost', fontSize: 10, color: COL.dmid, align: 'right' } });
  pres.defineSlideMaster({ title: 'RED', background: { color: COL.red }, objects: [] });
  pres.defineSlideMaster({ title: 'BLANK_DARK', background: { color: COL.ink }, objects: [] });
  return pres;
}

// Подпись раздела над заголовком: красный квадрат + моноширинный текст
function kicker(s, text, dark) {
  s.addShape('rect', { x: MX, y: 0.5, w: 0.09, h: 0.09, fill: { color: COL.red }, line: { color: COL.red, width: 0 }, objectName: 'kicker-mark' });
  s.addText(text.toUpperCase(), { x: MX + 0.18, y: 0.4, w: 9, h: 0.3, fontFace: MONO, fontSize: 12, charSpacing: -0.54,
    color: dark ? 'FF8A7F' : COL.red, margin: 0, valign: 'middle', isTextBox: true, objectName: 'kicker' });
}

function slide(pres, master, sec, kick, title) {
  const s = pres.addSlide({ masterName: master, sectionTitle: sec });
  if (kick) kicker(s, kick, master === 'DARK');
  if (title) s.addText(title, { placeholder: 'title' });
  return s;
}

// Экран телефона: по высоте, ширина — по пропорциям картинки
function phone(s, name, x, y, h, opt = {}) {
  const [iw, ih] = SIZES[name];
  const w = h * iw / ih;
  s.addImage({ path: __dirname + '/img/' + name + '.png', x, y, w, h, altText: opt.alt || 'Экран приложения KLAPP Pro', objectName: 'phone-' + name });
  return w;
}
const phoneW = (name, h) => h * SIZES[name][0] / SIZES[name][1];

// Карточка: значок в круге, заголовок, текст
async function card(s, x, y, w, h, o) {
  const dark = !!o.dark;
  s.addShape('roundRect', { x, y, w, h, rectRadius: 0.12, fill: { color: o.fill || (dark ? COL.dk2 : COL.grey) }, line: { color: o.fill || (dark ? COL.dk2 : COL.grey), width: 0 }, objectName: 'card' });
  let tx = x + 0.3;
  if (o.icon) {
    s.addShape('ellipse', { x: x + 0.3, y: y + 0.3, w: 0.56, h: 0.56, fill: { color: o.iconBg || COL.red }, line: { color: o.iconBg || COL.red, width: 0 }, objectName: 'icon-circle' });
    s.addImage({ data: await icon(o.icon, o.iconColor || COL.white), x: x + 0.43, y: y + 0.43, w: 0.3, h: 0.3, altText: '', objectName: 'icon' });
  }
  const ty = o.icon ? y + 1.02 : y + 0.3;
  s.addText(o.title, { x: tx, y: ty, w: w - 0.6, h: (o.tgap || 0.48) - 0.03, fontSize: o.tsize || 18, color: dark ? COL.white : COL.ink, margin: 0, valign: 'top', isTextBox: true, fit: 'none' });
  if (o.body) s.addText(o.body, { x: tx, y: ty + (o.tgap || 0.48), w: w - 0.6, h: y + h - ty - (o.tgap || 0.48) - 0.2, fontSize: o.bsize || 14,
    color: dark ? 'C9C9C4' : '3A3A3A', margin: 0, valign: 'top', isTextBox: true, lineSpacingMultiple: 1.05 });
}

// Строка «значок — заголовок — текст» без подложки
async function row(s, x, y, w, o) {
  const dark = !!o.dark;
  s.addShape('ellipse', { x, y, w: 0.5, h: 0.5, fill: { color: o.iconBg || COL.red }, line: { color: o.iconBg || COL.red, width: 0 }, objectName: 'icon-circle' });
  s.addImage({ data: await icon(o.icon, COL.white), x: x + 0.12, y: y + 0.12, w: 0.26, h: 0.26, altText: '', objectName: 'icon' });
  s.addText([{ text: o.title, options: { fontSize: o.tsize || 17, color: dark ? COL.white : COL.ink, breakLine: true } },
             { text: o.body || '', options: { fontSize: o.bsize || 14, color: dark ? 'C9C9C4' : '3A3A3A' } }],
    { x: x + 0.72, y: y - 0.04, w: w - 0.72, h: o.h || 0.9, margin: 0, valign: 'top', isTextBox: true, paraSpaceAfter: 2 });
}

function bigStat(s, x, y, w, num, label, o = {}) {
  s.addText(num, { x, y, w, h: 0.95, fontFace: MONO, fontSize: o.size || 54, charSpacing: -0.045 * (o.size || 54), color: o.color || COL.red, margin: 0, valign: 'bottom', isTextBox: true, fit: 'none' });
  s.addText(label, { x, y: y + 1.0, w, h: o.lh || 0.7, fontSize: o.lsize || 14, color: o.lcolor || COL.mid, margin: 0, valign: 'top', isTextBox: true });
}

function body(s, text, x, y, w, h, o = {}) {
  s.addText(text, Object.assign({ x, y, w, h, fontSize: 16, color: o.dark ? 'D9D9D5' : '3A3A3A', margin: 0, valign: 'top', isTextBox: true, lineSpacingMultiple: 1.1 }, o));
}

module.exports = { pptxgen, COL, THEME, MONO, W, H, MX, VER, icon, newDeck, kicker, slide, phone, phoneW, card, row, bigStat, body };

// Ряд телефонов, по центру области [x, x+w]
function phones(s, names, x, y, w, h, gap = 0.3) {
  const ws = names.map(n => phoneW(n, h)); const tot = ws.reduce((a, b) => a + b, 0) + gap * (names.length - 1);
  let cx = x + (w - tot) / 2;
  names.forEach((n, i) => { phone(s, n, cx, y, h); cx += ws[i] + gap; });
}
module.exports.phones = phones;
