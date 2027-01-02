# Citation Jenga

<a href="https://jaselton.github.io/citation-jenga/survival.html">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="citation-jenga-still.webp">
    <img src="citation-jenga.webp" width="100%" alt="Citation Jenga. Pull the gold Joseph study from a glass tower and see which results change. Try the interactive demo.">
  </picture>
</a>

**[Investigate a paper or spreadsheet](https://jaselton.github.io/citation-jenga/investigate.html)** · [Explore 43 tools](https://jaselton.github.io/citation-jenga/tools.html) · [Pull Jiang](https://jaselton.github.io/citation-jenga/)

Paste a DOI or PubMed ID, or drop a file into the browser. The report shows what was checked, which results need a second look and which questions are still open. Pull yellow to see what changes.

[![Interactive report with the Jiang tower, 175 citing papers and the evidence for the first claim](investigator.jpg)](https://jaselton.github.io/citation-jenga/investigate.html)

- **Papers** — Text PDF, DOCX, JATS XML and TXT. JATS gives the strongest reference and figure checks. Lookups use public indexes. Coverage varies by source and availability. The first page of citing records is screened, with up to four open passage lookups for uncatalogued papers. Reviewed cases use curated citation snapshots.
- **Spreadsheets** — CSV, TSV and XLSX. The report screens repeated rows, column patterns, missingness and recognizable statistical fields. Choose **Trial data** for a real seven-study example. Use headers `study,a,n,c,m` for study label, treatment events, treatment total, comparison events and comparison total. See Methods for other schemas and limits.
- **Interpretation** — Only reviewed dependencies count as lost sources. The tower is an illustration. Losing one citation can leave the main experiment intact. Gaps and screening flags require review. Image alignment, registration changes and other checks that need human choices remain in the tools directory.
- **Privacy** — File processing happens in the browser. ID searches contact public services. Report exports can contain sensitive text. For offline use, download the repository, unzip it and open `investigate.html` in a current browser. Keep the folder intact.

## Prepare a meeting request

[![Prepare a meeting request, choose Dean or Provost, edit the draft and save a one-page summary as a PDF.](meeting-request.gif)](https://jaselton.github.io/citation-jenga/meeting-request.mp4)

[Watch the 17.5-second walkthrough](https://jaselton.github.io/citation-jenga/meeting-request.mp4) · [Try it with the Jiang report](https://jaselton.github.io/citation-jenga/investigate.html#case/jiang)

1. Choose **Prepare meeting request** below the report counts.
2. Select **Dean** or **Provost**, replace the bracketed text and edit the request and summary.
3. Check the evidence and remove private details. Copy the request and choose **Print / Save PDF** for a one-page summary on Letter or A4 portrait.

The summary uses the full report regardless of search filters and shows up to two examples. For spreadsheets, it compares results with and without the selected study or record on the current sheet.

The app sends no email. Closing discards the drafts. Report links and JSON exports exclude your edits.

New links use the offline reader `replay-v1.1.html` with the same v1 data format. The original frozen v1 reader remains unchanged. To use the new action with an older replay, open its fragment (everything from `#` onward) on `investigate.html` instead of `replay-v1.html`. File-required links still require the matching original.

## Share a replay

[Pull Jiang](https://jaselton.github.io/citation-jenga/replay-v1.1.html#case/jiang) · [KETO-CTA](https://jaselton.github.io/citation-jenga/replay-v1.1.html#case/keto) · [Yu](https://jaselton.github.io/citation-jenga/replay-v1.1.html#case/yu) · [Remove a trial](https://jaselton.github.io/citation-jenga/replay-v1.1.html#case/trials)

Choose **Share report** beside the title. Copy the link after selecting your evidence filter, sheet, record or study and timeline position. Anyone opening it can restore the tower, pull again and compare the findings. Free-text searches, camera rotation and expanded cards are omitted.

* **DOI and PubMed reports** preserve the returned findings, including gaps. Opening them makes no live literature requests. A fresh search may find different evidence. The recipient sees a sender-provided snapshot. The checksum can detect a broken link. It cannot authenticate who prepared the report.
* **Uploaded files** default to a matching-file link. It carries a SHA-256 fingerprint, date, selection and playback settings. Someone with a suspected copy can test for a match. The filename, contents and findings stay out of that link. Supply the original file separately through an appropriate private channel. The recipient selects a byte-identical file with the same extension and reruns the checks locally.
* **Optional sharing without the original file** requires two explicit choices. Review the full preview first. This can expose filenames, excerpts, sheet names, identifiers, trial counts and patterns. The reader refits trial estimates from arm counts and recomputes repeated-row counts from anonymous group numbers. Other checks replay their saved findings. Independent verification still requires the original evidence.

The public link stores a compressed snapshot in its URL fragment. Anyone with the link can read it, including through a forwarded message or browser history. There is no expiration or revocation service. Keep the complete URL. Messaging tools can truncate long links. Above 800,000 fragment characters the app provides a link and a matching .cjr attachment. Send both. Snapshots above 12 MB uncompressed require a smaller report or matching-file mode.

The v1 reader is frozen at `replay-v1.html` and runs offline. Keep this file and URL available when releasing new versions. The automated checksum test guards against accidental replacement. A link depends on its host remaining available. To archive a replay, save the URL and reader together. The part beginning with # can also be appended to the offline reader's file URL. For testing, run `python3 tests/replay.py` with Chrome and Playwright installed. The tests exercise fresh sessions, wrong-file rejection, opt-in snapshots and replay without external requests.

## Build and verify

Use Node 24. Run `npm ci`, `npm run build` and `npm test`. For the integration test, install Python Playwright and Chrome, then run `python3 tests/investigate.py`. This test uses local fixtures and blocks external requests during the fallback check. The checked-in HTML files run without a server.

The [MIT license](LICENSE) covers original code. See [third-party terms and attribution](THIRD_PARTY.txt) before redistributing the examples, software bundles or data. To report a problem, include a public identifier, the precise figure or passage, the expected result and any independent evidence. Keep confidential manuscripts and identifiable data out of public issues.

## Explore the evidence

**Investigator edition** · [Open the 43 tools](tools.html) · [Trace 18 Jiang claims](network.html) · [See a trial citation mix-up](network.html?paper=40227746)

[![Pull Joseph out and watch the subgroup interval cross 1](survival-after.jpg)](survival.html)

**[Pull one of four studies](survival.html)** to see what happens to the overall result and a narrower group.

The original video shows 17 claims. The current report includes an 18th claim from a later review.

[![The yellow study slides out, followed by 17 blue claim blocks. The tower tips after the last pull.](preview.gif)](https://jaselton.github.io/citation-jenga/)

[Try it yourself](https://jaselton.github.io/citation-jenga/) · [Watch the 21-second video](https://jaselton.github.io/citation-jenga/finale.mp4) · [Explore two generations of citations](https://jaselton.github.io/citation-jenga/jiang.html)

[![Investigation tools with a yellow block sliding out of a glass tower](investigation-tools.jpg)](tools.html)

### Start with what you have

For individual tools, unzip the download and open **tools.html** in your browser. Pick a topic, then type a keyword. The counts update as you type. A topic link keeps the selection without adding your search text to the URL.

| What you have | First check | Before drawing a conclusion |
| --- | --- | --- |
| [A citation](tools.html#papers) | Match the DOI and title, then read the sentence that cites it. | Could a second source support the same claim? |
| [A spreadsheet](tools.html#data) | Look for similar rows. | Could rounding, repeated measurements or preprocessing explain them? |
| [Two images](tools.html#figures) | Align the panels and compare landmarks. | Check the caption for shared controls. |
| [A reported result](tools.html#numbers) | Paste the paragraph and compare the statistic and probability. | Check tails, adjustments and rounding. |
| [A trial](tools.html#trials) | Follow participants from enrollment to the outcome. | Which patients were eligible for that specific comparison? |
| [Two reviews](tools.html#reviews) | Compare the notes and the exact claim each reviewer assessed. | Resolve differences with a page or table reference. |

**[Open the investigation tools](tools.html)** in the downloaded folder. Start with the [Zhao tower](index.html?pmid=30936716) and follow Gao’s reference 27 back to the [stage counts](zhao.html). You can also [check a bibliography offline](batch.html) or [verify which notice came first](timeline.html). The public video above predates this local edition.

The video and the original map show the first 17 claims. The expanded [Explorer](index.html) adds the Richardson study-design paper. Open **Claim 18** for its [37 later citations](richardson.csv) and the specific result at issue.

In the updated Jiang example, 175 papers cited a retracted cancer study. We identified **18 claims** that lost a cited source. A paper can still hold up even if one of its claims loses support.

For the other 157 papers, we couldn’t verify a loss of support. That includes 49 papers where we couldn’t check the relevant passage. Use the arrows beside the claim number to read each example. [Open the Attal claim](https://jaselton.github.io/citation-jenga/?pmid=26338273&claim=31735560) or [try the Neale trial](https://jaselton.github.io/citation-jenga/?pmid=35026158).

Share tower copies a link using the paper identifier. Shuffle changes the layout, and the shared link preserves that layout. Restore rewinds the same arrangement. Use a URL-encoded DOI in `?doi=` or a PubMed ID in `?pmid=`. Share claim adds the citing paper’s PubMed ID for a selected Jiang claim. Links start before the pull and exclude user annotations, passage text and custom trial data. Live results may change. A shared identifier is public and can appear in browser history and hosting logs.

Open index.html in a current browser with WebGL. No server is required. Try Neale for a quantitative removal test, Jiang for a reviewed set of claim-level losses, or Facon for a live lookup. The saved Neale and Jiang views run locally. They are snapshots, so their record counts can differ from later searches. The separate two-generation Jiang map remains at https://jaselton.github.io/citation-jenga/jiang.html.

## What changed in the new review

[Richardson et al.](https://www.tandfonline.com/doi/full/10.2217/fon-2017-0616) use reference 36 alone for a preclinical combination effect in the rationale for ICARIA. The [publisher reference list](https://api.crossref.org/works/10.2217/fon-2017-0616) identifies Jiang. This does not change outcomes later measured in [Attal’s trial](https://pubmed.ncbi.nlm.nih.gov/31735560/). The [Kastritis commentary](https://ashpublications.org/blood/article/130/8/957/36960/Daratumumab-combinations-what-can-we-learn) and [Sunami update](https://onlinelibrary.wiley.com/doi/full/10.1002/hon.3105) also have newly located passages. Their general mechanistic statements have [separate experimental support](https://doi.org/10.1158/1078-0432.CCR-14-0695).

Of the 37 paths through Richardson, the review located 22 with markers and 3 inferred only from citation ranges. The remaining 12 lack a usable passage. No specific additional dependency was established. Thirteen of the 37 papers also occur on another branch, so the expanded review covers 1,080 distinct later papers on 1,270 paths. Of these paths, 934 were screened and 336 still require a passage. The original map and CSV files retain their own denominators. The new branch has its own ledger. Neither review counts a shared topic or project as a dependency.

## Reading a pull

In the Jiang demonstration, yellow represents the source, blue represents the 18 reviewed claims and clear glass provides structural support. The order of removal and the final collapse are staged to illustrate the loss of support. The evidence panel records the actual review results. A blue block stands for the specific statement in that record losing support. Its removal is not an invalidation of the paper. Mint marks an estimate that can be recomputed. Amber is a passage candidate. Unassessed records do not count as verified losses. The geometry, order, timing and animation are illustrative.

## Live research workflow

1. Paste a DOI, doi.org URL, PMID or PubMed URL. Live retrieval sends identifiers to Europe PMC and NCBI, with OpenAlex and Crossref as fallbacks. The ledger shows the index and how many records are displayed. Europe PMC returns up to 240 citing records here. OpenAlex fallback returns up to 100. Some identifiers or citation links may be absent.
2. For PubMed-indexed sources the app tries three open citing papers first. Check open text processes six more per batch. With context filters the view to located passages or matches. Jiang has 126 with context and 49 without. Click a block or row and check the source article, bibliography, range and table context. XML matching can miss citations or produce false matches. An inaccessible paper stays unresolved.
3. Record a specific conclusion, locator and whether other evidence supplies the same premise. Mark dependent only if removal of the source leaves that statement without the support it needs. Keep standing if other support remains. Your decisions are personal annotations, not a validated assessment.
4. Pull the block or scrub the timeline. Save audit downloads the current source, displayed citations, passage matches, decisions, counts and estimates as JSON. Keep passage exports private. Changing the source or refreshing discards session edits.

## Recalculation

The built-in analysis uses Figure 3 of Cheema et al. (2022), https://doi.org/10.1016/j.heliyon.2022.e11290 (CC BY 4.0). Select a trial under Trial data. A trial removal is hypothetical. The same seven aggregate rows are used for each sensitivity test. The trial report's own conclusions do not change.

For another synthesis, use Add trial counts. Supply the selected trial in the FIRST row, then at least two others. No header. Each line has study label, events A, total A, events B, total B. Counts must be positive integers and events strictly below arm totals. Verify outcome, cohort independence, follow-up, comparator and study identity yourself. The app cannot infer these from a PMID. This model is unsuitable for hazard ratios, continuous outcomes, clustered trials, shared controls, zero-event arms and network meta-analysis.

The two-arm random-effects model uses log risk ratios and within-trial variances, Mantel–Haenszel centering for Q, a DerSimonian–Laird between-study variance estimate and normal 95% intervals. Report both analyses. A threshold crossing does not establish fraud or a treatment recommendation.


## Original 17-claim map



Jiang et al., Leukemia
https://pubmed.ncbi.nlm.nih.gov/26338273/
Retraction notice
https://pubmed.ncbi.nlm.nih.gov/39438590/

How to read the animation

The yellow block is the retracted source. Each broken blue block represents a statement for which the audit identified Jiang as the cited support. Losing that source does not establish that the statement is false, invalidate the paper or establish misconduct.

The saved citation snapshot contains 175 direct citing records. The audit located citation passages for 123. It identified 17 specific statements for this visualization. The 158 standing direct blocks include 52 without a located passage. Standing does not establish independence.

There are 4,740 distinct second-generation records. Of those, 1,056 cite at least one of the 17 papers. Their 1,233 paths overlap because several papers cite multiple sources. The other 3,684 have no indexed path through these 17 in the snapshot.

Light follows citation links. The animation places and times blocks for readability. Distance, height and speed do not measure scientific importance or the timing of discovery.

The context screen covered 908 paths across 773 later papers. It included keyword screening and selected passage reviews. A keyword miss can miss a paraphrase. The remaining 325 paths lack usable passages. Amber marks blocks with at least one such path.

For a second-generation block to fall, a later conclusion would have to require the specific claim attributed to Jiang. A related mechanism, shared topic or citation alone does not establish that. The screen established no such dependency. This is a provisional finding in a fixed dataset, not a complete full-text review or a live count.

[evidence.csv](evidence.csv) lists each selected statement, direct paper and path count. For a correction, identify the papers, exact passage, source locator and the conclusion that would change.


Follow-up audit

We checked 345 unique PubMed records representing the original 388 unresolved paths. 317 included abstracts. For the 343 papers with DOI metadata we also requested publisher and OpenAlex records. Retrieval attempts do not imply full-text access. We checked accessible copies, reference ranges, tables and available PDFs for the cited work and the exact premise. A reference number or abstract alone did not qualify.

We located 63 additional paths across 62 papers. The passages used different or broader statements, including trial results, general mechanisms and antibody targets. No new collapse was warranted. 325 paths across 283 papers remain unresolved. Some texts were inaccessible and others lacked a clear in-text attribution. The screening totals combine prior automated screening with targeted passage review. This is not a systematic review of every paper in full.

See follow-up.csv for the full set of decisions. Reference numbers refer to the reviewed version. Some public links lead to a publisher record where access to the underlying text may require a subscription.

## Investigate a source

[![Offline review with 36 distinct profiles across five runs](data-review.jpg)](lab.html)

Open [local data review](lab.html) or choose **Check source data** in the tower. The page runs offline, including the synthetic example. Use a de-identified CSV/TSV or paste two equal-sized, unquoted rectangular ranges from a spreadsheet. File contents never need to leave the tab. The count export omits headings, group values, filenames, row positions and measurements. Even aggregate counts can be sensitive for small groups. Review before sharing.

[Reproduction notes](cases/README.md) list public files and checks. No finding in this review automatically removes a block. Determine separately whether the affected panel supports a cited claim, and whether another source independently supports it.

The **Publication record** panel shows the date of the saved Europe PMC check where available. Select **Check Europe PMC now** to send the paper identifier to Europe PMC. This checks selected MED publication types and directional links. A comment is not a correction. The absence of a selected notice does not certify the work. An article can change before an index reflects it.

## Rebuild the local pages

Use Node 24 and npm. Run `npm ci`, `npm test`, then `npm run build`. The build produces standalone `index.html` and `lab.html` files. Keep them together. Open `index.html` directly or serve this directory locally. The historic Jiang map is a separate exhibit.

For a local interaction check, install Python Playwright in a virtual environment with Chrome available, then run `python3 tests/browser.py`. This checks mobile and desktop viewports, blocks HTTPS requests and verifies that the data review works offline. It does not validate remote index uptime.

The [Morandi follow-up](https://pmc.ncbi.nlm.nih.gov/articles/PMC11101754/#R33) cites reference 33 in two paragraphs and a figure attribution. These uses cover CD38 expression, mechanisms of daratumumab and an adapted diagram. None requires the particular combination effect in resistant myeloma cells. The row is now screened. To check the XML matcher, run `python3 tests/jats_browser.py` with an optional local path to that PubMed Central article's JATS XML. The matcher checks identifiers, flags title-only matches, and permits an inferred numeric range only when both ends resolve to matching numbered references. Check the entire paragraph and any grouped citations before assigning reliance. See the [JATS reference identifier specification](https://jats.nlm.nih.gov/publishing/tag-library/1.4/attribute/rid.html).

## How sensitive is the result?

![All seven leave-one-out comparisons on the same scale](sensitivity.jpg)

In the Neale example or your own two-arm count model, expand **Leave one trial out**. Each omission starts with all trials. The horizontal bands share a log scale around risk ratio 1. The display ranks influence by the absolute change in log risk ratio, labels each original weight and shows whether each interval includes 1. It keeps studies with identical arm counts while prompting you to check for shared data. The audit JSON includes every scenario. It may contain your notes and counts, so inspect it before sharing.

Run `python3 tests/verify_stats.py` with NumPy and SciPy to check the seven built-in scenarios and full estimate. This verifies arithmetic under the stated model. It does not check study eligibility, whether the trial data are current or how other methods handle sparse events. See the [Cochrane Handbook on sensitivity analysis](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-10).

## Follow a project link

![NIH project links and distinct budget periods](project-links.jpg)

Expand **NIH RePORTER** under Evidence check to see saved publication links for the example PMIDs. A shared core project number can identify records worth reviewing together. It cannot establish that two claims use the same data. The returned application may represent a later year of a long-running project. No award amount is assigned to a paper. A blank result means no link was returned by this search. The panel is hidden for papers outside the saved search.

For a new set, run `python3 scripts/project_links.py 26338273 28249894`. The script sends only public PMIDs and then the returned application IDs to the [NIH RePORTER API](https://api.reporter.nih.gov/?urls.primaryName=V2.0). To refresh the examples, use `python3 scripts/project_links.py --examples > candidate.json` and compare it with `src/grants.json` before replacing the snapshot. Project associations can change. Tests pin the snapshot counts so changes require review.

## Check an image comparison

[![A synthetic mirror pair with one changed circular region visible in the difference view](panel-review.jpg)](figures.html)

Open [Compare panels](figures.html). Try the synthetic reflection, load two local crops, or select a recorded alignment for one of the six published comparisons. In recorded mode, choose the complete source files identified by the displayed SHA-256 fingerprints. The tab checks the fingerprint before applying saved coordinates. A neighboring region lets you check how specific the alignment looks. Save the measurements, transformation and file fingerprints without embedding pixels.

The software measures grayscale similarity over selected regions. Cropping, scale, shared controls, contrast, compression and selection of a favorable region all matter. A neighboring control is a comparison at one transform. It is not a null distribution. Inspect the original figure and legends. For one example of how journal policies treat disclosed control reuse, see [ASM guidance](https://journals.asm.org/image-integrity?journal=mbio).

The viewer uses the recorded affine transform in [the measurement manifest](cases/images.json), with browser grayscale conversion and bilinear sampling. It does not refit the alignment. The original fit used grayscale SIFT features at twice resolution with a nearest-neighbor ratio below 0.79, then a robust affine fit with 1.65-pixel reprojection tolerance. Browser grayscale and interpolation results can differ slightly from the saved measurements. The project includes measurements and a synthetic example, not copies of these published figures.

Run `python3 tests/figures.py` for the synthetic check. Optionally pass an image directory containing each manifest key with a .jpg suffix, retaining the original bytes even when PNG. The test checks all six comparisons and controls, rejects fingerprint mismatches and verifies narrow-screen layout.

### Reproduce the education case

Open [Data review](./lab.html#students). Select the CSV in Row comparison, then open the blanks check. Results are descriptive sensitivity checks for two independent groups with common variance. Repeated observations, clustered samples and sampling weights require other analyses. Empty cells count as missing. Encode missing-value codes as blanks first.

For an independent Python check, unzip the public CSVs from [lainguyn123](https://www.kaggle.com/datasets/lainguyn123/student-performance-factors), [mitgandhi10](https://www.kaggle.com/datasets/mitgandhi10/dataset-for-multiple-regression) and [nikhil7280](https://www.kaggle.com/datasets/nikhil7280/student-performance-multiple-linear-regression) into one directory. Name each CSV after the uploader, e.g. lainguyn123.csv. In the same directory save the [older dataset card](https://www.kaggle.com/api/v1/datasets/view/nikhil7280/student-performance-multiple-linear-regression) as card.json and the [archived article XML](https://pmc-oa-opendata.s3.amazonaws.com/PMC12290028.1/PMC12290028.1.xml) as edu.xml.

```
python3 scripts/reproduce_students.py /path/to/files | diff - cases/students.json
python3 tests/students.py /path/to/files
```

Requires pandas and SciPy for the first check and Playwright Python with Chrome for the second. File hashes identify the versions checked. Compare [the two reported statistics on page 3](https://southam.pub/journals/files/mo/mo202551en.pdf#page=3) with complete records. Blanks in three other fields overlap. Seven displayed columns in Table 6 and all six in Table 3 of [the second paper](https://doi.org/10.1038/s41598-025-12353-4) match the first five records of their respective files. The first dataset description reports no duplicates, but its 10,000 records have 9,873 distinct six-field profiles. Exact row equality alone cannot identify a person or establish mishandling. The byte match with the explicitly simulated upload applies only to the 10,000-row file.

### Review with a second reader

Open a paper under Evidence → Review notes. Write an open question, or record a specific claim, locator, supporting evidence and alternative explanation. Use Review notebook → Save notes before leaving. Reopen the same tower and scope and select that file to compare. Each note requires explicit adoption. Differences can include wording alone. The notebook currently supports one working note per citing paper per source and scope. Import uses matching identifiers, rejects conflicts and ambiguous rows, and cannot change collapse decisions. No imported links run.

Notes remain in tab memory for the same citation set until you leave or reload. The downloaded JSON is plain text. Keep it private. A tower URL and the separate Save audit button omit notebook notes. Save audit can include passages and session-only manual decisions. Those manual decisions are independent of the notebook. Run `python3 tests/notebook.py` for the round trip.

### DOI updates

The publication record offers an optional [Crossref lookup](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/) alongside the MED record. This transmits the DOI to Crossref only when requested. A work's `updated-by` points to the notice. A notice's `update-to` points back to the work. Records with the same direction, update type and target DOI appear together with their attributed dates. Never sum across indexes as if these were separate events. Some records are incomplete. The saved example links in src/updates.json were checked on 2026-12-31.

### Check a reported p-value

[Open the offline calculator](./lab.html#recompute). Preserve printed decimal places. Examples link to the source studies and identify assumptions about degrees of freedom and tail choice. [The underlying audit](https://deniabilitylabs.com/paper-audit) supplied leads. Its sample was selected for citations and access and does not establish prevalence across academia.

For t and normal z, choose two-sided, upper or lower. F and chi-square use the upper tail. The calculator compares the range over half a last printed unit with the reported probability or cutoff. A distance within 0.000001 of a boundary is left for review. Degrees of freedom stay fixed. Check multiplicity adjustments, corrections, model choice and alternative analyses before drawing conclusions. The calculator cannot tell which number is wrong.

`python3 tests/probability.py` compares 1,233 probabilities against SciPy, then exercises five examples in mobile Chrome. This is a regression sample, not a proof of uniform accuracy. The maximum absolute difference observed was under 0.00000009. The browser bundle includes jStat under its MIT license.

### Search the full network

[Open the 18-branch index](./network.html) to search 4,740 later papers and 7,475 links to direct papers. The 18 claim-bearing branches contain 1,270 paths across 1,080 papers. There are 144 papers linked to multiple branches. We screened 934 paths, including 737 initially marked “No term hit”. 336 paths across 291 papers still need passages. The remaining 3,660 papers connect only through other direct papers. They have no assessment in this view. Export filtered results as JSON. Use `?paper=37735554` to open a single later paper or `?claim=29268619` for Richardson.

![Coverage and open paths for each of the 18 branches](network-review.jpg)

![Rechecking the control group statistic in Table 12](probability-review.jpg)

**Rechecked in original XML** filters six targeted follow-ups drawn from previously unmatched contexts. See [Facon](network.html?paper=35653225) for the distinction between a general rationale and a specific prior experimental finding. The original screen labels remain visible. To verify the source files, download each public XML URL in cases/rechecks.json as its later PMID plus .xml and run `python3 scripts/verify_rechecks.py /path/to/files`. This checks hashes, paper IDs, references and marker counts. Reading the cited sentence and its alternatives remains a review decision.

### Compare versions of a screening list

[Open the register comparison](./lab.html#register). Load one CSV to inspect nonempty notes or two to see added, removed and revised notes and changed summaries. Files stay local. We require unique DOI keys, normalize DOI links, and report removal of the explicit journal article ID suffix found in the public example. Missing rows can mean a changed filter.

[Blacklight’s public file](https://blacklight.science/posts/papers-report-rng-data/data/seeded_in_paper.csv) checked December 31, 2026 had 500 records, eight notes and two explicit acknowledgments of mistakes in the screen. The source may change. Its SHA-256 was `5b4047ad63c903051d7467da4588004873b3ce424a8be634a8fa9a114dc52c7d`. Run `python3 tests/register.py /path/to/snapshot.csv` on that version or omit the argument for synthetic tests. This is a record of the screening team's statements, separate from journal decisions.

### Liu case · one image pair and 62 citation records

[Inspect Figure 6F](figures.html#liu) or [open the sixth tower](index.html?pmid=30082911). This is a hypothetical removal. [The original paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC6318057/#F6) identifies 6F as representative images. It reports group measurements in 6E and survival in 6G. In the [archived JPEG](https://pmc-oa-opendata.s3.amazonaws.com/PMC6318057.1/nihms-980790-f0006.jpg) the closest pair is columns 1 and 4, with body-region r = 0.9975 after a translation search. No other pair exceeds 0.801. We have not verified the raw images, labels, animal identity or underlying measurements. The comparison cannot determine cause or intent.

For a repeatable check, use Pillow and NumPy. Save the original as figure6f.jpg and run

```
python3 scripts/figure6f.py figure6f.jpg | diff - cases/figure6f.json
python3 tests/liu.py
python3 scripts/check_order.py 32641503 30082911 10.1073/pnas.2007598117 10.1038/s41388-018-0425-7
```

The [citation snapshot](https://www.ebi.ac.uk/europepmc/webservices/rest/MED/30082911/citations?format=json&pageSize=100) has 60 MED records and two preprints. Europe PMC links one preprint to an article by title and first author. A flag on a deposit does not establish independent replication. 45 XML records yielded 71 passage contexts, including two that relied on citation ranges. One additional article was checked through its text and publisher DOI list. Sixteen records lack a usable passage.

[The survival review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8067000/#B127-biomedicines-09-00381) cites Liu and [a second review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7831924/#B66-cells-10-00184) together. The second review points back to Liu for a mechanism. Its separate survival example concerns a different intervention. This flags a possible single underlying source under whole-study removal. The strict one-citation rule leaves it standing. Neither citation establishes reliance on 6F itself.

[Johnson](https://pmc.ncbi.nlm.nih.gov/articles/pmid/32641503/) cites Liu at reference 37. The [publisher DOI deposit](https://api.crossref.org/works/10.1073/pnas.2007598117) agrees but [Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/MED/32641503/references?format=json&pageSize=100) lists Liu at position 54. A [separate correction](https://pmc.ncbi.nlm.nih.gov/articles/PMC11626202/) affects Johnson's reporting. Check identifiers and printed markers before using any list position.

### When did the citing papers appear?

Open the Jiang tower and expand **6 citations published after retraction**. The [notice](https://www.nature.com/articles/s41375-024-02443-z) appeared online October 22, 2024. Among the 175 direct records in the frozen index, 169 have an earlier first-publication date and six a later one. Three of the six were accepted before the notice. One was received afterward. Two acceptance dates are unknown here. Four contexts were reviewed. The other two remain unresolved. Author awareness cannot be inferred from these dates.

The export includes the dated snapshot in src/dates.json. To reproduce, save Europe PMC MED core JSON search batches for the 175 IDs as abs*.json in a first folder. In a second folder, save the four article XMLs linked in the snapshot as PMID.xml, plus the Crossref works responses for the notice as s41375-024-02443-z.json and for Salah as 39887821.json. Run `python3 scripts/jiang_dates.py /path/to/batches /path/to/details`. Europe PMC first publication dates can reflect month-level issue dates. We use the [online date for Salah](https://api.crossref.org/works/10.1002/jbt.70163) in place of the February issue date.

### Paging through a live citation index

For noncurated live towers, Previous and Next switch the displayed page. Local decisions are retained within the same paging session. Changes made to a manual judgment require marking that judgment before navigating. Notebook files and audit exports apply to the current page. A shared link reopens the first page. Large live indexes can move. The Explorer checks reported offsets, totals, identity and duplicate records on pages it loads. It stops if the records drift in detectable ways. It cannot guarantee that an index is complete.

Run `python3 tests/pages.py` with the synthetic three-page case or supply a folder with attal.json (Europe PMC search for PMID 31735560) and attal1.json through attal3.json (240-record citation pages in the 504-record snapshot). The live API may change. The local browser test replays these files without making remote requests.

### Compare what two papers cite

Open [Compare references](versions.html) for an offline example from the Jiang network. Enter two DOIs to fetch their public Crossref deposits. Only the online button starts a request. The page checks returned identities and direct preprint links, counts unique reference identifiers, preserves repeated positions and lists entries missing a usable DOI. Save the comparison as JSON. A DOI present on just one side can reflect a metadata gap. Verify the reference text, citation context and claim in each version.

The saved pair uses [the preprint deposit](https://api.crossref.org/works/10.1101/2020.12.14.20238311) and [the publication deposit](https://api.crossref.org/works/10.1080/16078454.2021.1918916). Run `python3 tests/versions.py` with Playwright and Chrome to check the offline view, mobile layout, export and mocked lookup.

### Where two Jiang branches meet

In [Follow a claim](network.html) expand **Inside the original 175 papers**. The [additional ledger](cases/crosslinks.json) records 233 Europe PMC links among 120 papers that cite Jiang directly. Select any of the 18 sources, inspect the rationale and export the selected links. These papers were excluded from the 4,740 by design. No extra block falls on the strength of a cross-citation.

- All 26 links among the claim papers have a passage-level note, including four checked outside the XML matcher.
- 133 other links have a direct marker awaiting interpretation, three have only inferred ranges, and 71 lack a located passage. The matcher separates adjacent markers from others in the same paragraph. Those labels describe placement only.
- A separate filter follows 20 Europe PMC preprint records including seven paired publications. Check the version before counting another source.

Run `node --test tests/crosslinks.test.js` and `python3 tests/network.py` to check disjoint counts, paired records and the offline browser flow.

### Look for shared scaling and check the comparison groups

[Data review](lab.html#scaling) includes the De Cecco et al. example. For your own ranges, use **Compare cells** and expand **Check scaling**. For raw independent groups use [Compare group choices](lab.html#contrasts). Pasted data stays on the device.

The ratio screen searches for the most common second-to-first multiplier among aligned nonzero finite numeric entries. It counts matches within a relative tolerance of 10⁻¹² of an observed ratio. Ties favor the earliest input position. A single observation fits by construction. Repeated values, sparse data, shared denominators and known transformations deserve attention before an interpretation. Exact text matches are counted separately.

[Source manifest and aggregate results](cases/scaling.json) list four publisher files, their local filenames and SHA-256 fingerprints. Save these manually in one folder to reproduce the example. With Python, SciPy, NumPy, openpyxl, Playwright and Chrome installed, run the following from the repository root.
```sh
python3 scripts/reproduce_scaling.py /path/to/files > /tmp/scaling-check.json
python3 tests/scaling.py /path/to/files
```
The independent browser implementation checks ratios and p-values against the SciPy archive. The full worksheet analysis is a reconstruction. A mismatch alone cannot identify a cause. The 2019 correction addressed other panels.

### Verify trial identity and project funding

Open [Trials and grants](trials.html) offline for two registered studies and one NIH program. The online lookup sends one or two NCT IDs to ClinicalTrials.gov. Compare trial designs, submission and posting dates, outcome-specific participant counts and indexed publication links. The current record can differ from the original registration. A shared publication can be a passing mention, and a results article can be missing from registry links.

The award checker accepts a complete NIH RePORTER v2 project response. To gather one core across fiscal years, run `python3 scripts/award_rows.py P01AG051449 2022 2026 > awards.json`. Application IDs must be unique. Amounts for subprojects stay separate from their parent. Missing parent records and ambiguous amounts suppress the total. This check covers records supplied. It cannot identify missing years or allocate a grant to an article. Run `python3 tests/trials.py` for the offline walkthrough.

### How many comparisons were made?

[Inspect a family of tests](lab.html#family) under the printed values, Holm, Bonferroni or Benjamini–Hochberg. Paste your own column, including printed trailing zeros and inequality signs. The calculator propagates decimal rounding and bounds through each adjustment, and records unavailable rows separately. These are descriptive alternatives for a declared family of tests.

The example follows [ART-AD Table 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC11917871/#Tab4), whose authors explicitly describe exploratory unadjusted analyses. Reproduce from [PMC XML](https://pmc-oa-opendata.s3.amazonaws.com/PMC11917871.1/PMC11917871.1.xml) with `python3 scripts/reproduce_family.py 40104524.xml`. Run `python3 tests/family.py` to compare 450 adjustments against exhaustive closed Bonferroni tests and SciPy, and exercise the mobile interface.

### Find trial mentions missed by registry links

In [Trials and grants](trials.html) open the 63 matches under the offline example. The ledger covers 42 records. It locates exact IDs in article XML, detached tables, reference entries and an indexed preprint abstract. A location is a lead. Seven records have interpretation notes.

To search other public trial IDs with Python and lxml, use a new local cache directory for each fresh search. The helper checks the PMC archive listing for available XML versions and validates article IDs. Queries over 200 hits per ID stop before export. Search indexes and archive versions change.
```sh
python3 scripts/trial_mentions.py NCT04552795 NCT04500847 --cache ../trial-cache > mentions.json
python3 scripts/trial_mentions.py NCT04552795 NCT04500847 --cache ../trial-cache --offline > replay.json
```
The cache can contain full articles. Keep it private and outside the repository.

### See the original figures in context

[Explore six cross-paper comparisons](plates.html) offline. Drag the divider, switch to a neighboring panel, or inspect full figures. The [credits](cases/plates/README.md) cover all four source files. The [comparison article](https://strangemodels.com/cancer/) inspired this check. It highlighted the controls. The lower tissue comparison is an additional observation.

Run `python3 scripts/plate_audit.py` with NumPy and OpenCV to replay the fixed alignments. Compare the JSON with [the manifest](cases/plates.json). Original run used OpenCV 5.1.0 and NumPy 2.0.2. Dish locations use a fixed resize. Tissue locations use fitted affine transforms with mutual SIFT matches and RANSAC, including a reflection for the second pair. The replay uses those saved matrices. For each dish the comparison is the highest positive detail correlation among the other 17. For tissue it uses the other row and the same transformation. Comparison scores depend on the crop, image edition and fit. They cannot establish who made an image or whether any underlying counts are correct. Run `python3 tests/plates.py` for browser checks.

### Check a table for shifted reference numbers

[Open the bibliography checker](lab.html#bibliography), select a local JATS article, choose a topic column and compare titles. The screen requires one numbered reference whose visible marker, XML target and printed bibliography label agree. It searches for the normalized topic inside structured titles within three numbers of that citation. Rows with multiple nearby matches remain ambiguous. Runs require at least three consecutive rows and reference numbers with the same nonzero offset. A title match is a candidate for review. It never changes the original reference.

The example in [Zeng et al., Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8973587/#t0001) uses the [article XML](https://pmc-oa-opendata.s3.amazonaws.com/PMC8973587.1/PMC8973587.1.xml) and [published PDF](https://pmc-oa-opendata.s3.amazonaws.com/PMC8973587.1/PMC8973587.1.pdf). Run `python3 scripts/reproduce_offsets.py article.xml review.pdf` with Chrome, Playwright and PyMuPDF, then `python3 tests/offsets.py article.xml` for an end-to-end check.

### [Trace citations to four image cases](paths.html)

Search 499 MED records by title or PMID, filter by source figure or notice, and export the matching paths as JSON. The sample contains 505 indexed links. Of these, 321 have at least one explicit marker, 21 have only inferred ranges, 161 lack local full text, one has inconsistent identifiers and one has an unlinked author–year citation. The 429 locators describe passages, including grouped citations. Close reading notes cover ten papers. Status and citation use are separate.

The 31 December 2026 snapshot uses Europe PMC MED citations for 34374630, 30518758, 30683847 and 30134915, checked against 340 public PMC XML files. See [ledger](cases/paths.json), [review notes](cases/path-notes.json), [rebuild input contract](scripts/trace_paths.py) and [browser test](tests/paths.py). No full articles are needed to use the snapshot. Example records include [Chen reference 22](paths.html#30683847) and [an unlinked survival citation](paths.html#38019243). The production matcher now checks appendices and distinguishes conflicting identifiers from an unlocated citation.

### [Check a DOI against a PubMed ID](identity.html)

Paste a pair or choose a reference from local JATS XML. Four examples run offline, including a DOI pointing at a retraction of an unrelated paper. Live checks send the two chosen IDs to Europe PMC only after a click. A missing response, a duplicate match or a conflicting record stays unresolved. The paired-file import accepts one DOI and one PMID in pub-id fields per reference. The title and local article are never uploaded. Source records are in [the saved sample](cases/identity.json).

### [Check the notice timeline](timeline.html)

Start with 70 apparent post-retraction paths. The 2020 update to Huang et al. corrected a figure. The retraction followed in 2026. That difference moves twelve paths out of the later group. The other 58 references come from 50 papers and point to 56 originals. Only six paths carry close reading notes. See [paired dates and locators](cases/timeline.json).

The [annual comparison](timeline.html#counts) checks scale across all subject areas. It cannot estimate a group’s retraction rate. Download the [Crossref Retraction Watch CSV](https://gitlab.com/crossref/retraction-watch-data) and run `python3 scripts/notice_counts.py retraction_watch.csv` for an updated annual matrix. The saved snapshot has 75,108 records including 69,602 retraction rows. Records may repeat an article. The latest retraction in this file is 17 December 2026.

The Retraction Watch Database [Internet]. New York, NY. The Center for Scientific Integrity. 2018. Retrieved via [Crossref](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/) on 31 December 2026. The [saved counts](cases/notice-counts.json) include a source digest. Publication and notice dates use the database fields as recorded.

### [Check an entire bibliography offline](batch.html)

Try the 70 structured references from [Chen et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC7367929/) or paste identifiers and open local JATS. Reference 50 is a match to an article retracted four years later. Reference 63 has conflicting identifiers. The output shows both sides of each record, retains repeated citations, and distinguishes missing matches, conflicts, original papers and notices. A JSON download includes the snapshot digest and skipped labels. Internet access is unnecessary unless you follow external links.

The bundled data contain only factual identifiers, notice categories and dates from the [Retraction Watch Database via Crossref](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/). Of 75,108 rows, 5,198 have neither usable identifier for the original. Keep the date matrix and lookup index together. Run `python3 scripts/build_notice_index.py retraction_watch.csv cases/notice-index.gz` with the same source used for `scripts/notice_counts.py`. Update the dated warnings and attribution when changing snapshots.

### [Recalculate the published counts](zhao.html)

The 2019 Zhao paper was retracted for image concerns. A separate check of Table 1 uses the counts on printed page 1969 (PDF page 5). The standard Pearson chi-square calculations disagree with all eight printed probabilities. Seven cross 0.05. Conditional exact tests yield the same threshold classifications as the recalculated Pearson tests. Check any two-column table by pasting counts. The four Cox coefficient checks in Table 2 assume the same contrast per row and cannot replace refitting the model.

Run `python3 scripts/reproduce_zhao.py PMC6421877.xml primary.pdf` with [PMC XML](https://pmc-oa-opendata.s3.amazonaws.com/PMC6421877.1/PMC6421877.1.xml) and the [article PDF](https://pdfs.semanticscholar.org/24a4/668a59945791ba3a961c064189112c3d2ce3.pdf). Requires lxml and pdftotext. The script matches cell values across both formats. Run `python3 tests/zhao.py` for independent checks using SciPy, integer enumeration and a Chrome download.

### [Follow 146 references](review.html)

The [oncology review](https://doi.org/10.3389/fonc.2026.1787691) illustrates how a printed DOI, an index match and an underlying claim can disagree. The published correction concerns author information. We checked PDF pages 13–15 by reference number against PMC and Crossref. Of 21 printed DOI strings, 19 differ from the DOI associated with the linked PMID, one matches and one lacks an indexed comparison. The [source extraction](scripts/review_dois.py) includes a PDF hash. Six entries have separate reading notes.

The wider [identifier comparison](cases/pair-audit.json) covers 95 occurrences of 94 different pairs in 54 papers. Some entries are alternate versions or linked notices. Most of the 26,151 pairs agreed. This measures metadata consistency, independently of the quality of the evidence.

The [bibliography checker](batch.html) also includes a separately switchable [supplement](cases/supplement.json) for 77 additional originals found in the 340-document sample. We verified reciprocal MED notice links for 76 and a direct [publisher status](https://www.benthamscience.com/article/116512) for one. Run `python3 scripts/verify_supplement.py` to recheck the public MED pairs. The annual count matrix remains based on the unmodified Crossref file alone. The supplemental sample is selective. Missing matches never imply clearance.

### What matches across colors?

In [Compare panels](figures.html), choose He et al., journal or manuscript. Load the linked originals, then switch between blue, green, red and grayscale. The [public comparison](https://audit.science/finding/9432) led to a check of [Extended Data 1h and 6e](https://doi.org/10.1038/nature25744). The strongest match is column 2 of 6e. The panels carry different labels. The two body passages also cite other panels. No citation is removed on this basis.

| Version | Blue used for alignment | Green | Red | Largest absolute blue r among 3 neighbors |
|---|---:|---:|---:|---:|
| Journal | .929 | .862 | .342 | .037 |
| [Archived manuscript](https://pmc.ncbi.nlm.nih.gov/articles/PMC6101000/) | .891 | .858 | .166 | .0247 |

Run `python3 scripts/channels.py DIR` with OpenCV and NumPy. Use [the manifest](cases/channels.json) for download URLs and SHA-256 hashes, adding .jpg to each key. The reflected affine fit uses blue-channel landmarks. Transferring the transform by whole-figure dimensions alone gave blue r = −.202 in the manuscript. Searching ±6 pixels in quarter-pixel steps on interior blue pixels selected a shift of −0.5 horizontally and +2 vertically. This same adjustment is used for every channel and neighboring panel. The two versions share a source. Colors in compressed images are correlated, and the alignment was selected to maximize agreement. Only the underlying files and provenance can clarify why the fields overlap. Test with `python3 tests/channels.py DIR`.

### Does a figure link take you to the right place?

Open a local article XML in the [lab](lab.html#bibliography). Export every body figure and table marker, the target ID, the printed label, and its section. The checker compares numbers and types. It cannot verify that a panel supports the surrounding words. Bare numbers take their type from the XML. A match on number alone can still miss a mislabeled caption.

In the [He manuscript](https://pmc.ncbi.nlm.nih.gov/articles/PMC6101000/), two references to Extended Data 6i–l link to F9, labeled Extended Data 5. These are separate from the 6e image comparison. In the other 340 archived articles the checker counted 10,277 markers. 8,875 agreed, 1,396 were unparsed, two had multiple targets, and four differed.

- [APC paper, PDF pages 4–5](https://pmc.ncbi.nlm.nih.gov/articles/PMC10772746/pdf/#page=5) discusses Figures 4 and 5. The mRNA and protein captions both say Figure 4. The XML identifier F5 leads to the protein figure.
- [TRG-AS1 paper, PDF page 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC12121179/pdf/#page=4) shows 2b and 3a. Both the XML and the PDF send readers to Figures 3 and 4 respectively. The captions of Figures 2 and 3 correspond to the surrounding topics.
- [NSD2 paper, PDF page 9](https://pmc.ncbi.nlm.nih.gov/articles/PMC11321637/pdf/#page=9) prints 6G,H twice in the same paragraph. One link goes to Figure 5 on page 10, the other to Figure 6 on page 12.

[Replay data](cases/pdf-targets.json) include file fingerprints, PDF coordinates in points and destination pages. With PyMuPDF, run `python3 scripts/pdf_targets.py article.pdf "6G,H"` to find overlapping internal links. It does not follow URLs or perform OCR. For the XML test run `python3 tests/targets.py manuscript.xml optional-folder-of-xml`. These findings concern navigation and labeling only. No scientific conclusions change automatically.

### Did another award follow the retraction?

A [reply about funding](https://x.com/GranTorinoNY/status/2136850457246961816) raises a question that timing alone cannot answer. In the Jiang Explorer, expand NIH RePORTER, then the award history. The [18 parent records](cases/award-history.json) across two linked projects have 11 notices before first publication, seven after publication and before retraction, and zero later through the FY 2026 search. The [last P50 notice](https://reporter.nih.gov/project-details/10653104) is dated July 6, 2023. Its budget runs through May 31, 2025, spanning the [October 2024 retraction](https://pubmed.ncbi.nlm.nih.gov/39438590/). The [MED record](https://pubmed.ncbi.nlm.nih.gov/26338273/) also lists R01050947, which lacks a clear institute code. No institute was inferred.

[RePORTER](https://reporter.nih.gov/project-details/9411848) cautions that publications attach to a project across years. The [2019 public renewal summary](https://reporter.nih.gov/project-details/9791853) is one of 74 P50 parent and component summaries checked from FY 2015–26. Only 27 texts were distinct by exact UTF-8 fingerprint. No matches to the seven search patterns were found. That leaves reliance in the full application unresolved. Run `python3 scripts/award_history.py` to refresh the public queries and compare the dates and terms before updating the snapshot.

### How much does double counting change the answer?

[Switch between 25 reports and 19 original trials](lab.html#overlapping). [Tramèr et al.](https://www.bmj.com/content/315/7109/635) identified six overlapping reports tied to three originals for this comparison. Counting all reports yielded a number needed to treat of 4.9 versus 6.4 for the originals. This is a replay of two published estimates. It does not assume every participant in the extra reports was duplicated.

For trial counts, [open the pooled example](index.html?pmid=35026158) or add your own data. Under **Test overlapping reports together**, select rows to omit and record the reason. The pooled estimate, interval, heterogeneity and summed enrollment update together. The comparison exports separately from the tower. Whole-row exclusion can lose unique observations if overlap is partial. The software cannot infer a patient count from matching results.

### Do the identifiers agree even when there is no retraction?

The [offline bibliography checker](batch.html) now compares supplied PMID and DOI pairs to [20,092 MED entries](cases/pair-index.json) from the selected 340 bibliographies. It separates absent coverage, absent DOI, single identifiers, matches and differences. The retraction screen uses the input identifiers unchanged. Try the three-pair example to see a same-title discrepancy alongside a link to another title. The browser performs no remote lookup.

To rebuild from saved Europe PMC lite responses, use `python3 scripts/pair_index.py folder`. Add `--refresh` with a new folder to query the same PMIDs again. Review changes to the local snapshot and its dependent comparison notes together.

### One retraction notice can cover many papers

Follow the [grouped notice example](batch.html). Five notices account for 47 papers. Six were already in the 77-record supplement. The other 41 had no original PMID or DOI match in the main snapshot. The expanded supplement now has 118 originals, including 117 reciprocal MED pairs and the one publisher-only status. Two originals lack a DOI in MED. [Stored IDs and scope](cases/grouped.json) retain each journal entry separately. Run `python3 scripts/verify_supplement.py` to recheck the links.

The [20-paper notice](https://www.europeanreview.org/article/37398) describes different panels per entry. The [seven-paper](https://www.europeanreview.org/article/37967) and [eight-paper](https://www.europeanreview.org/article/37564) notices report image concerns collectively. The [two-paper notice](https://www.europeanreview.org/article/35364) cites an institutional finding. [Sage](https://journals.sagepub.com/doi/full/10.1177/09636897241298459) describes process concerns for ten papers without assigning a specific failed panel. A shared notice does not establish that two papers used the same data.

### Weng and the marker that stays

[Open Weng](index.html?pmid=30580676). The [notice](https://doi.org/10.1080/15384047.2026.2740282) names Figures 2E and 3C and raises broader measurement concerns. In 29 indexed papers, 22 have 33 direct XML markers, [da Paixão](https://pmc.ncbi.nlm.nih.gov/articles/PMC12978075/) adds a direct passage at [reference 86](https://link.springer.com/article/10.1007/s13402-022-00678-5#ref-CR86), one cites a range, and five lack a verified passage here. Fourteen papers cite Weng alone for at least one specific statement. The tower shows one such statement per paper. A lost citation leaves the truth of the statement open. The retraction does not invalidate an entire citing paper.

[Oketch, reference 52](https://pmc.ncbi.nlm.nih.gov/articles/PMC11351975/) is a useful counterexample. Supplementary Table S1 names LINC01133 at D11, with Weng’s PMID in I11. D24 contains the same marker in a 50-name list. I24 points to [Lin](https://pmc.ncbi.nlm.nih.gov/articles/PMC7523332/). Every name in D24 occurs in Lin Table S2 column E, including LINC01133 at E23. Removing Weng leaves a source for including the marker. The performance analysis was not rerun.

With lxml and openpyxl, run `python3 scripts/verify_weng.py docs supplement.zip lin.xlsx` using PMID-named XML files from [the case](src/weng-case.json), [Oketch ZIP](https://pmc-oa-opendata.s3.amazonaws.com/PMC11351975.1/biomedicines-12-01759-s001.zip) and [Lin spreadsheet](https://pmc-oa-opendata.s3.amazonaws.com/PMC7523332.1/13073_2020_776_MOESM2_ESM.xlsx). Compare with [saved checks](cases/weng-verification.json). These check XML references and marker membership. The da Paixão passage was read separately in indexed PMC text and matched to the publisher’s bibliography. Support judgments require reading.

### What does a retraction actually cover?

The [bibliography checker](batch.html) gives short, linked accounts of [51 individual notices](cases/notice-readings.json) and five group notices. Compare a journal that received underlying data with an author request or a recorded disagreement. These descriptions summarize published notices. They do not establish intent or resolve each reader’s question about downstream use.

The [Pearson calculator](lab.html#pearson) tests one concern in a [Sage retraction notice](https://journals.sagepub.com/doi/abs/10.1177/10732748261476405). [Li et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC8480361/) describe seven cell types in Figure 6B. Assuming seven independent pairs, r = .385 gives a two-sided p of .394. With ordinary rounding, 51 pairs can fit printed r = .385 and p = .0052. This is a compatibility calculation. The actual sample size cannot be inferred without confirming the design and data. In a [later paper](https://pubmed.ncbi.nlm.nih.gov/34141458/), reference 112 appears alongside 110 and 111 in a database description. That passage does not rely on the correlation. The check in `tests/pearson.py` compares 1,800 values to SciPy and tests the mobile view.

### Read the dots

[![A published plot with its mean and mean plus SD marked separately](read-the-dots.jpg)](plots.html)

The [X thread](https://x.com/BlacklightSci/status/2131172367703605258) led to a separate check of the figures and the cutoff in [Shahidi and Qiu](https://doi.org/10.1371/journal.pone.0344573). [Open the viewer](plots.html) to compare eight panels, switch cutoff definitions, or calibrate a local plot.

- [Figure 1](https://doi.org/10.1371/journal.pone.0344573.g001) describes the dashed line as a mean. The printed mean-plus-SD labels in Figures 1 and 6 match all eight corresponding calculations from [Zenodo version 17702665](https://doi.org/10.5281/zenodo.17702665) to five decimal places. All 120 estimated marker heights fall within 1.33 pixels of the workbook data. The largest difference between a plotted label and the digitized mean plus SD is 1.12 pixels.
- Six drops exceed 1 mmol/L between minutes 10 and 30. The absolute limit passes 9/15, while an increase-only limit passes 15/15. A four-time Friedman test gives 43.88 versus the printed 28.72. Both remain below .001 for the p-value. The data here cannot explain why the summaries differ or establish intent.

Run `python3 scripts/plots.py cases/plots` using OpenCV and NumPy, then `python3 scripts/compare_workbook.py "MLSS-Full Data.xlsx"` using SciPy and openpyxl. Compare with [image measurements](cases/plots.json) and [workbook results](cases/sport.json). [Image credits](cases/plots/README.md) apply to the screenshot as well.

### Can we compare counts fairly?

[Change the assumed coverage](lab.html#denominator) behind two counts from the [Blacklight screening list](https://blacklight.science/posts/papers-report-rng-data/). The [authors explain](https://x.com/BlacklightSci/status/2131172372350964202) why source data availability matters. The snapshot has 168 Nature Communications and 47 PLOS One entries. Comparable journal-level screening totals are unknown here. The examples use hypothetical totals to demonstrate how the ordering can reverse. Screening list entries cannot establish prevalence.

[See actual coverage](paths.html) for the four figure cases. 340 of 499 distinct citing papers have XML. Fifteen citing papers with notices account for 16 of 505 paths.

### Did the Weng claim travel?

[Open the path reader](branches.html) or select the link below the Weng tower’s evidence count. Choose one of five examples or filter the complete index by branch, title, DOI, identifier or review status. The link inside each comparison preserves both papers. Save results exports the filtered paths as JSON.

![Two stages of citation support for a pancreatic cancer statement](weng-paths.jpg)

The 14 selected branches lead to 411 paths among 399 MED records in the [Europe PMC citation index](https://europepmc.org/RestfulWebService). Seven also cite Weng. Seven have two branches each, one has three and one has four. A further 15 PPR links stay outside those counts. Article XML was available for 283 papers covering 294 paths. We located direct markers for 277 paths and found 17 more inside ranges. A separate indexed passage in da Paixão uses Ram Makena at reference 99 for WNT in a pathway list. One reference matched by title, authors, year and article number. One had a matching PMID and title with an extra /FULL on the DOI.

- [A later paper, Figure 1 and reference 53](https://pmc.ncbi.nlm.nih.gov/articles/PMC13748920/#iub70140-sec-0025) reports its own association. The general label attached to the RNA also has other sources in [Jiang S, Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC9209730/), including [Huang](https://pubmed.ncbi.nlm.nih.gov/29458145/) and [Liu](https://pubmed.ncbi.nlm.nih.gov/33824474/).
- [The same paper at reference 24](https://pmc.ncbi.nlm.nih.gov/articles/PMC13748920/#iub70140-bib-0024) reuses expression data from 14 pairs in da Paixão. Those measurements and the proposed DKK1 mechanism have different sources.
- [Reference 173 in a later review](https://pubmed.ncbi.nlm.nih.gov/36332600/) deserves a narrower follow-up. It lists LINC01133 among several RNAs. [Farooqi’s discussion](https://pmc.ncbi.nlm.nih.gov/articles/PMC8220219/) includes a specific Weng mouse result. The later list never states that result.

The 43 detailed reads include three range paths and the separately indexed passage. The balance consists of 238 automated screens, 14 range locations and 116 missing-text paths. All remain open to further evidence. No extra fall is warranted from the detailed readings so far. This is a targeted screen of text and table mentions, with limited coverage of synonyms, images and supplements.

To recheck with the original inputs, place each branch’s Europe PMC MED/{pmid}/citations JSON in {pmid}.cites, key MED search results by PMID in all.json and put each available JATS article in docs/{pmid}.xml. Run `python3 scripts/branches.py INPUT_DIRECTORY` with lxml installed, then `npm run build` and `python3 tests/branches.py`. The script checks this snapshot and its manual notes. New citations require a fresh review. The packaged JSON runs offline without the source articles.

### Did 54% of 600 papers reproduce?

[Compare counting rules](lab.html#score) using the [SCORE study](https://www.nature.com/articles/s41586-026-10203-5) or paste a private CSV. Each row needs a unique paper ID, a yes/no availability flag and mutually exclusive counts of precise, approximate-only and missed claims. Use the example headers shown in the app. Three zeroes indicate no assessment.

![SCORE counts using four different questions](score.jpg)

The project sampled 600 papers. The outcome analysis included 143 papers with 551 assessed claims. Exactly 344 claims matched precisely (62.4%). The authors averaged the match fraction within each paper, giving every paper equal weight (53.6%). All assessed claims matched precisely in 59 papers (41.3%). Another 30 had mixed outcomes. Allowing approximate matches gives 446 claims and 73.5% with equal paper weight. These are point estimates. We did not reconstruct confidence intervals or rerun individual studies.

The [registered package](https://doi.org/10.17605/OSF.IO/KMVST) and current archive have identical SHA-256 for the March 18 analyst ZIP. Run `python3 scripts/score.py analyst.zip` with rdata and pandas on the [archived ZIP](https://osf.io/download/3kjt5/). The Python check reads the data without running the supplied R scripts. It saves only grouped counts. Compare the source file analysis and knit.R at lines 105–120, 238–242, 286–295, 563 and 912–934. We used the non-COVID version-of-record outcomes, excluded four “none” rows, included push-button matches as precise and counted five “not attemptable” as misses.

The Table 2 availability rule yields 182 IDs (88 online, 56 by request and 38 additional source reconstructions). It overlaps the 143 assessed IDs at 132. The other 11 assessments comprise seven source, three author and one extended push-button reproduction. The broader all_types field used elsewhere in the code gives 191 available and 139 overlapping. These flags may have different timing or scope. Ask which tracking field covers late access before inferring attrition. The outcome percentages independently match.

### What happened to the same claim in two tests?

[Compare the two SCORE projects](paired.html). Search by DOI or claim ID and open an original paper. The selection link retains the scoring rule, evidence type and paper. Switch to aliases to see unconfirmed matches.

![Eighty-one exact matches across two analyses](paired.jpg)

The [original-data study](https://www.nature.com/articles/s41586-026-10203-5) and [replication study](https://www.nature.com/articles/s41586-025-10078-y) shared 60 papers by project ID, title and DOI. Joining every record within those papers would produce 609 pairs. A single paper (9OK1) contributes 18 × 4 possible pairings but only four exact claim matches. Matching both IDs yields 81 pairs in 46 papers. Original outcome fields across those records agree within 10⁻¹².

| Original-data result | Replication met criterion | Replication missed criterion |
|---|---:|---:|
| Precise, including push-button | 16 | 15 |
| Approximate only | 8 | 7 |
| Did not reproduce | 22 | 11 |
| Not attemptable | 1 | 1 |

These are unweighted claim counts in a selected overlap. Twenty used new data and 61 used secondary data in the replication project. Claims can cluster in papers. The comparison describes project labels. Missing a criterion establishes neither invalidity nor intent.

For the independent check run `python3 scripts/paired.py analyst.zip rep.zip` using the [original-data package](https://osf.io/download/3kjt5/) and [replication package](https://osf.io/download/2cagq/) with rdata and pandas. Registered file hashes are pinned. The larger replication sample gives 151 successes in 274 claims (55.1%) or 49.3% giving each paper equal weight. The single-trace equivalence flag offers 24 extra candidate pairs. Fourteen pairs have matching recorded P entries. Seven store a threshold in one file and a compatible value in the other. Three lack a usable comparison. These candidates remain separate.

For [the alerting example](paired.html#paper=yJwG&mode=-2), compare [Experiment 1 on page 4](https://centerforhjerneskade.dk/pdf/publications-in-english/auditory_alerting_on_visual_perception.pdf#page=4) with the [two-sided calculation](lab.html?example=alerting#recompute). The reported t(27) = 4.71 yields approximately 0.000066403, consistent with both the published threshold of 0.001 and the stored probability. Matching a number does not establish that both projects used identical protocols.

### Does a repeated reference mean a repeated study?

[Compare 14 reference pairs](batch.html#duplicates) or open [the 20-reference audit](batch.html#tare). The [follow-up discussion](https://x.com/moreisdifferent/status/2131222308777783604) prompted a check against the printed bibliography. In the [retracted review, page 12](https://www.frontiersin.org/journals/nuclear-medicine/articles/10.3389/fnume.2026.1784215/pdf#page=12) references 13 and 14 share a DOI, while 2 and 9 share a title. All 20 DOI strings were present in the PDF with the same multiplicities as the XML and [publisher deposit](https://api.crossref.org/works/10.3389/fnume.2026.1784215). Seven led to related subjects, four led to different topics and nine entries representing eight distinct DOIs returned no record at Crossref or the DOI Handle API. A failed lookup does not settle whether a study exists. Of ten XML entries with PMIDs, three have a different DOI in MED. At 16, [the PubMed link names SARAH](https://pubmed.ncbi.nlm.nih.gov/29107679/) while [the DOI leads to a different item](https://doi.org/10.1016/S1470-2045%2817%2930893-8).

In the 340-paper XML collection, 37 had a repeated key. Fifteen flags with different identifiers reduced to 14 distinct reference pairs. [Two](https://pubmed.ncbi.nlm.nih.gov/27479033/) [corrections](https://pubmed.ncbi.nlm.nih.gov/31825850/) share titles with their original papers. Another pair links to [a preprint](https://pubmed.ncbi.nlm.nih.gov/37961297/) and [its journal version](https://pubmed.ncbi.nlm.nih.gov/38965384/). In [one published PDF, pages 14–15](https://www.frontiersin.org/journals/oncology/articles/10.3389/fonc.2022.781903/pdf#page=14), reference 3 repeats the DOI of 33 despite a different article title. These checks preserve separate entries and flag the relationship.

Run `python3 tests/repeats.py 35251966.xml DOCS` for the full JATS collection or omit both arguments for the embedded examples. The normalized-title screen uses titles at least 20 characters long after folding accents, punctuation, case and selected Greek letters. It can miss abbreviations, translated titles, unstructured references and entries without usable identifiers. The export contains the title if present. Use `python3 scripts/tare.py article.xml publisher.pdf deposit.json CACHE` with lxml and pdftotext for the PDF check. CACHE contains B1.json through B20.json for Crossref works responses, Bn.handle for unresolved DOI Handle responses and Bn.med for Europe PMC MED responses when the XML has a PMID. Topic assessments are manual.

### Is the second reference another study?

[Follow two corrections](citations.html) or [inspect ten individual links](citations.html#pointers). Upload a local JATS file to [the bibliography checker](batch.html) to compare visible numbers in each body marker to the linked bibliography labels. Ranges, author names, unnumbered lists and ambiguous destinations need separate review.

![Combined references visible in the article and linked to a single notice](citations.jpg)

We retrieved Europe PMC citations to the [2016 correction](https://pubmed.ncbi.nlm.nih.gov/27479033/) and [2019 correction](https://pubmed.ncbi.nlm.nih.gov/31825850/). We compared the lists with citations to their originals by PMID. Of 129 MED records, 11 also occur on the corresponding original list. Three preprint records remain outside this comparison. We inspected XML links in 89 papers. Six correction references occurred only in ranges or combined markers. One additional paper had a combined marker for the original. The remaining 40 papers need text. The counts do not establish whether the authors intended to cite the notice.

- [Pages 9 and 12](https://pmc.ncbi.nlm.nih.gov/articles/PMC7887377/pdf/#page=9) display both 62 and 63. Both PDF links have a named destination at 62 on page 14, the correction. See [the extracted annotations](cases/combined-marker.json).
- [Reference 68, page 13](https://pmc.ncbi.nlm.nih.gov/articles/PMC12258810/pdf/#page=13) prints the original plus its erratum in one entry. Reading just one identifier pair would give an incomplete account.
- [Page 15](https://pmc.ncbi.nlm.nih.gov/articles/PMC7606971/pdf/#page=15) prints the original DOI alongside the correction’s year and pages. This can also happen in the PDF itself.

Among 31,828 comparable numeric markers from the separate 340-article collection, 12 grouped labels linked to the first number only. Ten individual labels pointed to a different number. Five came from [Table 1, page 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC8323647/pdf/#page=2). We confirmed the printed numbers in all ten cases. Three PDF links reproduced the XML destination mismatch. One [European position paper citation](https://pmc.ncbi.nlm.nih.gov/articles/PMC9192587/pdf/#page=4) displays 1 and leads to 49. [Page 10](https://pmc.ncbi.nlm.nih.gov/articles/PMC12311307/pdf/#page=10) has two instances of 204 pointing to different references. On page 13 a displayed 212 links to 211. The other seven PDF destinations remain unverified. Combined links can be a formatting convention.

Run `python3 scripts/number_links.py PDF_DIRECTORY` with PyMuPDF and PMCID-named files to compare [the boxes and destination names](cases/number-links.json). Run `python3 scripts/check_corrections.py DIRECTORY` with lxml, Europe PMC MED citation responses named NOTICEPMID.cites and ORIGINALPMID-PAGE.json and the available PMID-named JATS files in docs. The script checks membership and marker counts. Interpretations require reading the original sources.

### Trial reports and citation destinations

[Inspect the page 7 example](./network.html?paper=40227746). The [review PDF](https://pmc.ncbi.nlm.nih.gov/articles/PMC11987876/pdf/#page=7) names BOSTON and cites 45 and 67 for a neuropathy comparison. On pages 18–20 these references are IKEMA and ICARIA. The [BOSTON report](https://pubmed.ncbi.nlm.nih.gov/33189178/) is listed at 48. Page 9 assigns the ICARIA enrollment sentence to 55, a CANOVA abstract. Check 67 for the [original trial](https://pubmed.ncbi.nlm.nih.gov/31735560/). These are numbering issues. They provide no evidence of intent or of dependence on Jiang’s experiment.

![A review where the trial name and printed citation disagree](trial-references.jpg)

Our own earlier index sometimes selected the [2022 follow-up](https://pubmed.ncbi.nlm.nih.gov/35151415/) when a paper cited both reports. The **Corrected trial links** filter shows 28 repairs. Each exported record preserves its earlier destination. We also found two papers listing the same 2019 trial twice. The **ICARIA close reads** filter includes these cases, seven identifier conflicts and [a table stored as an image](./network.html?paper=35960904). On [page 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC9470137/pdf/#page=4), the eleventh row uses reference 43 for trial characteristics. That recovered passage changes the screening count by one. No new dependency was verified.

Six records have Lancet metadata paired with the [HemaSphere conference DOI](https://doi.org/10.1097/01.hs9.0000561576.58696.ae). In [a seventh](./network.html?paper=32661116), reference 98 identifies the [JCO abstract](https://ascopubs.org/doi/10.1200/JCO.2019.37.15_suppl.8004). The associated PMID points to the journal report. We preserve the indexed edge in the historical denominator and flag it as unconfirmed. A meeting abstract and a paper can describe the same participants.

In [another direct citation](https://pmc.ncbi.nlm.nih.gov/articles/PMC4755228/#imr12389-bib-0096), references 96 and 104 are both from Jiang’s group. The [2014 abstract](https://ashpublications.org/blood/article/124/21/2124/89821/SAR650984-SAR-Directly-Promotes-Homotypic-Adhesion) also describes a drug comparison. Whether the two reports share data remains unresolved. A journal retraction alone does not determine the abstract’s status.

**Reproduction.** Marker files cover 107 direct papers and 719 later papers with 856 paths. The XML check traces identifiers, labels, linked markers, visible groups and inferred ranges. Two paths have no matching text marker in these files. Both were checked separately in PDFs. The marker counts are automated and can miss a table, an unnumbered citation or a paraphrase. A grouped marker can refer to several works. The 737 original negative screens and the targeted readings overlap.

Run `python3 scripts/jiang_markers.py FOLDER` with lxml, Node, article files at `FOLDER/docs/PMID.xml` and `35960904.pdf` and `40227746.pdf` in FOLDER. See [direct](cases/jiang-direct.json) and [later](cases/jiang-later.json) manifests for PMC identifiers and SHA-256 values. Versioned XML is linked in the interface. Sixteen files have an unversioned PMC identifier. Compare checksums before attributing a difference to the article. The source files are external. The build uses the ledgers and [passage notes](cases/attal-readings.json) offline.

### Compare reviewers without counting copies

[Open the review desk](desk.html). Choose **Try two example notebooks** to see three illustrative pairs about published articles. For your own case, save a notebook from the Explorer’s **Review notebook** panel. Choose 2–20 notebooks together, up to 500 entries each and 2,500 combined, under 16 MB.

![Two readings of the same trial row](review-desk.jpg)

A [question about duplicated work](https://x.com/TaeCryALion/status/2138314079886299471) prompted this addition. The desk compares entries pairwise across files. Each pair needs a shared identifier for the citing paper. Conflicting identifiers take precedence. Different source papers and removal scopes stay separate. Exact text matches ignore differences in whitespace. An identical set of notes triggers a warning even when the order has changed. Similar paraphrases or different identifiers can escape detection.

Keep the original notebooks. Save a private JSON review log to resume your decisions. It includes both sets of note text and any assessments, omits filenames and original save dates, and is unencrypted. Identical notes can come from the same file. Pair counts measure comparisons. Reviewer independence requires separate verification. Nothing is uploaded or used to change a block.

### Does a sentence point to the right trial?

[Check a trial citation](batch.html#named). Load JATS XML to inspect nearby trial names, or switch between ten published examples with page links and PDF hashes. The name test covers selected myeloma trials. It needs a usable linked title and a name in the preceding 220 characters of a clause. It omits tables, figures, ambiguous groups it recognizes and many other citations. Differences are review prompts. Matching names say nothing about whether the numbers agree.

![The BOSTON sentence points to an IKEMA subgroup analysis](named-review.jpg)

The 826 Jiang files yielded comparable markers in 168 papers. The current rule finds 459 name matches and ten contrasts. In nine passages the title names a different trial from the one under discussion. In [the tenth](https://pmc.ncbi.nlm.nih.gov/articles/PMC8657274/pdf/#page=18) the sentence changes subject. We developed the test with these files. In [Table 1 of another example](https://pmc.ncbi.nlm.nih.gov/articles/PMC12167648/pdf/#page=4), the IMROZ row carries the GMMG-HD7 reference and lists 69.7 months. The [primary report](https://doi.org/10.1056/NEJMoa2400712) reports 59.7 months. An alternative cutoff remains unverified.

**Separate check.** In the 3,660 later papers outside the 18 branches, 376 titles included myeloma and at least one of trial, phase III, phase 3, meta-analysis, randomized or randomised, systematic review, refractory or relapsed. The exact search expression used `meta.analysis` with a single wildcard. We took 300 from sorted PMIDs using Python 3.9 Random(731).sample. Of 206 with a PMC ID, 194 yielded matched XML. The [manifest](cases/trial-sample.json) records unavailable papers, XML checksums and the initial rule hash.

Only 65 of 194 files yielded comparable markers. The [frozen rule](tests/named-trials-v1.js) found 113 matches and two differences. [Page 6](https://pmc.ncbi.nlm.nih.gov/articles/PMC9315521/pdf/#page=6) discusses CARTITUDE-1 findings and future work in CARTITUDE-2. [Page 4](https://pmc.ncbi.nlm.nih.gov/articles/PMC11906644/pdf/#page=4) mentions CASSIOPEIA before an em dash introduces GRIFFIN. Reference 8 fits GRIFFIN. Neither establishes a clear miscitation. The updated rule handles the em dash and skips that multi-trial passage. These counts cannot estimate how many errors the tool misses.

[Compare two IKEMA tables](batch.html#ikema). A [review](https://pmc.ncbi.nlm.nih.gov/articles/PMC13034749/pdf/#page=4) cites ICARIA for an IKEMA anemia range. In the [actual supplement](https://pmc-oa-opendata.s3.amazonaws.com/PMC10166682.1/41408_2023_797_MOESM1_ESM.pdf#page=7), S7 and S8 count different outcomes in the same group. The 43 and eight do not establish underreporting. S8 limits how laboratory findings enter adverse event reporting. The review’s 16% lower bound is unresolved here.

Run `python3 tests/named.py` for offline checks. Add a screenshot folder, a directory of PMID.xml files and the IKEMA supplemental PDF to compare the input files. For the 194-file sample append `--original` to run the frozen rule. For the 826-file sample keep the seven cited PDFs as PMID.pdf one directory above the XML folder.

### Remove one study from a survival analysis

[Pull Joseph](survival.html?remove=joseph) or [open the result](survival.html?remove=joseph&after=1). The Explorer also recognizes PMID 40082415 and DOI 10.1038/s41408-025-01253-5. The visual is an exclusion exercise. No misconduct or retraction is alleged.

![Before the pull, all four intervals exclude 1](survival.jpg)

[Souto Filho et al.](https://doi.org/10.1038/s41408-025-01253-5) report four studies with 3,327 participants. In [Figure 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC11906644/pdf/#page=4), the broad comparison includes three randomized trials plus the Joseph observational cohort. [Figure 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC11906644/pdf/#page=6) narrows the question to regimens with a common VRD backbone and excludes CASSIOPEIA. These comparisons overlap. The [authors’ leave-one-out figures](https://pmc-oa-opendata.s3.amazonaws.com/PMC11906644.1/41408_2025_1253_MOESM1_ESM.pdf#page=2) test the broad comparison. The Explorer also repeats the exclusions within Figure 3.

| Hazard ratio with 95% interval | Before | Excluding Joseph |
|---|---|---|
| VRD · overall survival | 0.685 (0.482–0.974) | 0.754 (0.499–1.138) |
| VRD · progression-free survival | 0.410 (0.310–0.542) | 0.425 (0.313–0.577) |
| All · overall survival | 0.601 (0.483–0.747) | 0.610 (0.484–0.767) |
| All · progression-free survival | 0.488 (0.367–0.649) | 0.518 (0.388–0.690) |

Within VRD, removing either Joseph or PERSEUS makes the overall survival interval include equal hazards. The point estimate remains below 1. None of the four single removals moves either full-group interval across 1. A change in significance cannot prove that one group differs from another. The glass collapse illustrates only the crossing, and a small number of studies limits precision.

The [inputs](cases/survival.json) preserve the printed log hazard ratios and standard errors. The calculation uses the reported DerSimonian–Laird method with a normal interval. It does not reconstruct patient records, original trial estimates or the authors’ interval conversions. The log scale avoids double rounding. The [browser test](tests/survival.py) uses a second implementation based on a projection matrix, checks all 32 estimates before and after removal, verifies exports, and exercises the mobile and reduced-motion views.

### Which interval did Joseph report?

[Compare the interval labels](survival.html#intervals). [OHSU slide 10](https://www.ohsu.edu/sites/default/files/2024-05/Myeloma%20Update.pdf#page=10), [the clinical update slide 26](https://www.llsce.org/wp-content/uploads/2024/07/MM-Slides-Combined_FINAL.pdf#page=13) and [Lonial slide 16](https://bioascend.com/wp-content/uploads/2024/07/16_DDHO2024_Lonial.pdf#page=16) show 91% limits of 0.30–0.96 for overall survival and 0.20–0.67 for progression-free survival. They repeat one comparison. We cannot establish the underlying interval procedure from the slides alone.

Remove PERSEUS. The upper 95% limit on VRD overall survival is **1.090** using the published forest inputs, **1.088** when recalculated from rounded 91% bounds and **0.997** in a hypothetical 95% interpretation. Only Joseph’s standard errors change. The last setting can cross 1 from rounding alone. Try 0.296–0.964 versus 0.304–0.956. Both display as 0.30–0.96. The exported JSON separates assumptions from published inputs.

[Joseph’s interview at 0:40](https://www.youtube.com/watch?v=sSAQkVuKz4E&t=40s) describes the historical comparison. The [2020 series](https://pubmed.ncbi.nlm.nih.gov/32298201/) and [2024 report](https://pmc.ncbi.nlm.nih.gov/articles/PMC11399152/) describe 1,000 earlier patients with the same enrollment dates. The latter compares them with 326 newer patients and reuses the newer group in a subset comparison. One comparison enters the analysis. Individual identities were unavailable.

### Does the reported gap fit the outcome?

[Check an outcome label](survival.html#endpoints). At 48 months the Canadian review’s [discussion on p. 114](https://canjhealthtechnol.ca/index.php/cjht/article/download/PC0388r/PC0388r#page=114) assigns a 16.6-point difference to overall survival. [Table 18, pp. 76–77](https://canjhealthtechnol.ca/index.php/cjht/article/download/PC0388r/PC0388r#page=76) gives these group estimates at the same August 2023 cutoff.

| PERSEUS outcome | DVRd | VRd | Difference from displayed values | Allowing rounding |
|---|---:|---:|---:|---:|
| Overall survival | 89.4% | 87.5% | 1.9 points | 1.8–2.0 |
| Progression-free survival | 84.3% | 67.7% | 16.6 points | 16.5–16.7 |

This suggests a label mix-up in the discussion. The difference cells are redacted. The [primary report](https://doi.org/10.1056/NEJMoa2312054) confirms the progression-free figures. Both Table 18 hazard ratios agree with the forest plot at displayed precision. No dependent result is removed. These arithmetic ranges describe rounding only. They cannot determine statistical significance or intent.

Enter new rows using the same time, population, cutoff and group order. Include trailing zeros. The export drops the example citation when you change a value. Test with `python3 tests/survival.py OUTPUT_DIRECTORY META_ANALYSIS_PDF CANADIAN_REVIEW_PDF` to check both PDF hashes and the source pages, or omit the arguments to test offline without PDFs.

### Can a screening concern grow while a statistical conclusion survives?

[![Inspect a reconstructed row and set all 20 aside](orchid.jpg)](orchid.html)

[Explore the 58 rows](orchid.html). A [discussion of software trends](https://x.com/sergeilkp/status/2131430068329054713) and a [request for a seed breakdown](https://x.com/dotdotslashstar/status/2131473655007711268) led us to [Blacklight’s list](https://blacklight.science/posts/papers-report-rng-data/data/seeded_in_paper.csv). The entry for this orchid study describes 16 exact matches, four similar rows and p = 0.053 after excluding 16. The public summary omits the specific row IDs.

We could reconstruct **all 20 rows**, 2,100 cells including 1,284 nonzero values. For each site and color, restart NumPy RandomState at 42. For each of the final five rows in order, take the first member of a fresh permutation of the earlier pool, multiply the 105 measurements by independent normal draws with mean 1 and SD 0.05, then rescale the sum to 100. Maximum absolute error was below 1e-12 percentage points. The procedure was identified by examining the sheet. This establishes a numerical pattern. Original records would be needed to establish how the values entered the file or how many plants were measured.

| Scent composition by flower color | Rows | Pseudo-F | R² | Permutation p |
|---|---:|---:|---:|---:|
| [Published test](https://pmc.ncbi.nlm.nih.gov/articles/PMC13726758/pdf/#page=6) | 58 | 3.84 | 0.065 | 0.0089 |
| Our full rerun | 58 | 3.838 | 0.0645 | 0.00918 |
| Set 20 aside | 38 | 2.995 | 0.0792 | 0.02458 |
| Adjust for site and shuffle within sites | 38 | 3.117 | 0.0805 | 0.02274 |

The association remains below 0.05 with the 20 rows set aside. We also removed every combination of 16 matching rows that left the screeners’ reported 20 white and 22 pink profiles. Estimated p ranged from 0.0037 to 0.0627 across 1,200 overlapping scenarios. Twenty reached or exceeded 0.05 in this run. The screeners’ reported value is plausible. The identities of their rows remain unresolved. The scenarios are dependent, and the count near a threshold is sensitive to simulation draws.

### Reproduce the orchid investigation

From the unzipped repository root, use Python 3.9–3.12 with the pinned packages. The commands below use macOS or Linux and a fresh directory named .orchid-env. The [Sasso et al. 2026 workbook](https://pmc-oa-opendata.s3.amazonaws.com/PMC13726758.1/ECE3-16-e74546-s002.xlsx) stays local after download. The case adapts Data S2 from [the article](https://doi.org/10.1002/ece3.74546) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with predicted values, row links and sensitivity calculations added.

```sh
python3 -m venv .orchid-env
.orchid-env/bin/python -m pip install -r scripts/requirements-orchid.txt
curl --fail --location https://pmc-oa-opendata.s3.amazonaws.com/PMC13726758.1/ECE3-16-e74546-s002.xlsx -o .orchid-env/source.xlsx
.orchid-env/bin/python scripts/reproduce_orchid.py .orchid-env/source.xlsx
```

The last command works offline. It checks the file digest before opening the workbook, independently reads worksheet XML, then rebuilds all three datasets without overwriting them. A clean Python 3.9.6 run matched 15,987 outcome values, 178 reference values and 23,454 main case values. These include labels and metadata. Integers must match exactly. Floating point tolerance is 1e−10 relative or 1e−12 absolute. If a field differs, check the reported path and package versions before changing the stored result. A match confirms the calculations given this workbook and these assumptions. The origin of the observations remains an open question.

The script uses sequential [PERMANOVA](https://vegandevs.github.io/vegan/reference/adonis.html) on Bray–Curtis dissimilarities, color first, then cytotype and their interaction. A second model tests color after site. Site and cytotype coincide. PCG64 seed 42 starts each test, with 99,999 shuffles per main rerun, 9,999 per subset, 999 per single omission and a plus-one correction. The source check reads worksheet XML independently and verifies 1,260 color-first results from within-group sums of squared distances. This analysis addresses the scent association only.

### Check a local table for similar profiles

Open the [orchid example](orchid.html) with PMID 42974505 or DOI 10.1002/ece3.74546. Download its measurement CSV. Use [the table checker](lab.html#table), load the file and expand **Find similar measurement profiles**. On other files, exclude identifiers, labels, totals and unrelated fields. Rows need identical zero positions and at least ten positive entries. The score is the population standard deviation of the natural log ratios. Multiplying a profile by a constant leaves this score unchanged.

The default threshold of 0.08 was chosen after inspecting the first sheet. All 20 reproduced pairs were found. Four further comparisons link later rows to one another, giving 24 pairs involving 36 distinct rows. The same rule found zero pairs in the 45 nonempty rows of Tuscany and Abruzzo and 95 rows of the quantitative sheet. These checks cannot estimate the error rate. Shared zeros, repeated measurements, normalization and rounding can all affect the results.

The export includes column and record positions, scores and counts. It omits raw measurements, group names and filenames. Record positions include a header as row 1. Use de-identified data and protect exports. Run `python3 tests/profile_ui.py orchid.xlsx` for the three-sheet regression check.

### Can we reproduce the software trend?

[Load the source list](lab.html#register) and expand **Which software appears in the screening summaries?** We compared [the X post](https://x.com/sergeilkp/status/2131430068329054713) with the [December snapshot](https://blacklight.science/posts/papers-report-rng-data/data/seeded_in_paper.csv). Python or NumPy appears in 1 of 57 summaries through 2022, then 2 of 27, 22 of 56, 92 of 140 and 168 of 220 through 2026. In 2026, MATLAB appears in 31 summaries, including two that also mention NumPy. Assigning both to Python leaves 29 MATLAB entries.

Excluding two notes where Blacklight explicitly regrets an error leaves 167 of 219 for 2026. Excluding all eight noted entries across all years leaves 166 of 218 for 2026. Only two summaries explicitly name seed 42. That count misses examples where a seed is mentioned in a figure or elsewhere. No estimate of software prevalence, AI involvement or intent follows from these selected summaries. Run `python3 tests/trend.py seeded_in_paper.csv` on the dated file.

### Which individual scent results are sensitive?

[![Compare the two tests for all five compounds](compounds.jpg)](orchid.html#chem)

The [Table 2 note on page 8](https://pmc.ncbi.nlm.nih.gov/articles/PMC13726758/pdf/#page=8) specifies a tie-corrected normal approximation, continuity correction and Benjamini–Hochberg adjustment across 105 measurements. The rerun agrees to all five printed q-values. After excluding 20 profiles, the combined association survives but no individual column clears q < 0.05 by that method. Three clear it with a different, exact test. All five mean differences retain their direction.

| Workbook column | Full q | 38 rows, published method | 38 rows, exact alternative |
|---|---:|---:|---:|
| I · 6-Methyl-5-hepten-2-one | 0.0105 | 0.0754 | 0.0397 |
| R · Linalool | 0.0105 | 0.0862 | 0.0697 |
| BI · Cinnamyl acetate | 0.0071 | 0.0558 | 0.0363 |
| DA · Nonadecanol | 0.0050 | 0.0558 | 0.0363 |
| DB · Heptacosane | 0.0078 | 0.0754 | 0.0578 |

The exact sensitivity test retains tied ranks and counts all equal-size assignments at least as far from the expected rank sum in either direction. Both methods assume exchangeable observations under the null. The row patterns raise doubts about this assumption in the full set. These descriptive reruns cannot determine the source of the observations or establish absence of a difference.

[Page 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC13726758/pdf/#page=7) reports fruit counts from 245 records and total garden emissions from 95. Both comparisons reproduce from separate sheets. The garden tests for two individual compounds report 28 plants per color, and we could not identify that subset. Rebuild with `python3 scripts/orchid_outcomes.py orchid.xlsx`. Independent JS tests check 210 U statistics, normal and exact probabilities and both adjustments.

### Are the five losses unusual for a smaller sample?

[Open the random comparison](orchid.html#control). We kept the same color and site counts as in the 38-row check by randomly omitting five records from each of four groups. Of 10,000 samples, 4,304 retained none of the five focal results at q < 0.05 by the paper’s method. For overall scent variation, 3,736 samples had color R² at least as high as 7.92% before rounding.

Every random sample in this run retained some matched records. This comparison cannot isolate sample size, determine the number of independent plants or supply an inferential p-value. Rebuild with `python3 scripts/orchid_reference.py orchid.xlsx`. The reference uses PCG64 seed 13579 and samples without replacement within each draw.

### Can the reported mean come from integer counts?

[Check the arithmetic](lab.html#counts). In [Nick Brown’s talk at 6:51](https://www.youtube.com/watch?v=BwB_-N1RImI&t=411s), a mean of 5.22 among 28 single integer observations cannot work. Five equally weighted items per person allow 731 ÷ 140, which rounds to 5.22. All 12 [fruit and flower summaries](https://pmc.ncbi.nlm.nih.gov/articles/PMC13726758/pdf/#page=7) in the worked example reproduce from the 245 records in the Fruit set worksheet. The groups overlap.

The [GRIM test](https://www1.psych.purdue.edu/~gfrancis/Classes/PSY392/BrownHeathers2016.pdf) motivates the mean check. With an SD entered, integer arithmetic also checks the sum of squares, parity and extrema. Rounding ties get a separate result. Passing these necessary conditions leaves open whether the raw records actually exist. Use only nonnegative integer counts or equal-weight means with a fixed item count and no intermediate rounding. Verify the examples with `python3 tests/granularity.py orchid.xlsx`.

### Check a paragraph against the printed statistics

[Paste a paragraph](lab.html#prose) or try four findings. [Lakens on p-value reporting](https://www.youtube.com/watch?v=OWd2zEwhI-4&t=1145s) prompted this check. The parser pairs adjacent t, z, F or chi-square statistics with p-values and optionally checks [partial eta squared](https://cran.stat.auckland.ac.nz/web/packages/effectsize/effectsize.pdf#page=38). A test without enough information stays out. A paragraph with no recognized test is unassessed.

Run `python3 scripts/prose.py DIRECTORY` on a folder of local JATS XML files from the project root. The script skips figures, tables and formulas, using a line per body paragraph. Our selected folders of 826, 194 and 340 files yielded 45, 1 and 1 statements in 4, 1 and 1 files respectively. A missing match says little about a paper’s reliability.

Three p-values and two of 30 effect sizes needed review, overlapping in one result. All four lines were checked against rendered PDF pages. No p-value discrepancy changed sides at 0.05.

- [Exercise study, page 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC11568217/pdf/#page=5) reports p = 0.38 in prose. The interaction gives 0.3604 holding fractional degrees of freedom fixed, consistent with [Table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11568217/pdf/#page=6). The condition effect with F(1,7) = 0.19 implies p near 0.676 and partial η² near 0.026. The printed values are 0.97 and 0.01. The intended inputs remain unresolved.
- [Page 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC11568217/pdf/#page=7) reports a different effect with partial η² of 0.53. The corresponding statistic implies about 0.52446, a small last-digit difference.
- [The age association on page 5](https://pmc.ncbi.nlm.nih.gov/articles/PMC11251823/pdf/#page=5) gives z = 2.10, yielding two-sided p near 0.03573. The printed 0.03 could reflect truncation.

Verify the original model, tail, transcription, rounding and adjustments before using an alert. The checker does not determine whether the statistic or the p-value is right.

### Can a bounded scale produce both numbers?

Try **0–10 example** in [the integer checker](lab.html#counts). [INSPECT-SR 4.8](https://inspect-sr.com/chapters/check_4_8.html) gives a 30-observation example with mean 9.93 and SD 0.18. A total of 298 works for the mean, yet even the least dispersed arrangement gives a sample SD near 0.254. Change the SD to 0.25 for a compatible illustration.

[Ian Hussey’s seminar](https://www.youtube.com/watch?v=eObt1vVTCI0&t=2235s) prompted the local bounds check. Within the displayed search limits, the checker considers sorted integer person totals and prunes branches whose remaining sum or sum of squares cannot fit. The illustrated distribution is one mathematical possibility. A resource limit leaves the result unresolved. We compared every pair on a grid of 2,542 rounded targets to exhaustive enumeration for four 1–5 scores under both SD conventions.

### Follow participants across analysis sets

[Compare the trial records](trials.html#enrollment). The [GRIFFIN registry](https://clinicaltrials.gov/study/NCT02874742?tab=results) explains the 224 enrollment entries. One person was randomized twice. The 223 starts include a [16-person safety run-in](https://pubmed.ncbi.nlm.nih.gov/33606004/). Of the 207 in the randomized comparison, 201 received treatment. The [article](https://pmc.ncbi.nlm.nih.gov/articles/PMC7441167/) evaluated 196 for the primary response.

The [January 10 protocol amendment, p. 99](https://cdn.clinicaltrials.gov/large-docs/42/NCT02874742/Prot_000.pdf#page=99) uses a one-sided 10% level for sample sizing. Primary completion is listed as January 25, 2019. The [February 27 analysis plan, pp. 22–23](https://cdn.clinicaltrials.gov/large-docs/42/NCT02874742/SAP_001.pdf#page=22) applies that level to the primary test. Both documents were uploaded in January 2020. Timing alone cannot establish when the investigators first saw results. The reported one-sided p of 0.068 meets the study rule, and the two-sided 95% odds ratio interval includes 1.

[Check the 11 exclusions](trials.html#response). The raw gap for 42/99 versus 31/97 is 10.47 points. Assigning extreme outcomes to the five and six outside those groups gives a range of 4.46 to 15.10 points. That cannot recover the stratified test or quantify sampling uncertainty.

In [PERSEUS](https://clinicaltrials.gov/study/NCT03710603?tab=results), the flow includes people still under follow-up in completed counts. Overall survival was marked unposted in this snapshot even though deaths were listed. The [paper](https://doi.org/10.1056/NEJMoa2312054) reports the same death counts. Rebuild the compact snapshots with `node scripts/flow.mjs FOLDER 2026-12-31` using the ClinicalTrials.gov API v2 study JSON files named by NCT ID. The online lookup checks each period and group separately. Missing counts remain unknown.

### Which patients contributed to this average?

[![Try four possible splits for 28 measurements](combined.jpg)](lab.html#combine)

[Combine two groups](lab.html#combine). [Ian Hussey’s demonstration](https://www.youtube.com/watch?v=eObt1vVTCI0&t=1583s) suggests comparing subgroup means with their total. One complication is that the sample size can change from row to row.

In [Angeletti et al., Table 1, PDF page 9](https://pmc.ncbi.nlm.nih.gov/articles/PMC13841283/pdf/#page=9), the 30 patients in each group would give a mean between 2.30 and 2.40 weekly exchanges under ordinary rounding. The displayed 2.2 falls outside that interval even allowing for its own rounding. But [Table 2, page 10](https://pmc.ncbi.nlm.nih.gov/articles/PMC13841283/pdf/#page=10) gives 28 for two models of weekly exchanges. If those same 28 observations informed the summary, **four splits work** with both the printed means and sample SDs. The groups could have 15 and 13, 16 and 12, 17 and 11, or 18 and 10 observations. For age, a model total of 53 allows only 27 and 26 under the same assumptions. The full 60 also fit the age summaries. The useful follow-up is to request the number measured in each group for each row. Model totals alone cannot supply that answer. This check leaves the review’s conclusions unchanged.

For two independent groups the [combined sample variance](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06) is the sum of within-group squared deviations plus n₁n₂/(n₁+n₂) times the squared difference in means, divided together by n₁+n₂−1. For each candidate split, we restrict subgroup means to values consistent with the rounded total before bounding their difference. Closed endpoints include possible rounding ties. All comparisons use integer arithmetic. Four fruit summaries from the orchid workbook and 1,500 simulated pairs with mixed decimal precision passed in both group orders for the simulations.

### Sixteen reports and a missing follow-up

[![Remove the Leon series and compare response estimates](remission.jpg)](remission.html)

[Pull any report](remission.html) from [Angeletti et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC13841283/). The 16 reports include 74 people with outcomes, 43 complete responses and 63 complete or partial responses. Figures 2 and 3 combine transformed proportions, so simple division gives different percentages. Removing Leon changes the estimates from 57.2% to 61.4% and from 77.3% to 81.7%. The reports have no control group and the review rates the evidence very low certainty.

* **Resolved denominator.** [Pedapati et al., page S213](https://www.amjtransplant.org/article/S1600-6135%2826%2900380-1/pdf#page=1) reported 12 treated and one lost to follow-up. The 11 in the plots make sense.
* **Open wording question.** That abstract reports a death among nonresponders that the authors describe as unrelated to treatment. [Page 11 of the review](https://pmc.ncbi.nlm.nih.gov/articles/PMC13841283/pdf/#page=11) reports no deaths. A narrower interpretation covering treatment-related deaths could reconcile the two statements. The abstract also uses a different remission definition. The review permits reclassification. Request the criteria used for each report and clarify which deaths were counted.
* **Counts with the same total.** [Table S2](https://pmc-oa-opendata.s3.amazonaws.com/PMC13841283.1/mmc1.pdf#page=4) gives one more complete response than Figure 2 for Angeletti and one fewer for Aleš Rigler. Keeping 11 observations for Pedapati and swapping only these counts changes the pooled complete response estimate to 56.2%. Neither version establishes how the authors classified each patient.
* **Which case reports came out?** [Figures S6 and S7](https://pmc-oa-opendata.s3.amazonaws.com/PMC13841283.1/mmc1.pdf#page=15) omit five single-person studies. Excluding all nine rows labeled case reports in Table S2 leaves seven series. Estimated complete and overall responses are 54% and 78%, compared with 55% and 78% when removing five.
* **Reproduction.** The inferred 0.5 correction for extreme counts matches all 32 displayed study weights. A quarter and a whole unit instead give overall estimates of 79.5% and 74.2%. [Figures S4 and S5](https://pmc-oa-opendata.s3.amazonaws.com/PMC13841283.1/mmc1.pdf#page=13) matched at 95 of 96 positions. The omitted Pedapati row for overall response gives 78.52% here, printed as 78%. The authors’ exact settings are unknown. The data in cases/angeletti.json give author, observations, complete and overall counts, Table S2 treated and complete counts and the two printed omission results. Run python3 tests/remission.py with SciPy, NumPy, Playwright and Chrome for 102 independent restricted likelihood checks and the interface test.

### Line up two landmarks and check another

[![Aligning a synthetic mirror pair with one test point displaced by five pixels](landmarks.jpg)](figures.html)

[Open the comparison](figures.html), choose **Align by matching landmarks**, and mark a point in A followed by its counterpart in B. Repeat with a distant point. The two pairs determine translation, uniform scale and rotation after optional reflection. Yellow rings mark the fitted points. Cyan points measure prediction error in B pixels without changing the fit. Use Show aligned A and Show aligned B to alternate at your own pace. Check the residuals at distinctive landmarks away from the fitted region, record neighboring controls and repeat with another reviewer. A low residual can reflect shared anatomy. Points selected after seeing an alignment are exploratory.

[An X follow-up](https://x.com/MetascienceObs/status/2137216313181585735) linked to [comments and an author response](https://pubpeer.com/publications/E2CC87826C8F7D3B30E4F060E1CF23). The [video](https://youtu.be/WCmFUwP_esY) compares thesis figures 2–5 and 2–9, while the thread also discusses a separate journal panel. An author distinguished representative images from earlier quantification. We have not independently verified both original sources or the numerical measurements in this example. No conclusion loses support based on the video alone.

### When a warning is missing from one index

[Open the bibliography checker](batch.html#concerns). Try the three identifiers under **When a warning is missing from one index**, then clear the 2026 checkbox. No match means no match in the selected sources.

A [public thread](https://x.com/MetascienceObs/status/2137166271602893182) led to [an expression of concern](https://pubmed.ncbi.nlm.nih.gov/42988908/) missing from the saved file. The [follow-up](https://x.com/MetascienceObs/status/2137179487762534475) also revised the poster’s own count of image issues. Those issue counts remain unverified. Another [paper](https://pubmed.ncbi.nlm.nih.gov/40019790/) illustrates why checking a second database matters. Its cached Europe PMC record showed a correction, while PubMed XML also linked a [concern](https://pubmed.ncbi.nlm.nih.gov/41719072/) and [retraction](https://pubmed.ncbi.nlm.nih.gov/42149676/).

The [Europe PMC query](https://europepmc.org/search?query=SRC%3AMED%20AND%20PUB_TYPE%3A%22Expression%20of%20Concern%22%20AND%20FIRST_PDATE%3A%5B2026-01-01%20TO%202026-12-31%5D) returned 1,036 notices on 31 December. Europe PMC and PubMed share metadata and may refresh at different times. Searches used the former’s first publication dates. Results label electronic and issue dates separately.

| Coverage | Links | Exact PMID pairs in the saved Retraction Watch index |
| --- | ---: | ---: |
| Concerns with reciprocal PubMed links | 1,107 | 20 |
| Concerns matched by editorial citation | 4 | 0 |
| Related retractions | 26 | 5 |
| Related corrections | 66 | 3 |

1,031 notices linked to 1,094 papers in both directions in PubMed. Europe PMC returned 1,102 of those pairs in both directions. Four additional notices identify the papers by [printed citation](https://www.mdpi.com/1422-0067/28/1/308) or DOI in the editorial text ([one](https://pubmed.ncbi.nlm.nih.gov/43102051/), [two](https://pubmed.ncbi.nlm.nih.gov/43102066/), [three](https://pubmed.ncbi.nlm.nih.gov/43023226/)). The final notice [updates another notice](https://pubmed.ncbi.nlm.nih.gov/43051516/). The checker links it separately. The 1,175 additional paper-to-notice pairs exclude that update and the 28 exact overlaps. These figures describe coverage of this specific query. Neither elapsed follow-up nor reporting is uniform.

To refresh into a new directory, run the following from the project root. The first command obtains public index records. The second checks their PubMed XML, including corrections to notices. Reuse the same cache without the online flag to repeat the calculations offline. Review changed records, editorial matches and any missing reverse links before replacing the saved dataset. The browser uses only the short file of identifiers and dates.

```sh
python3 scripts/concerns.py ./notice-cache --online > europe-check.json
python3 scripts/check_med.py ./notice-cache --online > combined-check.json
```

### A kidney study with ten citing records

[![Pull Yu in the kidney study tower](yu.jpg)](index.html?pmid=40019790)

[Open Yu](index.html?pmid=40019790). The [journal notice](https://pmc.ncbi.nlm.nih.gov/articles/PMC13441088/) identifies image issues and records an institutional finding. The tower asks what loses a cited source when the article comes out. Two of ten records are editorial notices. We checked four full texts and left four citing passages unresolved.

* [Kim, reference 58](https://pmc.ncbi.nlm.nih.gov/articles/PMC13421686/#Par42) invokes earlier kidney protection in a safety argument. The liver experiments are distinct. The paper was accepted May 11, 2026, before the May 18 retraction, then published July 30.
* [Du, reference 17](https://pmc.ncbi.nlm.nih.gov/articles/PMC12664904/#mco270508-sec-0080) attributes earlier validation in a kidney model to Yu. The authors report separate muscle measurements. Repeated mentions in the paper count once.
* [Xiong, references 33 and 34](https://pmc.ncbi.nlm.nih.gov/articles/PMC13023485/#sec2dot1-biomedicines-14-00621) retains a source for the Rac1 observation in [Caron et al.](https://pubmed.ncbi.nlm.nih.gov/15464724/). A [different Yu paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC12508475/#Par40) cites a separate liver study at reference 20 for the broader oxidative stress statement. Neither check validates other conclusions.

Only Kim and Du have blue claim blocks. The 2026 notice supplement now appears in the Explorer’s publication record and audit download. The supplemental links stay visible after refreshing Europe PMC.

### What did the plaque study support?

[![KETO-CTA in the 3D tower](keto.jpg)](index.html?pmid=40192608)

Pull [the follow-up paper](index.html?pmid=40192608) after reading its [retraction](https://pubmed.ncbi.nlm.nih.gov/42206798/). The [earlier study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11450898/#tbl1) compared groups at a single point in time. It cannot establish what predicted change over time.

* [Anagnostou, ref. 73](https://pmc.ncbi.nlm.nih.gov/articles/PMC12775015/#Par48) cites only that follow-up for the ApoB discussion point. The dietary comparison pools other trials.
* [Klement, ref. 43](https://pmc.ncbi.nlm.nih.gov/articles/PMC12085909/) cites it for a calcium score and plaque progression finding. The survey remains separate.
* [Koutnik, refs. 36–37](https://pmc.ncbi.nlm.nih.gov/articles/PMC12742286/#P15) warrants a closer read. In [Table 1](https://pmc.ncbi.nlm.nih.gov/articles/PMC12418260/#tbl1), 237 is a median and 253.7 is the mean. The earlier paper gives a mean of 272. This comparison mixes summaries. The case observation stays.
* [DiMattia, ref. 35](https://pmc.ncbi.nlm.nih.gov/articles/PMC13279352/pdf/#page=7) discusses the retraction. Its printed DOI points to the paper and article number 102607 to the [concern](https://pubmed.ncbi.nlm.nih.gov/41906601/). The [XML](https://pmc-oa-opendata.s3.amazonaws.com/PMC13279352.1/PMC13279352.1.xml) includes the retraction PMID. The records alone cannot identify who added each field.

[Check the three records](batch.html#locations). In the December 31 local sample of 1,614 articles, 5,399 of 137,156 references had an explicit article number with a DOI or PMID and no multiple identifiers of either type. One mapped to three distinct records within the 971 stored journal locators. This measures limited coverage. To repeat on your own JATS folders, use `python3 scripts/check_locations.py DIR [DIR ...]` from the repository root with lxml and Node installed. Eight of eleven KETO-CTA passages were checked. Three remain open. No clinical conclusions or intent follow from this check.
