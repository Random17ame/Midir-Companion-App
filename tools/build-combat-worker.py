"""Refresh the worker's exact canonical scorer, award evaluator and phase helpers from app.js."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'Companion Files'
s=(root/'app.js').read_text(); w=root/'combat-worker.js'; text=w.read_text()
start=text.index('function achAbsoluteDate('); end=text.index('// Return only fields')
awards=s[s.index('function achAbsoluteDate('):s.index('// Derived results only.')]
sc=s[s.index('const RH_ARCANA='):s.index('// The exporter labels Wireless Puppet')]
phase=s[s.index('function hpIntervals('):s.index('function awardFor(')]
chosen=s[s.index('function chosenPlayer('):s.index('\n',s.index('function chosenPlayer('))]
bridge="function save(){return true;}\nwindow.MIDIR_SG_OATH={exportState:()=>({checklist:{order:state?.checklistOrder}})};\n"
archive=s[s.index('function archiveMedian('):s.index('async function archiveRotationAsync(')]
w.write_text(text[:start]+awards+phase+chosen+'\n'+bridge+sc+'\n'+archive+'\n'+text[end:])
