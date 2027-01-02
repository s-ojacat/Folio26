# Serves the site on this computer only, and keeps the pictures tools/cursor.html makes in v13/assets/cursor
import http.server, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Serve(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a): super().__init__(*a, directory=ROOT)
    def log_message(self, *a): pass
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_PUT(self):
        name, n = re.fullmatch(r'/save/((?:blue|frost|glass)-[a-z-]+(?:@2x)?\.png)', self.path), int(self.headers.get('Content-Length', 0)); ok = name and n < 200000 and self.headers.get('Origin') == 'http://127.0.0.1:5202'
        if ok: open(os.path.join(ROOT, 'v13/assets/cursor', name[1]), 'wb').write(self.rfile.read(n))
        self.send_response(204 if ok else 400); self.end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1', 5202), Serve).serve_forever()
