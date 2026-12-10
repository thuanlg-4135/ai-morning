# 2026-12-10 — Draft evidence, not published

Manual comparison of documented principles, not execution of the two frameworks or independent coding agents. Python 3.13.5; two separate temporary copies. Same four tests specified before both runs. Short ticket: export active accounts only. Existing contract: output only name and email, empty/all-inactive input returns empty.

Sources checked: [Spec Kit 1.5.0 changelog](https://github.com/github/spec-kit/blob/v1.5.0/CHANGELOG.md), [checklist at tag](https://github.com/github/spec-kit/blob/v1.5.0/templates/commands/checklist.md), [#5785](https://github.com/github/spec-kit/pull/5785), [release preparation #5793](https://github.com/github/spec-kit/pull/5793), [Superpowers 7.0.2 verification](https://github.com/obra/superpowers/blob/v7.0.2/skills/verification-before-completion/SKILL.md), [TDD](https://github.com/obra/superpowers/blob/v7.0.2/skills/test-driven-development/SKILL.md). Spec Kit tag and changelog confirmed; public releases/latest returned 1.4.9, so latest release-page state is not confirmed. Superpowers 7.0.2 release page confirmed; [#2778](https://github.com/obra/superpowers/pull/2778) merged after release.

Save the following Python script as run.py and execute python run.py. This is the authored fixture used in the run (not upstream code):

```python
"""Authored fixture, manual application of documented principles. Not framework/agent execution."""
import pathlib, tempfile, subprocess, sys, json, difflib
baseline='''def export(users):
    return [{"name": u["name"], "email": u["email"]} for u in users]
'''
regression='''def export(users):
    return [dict(u) for u in users if u["active"]]
'''
fixed='''def export(users):
    return [{"name": u["name"], "email": u["email"]} for u in users if u["active"]]
'''
tests='''import unittest
from export import export
USERS = [{"name":"An","email":"an@example.invalid","active":True,"internal_note":"sample private note"}, {"name":"Binh","email":"binh@example.invalid","active":False,"internal_note":"sample private note"}]
class ExportTests(unittest.TestCase):
    def test_active_only(self):
        self.assertEqual([u["name"] for u in export(USERS)], ["An"])
    def test_public_fields_only(self):
        self.assertTrue(all(set(u) == {"name", "email"} for u in export(USERS)))
    def test_empty_input(self):
        self.assertEqual(export([]), [])
    def test_all_inactive(self):
        self.assertEqual(export([USERS[1]]), [])
'''
print('Scope: manual fixture; no independent coding agents, no installed frameworks. Tests fixed before both runs.')
print('Ticket: export active accounts only; keep existing public-field contract; empty input and all-inactive return empty.')
print('Python:',sys.version.split()[0])
with tempfile.TemporaryDirectory() as root:
    for name in ('A-requirements-review','B-completion-verification'):
        p=pathlib.Path(root)/name; p.mkdir(); (p/'test_export.py').write_text(tests)
        def run(label,code,focused=False):
            (p/'export.py').write_text(code)
            cmd=[sys.executable,'-m','unittest','-v']+(['test_export.ExportTests.test_active_only'] if focused else [])
            r=subprocess.run(cmd,cwd=p,capture_output=True,text=True)
            print(f'\n{name} / {label} / python -m unittest -v'+(' test_export.ExportTests.test_active_only' if focused else ''))
            print(r.stdout+r.stderr,end=''); print('exit:',r.returncode)
            return r.returncode
        assert run('baseline',baseline)==1
        if name.startswith('A'):
            print('Manual requirements review: active only? yes; permitted columns? missing in short ticket; empty behavior? missing in short ticket. Restated existing contract before patch.')
        else:
            print('Manual verification exercise: candidate patch intentionally introduces broad-field regression.')
            assert run('candidate focused',regression,True)==0
            assert run('candidate full suite',regression)==1
        assert run('minimal fixed patch full suite',fixed)==0
print('\nMinimal patch (both manual paths):')
print(''.join(difflib.unified_diff(baseline.splitlines(True),fixed.splitlines(True),fromfile='baseline/export.py',tofile='fixed/export.py')),end='')
```

Observed output excerpts (full captured traceback/output is in the local draft ZIP):

```text
A-requirements-review / baseline / python -m unittest -v
test_active_only (test_export.ExportTests.test_active_only) ... FAIL
test_all_inactive (test_export.ExportTests.test_all_inactive) ... FAIL
test_empty_input (test_export.ExportTests.test_empty_input) ... ok
test_public_fields_only (test_export.ExportTests.test_public_fields_only) ... ok
Ran 4 tests in 0.001s
FAILED (failures=2)
exit: 1

A-requirements-review / minimal fixed patch full suite / python -m unittest -v
test_active_only (test_export.ExportTests.test_active_only) ... ok
test_all_inactive (test_export.ExportTests.test_all_inactive) ... ok
test_empty_input (test_export.ExportTests.test_empty_input) ... ok
test_public_fields_only (test_export.ExportTests.test_public_fields_only) ... ok
Ran 4 tests in 0.000s
OK
exit: 0

B-completion-verification / baseline / python -m unittest -v
test_active_only (test_export.ExportTests.test_active_only) ... FAIL
test_all_inactive (test_export.ExportTests.test_all_inactive) ... FAIL
test_empty_input (test_export.ExportTests.test_empty_input) ... ok
test_public_fields_only (test_export.ExportTests.test_public_fields_only) ... ok
Ran 4 tests in 0.001s
FAILED (failures=2)
exit: 1

B-completion-verification / candidate focused / python -m unittest -v test_export.ExportTests.test_active_only
test_active_only (test_export.ExportTests.test_active_only) ... ok
Ran 1 test in 0.000s
OK
exit: 0

B-completion-verification / candidate full suite / python -m unittest -v
test_active_only (test_export.ExportTests.test_active_only) ... ok
test_all_inactive (test_export.ExportTests.test_all_inactive) ... ok
test_empty_input (test_export.ExportTests.test_empty_input) ... ok
test_public_fields_only (test_export.ExportTests.test_public_fields_only) ... FAIL
AssertionError: False is not true
Ran 4 tests in 0.001s
FAILED (failures=1)
exit: 1

B-completion-verification / minimal fixed patch full suite / python -m unittest -v
test_active_only (test_export.ExportTests.test_active_only) ... ok
test_all_inactive (test_export.ExportTests.test_all_inactive) ... ok
test_empty_input (test_export.ExportTests.test_empty_input) ... ok
test_public_fields_only (test_export.ExportTests.test_public_fields_only) ... ok
Ran 4 tests in 0.000s
OK
exit: 0

Minimal patch (both manual paths):
--- baseline/export.py
+++ fixed/export.py
@@ -1,2 +1,2 @@
 def export(users):
-    return [{"name": u["name"], "email": u["email"]} for u in users]
+    return [{"name": u["name"], "email": u["email"]} for u in users if u["active"]]
```

No framework quality or speed comparison can be inferred. Publication blocked: local DNS lookup for GitHub and ChatGPT Site failed, Node 22 instead of required 24, no Codex/Claude executable. The learning collection is unchanged; this is evidence-only, not a live edition.
