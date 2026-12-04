# Markdown Accessibility Audit

An audit of markdown documentation, run on 2026-12-04. Read the executive summary for the verdict, the priorities section for what to do first, and the findings tables for detail.

## Metadata

What was audited, with what, and under which settings.

| Field | Value |
|---|---|
| Date | 2026-12-04 |
| Scope | 7 items |
| Skills run | markdown-scanner |
| Tooling | node v22.22.2, a11y-mcp-server 7.1.0 |
| Scan configuration | defaults, no config file found |
| Checks counted | 99 |

Audited:

- `AGENTS.md`
- `CHANGELOG.md`
- `DECISIONS.md`
- `docs/components/badge.md`
- `docs/figma.md`
- `docs/foundations/color.md`
- `docs/foundations/theming.md`

## Executive summary

Pass. No critical or serious findings.

The headline numbers for this run.

| Measure | Value |
|---|---|
| Score | 86 out of 100 |
| Grade | B |
| Findings | 60 |
| Blocking (critical plus serious) | 0 |
| Verdict | Pass |

## Severity breakdown

Counts by severity, highest impact first.

| Severity | Count | What it means |
|---|---:|---|
| critical | 0 | Blocks a person from completing the task |
| serious | 0 | Major barrier with a difficult workaround |
| moderate | 10 | Real friction, workaround exists |
| minor | 50 | Noticeable but rarely blocking |

## Findings

60 findings, ordered by severity then by rule.

### Moderate (10)

Each row names the rule, the criterion it fails, where it is, and what to change.

| Rule | WCAG | Location | Problem | Fix |
|---|---|---|---|---|
| `MD-022-BLANKS-AROUND-HEADINGS` | 1.3.1 A | AGENTS.md:42 | The Using it in a project heading does not have a blank line below it. | Insert a blank line between the heading and the following list. |
| `MD-022-BLANKS-AROUND-HEADINGS` | 1.3.1 A | AGENTS.md:47 | The Changing the system heading does not have a blank line below it. | Insert a blank line between the heading and the numbered list. |
| `MD-022-BLANKS-AROUND-HEADINGS` | 1.3.1 A | AGENTS.md:5 | The Task tracking heading does not have a blank line below it. | Insert a blank line between the heading and its following paragraph. |
| `MD-022-BLANKS-AROUND-HEADINGS` | 1.3.1 A | AGENTS.md:8 | The Rules heading does not have a blank line below it. | Insert a blank line between the heading and the numbered list. |
| `MD-032-BLANKS-AROUND-LISTS` | 1.3.1 A | AGENTS.md:43 | The project usage list is not separated from surrounding content. | Add blank lines around the list. |
| `MD-032-BLANKS-AROUND-LISTS` | 1.3.1 A | AGENTS.md:48 | The changing-the-system numbered list is not separated from the preceding heading. | Add blank lines around the list. |
| `MD-032-BLANKS-AROUND-LISTS` | 1.3.1 A | AGENTS.md:9 | The numbered list is not separated from the preceding heading. | Add blank lines around the list. |
| `PLAIN-001` | n/a | DECISIONS.md:52 | A single sentence exceeds 40 words. | Split the sentence about dark-mode behavior into shorter sentences or bullets. |
| `PLAIN-001` | n/a | DECISIONS.md:63 | A repository-move checklist sentence exceeds 40 words. | Split the checklist into shorter sentences or a bulleted list. |
| `PLAIN-002-JARGON` | n/a | AGENTS.md:48 | DTCG is used without explaining the term on first use. | Define DTCG on first use, for example as the Design Token Community Group format. |

### Minor (50)

Each row names the rule, the criterion it fails, where it is, and what to change.

| Rule | WCAG | Location | Problem | Fix |
|---|---|---|---|---|
| `HEAD-002` | 1.3.1 A | DECISIONS.md:101 | The Next steps heading is not followed by a blank line. | Add a blank line between the heading and its ordered list. |
| `HEAD-002` | 1.3.1 A | DECISIONS.md:89 | The Pending actions heading is not followed by a blank line. | Add a blank line between the heading and its list. |
| `HEAD-002` | 1.3.1 A | DECISIONS.md:94 | The Open questions heading is not followed by a blank line. | Add a blank line between the heading and its ordered list. |
| `LIST-001` | 1.3.1 A | DECISIONS.md:95 | The Open questions ordered list restarts at 3 and continues through 6. | Renumber the list consecutively from 1, or add it in a separate list context. |
| `LIST-002` | 1.3.1 A | DECISIONS.md:102 | The Next steps list is not separated from the preceding heading. | Add a blank line after the heading before the first list item. |
| `LIST-002` | 1.3.1 A | DECISIONS.md:90 | The Pending actions list is not separated from the preceding heading. | Add a blank line after the heading before the first list item. |
| `LIST-002` | 1.3.1 A | DECISIONS.md:95 | The Open questions list is not separated from the preceding heading. | Add a blank line after the heading before the first list item. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:10 | The WCAG rule has 402 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:14 | The reuse rule has 487 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:15 | The brand rule has 316 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:17 | The completion rule has 283 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:3 | The opening paragraph has 567 characters and no line wrapping. | Wrap this paragraph at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:31 | The components table row has 293 characters on one line. | Wrap the table row if the repository Markdown formatter supports readable source wrapping. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:45 | The install instruction has 470 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:52 | The release instruction has 367 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:54 | The React instruction has 388 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:6 | The Task tracking paragraph has 384 characters on one line. | Wrap the paragraph at roughly 80 characters. |
| `MD-013-LINE-LENGTH` | n/a | AGENTS.md:9 | The semantic-token rule has 420 characters on one line. | Wrap the list item at roughly 80 characters. |
| `MD-PLAIN-003` | n/a | docs/foundations/theming.md:34 | Instructional guidance uses passive voice in “have not been checked.” | Use active voice: “If you have not checked a project in dark mode, leave out `data-theme` so it stays light.” |
| `MD013` | n/a | docs/components/badge.md:6 | The document has lines longer than 80 characters. | Wrap prose and list items to a maximum of 80 characters where practical. |
| `MD022` | 1.3.1 A | CHANGELOG.md:5, 8, 15, 19, 23, 27, 38, 53, 60, 63, 66, 70, 73, 78, 82, 89, 94, 97, 101, 104, 107, 113, 116, 120, 125, 130, 135, 140, 145, 151, 155, 162, 172 | Markdownlint reports missing blank lines after 33 release headings; the heading levels themselves are valid. | Add a blank line after each listed release heading to separate it from the following content. |
| `MD022` | 1.3.1 A | docs/components/badge.md:3 | Nine H2 headings are not surrounded by the required blank lines. | Add a blank line before and after every H2 heading. |
| `MD022` | n/a | docs/figma.md:21 | The heading is not followed by a blank line before the list. | Add a blank line after the heading before the list. |
| `MD022` | n/a | docs/figma.md:27 | The heading is not followed by a blank line before the paragraph. | Add a blank line after the heading before the paragraph. |
| `MD022` | n/a | docs/figma.md:7 | The heading is not followed by a blank line before the list. | Add a blank line after the heading before the list. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:155 | The H2 heading `## Raised surfaces and modes` is not surrounded by blank lines. | Add a blank line before `## Raised surfaces and modes`. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:32 | The H2 heading `## Status colors` is not surrounded by blank lines. | Add a blank line before `## Status colors`. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:35 | The H2 heading `## Category colors` is not surrounded by blank lines. | Add a blank line before `## Category colors`. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:5 | The H2 heading `## Rule` is not surrounded by blank lines. | Add a blank line before `## Rule`. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:54 | The H2 heading `## Tailwind class names` is not surrounded by blank lines. | Add a blank line before `## Tailwind class names`. |
| `MD022` | 1.3.1 A | docs/foundations/color.md:8 | The H2 heading `## Roles` is not surrounded by blank lines. | Add a blank line before `## Roles`. |
| `MD031` | n/a | docs/components/badge.md:48 | The first code fence is not separated from the preceding heading. | Add a blank line before the HTML fence and between adjacent fenced blocks. |
| `MD031` | n/a | docs/components/badge.md:53 | The HTML fence and JSX fence are not separated by a blank line. | Add a blank line after the closing HTML fence and before the closing JSX fence block. |
| `MD032` | 1.3.1 A | docs/components/badge.md:4 | The metadata list is not surrounded by blank lines. | Add blank lines before and after the metadata list. |
| `MD032` | 1.3.1 A | docs/components/badge.md:41 | The Accessibility list is not surrounded by blank lines. | Add blank lines before and after the Accessibility list. |
| `PLAIN-001` | 3.1.5 AAA | CHANGELOG.md:98 | The preview-page description is a 42-word sentence fragment that is harder to scan. | Split the description into shorter sentences or a concise list of the preview-page features. |
| `PLAIN-001` | n/a | docs/components/badge.md:60 | The Related paragraph contains a sentence exceeding 40 words. | Split the sentence into shorter sentences or bullets. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:10 | The WCAG rule contains sentences exceeding 40 words. | Split the rule into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:14 | The reuse rule contains sentences exceeding 40 words. | Split the rule into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:15 | The brand rule contains sentences exceeding 40 words. | Split the rule into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:17 | The completion rule contains sentences exceeding 40 words. | Split the rule into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:3 | The opening paragraph contains sentences exceeding 40 words. | Split the paragraph into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:45 | The install instruction contains sentences exceeding 40 words. | Split the instruction into shorter sentences or separate list items. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:52 | The release instruction contains sentences exceeding 40 words. | Split the instruction into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:54 | The React instruction contains sentences exceeding 40 words. | Split the instruction into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:6 | The Task tracking paragraph contains sentences exceeding 40 words. | Split the paragraph into shorter sentences. |
| `PLAIN-001-LONG-SENTENCE` | n/a | AGENTS.md:9 | The semantic-token rule contains sentences exceeding 40 words. | Split the rule into shorter sentences or separate list items. |
| `PLAIN-002` | n/a | DECISIONS.md:39 | DTCG is used in technical content without an explanation on first use. | Define DTCG on first use or replace it with plain language. |
| `PLAIN-002` | n/a | DECISIONS.md:66 | LLM is used without an explanation on first use. | Spell out large language model at first use or replace LLM with that phrase. |
| `PLAIN-002` | n/a | docs/components/badge.md:44 | The abbreviation AA is not expanded on first use in the document. | Write out WCAG AA or explain that AA means the WCAG 2.2 AA contrast requirement on first use. |

## Remediation priorities

The remaining 60 moderate and minor findings can follow in normal work.

## Delta tracking

Movement since the previous report.

| Change | Count |
|---|---:|
| Fixed | 1 |
| New | 1 |
| Persistent | 59 |
| Regressed | 0 |

Score moved from 86 to 86.

## What passed

39 checks ran and found nothing.

- Domain 1: Descriptive Links
- Domain 1: Descriptive Links. All remaining link text is descriptive: Storybook and preview page.
- Domain 1: Descriptive links
- Domain 1: no ambiguous link text or bare URLs found; the preview-page link is descriptive.
- Domain 2: Alt Text. No Markdown images or alt text patterns are present.
- Domain 2: Image Alt Text
- Domain 2: Image alt text
- Domain 2: no missing, generic, filename-only, or single-character image alt text found.
- Domain 3: Heading Hierarchy
- Domain 3: Heading Hierarchy. The file has one H1 and no skipped heading levels.
- Domain 3: Heading hierarchy
- Domain 3: Heading level sequence (one H1, no skipped levels)
- Domain 3: one H1 followed by valid H2 headings, with no skipped levels; see MD022 finding about source spacing.
- Domain 4: Table Accessibility
- Domain 4: Table Accessibility. The table has a preceding description and populated header cells.
- Domain 4: Table accessibility
- Domain 4: no Markdown tables found.
- Domain 5: Emoji
- Domain 5: Emoji (remove-decorative preference)
- Domain 5: Emoji (remove-decorative)
- Domain 5: Emoji. No emoji are present.
- Domain 5: no emoji found.
- Domain 6: Mermaid and ASCII Diagrams
- Domain 6: Mermaid and ASCII Diagrams. No Mermaid or ASCII diagrams are present.
- Domain 6: Mermaid and ASCII diagrams
- Domain 6: no Mermaid or ASCII diagrams found.
- Domain 7: Dash normalization
- Domain 7: Em-Dash and En-Dash Normalization
- Domain 7: Em-Dash and En-Dash Normalization. No em dashes, en dashes, or prose double hyphens are present.
- Domain 7: Em-dash and en-dash normalization
- Domain 7: no prose em dashes, en dashes, or double-hyphen dash patterns found.
- Domain 8: Anchor Links
- Domain 8: Anchor Links. No internal or cross-file anchor links are present.
- Domain 8: Anchor link validation
- Domain 8: Anchor links
- Domain 8: no anchor links requiring validation found.
- Domain 9: Emoji bullets and passive instructional phrases are not present.
- Domain 9: Plain Language and List Structure
- Domain 9: Plain language and list structure

## Needs a human

Items a skill could not decide, or could not check automatically.

- **markdown-scanner**: The complete markdownlint run reports 31 violations, including additional long-line instances not each repeated as separate findings.
- **markdown-scanner**: A Markdown table format prevents source wrapping on table rows without necessarily preserving the exact Markdownlint line-length finding as runtime content.
- **markdown-scanner**: No Markdown scan configuration was present, so remove-decorative emoji mode and default dash and anchor settings were used.
- **markdown-scanner**: No edits were made.
- **markdown-scanner**: The remaining long-sentence finding is in a changelog entry; other checked plain-language patterns were not found.
- **markdown-scanner**: markdownlint-cli2 reported 95 findings, primarily MD013 line-length violations that are outside the stated scanner domain mappings.
- **markdown-scanner**: Passed Domain 9 is not complete: it passed for paragraph and emoji-list checks, but the listed long-sentence, jargon, and list issues remain findings.
- **markdown-scanner**: No H1, heading-level, image, emoji, Mermaid, ASCII, em-dash, en-dash, or internal-anchor findings were found.
- **markdown-scanner**: The file uses decorative emphasis but contains no decorative emoji.
- **markdown-scanner**: The inline <label> and <row> text appears inside Markdown code spans and was not treated as rendered inline HTML.
- **markdown-scanner**: All link text now identifies its destination or purpose; no repeated ambiguous link text was found.
- **markdown-scanner**: Markdownlint reported 23 remaining issues; findings are consolidated where identical violations recur.
- **markdown-scanner**: The API table now has a preceding description on line 31.
- **markdown-scanner**: No emoji, images, Mermaid blocks, ASCII diagrams, em dashes, en dashes, or internal anchors were found.
- **markdown-scanner**: The heading hierarchy is valid: there is one H1 and no skipped heading levels.
- **markdown-scanner**: Markdownlint reports 34 issues: 6 MD022 heading-spacing violations and 28 MD013 line-length violations.
- **markdown-scanner**: The 28 MD013 line-length violations are not assigned to an accessibility finding domain.
- **markdown-scanner**: The file contains no emoji, because the remove-decorative preference was applied.
- **markdown-scanner**: The roles table now has an immediate preceding description and does not have the previous table-formatting issue.
- **markdown-scanner**: No heading, sentence, paragraph, passive-voice, diagram, image-alt, or broken-anchor accessibility issue was found.
- **markdown-scanner**: Markdownlint reports 10 MD013 line-length and 2 MD032 list-spacing violations; these rules are not mapped to accessibility domains in the scanner instructions.
- **markdown-scanner**: Markdownlint reported 22 formatting violations, mainly line length and blank-line spacing; these were not accessibility findings.

## Next steps

1. Keep the current checks in continuous integration so this does not regress.
2. Re-audit when the interface changes materially, or quarterly.
3. Confirm the automated result with a manual screen reader and keyboard pass.

Automated checks find a minority of accessibility barriers. A passing score is a floor, not a guarantee.

## Findings data

The merged findings, embedded so the next run can compute a delta without parsing this document.

```json a11y-findings
{
  "skills": [
    "markdown-scanner"
  ],
  "scope": [
    "AGENTS.md",
    "CHANGELOG.md",
    "DECISIONS.md",
    "docs/components/badge.md",
    "docs/figma.md",
    "docs/foundations/color.md",
    "docs/foundations/theming.md"
  ],
  "findings": [
    {
      "rule": "MD-022-BLANKS-AROUND-HEADINGS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:42",
      "summary": "The Using it in a project heading does not have a blank line below it.",
      "fix": "Insert a blank line between the heading and the following list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-022-BLANKS-AROUND-HEADINGS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:47",
      "summary": "The Changing the system heading does not have a blank line below it.",
      "fix": "Insert a blank line between the heading and the numbered list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-022-BLANKS-AROUND-HEADINGS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:5",
      "summary": "The Task tracking heading does not have a blank line below it.",
      "fix": "Insert a blank line between the heading and its following paragraph.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-022-BLANKS-AROUND-HEADINGS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:8",
      "summary": "The Rules heading does not have a blank line below it.",
      "fix": "Insert a blank line between the heading and the numbered list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-032-BLANKS-AROUND-LISTS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:43",
      "summary": "The project usage list is not separated from surrounding content.",
      "fix": "Add blank lines around the list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-032-BLANKS-AROUND-LISTS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:48",
      "summary": "The changing-the-system numbered list is not separated from the preceding heading.",
      "fix": "Add blank lines around the list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-032-BLANKS-AROUND-LISTS",
      "wcag": "1.3.1 A",
      "severity": "moderate",
      "location": "AGENTS.md:9",
      "summary": "The numbered list is not separated from the preceding heading.",
      "fix": "Add blank lines around the list.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001",
      "wcag": "n/a",
      "severity": "moderate",
      "location": "DECISIONS.md:52",
      "summary": "A single sentence exceeds 40 words.",
      "fix": "Split the sentence about dark-mode behavior into shorter sentences or bullets.",
      "evidence": "Claude: opt-in per project...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001",
      "wcag": "n/a",
      "severity": "moderate",
      "location": "DECISIONS.md:63",
      "summary": "A repository-move checklist sentence exceeds 40 words.",
      "fix": "Split the checklist into shorter sentences or a bulleted list.",
      "evidence": "Checklist for the move...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-002-JARGON",
      "wcag": "n/a",
      "severity": "moderate",
      "location": "AGENTS.md:48",
      "summary": "DTCG is used without explaining the term on first use.",
      "fix": "Define DTCG on first use, for example as the Design Token Community Group format.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "HEAD-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:101",
      "summary": "The Next steps heading is not followed by a blank line.",
      "fix": "Add a blank line between the heading and its ordered list.",
      "evidence": "## Next steps",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "HEAD-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:89",
      "summary": "The Pending actions heading is not followed by a blank line.",
      "fix": "Add a blank line between the heading and its list.",
      "evidence": "## Pending actions",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "HEAD-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:94",
      "summary": "The Open questions heading is not followed by a blank line.",
      "fix": "Add a blank line between the heading and its ordered list.",
      "evidence": "## Open questions",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "LIST-001",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:95",
      "summary": "The Open questions ordered list restarts at 3 and continues through 6.",
      "fix": "Renumber the list consecutively from 1, or add it in a separate list context.",
      "evidence": "3. Solid badges; 4. Custom address; 5. Visual regression; 6. Name clash",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "LIST-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:102",
      "summary": "The Next steps list is not separated from the preceding heading.",
      "fix": "Add a blank line after the heading before the first list item.",
      "evidence": "1. Dark mode follow-ups...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "LIST-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:90",
      "summary": "The Pending actions list is not separated from the preceding heading.",
      "fix": "Add a blank line after the heading before the first list item.",
      "evidence": "- **Verification trial...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "LIST-002",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "DECISIONS.md:95",
      "summary": "The Open questions list is not separated from the preceding heading.",
      "fix": "Add a blank line after the heading before the first list item.",
      "evidence": "3. **Solid badges...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:10",
      "summary": "The WCAG rule has 402 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:14",
      "summary": "The reuse rule has 487 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:15",
      "summary": "The brand rule has 316 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:17",
      "summary": "The completion rule has 283 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:3",
      "summary": "The opening paragraph has 567 characters and no line wrapping.",
      "fix": "Wrap this paragraph at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:31",
      "summary": "The components table row has 293 characters on one line.",
      "fix": "Wrap the table row if the repository Markdown formatter supports readable source wrapping.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:45",
      "summary": "The install instruction has 470 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:52",
      "summary": "The release instruction has 367 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:54",
      "summary": "The React instruction has 388 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:6",
      "summary": "The Task tracking paragraph has 384 characters on one line.",
      "fix": "Wrap the paragraph at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-013-LINE-LENGTH",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:9",
      "summary": "The semantic-token rule has 420 characters on one line.",
      "fix": "Wrap the list item at roughly 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD-PLAIN-003",
      "wcag": "n/a",
      "severity": "minor",
      "confidence": "high",
      "location": "docs/foundations/theming.md:34",
      "summary": "Instructional guidance uses passive voice in “have not been checked.”",
      "fix": "Use active voice: “If you have not checked a project in dark mode, leave out `data-theme` so it stays light.”",
      "evidence": "Projects that have not been checked in dark mode leave `data-theme` out and stay light.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD013",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/components/badge.md:6",
      "summary": "The document has lines longer than 80 characters.",
      "fix": "Wrap prose and list items to a maximum of 80 characters where practical.",
      "evidence": "Lines 6, 10, 12, 27, 42, 43, 44, 45, and 60 exceed 80 characters.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "confidence": "high",
      "location": "CHANGELOG.md:5, 8, 15, 19, 23, 27, 38, 53, 60, 63, 66, 70, 73, 78, 82, 89, 94, 97, 101, 104, 107, 113, 116, 120, 125, 130, 135, 140, 145, 151, 155, 162, 172",
      "summary": "Markdownlint reports missing blank lines after 33 release headings; the heading levels themselves are valid.",
      "fix": "Add a blank line after each listed release heading to separate it from the following content.",
      "evidence": "## 0.24.0 (2026-12-04)\n- New: alpha primitives...",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/components/badge.md:3",
      "summary": "Nine H2 headings are not surrounded by the required blank lines.",
      "fix": "Add a blank line before and after every H2 heading.",
      "evidence": "Headings at lines 3, 9, 14, 17, 26, 38, 41, 48, and 59.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/figma.md:21",
      "summary": "The heading is not followed by a blank line before the list.",
      "fix": "Add a blank line after the heading before the list.",
      "evidence": "## What is not in it\n- Hover, active, focus and loading states",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/figma.md:27",
      "summary": "The heading is not followed by a blank line before the paragraph.",
      "fix": "Add a blank line after the heading before the paragraph.",
      "evidence": "## Refreshing after a release\nAsk Claude",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/figma.md:7",
      "summary": "The heading is not followed by a blank line before the list.",
      "fix": "Add a blank line after the heading before the list.",
      "evidence": "## What is in it\n- **Variables**",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:155",
      "summary": "The H2 heading `## Raised surfaces and modes` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Raised surfaces and modes`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:32",
      "summary": "The H2 heading `## Status colors` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Status colors`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:35",
      "summary": "The H2 heading `## Category colors` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Category colors`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:5",
      "summary": "The H2 heading `## Rule` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Rule`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:54",
      "summary": "The H2 heading `## Tailwind class names` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Tailwind class names`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD022",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/foundations/color.md:8",
      "summary": "The H2 heading `## Roles` is not surrounded by blank lines.",
      "fix": "Add a blank line before `## Roles`.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD031",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/components/badge.md:48",
      "summary": "The first code fence is not separated from the preceding heading.",
      "fix": "Add a blank line before the HTML fence and between adjacent fenced blocks.",
      "evidence": "The HTML fence begins on line 49 immediately after the Example heading area.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD031",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/components/badge.md:53",
      "summary": "The HTML fence and JSX fence are not separated by a blank line.",
      "fix": "Add a blank line after the closing HTML fence and before the closing JSX fence block.",
      "evidence": "The JSX fence starts on line 54 immediately after the HTML fence closes.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD032",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/components/badge.md:4",
      "summary": "The metadata list is not surrounded by blank lines.",
      "fix": "Add blank lines before and after the metadata list.",
      "evidence": "The list begins immediately after the Metadata heading.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "MD032",
      "wcag": "1.3.1 A",
      "severity": "minor",
      "location": "docs/components/badge.md:41",
      "summary": "The Accessibility list is not surrounded by blank lines.",
      "fix": "Add blank lines before and after the Accessibility list.",
      "evidence": "The list begins immediately after the Accessibility heading.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001",
      "wcag": "3.1.5 AAA",
      "severity": "minor",
      "confidence": "high",
      "location": "CHANGELOG.md:98",
      "summary": "The preview-page description is a 42-word sentence fragment that is harder to scan.",
      "fix": "Split the description into shorter sentences or a concise list of the preview-page features.",
      "evidence": "Preview page (`dist/preview.html`): table of contents (side bar on wide screens, a \"Contents\" box on phones), a \"Back to top\" button, and new sections before the components: Principles, Brand colors (with scales and category colors), Logos, Typography, Spacing and shape.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/components/badge.md:60",
      "summary": "The Related paragraph contains a sentence exceeding 40 words.",
      "fix": "Split the sentence into shorter sentences or bullets.",
      "evidence": "The Sport Hub wrappers sentence contains 56 words.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:10",
      "summary": "The WCAG rule contains sentences exceeding 40 words.",
      "fix": "Split the rule into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:14",
      "summary": "The reuse rule contains sentences exceeding 40 words.",
      "fix": "Split the rule into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:15",
      "summary": "The brand rule contains sentences exceeding 40 words.",
      "fix": "Split the rule into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:17",
      "summary": "The completion rule contains sentences exceeding 40 words.",
      "fix": "Split the rule into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:3",
      "summary": "The opening paragraph contains sentences exceeding 40 words.",
      "fix": "Split the paragraph into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:45",
      "summary": "The install instruction contains sentences exceeding 40 words.",
      "fix": "Split the instruction into shorter sentences or separate list items.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:52",
      "summary": "The release instruction contains sentences exceeding 40 words.",
      "fix": "Split the instruction into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:54",
      "summary": "The React instruction contains sentences exceeding 40 words.",
      "fix": "Split the instruction into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:6",
      "summary": "The Task tracking paragraph contains sentences exceeding 40 words.",
      "fix": "Split the paragraph into shorter sentences.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-001-LONG-SENTENCE",
      "wcag": "n/a",
      "severity": "minor",
      "location": "AGENTS.md:9",
      "summary": "The semantic-token rule contains sentences exceeding 40 words.",
      "fix": "Split the rule into shorter sentences or separate list items.",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-002",
      "wcag": "n/a",
      "severity": "minor",
      "location": "DECISIONS.md:39",
      "summary": "DTCG is used in technical content without an explanation on first use.",
      "fix": "Define DTCG on first use or replace it with plain language.",
      "evidence": "DTCG-like JSON",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-002",
      "wcag": "n/a",
      "severity": "minor",
      "location": "DECISIONS.md:66",
      "summary": "LLM is used without an explanation on first use.",
      "fix": "Spell out large language model at first use or replace LLM with that phrase.",
      "evidence": "LLM Design Systems",
      "foundBy": [
        "markdown-scanner"
      ]
    },
    {
      "rule": "PLAIN-002",
      "wcag": "n/a",
      "severity": "minor",
      "location": "docs/components/badge.md:44",
      "summary": "The abbreviation AA is not expanded on first use in the document.",
      "fix": "Write out WCAG AA or explain that AA means the WCAG 2.2 AA contrast requirement on first use.",
      "evidence": "`outline` is checked for AA",
      "foundBy": [
        "markdown-scanner"
      ]
    }
  ],
  "passed": [
    "Domain 1: Descriptive Links",
    "Domain 1: Descriptive Links. All remaining link text is descriptive: Storybook and preview page.",
    "Domain 1: Descriptive links",
    "Domain 1: no ambiguous link text or bare URLs found; the preview-page link is descriptive.",
    "Domain 2: Alt Text. No Markdown images or alt text patterns are present.",
    "Domain 2: Image Alt Text",
    "Domain 2: Image alt text",
    "Domain 2: no missing, generic, filename-only, or single-character image alt text found.",
    "Domain 3: Heading Hierarchy",
    "Domain 3: Heading Hierarchy. The file has one H1 and no skipped heading levels.",
    "Domain 3: Heading hierarchy",
    "Domain 3: Heading level sequence (one H1, no skipped levels)",
    "Domain 3: one H1 followed by valid H2 headings, with no skipped levels; see MD022 finding about source spacing.",
    "Domain 4: Table Accessibility",
    "Domain 4: Table Accessibility. The table has a preceding description and populated header cells.",
    "Domain 4: Table accessibility",
    "Domain 4: no Markdown tables found.",
    "Domain 5: Emoji",
    "Domain 5: Emoji (remove-decorative preference)",
    "Domain 5: Emoji (remove-decorative)",
    "Domain 5: Emoji. No emoji are present.",
    "Domain 5: no emoji found.",
    "Domain 6: Mermaid and ASCII Diagrams",
    "Domain 6: Mermaid and ASCII Diagrams. No Mermaid or ASCII diagrams are present.",
    "Domain 6: Mermaid and ASCII diagrams",
    "Domain 6: no Mermaid or ASCII diagrams found.",
    "Domain 7: Dash normalization",
    "Domain 7: Em-Dash and En-Dash Normalization",
    "Domain 7: Em-Dash and En-Dash Normalization. No em dashes, en dashes, or prose double hyphens are present.",
    "Domain 7: Em-dash and en-dash normalization",
    "Domain 7: no prose em dashes, en dashes, or double-hyphen dash patterns found.",
    "Domain 8: Anchor Links",
    "Domain 8: Anchor Links. No internal or cross-file anchor links are present.",
    "Domain 8: Anchor link validation",
    "Domain 8: Anchor links",
    "Domain 8: no anchor links requiring validation found.",
    "Domain 9: Emoji bullets and passive instructional phrases are not present.",
    "Domain 9: Plain Language and List Structure",
    "Domain 9: Plain language and list structure"
  ],
  "notes": [
    {
      "skill": "markdown-scanner",
      "note": "The complete markdownlint run reports 31 violations, including additional long-line instances not each repeated as separate findings."
    },
    {
      "skill": "markdown-scanner",
      "note": "A Markdown table format prevents source wrapping on table rows without necessarily preserving the exact Markdownlint line-length finding as runtime content."
    },
    {
      "skill": "markdown-scanner",
      "note": "No Markdown scan configuration was present, so remove-decorative emoji mode and default dash and anchor settings were used."
    },
    {
      "skill": "markdown-scanner",
      "note": "No edits were made."
    },
    {
      "skill": "markdown-scanner",
      "note": "The remaining long-sentence finding is in a changelog entry; other checked plain-language patterns were not found."
    },
    {
      "skill": "markdown-scanner",
      "note": "markdownlint-cli2 reported 95 findings, primarily MD013 line-length violations that are outside the stated scanner domain mappings."
    },
    {
      "skill": "markdown-scanner",
      "note": "Passed Domain 9 is not complete: it passed for paragraph and emoji-list checks, but the listed long-sentence, jargon, and list issues remain findings."
    },
    {
      "skill": "markdown-scanner",
      "note": "No H1, heading-level, image, emoji, Mermaid, ASCII, em-dash, en-dash, or internal-anchor findings were found."
    },
    {
      "skill": "markdown-scanner",
      "note": "The file uses decorative emphasis but contains no decorative emoji."
    },
    {
      "skill": "markdown-scanner",
      "note": "The inline <label> and <row> text appears inside Markdown code spans and was not treated as rendered inline HTML."
    },
    {
      "skill": "markdown-scanner",
      "note": "All link text now identifies its destination or purpose; no repeated ambiguous link text was found."
    },
    {
      "skill": "markdown-scanner",
      "note": "Markdownlint reported 23 remaining issues; findings are consolidated where identical violations recur."
    },
    {
      "skill": "markdown-scanner",
      "note": "The API table now has a preceding description on line 31."
    },
    {
      "skill": "markdown-scanner",
      "note": "No emoji, images, Mermaid blocks, ASCII diagrams, em dashes, en dashes, or internal anchors were found."
    },
    {
      "skill": "markdown-scanner",
      "note": "The heading hierarchy is valid: there is one H1 and no skipped heading levels."
    },
    {
      "skill": "markdown-scanner",
      "note": "Markdownlint reports 34 issues: 6 MD022 heading-spacing violations and 28 MD013 line-length violations."
    },
    {
      "skill": "markdown-scanner",
      "note": "The 28 MD013 line-length violations are not assigned to an accessibility finding domain."
    },
    {
      "skill": "markdown-scanner",
      "note": "The file contains no emoji, because the remove-decorative preference was applied."
    },
    {
      "skill": "markdown-scanner",
      "note": "The roles table now has an immediate preceding description and does not have the previous table-formatting issue."
    },
    {
      "skill": "markdown-scanner",
      "note": "No heading, sentence, paragraph, passive-voice, diagram, image-alt, or broken-anchor accessibility issue was found."
    },
    {
      "skill": "markdown-scanner",
      "note": "Markdownlint reports 10 MD013 line-length and 2 MD032 list-spacing violations; these rules are not mapped to accessibility domains in the scanner instructions."
    },
    {
      "skill": "markdown-scanner",
      "note": "Markdownlint reported 22 formatting violations, mainly line length and blank-line spacing; these were not accessibility findings."
    }
  ],
  "counts": {
    "critical": 0,
    "serious": 0,
    "moderate": 10,
    "minor": 50
  },
  "components": [],
  "score": 86,
  "grade": "B",
  "penalty": 70,
  "checks": 99,
  "generated": "2026-12-04",
  "template": "markdown"
}
```
