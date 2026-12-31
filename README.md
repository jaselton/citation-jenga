# Citation Jenga

[Pull the block](https://jaselton.github.io/citation-jenga/)

An interactive 3D case study of a retraction and two generations of citations. Open index.html in a WebGL browser. The snapshot and simulation are embedded.

Citation Jenga   /   Case 01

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
