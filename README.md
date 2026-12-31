# Citation Jenga Explorer 2.0

What happens when a study gets pulled? **Pull the yellow block** to see which claims relied on it.

[![The yellow study slides out, followed by 17 blue claim blocks. The tower tips after the last pull.](preview.gif)](https://jaselton.github.io/citation-jenga/)

[Try it yourself](https://jaselton.github.io/citation-jenga/) · [Watch the 21-second video](https://jaselton.github.io/citation-jenga/finale.mp4) · [Explore two generations of citations](https://jaselton.github.io/citation-jenga/jiang.html)

In the [Jiang example](https://jaselton.github.io/citation-jenga/?pmid=26338273), 175 papers cited a retracted cancer study. We identified **17 claims** that lost a cited source. A paper can still hold up even if one of its claims loses support.

For the other 158 papers, we couldn’t verify a loss of support. That includes 52 papers where we couldn’t check the relevant passage. Use the arrows beside the claim number to read each example. [Open the Attal claim](https://jaselton.github.io/citation-jenga/?pmid=26338273&claim=31735560) or [try the Neale trial](https://jaselton.github.io/citation-jenga/?pmid=35026158).

Share tower copies a link using the paper identifier. Shuffle changes the layout, and the shared link preserves that layout. Restore rewinds the same arrangement. Use a URL-encoded DOI in `?doi=` or a PubMed ID in `?pmid=`. Share claim adds the citing paper’s PubMed ID for a selected Jiang claim. Links start before the pull and exclude user annotations, passage text and custom trial data. Live results may change. A shared identifier is public and can appear in browser history and hosting logs.

Open index.html in a current browser with WebGL. No server is required. Try Neale for a quantitative removal test, Jiang for a reviewed set of claim-level losses, or Facon for a live lookup. The saved Neale and Jiang views run locally. They are snapshots, so their record counts can differ from later searches. The separate two-generation Jiang map remains at https://jaselton.github.io/citation-jenga/jiang.html.

## Reading a pull

In the Jiang demonstration, yellow represents the source, blue represents the 17 reviewed claims and clear glass provides structural support. The order of removal and the final collapse are staged to illustrate the loss of support. The evidence panel records the actual review results. A blue block stands for the specific statement in that record losing support. Its removal is not an invalidation of the paper. Mint marks an estimate that can be recomputed. Amber is a passage candidate. Unassessed records do not count as verified losses. The geometry, order, timing and animation are illustrative.

## Live research workflow

1. Paste a DOI, doi.org URL, PMID or PubMed URL. Live retrieval sends identifiers to Europe PMC and NCBI, with OpenAlex and Crossref as fallbacks. The ledger shows the index and how many records are displayed. Europe PMC returns up to 240 citing records here. OpenAlex fallback returns up to 100. Some identifiers or citation links may be absent.
2. For PubMed-indexed sources the app tries three open citing papers first. Check open text processes six more per batch. With context filters the view to located passages or matches. Jiang has 123 with context and 52 without. Click a block or row and check the source article, bibliography, range and table context. XML matching can miss citations or produce false matches. An inaccessible paper stays unresolved.
3. Record a specific conclusion, locator and whether other evidence supplies the same premise. Mark dependent only if removal of the source leaves that statement without the support it needs. Keep standing if other support remains. Your decisions are personal annotations, not a validated assessment.
4. Pull the block or scrub the timeline. Save audit downloads the current source, displayed citations, passage matches, decisions, counts and estimates as JSON. Keep passage exports private. Changing the source or refreshing discards session edits.

## Recalculation

The built-in analysis uses Figure 3 of Cheema et al. (2022), https://doi.org/10.1016/j.heliyon.2022.e11290 (CC BY 4.0). Select a trial under Trial data. A trial removal is hypothetical. The same seven aggregate rows are used for each sensitivity test. The trial report's own conclusions do not change.

For another synthesis, use Add trial counts. Supply the selected trial in the FIRST row, then at least two others. No header. Each line has study label, events A, total A, events B, total B. Counts must be positive integers and events strictly below arm totals. Verify outcome, cohort independence, follow-up, comparator and study identity yourself. The app cannot infer these from a PMID. This model is unsuitable for hazard ratios, continuous outcomes, clustered trials, shared controls, zero-event arms and network meta-analysis.

The two-arm random-effects model uses log risk ratios and within-trial variances, Mantel–Haenszel centering for Q, a DerSimonian–Laird between-study variance estimate and normal 95% intervals. Report both analyses. A threshold crossing does not establish fraud or a treatment recommendation.


## Jiang case study



Jiang et al., Leukemia
https://pubmed.ncbi.nlm.nih.gov/26338273/
Retraction notice
https://pubmed.ncbi.nlm.nih.gov/39438590/

How to read the animation

The yellow block is the retracted source. Each broken blue block represents a statement for which the audit identified Jiang as the cited support. Losing that source does not establish that the statement is false, invalidate the paper or establish misconduct.

The saved citation snapshot contains 175 direct citing records. The audit located citation passages for 123. It identified 17 specific statements for this visualization. The 158 standing direct blocks include 52 without a located passage. Standing does not establish independence.

There are 4,740 distinct second-generation records. Of those, 1,056 cite at least one of the 17 papers. Their 1,233 paths overlap because several papers cite multiple sources. The other 3,684 have no indexed path through these 17 in the snapshot.

Light follows citation links. The animation places and times blocks for readability. Distance, height and speed do not measure scientific importance or the timing of discovery.

The context screen covered 907 paths across 772 later papers. It included keyword screening and selected passage reviews. A keyword miss can miss a paraphrase. The remaining 326 paths lack usable passages. Amber marks blocks with at least one such path.

For a second-generation block to fall, a later conclusion would have to require the specific claim attributed to Jiang. A related mechanism, shared topic or citation alone does not establish that. The screen established no such dependency. This is a provisional finding in a fixed dataset, not a complete full-text review or a live count.

[evidence.csv](evidence.csv) lists each selected statement, direct paper and path count. For a correction, identify the papers, exact passage, source locator and the conclusion that would change.


Follow-up audit

We checked 345 unique PubMed records representing the original 388 unresolved paths. 317 included abstracts. For the 343 papers with DOI metadata we also requested publisher and OpenAlex records. Retrieval attempts do not imply full-text access. We checked accessible copies, reference ranges, tables and available PDFs for the cited work and the exact premise. A reference number or abstract alone did not qualify.

We located 62 additional paths across 61 papers. The passages used different or broader statements, including trial results, general mechanisms and antibody targets. No new collapse was warranted. 326 paths across 284 papers remain unresolved. Some texts were inaccessible and others lacked a clear in-text attribution. The screening totals combine prior automated screening with targeted passage review. This is not a systematic review of every paper in full.

See follow-up.csv for the full set of decisions. Reference numbers refer to the reviewed version. Some public links lead to a publisher record where access to the underlying text may require a subscription.
