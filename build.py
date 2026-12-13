"""Assemble the portable offline edition; only the standard library is needed."""
from pathlib import Path
import base64, re, os
base=Path(__file__).resolve().parent

def read(f):return (base/f).read_text(encoding='utf-8')
def embed(m):
    file=m.group(1)
    if file.endswith('woff2'): return base64.b64encode((base/file).read_bytes()).decode()
    return read(file)
html=re.sub(r'<!--@([\w.\-]+)-->',embed,read('source.html'))
assert '<!--@' not in html
out=base/'Lilybound.html'
tmp=out.with_suffix('.building')
tmp.write_text(html,encoding='utf-8'); os.replace(tmp,out)
print(out, out.stat().st_size,'bytes')
