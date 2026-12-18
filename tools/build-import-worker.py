"""Generate the local report worker from the canonical app parser."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'Companion Files'
s=(root/'app.js').read_text();p=root/'import-worker.js';w=p.read_text();a=w.index('function decodeObservationFieldTypes(');b=w.index('// Worker protocol')
p.write_text(w[:a]+s[s.index('function decodeObservationFieldTypes('):s.index('async function filesSelected(')]+w[b:])
