"""Authored fixture, NOT upstream Spec Kit code or an agent benchmark."""
from pathlib import Path
from tempfile import TemporaryDirectory
import zipfile, shutil

# Same frozen acceptance criteria for both paths:
# valid README file -> zip with root README; missing or directory -> reject, no zip.
def build(root, out, strict=False):
    readme = root / 'README.md'
    if not (readme.is_file() if strict else readme.exists()):
        return False
    with zipfile.ZipFile(out, 'w') as z:
        for p in sorted(root.rglob('*')):
            if p.is_file(): z.write(p, p.relative_to(root))
    return True

def check(label, root, out, strict=False):
    ok = build(root, out, strict)
    members = zipfile.ZipFile(out).namelist() if out.exists() else []
    expected_ok = label == 'file'
    passed = (ok and 'README.md' in members) if expected_ok else (not ok and not out.exists())
    print(f'{label}: reported_success={ok} zip_exists={out.exists()} members={members} acceptance={"PASS" if passed else "FAIL"}')
    return int(passed)

def suite(root, strict=False):
    n = 0
    for label in ('file','missing','directory'):
        src = root / label; src.mkdir(parents=True)
        (src/'bundle.yml').write_text('name: demo\n')
        if label == 'file': (src/'README.md').write_text('Demo instructions\n')
        elif label == 'directory': (src/'README.md').mkdir()
        n += check(label,src,root/(label+'.zip'),strict)
    print(f'acceptance: {n}/3')
    return n

with TemporaryDirectory() as tmp:
    r=Path(tmp)
    print('BASELINE (authored fixture)'); assert suite(r/'baseline') == 2
    print('\nPATH A: manual requirements review, then independent suite')
    print('Requirement gap: README must be a regular file at root; reject invalid input without creating a zip.')
    assert suite(r/'a-before') == 2
    print('Change: exists() -> is_file(); rerun frozen suite')
    assert suite(r/'a-after',True) == 3
    print('\nPATH B: manual fresh verification, then independent suite')
    print('Check normal build first:')
    src=r/'b-smoke';src.mkdir();(src/'README.md').write_text('Demo instructions\n')
    assert check('file',src,r/'b-smoke.zip') == 1
    print('Check all frozen cases:')
    assert suite(r/'b-before') == 2
    print('Change: exists() -> is_file(); rerun frozen suite')
    assert suite(r/'b-after',True) == 3
