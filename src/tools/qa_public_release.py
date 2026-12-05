"""Приёмка фактически опубликованных сайта, подписанного OTA и APK.
Запуск из корня после публикации: python3 src/tools/qa_public_release.py https://app.gru-pro.ru grudnyaks/klapp-guide_web
Сравнивает публичные байты с общим артефактом, повторно проверяет SHA-256/ECDSA OTA и HTML внутри APK.
"""
import base64, hashlib, json, re, sys, time, urllib.request, zipfile
from pathlib import Path
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec, utils

BASE=sys.argv[1].rstrip('/')
REPO=sys.argv[2]
EXPECTED_APK=Path('apk/KLAPP-Pro.apk')
EXPECTED_SITE=Path('_out/web/index.html')
EXPECTED_MANIFEST=Path('_out/web/code/manifest.json')
for p in (EXPECTED_APK,EXPECTED_SITE,EXPECTED_MANIFEST):
    if not p.is_file(): raise SystemExit(f'Нет ожидаемого файла {p}')
manifest=json.loads(EXPECTED_MANIFEST.read_text())
version=json.loads(Path('version.json').read_text())
assert str(version['name'])==manifest['ver']
EXPECTED_OTA=Path('_out/web')/manifest['file']
APK_URL=f'https://github.com/{REPO}/releases/latest/download/KLAPP-Pro.apk'

def get(url, tries=12):
    last=None
    for attempt in range(tries):
        try:
            req=urllib.request.Request(url,headers={'User-Agent':'KLAPP-release-verification','Cache-Control':'no-cache'})
            with urllib.request.urlopen(req,timeout=45) as r:
                if r.status!=200: raise RuntimeError(f'HTTP {r.status}')
                return r.read()
        except Exception as e:
            last=e
            if attempt+1<tries: time.sleep(15)
    raise SystemExit(f'Не удалось скачать {url}: {last}')

def fresh(path):
    sep='&' if '?' in path else '?'
    return f'{BASE}/{path}{sep}release={int(time.time())}'

def sha(data): return hashlib.sha256(data).hexdigest()

def wait_bytes(url, expected, label):
    want=sha(expected);data=b''
    for attempt in range(12):
        data=get(url,1)
        if sha(data)==want:
            print(f'✓ {label}: SHA-256 {want}')
            return data
        if attempt<11: time.sleep(15)
    raise SystemExit(f'{label}: публичный файл не совпал с проверенным артефактом; получен SHA-256 {sha(data)}, ожидался {want}')

site=wait_bytes(fresh(''),EXPECTED_SITE.read_bytes(),'публичный сайт')
sw=wait_bytes(fresh('sw.js'),Path('_out/web/sw.js').read_bytes(),'service worker')
public_manifest=wait_bytes(fresh('code/manifest.json'),EXPECTED_MANIFEST.read_bytes(),'манифест OTA')
m=json.loads(public_manifest)
ota=wait_bytes(fresh(m['file']),EXPECTED_OTA.read_bytes(),'подписанный HTML OTA')
assert sha(ota)==m['sha256'], 'SHA-256 в манифесте OTA не совпал'
source=Path('src/app/js/20b-code-update.js').read_text()
jwk=json.loads(re.search(r'const OTA_PUB=(\{[^}]*\});',source).group(1))
def num(s): return int.from_bytes(base64.urlsafe_b64decode(s+'='*(-len(s)%4)),'big')
pub=ec.EllipticCurvePublicNumbers(num(jwk['x']),num(jwk['y']),ec.SECP256R1()).public_key()
raw=base64.b64decode(m['sig'])
assert len(raw)==64, 'Некорректная длина подписи OTA'
r=int.from_bytes(raw[:32],'big');s=int.from_bytes(raw[32:],'big')
pub.verify(utils.encode_dss_signature(r,s),ota,ec.ECDSA(hashes.SHA256()))
print('✓ ECDSA P-256/SHA-256: подпись OTA действительна')
apk=wait_bytes(APK_URL+f'?release={int(time.time())}',EXPECTED_APK.read_bytes(),'публичный APK')
apk_path=Path('/tmp/klapp-public-release.apk');apk_path.write_bytes(apk)
with zipfile.ZipFile(apk_path) as z:
    embedded=z.read('assets/public/index.html')
    if embedded!=EXPECTED_SITE.read_bytes():
        # В APK лежит www/index.html; для штатного контура он побайтово равен сайту.
        embedded_expected=Path('www/index.html').read_bytes()
        assert embedded==embedded_expected, 'HTML внутри публичного APK отличается от проверенного www/index.html'
    cert=[n for n in z.namelist() if n.startswith('META-INF/') and n.upper().endswith(('.RSA','.DSA','.EC'))]
    assert cert, 'В APK не найден блок цифровой подписи'
print('✓ APK: встроен проверенный HTML; файл побайтово совпадает с артефактом, подпись которого проверена apksigner')
report={
    'version':m['ver'],'site_sha256':sha(site),'sw_sha256':sha(sw),
    'ota_sha256':sha(ota),'ota_ecdsa':'verified','apk_sha256':sha(apk),
    'apk_matches_verified_artifact':True,'apk_embedded_html':'verified'
}
Path('_out/public-verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False,indent=2))
