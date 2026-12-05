"""Единый номер версии. Читает version.json в корне репозитория и разносит номер по Android, iOS и сайту.
python3 src/tools/set_version.py .           (из корня репозитория)
python3 src/tools/set_version.py . --check   (только сверка, без изменений)"""
import json,re,sys,os
R=sys.argv[1] if len(sys.argv)>1 else '.'
CHECK='--check' in sys.argv[2:]
v=json.load(open(os.path.join(R,'version.json')))
name,code=str(v['name']),int(v['code'])
def sub(path,pairs):
    p=os.path.join(R,path);s=open(p,encoding='utf-8').read();o=s
    for pat,rep in pairs: s,n=re.subn(pat,rep,s);assert n,f'{path}: не найдено {pat}'
    if CHECK:
        if s!=o: raise SystemExit(f'{path}: номер версии не совпадает с version.json')
        print(f'{path}: версия совпадает')
    else:
        open(p,'w',encoding='utf-8').write(s);print(f'{path}: {"обновлён" if s!=o else "без изменений"}')
sub('android/app/build.gradle',[(r'versionCode \d+',f'versionCode {code}'),(r'versionName "[^"]+"',f'versionName "{name}"')])
sub('ios/App/App.xcodeproj/project.pbxproj',[(r'CURRENT_PROJECT_VERSION = \d+;',f'CURRENT_PROJECT_VERSION = {code};'),(r'MARKETING_VERSION = [^;]+;',f'MARKETING_VERSION = {name};')])
sub('pwa/sw.js',[(r"klapp-guide-v' \+ '[^']+'",f"klapp-guide-v' + '{name}'")])
print(f'версия {name} (код {code})')
