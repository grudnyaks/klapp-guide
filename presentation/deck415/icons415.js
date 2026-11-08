// белые иконки 256 px для карточек презентации (react-icons/fi → sharp) → /tmp/d415/icons/
const React = require('react'), RDS = require('react-dom/server'), sharp = require('sharp'), fi = require('react-icons/fi');
const N = ['FiKey', 'FiSend', 'FiGrid', 'FiPhoneCall', 'FiAward', 'FiCheckCircle', 'FiLock', 'FiBarChart2', 'FiBookOpen', 'FiUsers', 'FiDownloadCloud', 'FiTrendingUp', 'FiLayers', 'FiShield', 'FiZap', 'FiTarget'];
(async () => { for (const n of N) { const svg = RDS.renderToStaticMarkup(React.createElement(fi[n], { color: '#FFFFFF', size: 256 }));
  await sharp(Buffer.from(svg)).resize(256, 256).png().toFile('/tmp/d415/icons/' + n + '.png'); } console.log('ok'); })();
