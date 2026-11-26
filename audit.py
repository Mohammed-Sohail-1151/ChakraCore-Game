import os, re, sys

base = r'd:\intel\chakra-core'
files = []
for root, dirs, filenames in os.walk(base):
    for fn in filenames:
        if fn.endswith(('.js', '.html', '.css', '.toml')):
            files.append(os.path.join(root, fn))

suspect_terms = [
    r'\bboosts?\s+fps\b',
    r'\bnpu\s+boosts?\s+gam',
    r'\bnpu\s+boosts?\s+fps\b',
    r'faster\s+than\s+amd',
    r'faster\s+than\s+apple',
    r'[\$₹]\d+',
    r'\brs\.?\s*\d+',
    r'\b\d+\s*hours?\s+battery\b'
]

findings = []
for f in files:
    with open(f, 'r', encoding='utf-8') as fh:
        content = fh.read()
    for term in suspect_terms:
        matches = re.finditer(term, content, re.IGNORECASE)
        for m in matches:
            line_no = content[:m.start()].count('\n') + 1
            rel = os.path.relpath(f, base)
            findings.append((rel, line_no, m.group(0), content[max(0, m.start()-40):min(len(content), m.end()+40)].replace('\n', ' ')))

print(f'Scanned {len(files)} files.')
if findings:
    print(f'Found {len(findings)} suspect terms:')
    for f in findings:
        print(f'  {f[0]}:{f[1]} -> "{f[2]}" in context: "{f[3]}"')
else:
    print('ZERO compliance violations found! Safe claim audit PASSED.')
