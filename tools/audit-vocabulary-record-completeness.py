#!/usr/bin/env python3
"""Read-only manifest-driven completeness inventory for canonical vocabulary."""
from __future__ import annotations
import argparse, hashlib, json
from collections import Counter
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
CEFR={"A1","A2","B1","B2","C1"}
VERB_POS={"v","verb"}
VERB_FORMS=("v1","vs_es","v2","v3","ving")

def present(value):
    if isinstance(value,str): return bool(value.strip())
    if isinstance(value,(list,dict,tuple,set)): return bool(value)
    return value is not None

def ratio(ok,total):
    return round(ok*100/total,2) if total else 100.0

def audit_data(inputs):
    totals=Counter(); missing=Counter(); optional_missing=Counter(); cefr=Counter(); pos=Counter()
    errors=[]; queue=[]; ids={}; heads={}; by_letter={}
    for filename,doc in sorted(inputs):
        letter=str(doc.get("letter") or Path(filename).stem).upper()
        local=by_letter.setdefault(letter,Counter())
        records=doc.get("words")
        if not isinstance(records,list):
            errors.append(f"{filename}: words must be an array"); continue
        for index,record in enumerate(records):
            if not isinstance(record,dict):
                errors.append(f"{filename}/words/{index}: record is not an object"); continue
            rid=str(record.get("id") or "").strip(); word=str(record.get("word") or "").strip()
            loc=f"{filename}/{rid or index}"
            if not rid: errors.append(f"{loc}: missing canonical id")
            elif rid in ids: errors.append(f"{loc}: duplicate id also at {ids[rid]}")
            else: ids[rid]=loc
            key=word.casefold()
            if not word: errors.append(f"{loc}: missing headword")
            elif key in heads: errors.append(f"{loc}: duplicate headword also at {heads[key]}")
            else: heads[key]=loc
            totals["words"]+=1; local["words"]+=1; issues=[]
            def miss(scope,field,detail,code="FIELD_MISSING"):
                missing[f"{scope}.{field}"]+=1
                local[f"missing:{scope}.{field}"]+=1
                issues.append({"scope":scope,"field":field,"detail":detail,"code":code})
            phon=record.get("phonetic") if isinstance(record.get("phonetic"),dict) else {}
            totals["ipa.us.total"]+=1
            if present(phon.get("us")): totals["ipa.us.present"]+=1
            else: miss("headword","ipa_us","Missing US IPA","IPA_MISSING")
            totals["ipa.uk.total"]+=1
            if present(phon.get("uk")): totals["ipa.uk.present"]+=1
            else:
                optional_missing["headword.ipa_uk"]+=1
                local["optional_missing:headword.ipa_uk"]+=1
            for field in ("topics","level_basis"):
                totals[f"headword.{field}.total"]+=1
                if present(record.get(field)): totals[f"headword.{field}.present"]+=1
                else: miss("headword",field,f"Missing {field}")
            senses=record.get("senses")
            if not isinstance(senses,list) or not senses:
                errors.append(f"{loc}: senses must be a non-empty array"); senses=[]
            totals["senses"]+=len(senses); local["senses"]+=len(senses)
            examples=record.get("examples")
            if not isinstance(examples,list) or not examples:
                miss("headword","examples","No example records","EXAMPLE_MISSING"); examples=[]
            totals["examples"]+=len(examples); local["examples"]+=len(examples)
            linked=set()
            for ei,example in enumerate(examples):
                if not isinstance(example,dict):
                    errors.append(f"{loc}/examples/{ei}: example is not an object"); continue
                for field in ("en","vi"):
                    totals[f"example.{field}.total"]+=1
                    if present(example.get(field)): totals[f"example.{field}.present"]+=1
                    else: miss("example",field,f"Example {ei} missing {field}","EXAMPLE_FIELD_MISSING")
                si=example.get("sense_index",0)
                if type(si) is not int or not 0<=si<len(senses):
                    errors.append(f"{loc}/examples/{ei}: invalid sense_index")
                else: linked.add(si)
            for si,sense in enumerate(senses):
                if not isinstance(sense,dict):
                    errors.append(f"{loc}/senses/{si}: sense is not an object"); continue
                totals["sense_rows"]+=1; local["sense_rows"]+=1
                for field in ("pos","meaning_vi","definition_en","cefr_level"):
                    totals[f"sense.{field}.total"]+=1
                    if present(sense.get(field)): totals[f"sense.{field}.present"]+=1
                    else: miss("sense",field,f"Sense {si} missing {field}","SENSE_FIELD_MISSING")
                p=str(sense.get("pos") or "").strip()
                if p: pos[p]+=1
                level=str(sense.get("cefr_level") or "").strip().upper()
                if level in CEFR: cefr[level]+=1
                elif level:
                    totals["invalid_sense_cefr"]+=1
                    issues.append({"scope":"sense","field":"cefr_level","detail":f"Invalid CEFR {level}","code":"CEFR_INVALID"})
                if si not in linked: miss("sense","example_link",f"Sense {si} has no linked example","SENSE_EXAMPLE_UNCOVERED")
            verb=any(isinstance(s,dict) and str(s.get("pos") or "").strip().lower() in VERB_POS for s in senses)
            if verb:
                totals["verb_records"]+=1
                forms=record.get("verb_forms") if isinstance(record.get("verb_forms"),dict) else {}
                for field in VERB_FORMS:
                    totals[f"verb.{field}.total"]+=1
                    if present(forms.get(field)): totals[f"verb.{field}.present"]+=1
                    else: miss("verb_forms",field,f"Verb record missing {field}","VERB_FORM_MISSING")
                totals["verb.collocations.total"]+=1
                if present(record.get("collocations")): totals["verb.collocations.present"]+=1
                else: miss("headword","collocations","Verb has no collocations","VERB_COLLOCATION_MISSING")
            if issues:
                p1={"SENSE_FIELD_MISSING","CEFR_INVALID","EXAMPLE_MISSING","EXAMPLE_FIELD_MISSING","SENSE_EXAMPLE_UNCOVERED","VERB_FORM_MISSING"}
                priority="P1" if any(i["code"] in p1 for i in issues) else ("P2" if any(i["field"]=="ipa_us" for i in issues) else "P3")
                queue.append({"id":rid,"word":word,"letter":letter,"priority":priority,"issueCount":len(issues),"issues":issues})
    queue.sort(key=lambda r:({"P1":0,"P2":1,"P3":2}[r["priority"]],-r["issueCount"],r["word"].casefold(),r["id"]))
    return {
      "totals":{"words":totals["words"],"senses":totals["senses"],"senseRows":totals["sense_rows"],"examples":totals["examples"],"verbRecords":totals["verb_records"],"recordsWithIssues":len(queue),"issueCount":sum(x["issueCount"] for x in queue),"structuralErrorCount":len(errors)},
      "ipaCoverage":{d:{"present":totals[f"ipa.{d}.present"],"total":totals[f"ipa.{d}.total"],"missing":totals[f"ipa.{d}.total"]-totals[f"ipa.{d}.present"],"percent":ratio(totals[f"ipa.{d}.present"],totals[f"ipa.{d}.total"])} for d in ("us","uk")},
      "senseCoverage":{f:{"present":totals[f"sense.{f}.present"],"total":totals[f"sense.{f}.total"],"missing":totals[f"sense.{f}.total"]-totals[f"sense.{f}.present"],"percent":ratio(totals[f"sense.{f}.present"],totals[f"sense.{f}.total"])} for f in ("pos","meaning_vi","definition_en","cefr_level")} | {"example_link":{"present":totals["sense_rows"]-missing["sense.example_link"],"total":totals["sense_rows"],"missing":missing["sense.example_link"],"percent":ratio(totals["sense_rows"]-missing["sense.example_link"],totals["sense_rows"])}},
      "exampleCoverage":{f:{"present":totals[f"example.{f}.present"],"total":totals[f"example.{f}.total"],"missing":totals[f"example.{f}.total"]-totals[f"example.{f}.present"],"percent":ratio(totals[f"example.{f}.present"],totals[f"example.{f}.total"])} for f in ("en","vi")},
      "verbFormCoverage":{f:{"present":totals[f"verb.{f}.present"],"total":totals[f"verb.{f}.total"],"missing":totals[f"verb.{f}.total"]-totals[f"verb.{f}.present"],"percent":ratio(totals[f"verb.{f}.present"],totals[f"verb.{f}.total"])} for f in VERB_FORMS},
      "missingByField":dict(sorted(missing.items())),"optionalMissingByField":dict(sorted(optional_missing.items())),"invalidSenseCefrCount":totals["invalid_sense_cefr"],"cefrSenseDistribution":dict(sorted(cefr.items())),"posSenseDistribution":dict(sorted(pos.items())),
      "byLetter":{k:dict(sorted(v.items())) for k,v in sorted(by_letter.items())},"structuralErrors":errors,"reviewQueue":queue,"readOnly":True
    }

def build(root=ROOT):
    root=Path(root).resolve(); raw=(root/"data/manifest.json").read_bytes(); manifest=json.loads(raw.decode("utf-8"))
    inputs=[]; hashes={}
    for entry in manifest.get("letters",[]):
        rel=str(entry.get("file") or "").removeprefix("./"); data=(root/rel).read_bytes()
        hashes[rel]=hashlib.sha256(data).hexdigest(); inputs.append((Path(rel).name,json.loads(data.decode("utf-8"))))
    result=audit_data(inputs)
    if result["totals"]["words"]!=manifest.get("totalWords"): result["structuralErrors"].append("manifest totalWords mismatch")
    for entry in manifest.get("letters",[]):
        rel=str(entry.get("file") or "").removeprefix("./")
        doc=next((d for name,d in inputs if name==Path(rel).name),{})
        actual=len(doc.get("words",[])) if isinstance(doc.get("words"),list) else 0
        if actual!=entry.get("count"): result["structuralErrors"].append(f"{rel}: manifest count mismatch")
    result["release"]=manifest.get("version","unknown"); result["manifestSha256"]=hashlib.sha256(raw).hexdigest()
    result["sourceHashes"]=hashes; result["totals"]["sourceFiles"]=len(hashes)
    result["totals"]["structuralErrorCount"]=len(result["structuralErrors"])
    return result

def summarize(data):
    keys=("totals","ipaCoverage","senseCoverage","exampleCoverage","verbFormCoverage","missingByField","optionalMissingByField","invalidSenseCefrCount","cefrSenseDistribution","posSenseDistribution")
    result={"release":data.get("release","fixture")}
    for k in keys: result[k]=data[k]
    result["readOnly"]=data["readOnly"]
    result["priorityCounts"]={p:sum(r["priority"]==p for r in data["reviewQueue"]) for p in ("P1","P2","P3")}
    return result

def render(data):
    lines=[f"# Vocabulary Record Completeness — v{data.get('release','fixture')}","",
      "> Read-only field-coverage inventory. Presence is not proof of lexical accuracy, CEFR alignment or editorial approval.","",
      f"- Words: **{data['totals']['words']}**",f"- Sense rows: **{data['totals']['senseRows']}**",f"- Examples: **{data['totals']['examples']}**",
      f"- Verb records: **{data['totals']['verbRecords']}**",f"- Records with review flags: **{data['totals']['recordsWithIssues']}**",
      f"- Review flags: **{data['totals']['issueCount']}**",f"- Structural errors: **{data['totals']['structuralErrorCount']}**",f"- Invalid CEFR labels: **{data['invalidSenseCefrCount']}**",
      "","## IPA coverage","","| Dialect | Present | Total | Missing | Coverage |","|---|---:|---:|---:|---:|"]
    for k,v in data["ipaCoverage"].items(): lines.append(f"| {k.upper()} | {v['present']} | {v['total']} | {v['missing']} | {v['percent']:.2f}% |")
    for title,key in (("Sense coverage","senseCoverage"),("Example coverage","exampleCoverage"),("Verb form coverage","verbFormCoverage")):
        lines += ["",f"## {title}","","| Field | Present | Total | Missing | Coverage |","|---|---:|---:|---:|---:|"]
        for k,v in data[key].items(): lines.append(f"| {k} | {v['present']} | {v['total']} | {v['missing']} | {v['percent']:.2f}% |")
    lines += ["","## CEFR distribution by sense","","| Level | Senses |","|---|---:|"]
    lines += [f"| {k} | {v} |" for k,v in data["cefrSenseDistribution"].items()]
    lines += ["","## Priority queue","","| Priority | Records |","|---|---:|"]
    lines += [f"| {p} | {sum(r['priority']==p for r in data['reviewQueue'])} |" for p in ("P1","P2","P3")]
    lines += ["","## Highest-priority records (first 100)","","| Priority | ID | Word | Letter | Issues |","|---|---|---|---|---:|"]
    lines += [f"| {r['priority']} | {r['id']} | {r['word'].replace('|','/')} | {r['letter']} | {r['issueCount']} |" for r in data["reviewQueue"][:100]]
    lines += ["","## Guardrails","","- Canonical records are never changed by this audit.","- UK IPA is a coverage metric, not a universal hard blocker.","- Missing US IPA remains review work; no CMUdict candidate is auto-applied.","- Field presence is not semantic or editorial verification.",""]
    return "\n".join(lines)

def main():
    parser=argparse.ArgumentParser(description=__doc__); parser.add_argument("--output",type=Path); parser.add_argument("--json-output",type=Path); parser.add_argument("--summary-json",action="store_true")
    args=parser.parse_args(); data=build()
    if args.output: args.output.parent.mkdir(parents=True,exist_ok=True); args.output.write_text(render(data),encoding="utf-8")
    if args.json_output: args.json_output.parent.mkdir(parents=True,exist_ok=True); args.json_output.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(summarize(data),ensure_ascii=False,sort_keys=True) if args.summary_json else render(data))
    return 1 if data["structuralErrors"] else 0

if __name__=="__main__": raise SystemExit(main())
