# Appends one measurement to the results file (one JSON line): record.py <jsonl> <kind> <cond> <rep> <key=value>... ; a value that is the path of a JSON file is read.
import json, os, sys
out, kind, cond, rep, *pairs = sys.argv[1:]
row = {"kind": kind, "cond": cond, "rep": int(rep)}
for p in pairs:
    k, _, v = p.partition("=")
    if v and os.path.isfile(v):
        try: v = json.load(open(v))
        except Exception: v = None
    else:
        try: v = float(v) if v not in ("", "n/a") else None
        except ValueError: pass
    row[k] = v
open(out, "a").write(json.dumps(row) + "\n")
