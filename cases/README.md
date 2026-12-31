# Reproducing the source-data comparisons

[Profile comparison](gao.json) and [range comparisons](ranges.json) store links, SHA-256 fingerprints, and aggregate results. They contain no individual measurement records. The selected examples were prompted by reports of specific patterns. They are not a random sample and cannot estimate how common problems are. None of these checks identifies intent, proves misconduct, or tests a downstream conclusion on its own.

## Reproduce without using the browser

Use Python 3.9 or newer and openpyxl 3.1.5 in an isolated environment. Download only the linked public workbooks to a temporary directory outside this repository. Call that directory `$DATA`. Save the file listed in gao.json as original.xlsx. For each entry in ranges.json, use a subdirectory named by its pmc field and retain the filename at the end of its source URL. Check file sizes and hashes before opening. If versions change, preserve both and describe the difference before drawing conclusions.

```sh
python3 scripts/reproduce_gao.py "$DATA/original.xlsx" > "$DATA/profile-check.json"
diff -u cases/gao.json "$DATA/profile-check.json"
python3 scripts/reproduce_ranges.py "$DATA" > "$DATA/range-check.json"
diff -u cases/ranges.json "$DATA/range-check.json"
```

The Python checks compare numeric workbook values without rounding, using openpyxl's parsed numeric representation. They reject unexpected formulas or missing cells in the specified numeric ranges. The separate web tool compares CSV fields as text. Thus 1.0 and 1 differ in CSV. CSV exports can round or alter stored values. Do not treat a display-only match as a verified match in a source workbook.

The group check preserves within-group order and excludes only the ID from each profile. The period is the shortest exact sequence that spans the entire group an integer number of times. An incomplete or shuffled sequence may still have repeated profiles. In the web tool, fully blank profiles are counted separately and disable the period check. Completely blank lines in the file are rejected. No record is removed from the source.

## What to ask next

- Which file and version generated the published plot? Could a transcription or export error explain the result?
- Are observations independent, shared controls, technical replicates, resampled rows or repeated measures? Was matching with replacement used?
- Does a corrected input materially change the estimate, uncertainty, plotted groups or a specific later claim?
- Can someone independent reproduce the comparison and identify contrary evidence?

Keep the original file, transformation log, exact worksheet and range, publication notice, and any explanation together. Never publish identifiable data.

## Bibliography test case

[Published article XML](https://www.frontiersin.org/journals/nuclear-medicine/articles/10.3389/fnume.2026.1784215/xml/nlm) · [Journal retraction](https://www.frontiersin.org/journals/nuclear-medicine/articles/10.3389/fnume.2026.2083326/full)

Open the original article XML file in **Trace study rows**. Select Table 1, the first column as lead author and the second as year. Compare counts for Study Design, then Microsphere Type. This version has 40 rows. The design counts agree with the text, whereas the material counts differ. No study label matches a bibliography entry under this rule. Run `python3 tests/public_table.py path/to/article.xml` to reproduce the check in Chrome with a version fingerprint.

The checker normalizes case and spacing, removes trailing “et al.” and looks for an exact surname and four-digit year. It examines explicit row citation markers separately. Names in other scripts, group authors, supplements, author-order changes and online versus print dates may defeat matching. A candidate is a lead. Confirm it by inspecting the paper, identifier, sample, sites, study dates and outcome. A non-match is not evidence that a study never existed.
