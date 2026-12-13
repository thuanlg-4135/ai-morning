import subprocess as s, tempfile, pathlib, json

def git(p,*args,check=True):
    return s.run(['git','-C',str(p),*args],text=True,capture_output=True,check=check)
def out(p,*a): return git(p,*a).stdout.strip()
def write(p,name,value):
    q=p/name; q.parent.mkdir(parents=True,exist_ok=True); q.write_text(value)
def commit(p,msg):
    git(p,'add','.'); git(p,'commit','-qm',msg); return out(p,'rev-parse','HEAD')
# The narrow manual Spec Kit-inspired path gate is not its full planning workflow.
# The ancestry logic mirrors the official Superpowers v7.1.0 worktree skill.
with tempfile.TemporaryDirectory() as d:
    root=pathlib.Path(d); repo=root/'repo';repo.mkdir();git(repo,'init','-q','-b','main');git(repo,'config','user.name','Fixture');git(repo,'config','user.email','fixture@example.invalid')
    spec='specs/001-export/spec.md'; plan='specs/001-export/plan.md'
    write(repo,spec,'Export orders\n');write(repo,plan,'Old plan: export all columns\n'); old=commit(repo,'baseline')
    write(repo,plan,'Approved plan: export public columns only\n'); approved=commit(repo,'approved plan')
    write(repo,'README.md','Additional documentation\n'); ahead=commit(repo,'followup')
    (repo/plan).unlink(); missing=commit(repo,'remove plan')
    git(repo,'switch','-qc','rewritten',ahead);write(repo,plan,'Changed plan: export private columns too\n');rewritten=commit(repo,'rewrite plan')
    git(repo,'switch','-qc','diverged',old);write(repo,'other.txt','parallel work\n');diverged=commit(repo,'other work')
    cases=[('same',approved,'ready'),('behind',old,'ready'),('ahead',ahead,'ready'),('diverged',diverged,'stop'),('missing_plan',missing,'stop'),('rewritten_plan',rewritten,'stop')]
    for label,rev,expected in cases:
        for method in ['path-only','ancestry-only','combined']:
            p=root/(label+'-'+method);git(repo,'worktree','add','-q','--detach',str(p),rev)
            before=out(p,'rev-parse','HEAD'); status='ready'; action='none'
            if method in ('ancestry-only','combined') and before!=approved:
                if git(p,'merge-base','--is-ancestor',before,approved,check=False).returncode==0:
                    git(p,'merge','--ff-only',approved); action='fast-forward'
                elif git(p,'merge-base','--is-ancestor',approved,before,check=False).returncode!=0:
                    status='stop'; action='diverged'
            if method in ('path-only','combined') and not all((p/f).is_file() for f in (spec,plan)):
                status='stop'; action='missing-document'
            if method=='combined' and status=='ready' and (p/plan).read_text()!='Approved plan: export public columns only\n':
                status='stop'; action='changed-document'
            after=out(p,'rev-parse','HEAD'); contains=git(p,'merge-base','--is-ancestor',approved,after,check=False).returncode==0
            plan_ok=(p/plan).is_file() and (p/plan).read_text()=='Approved plan: export public columns only\n'
            passed=(status==expected and (status=='stop' or (contains and plan_ok)))
            print(json.dumps(dict(case=label,method=method,expected=expected,status=status,action=action,approved_ancestor=contains,approved_plan=plan_ok,passed=passed),ensure_ascii=False))
            git(repo,'worktree','remove',str(p))
