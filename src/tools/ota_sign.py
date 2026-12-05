"""Подпись обновления кода для телефонов (4.2). Запускать из корня репозитория ПОСЛЕ assemble.py.
Секрет OTA_SIGN_KEY (PEM, ECDSA P-256). Кладёт в _out/web/code/: index-<ver>.html и manifest.json.
Без REQUIRE_OTA отсутствие секрета остаётся предупреждением для локальной сборки; в выпускном контуре REQUIRE_OTA=1 делает его ошибкой."""
import os,sys,json,hashlib,base64,re,datetime
pem=os.environ.get('OTA_SIGN_KEY','').strip()
if not pem:
    if os.environ.get('REQUIRE_OTA')=='1':
        print('::error::Секрет OTA_SIGN_KEY не задан — подписанный выпуск остановлен.');sys.exit(1)
    print('::warning::Секрет OTA_SIGN_KEY не задан — обновление кода по сети НЕ опубликовано (локальная сборка без OTA).');sys.exit(0)
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import ec,utils
key=serialization.load_pem_private_key(pem.encode(),None)
# открытый ключ в приложении должен совпадать с секретом
src=open('src/app/js/20b-code-update.js',encoding='utf-8').read()
jwk=json.loads(re.search(r'const OTA_PUB=(\{[^}]*\});',src).group(1))
n=key.public_key().public_numbers()
b=lambda i:base64.urlsafe_b64encode(i.to_bytes(32,'big')).rstrip(b'=').decode()
if (jwk['x'],jwk['y'])!=(b(n.x),b(n.y)):
    print('::error::Ключ OTA_SIGN_KEY не совпадает с открытым ключом в приложении — телефоны отвергли бы обновление.');sys.exit(1)
v=json.load(open('version.json'));ver=str(v['name']);apk_min=str(v.get('apk_min','4.2'))
html=open('www/index.html','rb').read()
if ("'"+ver+"'").encode() not in html and ver.encode() not in html:
    print('::error::В собранном приложении нет версии '+ver);sys.exit(1)
der=key.sign(html,ec.ECDSA(hashes.SHA256()));r,s=utils.decode_dss_signature(der)
raw=r.to_bytes(32,'big')+s.to_bytes(32,'big')
key.public_key().verify(der,html,ec.ECDSA(hashes.SHA256()))
os.makedirs('_out/web/code',exist_ok=True)
fn=f'code/index-{ver}.html';open('_out/web/'+fn,'wb').write(html)
ph=sorted(f[:-5] for f in os.listdir('www/content/ph') if f.endswith('.webp'))
m={'ver':ver,'file':fn,'sha256':hashlib.sha256(html).hexdigest(),'sig':base64.b64encode(raw).decode(),'apk_min':apk_min,'ph':ph,
   'date':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ')}
json.dump(m,open('_out/web/code/manifest.json','w'),ensure_ascii=False)
print(f'обновление кода {ver} подписано (нужен APK не ниже {apk_min}), фото: {len(ph)}')
