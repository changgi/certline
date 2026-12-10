#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""index.html 의 한국어 문자열(data/_nodes.json)에 영어판을 짝지어 i18n.js 와 data/i18n-pairs.json 을 만든다.

번역은 노드 순서대로 목록으로 준다(원문을 다시 타이핑하지 않기 위해).

사용법: python3 _mk_i18n.py          (개수·누락 점검)
        python3 _mk_i18n.py --write  (파일 두 개를 쓴다)
"""
from __future__ import annotations

import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
RUNTIME = pathlib.Path("/workspace/_blgroup/tenderline/i18n.js")

TITLE_EN = "Certline — what does that copy prove?"
META_EN = {
    "og:locale": "en_US",
    "og:title": "What does that copy prove?",
    "og:description": "A copy is not a sheet of paper. Ground, legal basis, ten-day decision, fee, attestation, marking — row by row. Never sent.",
    "twitter:title": "Certline — what does that copy prove?",
    "twitter:description": "Four grounds under article 37, ten-day decision, extension notice, per-sheet fee, certified-true-copy wording, copy mark and review notice. Eight signals on an issuance register.",
    "og:image:alt": "Certline screen — eight signals on a records issuance register",
}

TR = [
    "Certline — what does that copy prove?",
    "Skip to the issuance register",
    "Certline home",
    "Records copy and attestation register",
    "Main sections",
    "Register",
    "Verdict",
    "By request",
    "To do",
    "Report",
    "Rules",
    "This copy,",
    "what does it prove?",
    "Whether the ground for reading a closed record is one of the four the Act allows, whether the applicant undertook to use it only for that purpose, whether a closed or partial release carries a legal basis and a stated redaction, whether the decision came within ten days of receipt and an extension was notified, whether the per-sheet price and the fee agree and were paid, whether a certified copy carries a statement that it matches the original and the name of the certifier, whether it is marked as a copy and names the institution that reproduced it, and whether review was explained. A copy is not a sheet of paper but a proof standing on these eight lines. This tool sets an issuance register against them and points, row by row, to what is blank or beyond. It stores and sends nothing.",
    "Try the sample",
    "Check my own register",
    "How it judges",
    "sample requests",
    "signals",
    "register fields",
    "sent",
    "Sample records issuance register, verdict summary",
    "Sample · 12 fictional requests",
    "12 rows · 32 fields",
    "23 findings",
    "Verdict mix — 4 sound · 2 access and basis · 2 decision and undertaking · 4 attestation, fee or identity",
    "Sound",
    "Access & basis",
    "Decision & undertaking",
    "Attestation, fee, identity",
    "Request",
    "Where the line was crossed",
    "Gasang urban planning minutes",
    "Closed without a basis",
    "No provision recorded",
    "Gasang land register",
    "15-day extension",
    "No notice, past ten days",
    "Gasang completion inspection",
    "No attestation",
    "No statement against the original",
    "Closed records",
    "No basis",
    "Over deadline",
    "01 — Register",
    "One line per request is enough",
    "A header line, then one line per request. Commas and tabs both work, and a table copied from Excel pastes straight in. Write the type as reading, copy, certified copy or attestation, and access as open, partial or closed. Give the ground as self, rights remedy, official duty or academic research, and for a closed record add the purpose undertaking and supporting evidence. Amounts are plain won figures; a quantity may read 12 pages or 5 sheets. The applicant's resident number is not needed in this register — a name and contact are enough. The register is read inside the browser only.",
    "Records issuance register",
    "Choose a register file",
    "Sample — a register that crossed the line",
    "Sample — a register that held the line",
    "Judge",
    "Clear",
    "Records issuance register",
    "Header example — case no, received, request type, applicant, affiliation, contact, ground, purpose, consent, evidence, record no, title, agency, year, quantity, access, access ground, redaction, decided, extension days, extension notice, issued, issue no, unit price, fee, paid, attestation, attester, marking, review notice, officer, note. Similar column names are recognised; missing ones are skipped.",
    "02 — Verdict",
    "Did this issuance hold the line?",
    "Each of the eight signals asks a different question. Case and identity: can the request be fixed by number and applicant? Ground and consent: for a closed record, is there a ground the Act allows, an undertaking to use it only for that purpose, and supporting evidence? Record identified: do the record number, title, agency and year point to one record? Access and basis: is there a legal basis and a stated redaction for anything restricted, and are records past thirty years opened as the rule requires? Decision and deadline: was it decided within ten days, extended by no more than ten, and notified? Fee: does it equal unit price × quantity and was it paid? Attestation and marking: are there an issue number and date, a statement against the original, a certifier and a copy mark? Register and record: is the review notice recorded with an officer? Each signal loses points in proportion to the applicable rows it catches.",
    "Register score",
    "High",
    "Medium",
    "Low",
    "Eight signals",
    "What was found",
    "Severity filter",
    "All",
    "03 — By request",
    "Which request to look at first",
    "One bar is one request, and its length is how much case, ground, record, access, decision, fee, attestation and record that row carries. A low row is a copy that cannot yet stand as proof. Starting with closed records that carry no basis and copies that carry no issue number leaves a list to decide again and a list to reissue.",
    "Row completeness",
    "90 and above",
    "75–90",
    "Below 75",
    "Request, decision, issue",
    "Issue filter",
    "Case & id",
    "Record",
    "Deadline & fee",
    "Issue & record",
    "Days",
    "Fee",
    "Issue no",
    "04 — To do",
    "Three things to change now",
    "Start with the signal that lost the most. Where a closed record has no basis, find the provision and record it; where the purpose undertaking is missing, take it before deciding. For a late decision, check the extension and the decision notice again; for a copy or certified copy without an issue number or attestation, compare it with the original now and record the certifier. After fixing, run the same register again and note how the score and the finding count moved.",
    "Check list",
    "05 — Report",
    "Put the conditions beside the numbers",
    "How many out of how many, and against which rules. The report does not judge the legality of an access decision or the responsibility of an officer; it lists what to look at again before the register becomes an audit file.",
    "Copy text",
    "Save Markdown",
    "Save TXT",
    "Save JSON",
    "Save CSV",
    "Print · PDF",
    "06 — Rules",
    "What is counted, and what is not",
    "Restricted access to closed records",
    "Article 37 of the Public Records Management Act narrows a request to read a closed record to four grounds: the person concerned or an authorised agent; a rights remedy where the fact cannot be established without that record; the official duty of a public institution; and non-profit academic research. Paragraph 2 forbids using the information for any purpose other than the one stated, and article 51 punishes that with up to three years' imprisonment or a fine of up to twenty million won. Article 73 of the Enforcement Decree requires the application to carry the applicant's name, affiliation and contact, the record and purpose, and an undertaking to use it only for that purpose, and allows the institution to ask for proof. This tool checks whether those four grounds, the undertaking and the evidence are in the register.",
    "The ten-day decision and its extension",
    "Article 73 of the Enforcement Decree requires the archives to decide and notify within ten days whether restricted access is possible, and allows a further ten days where an agency opinion or the records access review is needed, with notice to the applicant. A refusal can be taken to review within seven days, and the review decides within seven days. This tool counts the days from receipt to decision against ten plus any extension, checks whether an extension was notified, and whether review was explained.",
    "The marking of a copy or certified copy",
    "Article 35 classifies access record by record and page by page, and records closed are in principle opened thirty years after the year of production. The National Archives standard NAK/S 25:2015 requires a reproduction mark (a watermark in electronic form), the word copy and the name of the reproducing institution, proof that a copy for legal evidence was reproduced lawfully, the exclusion of personal information, and fees set on a legal basis. This tool checks the issue number and date, the statement against the original and the certifier, the copy mark, and unit price × quantity against the fee.",
    "A low score means “this issuance cannot yet stand as proof”. It is not a judgment on the legality of an access decision or on the responsibility of an officer, and does not replace a records access review, an information disclosure review or an audit. Where an ordinance or service rule sets a different fee, that value prevails. This page is not an audit or a staff appraisal.",
    "A static page that compares a records reading, copy, certified copy and attestation register against eight signals and points, row by row, to gaps in ground, legal basis, decision deadline, fee, attestation and marking. The register is neither stored nor sent anywhere.",
    "Footer links",
    "GitHub repository",
    "Guide",
    "MIT licence",
    "Made by",
    "© 2026 Song Chang-gi · MIT License · no personal data",
    "Version",
    "· zero external CDN · static page",
]


def main() -> int:
    nodes = json.loads((ROOT / "data" / "_nodes.json").read_text(encoding="utf-8"))
    if len(nodes) != len(TR):
        print(f"노드 {len(nodes)}개 · 번역 {len(TR)}개 — 개수가 다릅니다")
        for i, n in enumerate(nodes):
            if i >= len(TR) or (i < len(TR) and TR[i] == ""):
                print("  확인:", i, n[:60])
        return 1
    pairs = dict(zip(nodes, TR))
    if "--write" not in sys.argv:
        print(f"OK — {len(pairs)} 키")
        return 0

    (ROOT / "data/i18n-pairs.json").write_text(
        json.dumps({"title": TITLE_EN, "meta": META_EN, "dict": pairs}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    body = json.dumps(pairs, ensure_ascii=False, indent=0)
    runtime_src = RUNTIME.read_text(encoding="utf-8")
    tail = runtime_src.split('  var SITE_CSS = "";', 1)[1]
    head = """/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = """ + body + """;
  var RULES = [];
  var TITLE_EN = """ + json.dumps(TITLE_EN, ensure_ascii=False) + """;
  var META_EN = """ + json.dumps(META_EN, ensure_ascii=False) + """;
  var SITE_CSS = "";""" + tail
    (ROOT / "i18n.js").write_text(head, encoding="utf-8")
    print(f"wrote i18n.js ({len(pairs)} keys) and data/i18n-pairs.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
