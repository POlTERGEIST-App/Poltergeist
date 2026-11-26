---
inclusion: always
---
# POLTERGEIST: product
A browser tool for investigating network logs. Users upload a CSV/JSON log (or load a demo scenario). The app shows a dashboard of findings, an interactive IP graph where suspicious IPs appear as "ghosts", a "haunting replay" timeline that replays the attack, a plain-language narrator, and a printable incident report.
- It is a DEFENSIVE triage/learning tool. Never claim certainty. Use "suspicious pattern", "potentially unusual", never "attacker confirmed".
- Frontend only for now. All data comes from mock fixtures via ONE module: src/api/client.ts. A FastAPI backend will replace it later by changing that one file.
- Supported upload formats: .csv and .json ONLY. Do not mention other formats or unverifiable claims (no ".pcap", no "trusted by N users", no privacy claims we can't back).
- Core journey that must always work: upload/demo -> summoning -> dashboard -> investigation (graph + replay) -> report.
- Screens: Landing "/", Dashboard "/dashboard", Investigation "/investigate", Report "/report".
