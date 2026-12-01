# The table of a lab run: summarize.py <results.jsonl> [<out.md>]. Per condition: the median of the repetitions (cpu, graphics memory, frame pace), the
# rise over the base, the temperatures, and the dropouts of the video pass (only the conditions without sparks: with sparks the detector sees the sparks).
import json, statistics as st, sys
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
order = []
for r in rows:
    if r["cond"] not in order: order.append(r["cond"])
def med(c, key, kind="measure", sub=None):
    v = [(r[key][sub] if sub else r[key]) for r in rows if r["cond"] == c and r["kind"] == kind and r.get(key) is not None]
    return (round(st.median(v), 1) if v else None), len(v)
def rng(c, key):
    v = [r[key] for r in rows if r["cond"] == c and r["kind"] == "measure" and r.get(key) is not None]
    return f"{min(v):g}-{max(v):g}" if v else ""
base = med("base", "cpu")[0]
lines = ["| condition | runs | CPU % (median) | over base | graphics MB | frames/s | frame ms p95 | p99 | late frames (>25 ms) | temp °C | dropouts (strong/all) |", "|---|---|---|---|---|---|---|---|---|---|---|"]
for c in order:
    cpu, n = med(c, "cpu")
    if cpu is None and not any(r["cond"] == c and r["kind"] == "video" for r in rows): continue
    gl = med(c, "gl")[0]; fps = med(c, "frames", sub="fps")[0]; p95 = med(c, "frames", sub="p95")[0]; p99 = med(c, "frames", sub="p99")[0]; jk = med(c, "frames", sub="jank")[0]
    vid = [r for r in rows if r["cond"] == c and r["kind"] == "video"]
    drop = f"{int(vid[0]['strong'])}/{int(vid[0]['all'])}" if vid and vid[0].get("strong") is not None else ""
    over = f"+{round(cpu - base, 1):g}" if (cpu is not None and base is not None and c != "base") else ""
    lines.append(f"| {c} | {n} | {cpu if cpu is not None else ''} | {over} | {gl if gl is not None else ''} | {fps or ''} | {p95 or ''} | {p99 or ''} | {jk if jk is not None else ''} | {rng(c, 'temp1')} | {drop} |")
text = "\n".join(lines)
print(text)
if len(sys.argv) > 2: open(sys.argv[2], "w").write(text + "\n")
