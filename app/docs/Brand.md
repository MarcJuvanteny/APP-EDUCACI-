BRANDING SPECS:

App name: SeJus

COLOR PALETTE (source of truth: app/tokens.css — change it there, not here):
- Seven base colours: ink #262220 (text), paper #F6F2EA (background), surface #FFFFFF,
  clay #B5562F (terracotta, accent), moss #566B47 (sage green), honey #B98627, sky #3C6B82
- Everything else derives from them: muted text = ink at 70%, borders = ink at 12% / 20%,
  light backgrounds = the colour at 10% (honey 14%), --clay-deep = clay mixed with ink
- Accent text uses --clay-deep (plain terracotta is 4.33:1 on paper)
- Every text/background pair must reach WCAG AA 4.5:1; tests/tokens.test.js checks it

TYPOGRAPHY:
- Headings: Fraunces (Google Font) — serif, weights 400 and 500
- Body: Karla (Google Font) — sans-serif, weights 400, 500, 600
- Import both from Google Fonts

LOGO:
- The letter "A" rendered in Fraunces serif, weight 500, color #B5562F
- Use this as the brand mark wherever the app logo appears

STYLE DIRECTION:
- Warm, professional, not corporate
- No hard shadows, use subtle borders instead
- Border radius: small elements 8px, cards 14px, modals 20px
- Buttons: solid terracotta for primary actions, outlined for secondary
- Keep all spacing and layout exactly as it currently is
- Do not add animations or transitions that don't already exist

DO NOT:
- Change any component logic
- Rename any variables or functions  
- Modify any API calls or data structures
- Add new dependencies beyond the Google Fonts import
- Change the layout or spacing of any element