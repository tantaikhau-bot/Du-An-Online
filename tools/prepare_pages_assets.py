"""Fetch validated public assets for Pages CI, without changing tracked game assets."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import sys
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from static_files import UPSTREAM, cached_asset
from server import NATURE203, nature203, horse_asset148
from tools.prepare_nature_ktx2 import inspect_glb

def optional(name):
    try:
        src=cached_asset(name)
        if src is None: return False
        shutil.copyfile(src,ROOT/'assets'/name)
        return True
    except Exception as e:
        print(name, 'optional unavailable', e)
        return False

def nature(key):
    try:
        data=nature203(key)
        if data is None:return False
        inspect_glb(data)
        dest=ROOT/'assets'/'nature-ktx2'/(key+'.glb')
        dest.parent.mkdir(exist_ok=True)
        dest.write_bytes(data)
        return True
    except Exception as e:
        print(key, 'optional unavailable',e)
        return False

if __name__=='__main__':
    # VRM samples are fetched and license-validated separately, before this step.
    names=[n for n in UPSTREAM if not n.endswith('.vrm')]
    with ThreadPoolExecutor(max_workers=6) as pool:
        a=list(pool.map(optional,names))
        b=list(pool.map(nature,NATURE203))
    print('Optional assets staged:',sum(a),'/',len(a),'nature:',sum(b),'/',len(b))
    print('Unstaged models retain the existing Render fallback.')
