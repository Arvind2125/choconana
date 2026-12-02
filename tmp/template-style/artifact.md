# Template execution contract

## Reference

- File: `C:\Users\LPPBMN\Downloads\TGS-11_Arsitektur_Solusi_dan_Roadmap_Minggu12.docx`
- SHA-256: `5E18B6255D2E6CC832AEF5A1375B2C0AF6C2ABFF93C381D5715EA7F4AF647BC5`
- One portrait section; 8.5 x 11 in (Letter); margins left/right 1.00 in, top/bottom 0.75 in; header/footer offsets 0.492 in.
- Evidence: section audit, style audit, direct-format/OOXML inspection. The packaged DOCX renderer cannot run because LibreOffice is absent, and Word COM rendering is blocked in this environment. Visual page count remains unresolved; the package has one section and no drawings or page-specific section variants.
- Retained reference is read-only and must remain byte-identical.

## Page system and recurring components

- White page, single text column, no colored top banner.
- Header: course/class/term line, Calibri 8.5 pt, gray `#6B7280`, thin bottom rule `#DCE5DE`.
- Footer: centered program/faculty/university/page line, Calibri 8 pt, gray `#6B7280`.
- Main title block: uppercase document label, Calibri 9 pt bold teal `#0E7C7B`; title 16 pt bold dark green `#13603A`; subtitle 11.5 pt dark charcoal `#1F2933`.
- Heading 1: 13 pt bold `#13603A`; Heading 2: 11.5 pt bold `#0E7C7B`; body: Calibri 10.5 pt `#1F2933`.
- Table headers: square-corner dark green `#13603A`, white bold text; body rows alternate white and pale green `#EDF4EE`; fine grid `#DCE5DE`.
- Callout rows: pale cream `#FBF7E8`, teal heading and charcoal body, thin pale-green border; square corners.
- Other observed palette values: olive `#5E7A1E` for rubric bands and muted gray `#6B7280` for secondary labels.

## Content slots and allowed transformation

- Reflow the authored TGS-11 content into a maximum-eight-page PDF, preserving all six required sections and mandatory appendices.
- Reuse the reference title hierarchy, colors, table fills, square geometry, header/footer rhythm, and typographic roles.
- Diagrams may be newly composed for the TGS-11 content; use only the template palette, square boxes, thin borders, and restrained arrows.
- Do not alter source facts, add unsupported performance data, or claim proposed technology choices are already deployed.
- Any unresolved contribution signatures, current KPI values, and technology-experience confirmation remain explicitly marked for the team to complete.

## Fidelity gates

- Keep the supplied DOCX unchanged and verify its SHA-256 after editing.
- Render every final PDF page to PNG, inspect each page at 100%, confirm page count <= 8 and no clipping, overlap, or unreadable tables.
- Check final PDF text extraction for all six sections and both appendices.
- Target PDF uses Letter portrait geometry and the exact colors/typography roles above; adaptation may reflow content because it is an assignment report, not a copy of the instructional text.
