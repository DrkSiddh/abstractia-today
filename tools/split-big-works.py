#!/usr/bin/env python3
"""Keep every file in the site under Cloudflare Pages' 25 MiB limit.

Cloudflare Pages refuses to deploy a site that holds any file over 25 MiB: one big work stops every deploy,
and the site stays frozen on the last good one. This script finds works over LIMIT and splits each into
parts of PART bytes saved beside it as "<name>.part000.txt", "<name>.part001.txt", ... The work's own file
becomes a small page with the same name that downloads the parts, joins them and opens the work, so every
link to the work keeps working. The .txt ending makes Cloudflare compress the parts on the way out.

Run from the repository root:   python3 tools/split-big-works.py
Join a split work back by hand:  cat "NAME.part"*.txt > "NAME"   (the parts sort in order)
"""
import html
import json
import os
import re
import sys

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'abstractia-today')
LIMIT = 25 * 1024 * 1024 - 256 * 1024   # split anything bigger than this (Cloudflare refuses files over 25 MiB)
PART = 20 * 1024 * 1024       # size of each part
MARK = '<!--abx-parts '       # first line of a joining page, so a split work is never split again

LOADER = r'''<!doctype html>
%(mark)s%(meta)s-->
<html lang="en"><head><meta charset="utf-8">
%(notice)s<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s</title>
<style>
html,body{margin:0;height:100%%;background:#050608;color:#8a8f98;font:11px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:.32em;text-transform:uppercase}
#abx{height:100%%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px;box-sizing:border-box}
#abx b{color:#e8e6e1;font-weight:500;letter-spacing:.42em}
#bar{width:min(320px,70vw);height:1px;background:#1b1e24;overflow:hidden}
#bar i{display:block;height:100%%;width:0;background:#e8e6e1;transition:width .25s ease}
#abx button{margin-top:6px;background:none;border:1px solid #2a2e36;color:#e8e6e1;font:inherit;letter-spacing:inherit;padding:10px 18px;cursor:pointer}
</style></head>
<body><div id="abx"><b>ABSTRACTIA</b><div id="t">Opening %(title)s</div><div id="bar"><i></i></div><div id="m"></div></div>
<script>
(function(){
  var PARTS=%(parts)s, TOTAL=%(total)d, TITLE=%(title_json)s;
  var bar=document.querySelector('#bar i'), m=document.getElementById('m'), got=PARTS.map(function(){return 0;});
  function show(){var s=0;for(var i=0;i<got.length;i++)s+=got[i];bar.style.width=(100*s/TOTAL).toFixed(1)+'%%';m.textContent=Math.round(100*s/TOTAL)+'%%';}
  function one(p,i){
    // the part sits beside this page, whatever address this page was opened at
    return fetch(new URL(encodeURIComponent(p[0]),location.href).href).then(function(r){
      if(!r.ok)throw new Error('missing');
      if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(b){got[i]=b.byteLength;show();return new Uint8Array(b);});
      var rd=r.body.getReader(),chunks=[],n=0;
      return (function pump(){return rd.read().then(function(x){
        if(x.done){var a=new Uint8Array(n),o=0;chunks.forEach(function(c){a.set(c,o);o+=c.length;});return a;}
        chunks.push(x.value);n+=x.value.length;got[i]=n;show();return pump();
      });})();
    }).then(function(a){if(a.length!==p[1])throw new Error('incomplete');return a;});
  }
  function go(){
    m.textContent='';
    Promise.all(PARTS.map(one)).then(function(all){
      var w=new Uint8Array(TOTAL),o=0;all.forEach(function(a){w.set(a,o);o+=a.length;});
      var src=new TextDecoder().decode(w);w=null;all=null;
      document.open();document.write(src);document.close();
    }).catch(function(){
      // tell the gallery (if this runs inside it) so it can move on quietly
      try{if(parent!==window)parent.postMessage({abx:'work-missing'},'*');}catch(e){}
      document.getElementById('t').textContent='This work is still on its way';
      bar.parentNode.style.display='none';
      m.innerHTML='<button type="button" id="again">Try again</button>';
      document.getElementById('again').onclick=function(){bar.parentNode.style.display='';got=got.map(function(){return 0;});show();document.getElementById('t').textContent='Opening '+TITLE;go();};
    });
  }
  go();
})();
</script></body></html>
'''


def notice_of(head: bytes) -> str:
    """The rights notice at the top of the work, kept on the joining page. It comes first, or right after the charset."""
    m = re.match(rb'\s*<!doctype html>\s*(?:<html[^>]*>\s*<head[^>]*>\s*<meta charset[^>]*>\s*)?(<!--.*?-->)', head, re.I | re.S)
    return (m.group(1).decode('utf-8', 'replace') + '\n') if m else ''


def title_of(data: bytes, fallback: str) -> str:
    m = re.search(rb'<title>(.*?)</title>', data[:200000], re.I | re.S)
    t = m.group(1).decode('utf-8', 'replace').strip() if m else ''
    return html.unescape(t) or fallback


def split(path: str) -> bool:
    with open(path, 'rb') as f:
        data = f.read()
    if data[:400].find(MARK.encode()) != -1:
        return False
    name = os.path.basename(path)
    n = -(-len(data) // PART)
    parts = []
    for i in range(n):
        piece = data[i * PART:(i + 1) * PART]
        pname = f'{name}.part{i:03d}.txt'
        with open(os.path.join(os.path.dirname(path), pname), 'wb') as f:
            f.write(piece)
        parts.append([pname, len(piece)])
    title = title_of(data, os.path.splitext(name)[0])
    page = LOADER % {
        'mark': MARK,
        'meta': json.dumps({'parts': n, 'bytes': len(data)}),
        'notice': notice_of(data[:20000]),
        'title': html.escape(title),
        'title_json': json.dumps(title).replace('</', '<\\/'),
        'parts': json.dumps(parts, ensure_ascii=False).replace('</', '<\\/'),
        'total': len(data),
    }
    with open(path, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'split {name}: {len(data):,} bytes -> {n} parts')
    return True


def main() -> int:
    works = os.path.join(SITE, 'works')
    changed = 0
    for name in sorted(os.listdir(works)):
        p = os.path.join(works, name)
        if name.lower().endswith(('.html', '.htm')) and os.path.getsize(p) > LIMIT:
            changed += split(p)
    too_big = [os.path.relpath(os.path.join(d, f), SITE) for d, _, fs in os.walk(SITE) for f in fs
               if os.path.getsize(os.path.join(d, f)) > 25 * 1024 * 1024]
    for t in too_big:
        print(f'still over 25 MiB (Cloudflare will refuse the deploy): {t}', file=sys.stderr)
    print(f'{changed} work(s) split')
    return 1 if too_big else 0


if __name__ == '__main__':
    sys.exit(main())
