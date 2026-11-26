import os, re, sys

base = r'd:\intel\chakra-core'
errors = []

def check_files():
    for root, dirs, files in os.walk(base):
        for f in sorted(files):
            path = os.path.join(root, f)
            if not (f.endswith('.js') or f.endswith('.html') or f.endswith('.css')):
                continue
            with open(path, encoding='utf-8') as fh:
                src = fh.read()

            if f.endswith('.js'):
                pattern = re.compile(r"from\s+['\"]([^'\"]+)['\"]")
                for m in pattern.finditer(src):
                    imp = m.group(1)
                    if imp.startswith('http') or imp.startswith('//'):
                        continue
                    dir_ = os.path.dirname(path)
                    resolved = os.path.normpath(os.path.join(dir_, imp))
                    if not os.path.exists(resolved):
                        rel = os.path.relpath(path, base)
                        errors.append(f'  BROKEN IMPORT in {rel}: {imp}')

            if f.endswith('.html'):
                pattern = re.compile(r'(?:src|href)=["\']([^"\']+)["\']')
                for m in pattern.finditer(src):
                    ref = m.group(1)
                    if ref.startswith('http') or ref.startswith('//') or ref.startswith('data:') or ref.startswith('#'):
                        continue
                    resolved = os.path.normpath(os.path.join(base, ref))
                    if not os.path.exists(resolved):
                        errors.append(f'  MISSING REF in index.html: {ref}')

check_files()

print('File inventory:')
total = 0
for root, dirs, files in os.walk(base):
    for f in sorted(files):
        if f.endswith(('.js', '.html', '.css', '.toml', '.md')):
            p = os.path.join(root, f)
            size = os.path.getsize(p)
            total += size
            rel = os.path.relpath(p, base)
            print(f'  {size:>7}b  {rel}')
print(f'  Total: {total}b')
print()
if errors:
    print('ERRORS:')
    for e in errors:
        print(e)
    sys.exit(1)
else:
    print('All imports and HTML references OK.')
