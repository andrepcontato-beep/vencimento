#!/usr/bin/env python3
"""Monta a demo: src/* -> index.html (documento completo, para teste local) e artifact.html (fragmento para publicar)."""
import base64, pathlib
d = pathlib.Path(__file__).parent
src = d / 'src'
logo = base64.b64encode(pathlib.Path('/tmp/logo_small.png').read_bytes()).decode()
logo_uri = 'data:image/png;base64,' + logo
css = (src / 'base.css').read_text(encoding='utf-8') + '\n' + (src / 'pdf.css').read_text(encoding='utf-8') + '\n' + (src / 'site.css').read_text(encoding='utf-8')
html = (src / 'shell.html').read_text(encoding='utf-8')
for k, v in {'{{CSS}}': css, '{{PDFJS}}': (src / 'pdf.js').read_text(encoding='utf-8'),
             '{{SITEJS}}': (src / 'site.js').read_text(encoding='utf-8'), '{{LOGO}}': logo_uri}.items():
    html = html.replace(k, v)
(d / 'artifact.html').write_text(html, encoding='utf-8')
cut = html.index('<div class="topo"')
(d / 'index.html').write_text('<!DOCTYPE html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n' + html[:cut] + '</head><body>\n' + html[cut:] + '\n</body></html>\n', encoding='utf-8')
print('ok', len(html) // 1024, 'KB')
