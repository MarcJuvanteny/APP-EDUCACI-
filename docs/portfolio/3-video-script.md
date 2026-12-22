# SeJus: 80-second demo video

Recorded on the browser demo (sejusedu.com/demo, 3r A, 2n Trimestre). Nothing is saved and nothing calls the API, so retake as often as you like. Text overlays are in English; the app stays in Catalan, as it is for its users. Total: **80 s**.

| # | Time | Duration | Screen | Action | Overlay / voice-over |
|---|---|---|---|---|---|
| 1 | 0:00 | 6 s | Blank document, cursor blinking. A counter in the corner: "1 / 25" | Nothing moves except the cursor | "Every term, a primary teacher writes a report comment for every student." |
| 2 | 0:06 | 5 s | Same document, the counter jumps to "25 / 25". Cut to black | — | "Warm. Specific. No jargon. 25 times." |
| 3 | 0:11 | 4 s | SeJus logo on cream, sejusedu.com | — | "SeJus drafts them. The teacher decides." |
| 4 | 0:15 | 9 s | Gradebook: 3r A · Català · 2n Trimestre | Type 3 grades and move with the arrow keys. Cells change colour by level | "During the term: grades by competency, as fast as a spreadsheet." |
| 5 | 0:24 | 6 s | Class overview: average per competency (bars + spider chart) | Hold while the chart draws | "Every grade lands on a curriculum competency." |
| 6 | 0:30 | 8 s | Generar informe | Choose 3r A and 2n Trimestre; the three subjects are added automatically | "At report time, SeJus gathers every subject." |
| 7 | 0:38 | 9 s | Split screen: the `generarComentarisIA` code in `quadern.js` and a terminal running `node scripts/generate-demo-comments.mjs --dry-run` | Zoom into `numero: al.ordre` in the code, then the terminal line "No student name in the payload." | "Claude gets a list number, never a name. Names are matched back in the browser." |
| 8 | 0:47 | 5 s | Click "Curt" on the report screen → the report opens | — | "In the app, one request per student, 8 at a time. In this demo, the comments are pre-generated." |
| 9 | 0:52 | 10 s | Report: header, class comment, first student cards | Slow scroll | "A comment for the class…" |
| 10 | 1:02 | 10 s | Student nº 4's card | Click into the AI comment and change one word | "…and one per student, which the teacher can edit before printing." |
| 11 | 1:12 | 8 s | Print preview of the report (blank space for the family at the bottom) | Hold on the AI comment | End card over the report: **"SeJus · 30+ teachers in three schools · try it at sejusedu.com/demo · Marc Juvanteny"** |

## Notes for recording

- Shot 7 is the one that matters most to an engineer: it shows the privacy claim in the code and the check, instead of just stating it. The demo itself makes no API request, so there is no payload to show in DevTools.
- Say "pre-generated" out loud in shot 8. The banner says it too, and it keeps the video honest about what the demo does.
- Pick student nº 4 for shot 10: the joint report shows the behaviour note that two subjects share.
