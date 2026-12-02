"""Hybrid preview integration: isolated server, CORS, cookie and bearer sessions."""
import json
import os
import tempfile
import threading
import unittest
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from pathlib import Path
from html.parser import HTMLParser
import subprocess

class Hybrid(unittest.TestCase):
    def test_bundle(self):
        import build_pages
        from static_files import FILES
        out = build_pages.ROOT / '_pages'
        build_pages.build(out)
        h = (out / 'index.html').read_text(encoding='utf-8')
        self.assertIn("credentials:'omit'", h)
        self.assertIn('https://wish-world.onrender.com/api/', h)
        self.assertIn('/Du-An-Online/assets/vrm-character.js', h)
        self.assertNotIn('src="/assets/', h)
        self.assertFalse((out / 'server.py').exists())
        self.assertEqual(set(p.name for p in (out/'assets').iterdir() if p.is_file()), {name for name in FILES if (build_pages.ROOT/'assets'/name).is_file()})
        self.assertNotIn('GitHub Pages · Phiên đăng nhập', h)
        self.assertIn('Hosting & so sánh FPS',(out/'assets'/'ww346-hud.js').read_text(encoding='utf-8'))
        # Execute the actual generated dynamic URL expressions with real model keys.
        local={'Sakurada_Fumiriya.vrm','spirit-cat161.glb','leafy_grass.jpg'}
        examples=[
            ("'/assets/'+sources[kind]+'.vrm'", "const sources={male:'Sakurada_Fumiriya'};const kind='male';", build_pages.BASE+'assets/Sakurada_Fumiriya.vrm'),
            ("'/assets/'+sources[kind]+'.vrm'", "const sources={female:'Vivi'};const kind='female';", build_pages.BACKEND+'/assets/Vivi.vrm'),
            ("'/assets/'+spirit161[kind].file+'?v=1610'", "const kind='cat';const spirit161={cat:{file:'spirit-cat161.glb'}};", build_pages.BASE+'assets/spirit-cat161.glb?v=1610'),
            ("'/assets/nature203/'+key+(lite?'-lite':'')+'?v=2130'", "const key='pine',lite=true;", build_pages.BASE+'assets/nature203/pine-lite.glb?v=3540'),
            ("'/assets/nature203/'+key+(lite?'-lite':'')+'?v=2130'", "const key='pine',lite=false;", build_pages.BACKEND+'/assets/nature203/pine?v=3540')
        ]
        for expr, prefix, expected in examples:
            js=build_pages.rewrite(expr,local,{'pine-lite'})
            actual=subprocess.check_output(['node','-e',prefix+'console.log('+js+')'],text=True).strip()
            self.assertEqual(actual,expected)
        if os.getenv('GITHUB_ACTIONS')=='true':
            for name in ('Sakurada_Fumiriya','Sendagaya_Shino','HairSample_Male','HairSample_Female','Sendagaya_Shibu','Vivi'):
                self.assertTrue((out/'assets'/(name+'.vrm')).is_file(),name)
        from test_release347 import Scripts
        parser = Scripts()
        parser.feed(h)
        with tempfile.TemporaryDirectory() as tmp:
            for i, (attrs, body) in enumerate(parser.scripts):
                if attrs.get('type') == 'importmap': continue
                src = attrs.get('src')
                if src:
                    self.assertTrue(src.startswith(build_pages.BASE), src)
                    path = out / src.removeprefix(build_pages.BASE).split('?')[0]
                else:
                    path = Path(tmp) / ('inline-%d.js' % i)
                    path.write_text(body, encoding='utf-8')
                subprocess.run(['node','--check',str(path)],check=True,timeout=30)

    def test_sessions(self):
        with tempfile.TemporaryDirectory() as tmp:
            import server
            from unittest.mock import patch
            with patch.object(server,'DB',str(Path(tmp)/'test.sqlite3')):
                server.init()
                http = server.BoundedServer(('127.0.0.1',0),server.Handler)
                thread = threading.Thread(target=http.serve_forever,daemon=True)
                thread.start()
                base = 'http://127.0.0.1:'+str(http.server_port)
                good = server.PAGES_ORIGIN
                def call(path, data=None, origin=None, token=None, cookie=None, method=None, extra=None):
                    headers = dict(extra or {})
                    if origin: headers.update(Origin=origin, **{'Sec-Fetch-Site':'cross-site'})
                    if token: headers['Authorization']='Bearer '+token
                    if cookie: headers['Cookie']=cookie
                    if data is not None: headers['Content-Type']='application/json'
                    req = Request(base+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
                    try: resp=urlopen(req,timeout=10)
                    except HTTPError as e: resp=e
                    with resp:
                        raw=resp.read()
                        return resp.status,resp.headers,json.loads(raw) if raw else None
                try:
                    for origin in (None,good,'https://evil.example'):
                        req=Request(base+'/assets/arsenal311.glb',headers={'Origin':origin} if origin else {},method='HEAD')
                        with urlopen(req,timeout=10) as resp:
                            self.assertEqual(resp.status,200)
                            self.assertEqual(resp.headers['Access-Control-Allow-Origin'],'*')
                            self.assertIsNone(resp.headers['Access-Control-Allow-Credentials'])
                    s,h,_=call('/api/login',origin=good,method='OPTIONS',extra={'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type,authorization'})
                    self.assertEqual(s,204);self.assertEqual(h['Access-Control-Allow-Origin'],good)
                    self.assertIsNone(h['Access-Control-Allow-Credentials'])
                    s,h,_=call('/api/login',origin='https://evil.example',method='OPTIONS',extra={'Access-Control-Request-Method':'POST'})
                    self.assertEqual(s,403);self.assertIsNone(h['Access-Control-Allow-Origin'])
                    s,h,v=call('/api/register',{'name':'hybrid_test','password':'test-password-123'},origin=good)
                    self.assertEqual(s,200,v);self.assertIsNone(h['Set-Cookie']);token=v['sessionToken']
                    s,h,v=call('/api/me',origin=good,token=token)
                    self.assertEqual(v['user']['name'],'hybrid_test')
                    s,h,v=call('/api/me',origin='https://evil.example',token=token)
                    self.assertIsNone(v['user']);self.assertIsNone(h['Access-Control-Allow-Origin'])
                    s,h,v=call('/api/login',{'name':'hybrid_test','password':'test-password-123'})
                    self.assertEqual(s,200,v);self.assertNotIn('sessionToken',v)
                    cookie=h['Set-Cookie'].split(';')[0]
                    self.assertEqual(call('/api/me',cookie=cookie)[2]['user']['name'],'hybrid_test')
                    self.assertIsNone(call('/api/me',origin=good,cookie=cookie)[2]['user'])
                    self.assertEqual(call('/api/admin/login',{},origin=good)[0],403)
                    self.assertEqual(call('/api/logout',{},origin=good,token=token)[0],200)
                    self.assertIsNone(call('/api/me',origin=good,token=token)[2]['user'])
                    self.assertEqual(call('/api/me',cookie=cookie)[2]['user']['name'],'hybrid_test')
                finally:
                    http.shutdown();http.server_close();thread.join(timeout=5)

if __name__ == '__main__':
    unittest.main(verbosity=2)
