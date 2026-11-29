import json, glob
folder = "docs/ai-logs/26i-3164"
files = sorted(glob.glob(f"{folder}/transcript-*.jsonl"))
def get_text(o):
    if isinstance(o, str): return o
    if isinstance(o, dict):
        for k in ["text","content","message"]:
            if k in o:
                t=get_text(o[k])
                if t.strip(): return t
        if "parts" in o: return "\n".join([get_text(p) for p in o["parts"]])
        return "\n".join([get_text(v) for v in o.values() if isinstance(get_text(v),str) and get_text(v).strip()])
    if isinstance(o, list): return "\n".join([get_text(x) for x in o])
    return ""
def get_role(o):
    if isinstance(o, dict):
        r=str(o.get("role","") or o.get("author","")).lower()
        if "user" in r: return "user"
        if "model" in r or "assistant" in r: return "assistant"
        for v in o.values():
            if isinstance(v,(dict,list)):
                rr=get_role(v)
                if rr: return rr
    return ""
for idx, path in enumerate(files, start=1):
    out=f"{folder}/session-{idx}.txt"
    with open(path,encoding="utf-8",errors="ignore") as f, open(out,"w",encoding="utf-8") as o:
        for line in f:
            try: d=json.loads(line)
            except: continue
            role=get_role(d); text=get_text(d)
            if not text or len(text.strip())<2: continue
            if role=="user": o.write(f"I said: {text.strip()}\n\n")
            elif role=="assistant": o.write(f"Antigravity replied: {text.strip()}\n\n")
    print(f"Made session-{idx}.txt")
