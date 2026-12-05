# Готовит копию dist/ с относительными путями (для превью-хостинга без корня домена).
# python3 scripts/preview-pack.py OUT_DIR
import os, re, shutil, sys, json
out = sys.argv[1]
shutil.copytree('dist', out)
files = []
for r, d, f in os.walk(out):
    for x in f:
        p = os.path.join(r, x); rel = os.path.relpath(p, out)
        if x.endswith('.html'):
            depth = rel.count('/')
            pre = './' if depth == 0 else '../' * depth
            s = open(p).read()
            s = re.sub(r'(["\'(=,\s])/assets/', lambda m: m.group(1) + pre + 'assets/', s)
            s = s.replace('href="/favicon.svg"', f'href="{pre}favicon.svg"')
            open(p, 'w').write(s)
        elif x.endswith('.css'):
            s = open(p).read().replace('url(/assets/', 'url(./'); open(p, 'w').write(s)
        if rel.endswith(('.xml', 'robots.txt')) or 'vietnamese' in rel or 'greek' in rel: continue
        files.append({'as': rel, 'path': os.path.abspath(p)})
print(json.dumps(files))
