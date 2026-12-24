from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json, subprocess, os, webbrowser, threading
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
EXE=ROOT/('backend.exe' if os.name=='nt' else 'backend')
subprocess.run(['gcc','-std=c11','-O2','backend.c','-o',str(EXE)],check=True)
class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        try:
            if self.path!='/route': raise ValueError('Unknown endpoint')
            size=int(self.headers['Content-Length'])
            if not 0<size<=50000: raise ValueError('Invalid request size')
            d=json.loads(self.rfile.read(size)); g=d['graph']; need=d['need']; n=len(g)
            if not 2<=n<=20 or len(need)!=n or any(len(r)!=n for r in g): raise ValueError('Invalid graph size')
            if any(type(x)!=int or not 0<=x<=100000 for r in g for x in r) or any(x not in (0,1) for x in need): raise ValueError('Invalid values')
            data=' '.join(map(str,[n]+[x for r in g for x in r]+need))
            p=subprocess.run([str(EXE)],input=data,text=True,capture_output=True,timeout=5)
            result={'output':p.stdout or p.stderr,'ok':p.returncode==0}; status=200
        except Exception as e: result={'output':str(e),'ok':False};status=400
        body=json.dumps(result).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(body)
server = ThreadingHTTPServer(('127.0.0.1',8000),Handler)
print('Open http://localhost:8000 (do not use Live Server)', flush=True)
threading.Timer(0.5, lambda: webbrowser.open('http://localhost:8000')).start()
server.serve_forever()
