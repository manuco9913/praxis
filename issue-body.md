## Parent PRD

#1

## What to build

Add bilingual site support. The operator selects multiple languages for a client during the intake form. Claude generates both language variants in the same HTML file — each section has language-specific elements (e.g. `.lang-he`, `.lang-en`). A language toggle button in the nav switches between them. RTL/LTR direction switches automatically with the language.

## Acceptance criteria

- [ ] Operator can select multiple languages from the language selector on the intake form
- [ ] When multiple languages are selected, PromptBuilder includes bilingual instructions in the prompt
- [ ] Generated HTML contains both language variants in the same file
- [ ] A language toggle button in the nav switches visible language
- [ ] Page direction (RTL/LTR) switches correctly when toggling between Hebrew and a LTR language
- [ ] Single-language sites are unaffected — no toggle appears, no extra markup
- [ ] `PromptBuilder` unit tests cover bilingual prompt assembly for Hebrew+English and Hebrew+Italian combinations

## Blocked by

- Blocked by #6 (generation must work end-to-end before adding bilingual complexity)

## User stories addressed

- User story 27 (client site supports two languages with a toggle)
- User story 34 (visitor can switch language with one click)
