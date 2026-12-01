"""Generate a public-only WISH WORLD Pages bundle; no database or server source."""
import re
import shutil
import json
from pathlib import Path
from static_files import FILES
from server import NATURE203
from tools.prepare_nature_ktx2 import inspect_glb

ROOT = Path(__file__).resolve().parent
BASE = '/Du-An-Online/'
BACKEND = 'https://wish-world.onrender.com'
ASSET = re.compile(r"(?<![\w./:-])/assets/([\w.-]+)?")
PLAY = re.compile(r"(?<![\w./:-])/play(?=[?'\"`#<\s])")
API = re.compile(r"(?<![\w./:-])/api/")
FAV = re.compile(r"(?<![\w./:-])/favicon\.svg")
API_START = 'async function api(path,data){'
API_END = '\nconst online=document.createElement'
HYBRID_API = """async function api(path,data){
 let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 const headers={};if(data!==undefined)headers['Content-Type']='application/json';
 const login=path==='login'||path==='register';
 const used=api.hybridSession||'';
 if(used&&!login)headers.Authorization='Bearer '+used;
 try{
  const r=await fetch('https://wish-world.onrender.com/api/'+path,{method:data===undefined?'GET':'POST',headers,...(data===undefined?{}:{body:JSON.stringify(data)}),credentials:'omit',cache:'no-store',signal:controller.signal});
  let v;try{v=await r.json()}catch{throw Error(r.status===503?'Máy chủ đang bận, vui lòng thử lại':'Máy chủ trả về phản hồi không hợp lệ')}
  if(!r.ok){if(r.status===401&&!login&&api.hybridSession===used)api.hybridSession='';let e=Error(v.error||'Lỗi kết nối');e.status=r.status;e.retryAfter=Number(r.headers.get('Retry-After'))||0;throw e}
  if(login){if(typeof v.sessionToken!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(v.sessionToken))throw Error('Backend chưa hỗ trợ phiên GitHub Pages. Hãy sử dụng bản Render.');api.hybridSession=v.sessionToken;delete v.sessionToken;}
  if(path==='logout'&&api.hybridSession===used)api.hybridSession='';
  return v;
 }catch(e){if(e.name==='AbortError')throw Error('Kết nối quá thời gian, vui lòng thử lại');throw e}finally{clearTimeout(timer)}
}"""

def rewrite(text, local, nature=()):
    # Dynamic model filenames must be resolved against the actual published inventory.
    remote = BACKEND + '/assets/'
    def dynamic(name):
        return '((name)=>(' + json.dumps(sorted(local)) + '.includes(name)?' + json.dumps(BASE+'assets/') + ':' + json.dumps(remote) + ')+name)('+name+')'
    def nature_url(name):
        return '((name)=>(' + json.dumps(sorted(nature)) + '.includes(name)?' + json.dumps(BASE+'assets/nature203/') + '+name+\".glb\":' + json.dumps(remote+'nature203/') + '+name))('+name+')'
    for old, new in [("'/assets/'+sources[kind]+'.vrm'", dynamic("sources[kind]+'.vrm'")), ("'/assets/'+id+'.jpg'", dynamic("id+'.jpg'")), ("'/assets/'+kind+'.glb?v=117'", dynamic("kind+'.glb'")+"+'?v=117'"), ("'/assets/'+spirit161[kind].file+'?v=1610'", dynamic('spirit161[kind].file')+"+'?v=1610'"), ("'/assets/nature203/'+key+(lite?'-lite':'')+'?v=2130'", nature_url("key+(lite?'-lite':'')")+"+'?v=3540'")]:
        text = text.replace(old, new)
    def asset(match):
        name = match.group(1) or ''
        return (BASE if name in local else BACKEND + '/') + 'assets/' + name
    text = ASSET.sub(asset, text)
    text = PLAY.sub(BASE, text)
    text = API.sub(BACKEND + '/api/', text)
    return FAV.sub(BASE + 'favicon.svg', text)

def build(out):
    out = Path(out).resolve()
    if out == ROOT or ROOT not in out.parents or out.name != '_pages':
        raise ValueError('Output must be a directory named _pages within the repo')
    if out.exists(): shutil.rmtree(out)
    (out / 'assets').mkdir(parents=True)
    local = {name for name in FILES if (ROOT / 'assets' / name).is_file()}
    nature = set()
    for key in NATURE203:
        src = ROOT / 'assets' / 'nature-ktx2' / (key+'.glb')
        if src.is_file():
            data=src.read_bytes();inspect_glb(data)
            dest=out/'assets'/'nature203'/(key+'.glb');dest.parent.mkdir(exist_ok=True);dest.write_bytes(data);nature.add(key)
    for name in sorted(local):
        src = ROOT / 'assets' / name
        dest = out / 'assets' / name
        if src.suffix in ('.js', '.css'):
            dest.write_text(rewrite(src.read_text(encoding='utf-8'), local, nature), encoding='utf-8')
        else:
            shutil.copyfile(src, dest)
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert page.count(API_START) == 1 and page.count(API_END) == 1
    start = page.index(API_START)
    end = page.index(API_END, start)
    page = rewrite(page[:start] + HYBRID_API + page[end:], local, nature)
    (out / 'index.html').write_text(page, encoding='utf-8')
    (out / '.nojekyll').touch()
    (out / 'favicon.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#183c36"/><path d="M32 5 38 25 59 32 38 39 32 59 25 39 5 32 25 25Z" fill="#e5cc87"/></svg>', encoding='utf-8')
    assert 'server.py' not in {p.name for p in out.rglob('*')}
    assert all(p.suffix not in ('.sqlite3','.db','.py','.env') for p in out.rglob('*'))
    print('Pages bundle:', len(local), 'allowlisted assets;', len(nature), 'local nature models; missing optional assets retain Render URLs.')

if __name__ == '__main__':
    build(ROOT / '_pages')
