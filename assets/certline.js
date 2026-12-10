/*!
 * certline.js — 기록물 열람·사본·등본·인증 발급 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·classifyRow·rowVerdict 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다(2026-12-10 기준 현행).
 *  · 「공공기록물 관리에 관한 법률」(법률 제21066호) 제35조는 기록물의 공개 여부를 건단위·쪽단위로
 *    분류하고 비공개 기록물은 생산연도 종료 후 30년이 지나면 모두 공개하는 것을 원칙으로 한다.
 *  · 같은 법 제37조는 비공개 기록물의 제한적 열람 사유를 네 가지로 정한다 — ① 본인 또는 위임받은
 *    대리인의 청구 ② 권리구제 등으로 해당 기록물이 아니면 확인이 불가능한 경우 ③ 공공기관의
 *    직무수행상 필요 ④ 학술연구 등 비영리 목적. 제37조제2항은 열람한 자가 열람신청서에 적은 목적
 *    외의 용도로 그 정보를 사용할 수 없도록 하고, 제51조는 이를 위반한 자를 3년 이하 징역 또는
 *    2천만원 이하 벌금에 처한다.
 *  · 같은 법 시행령 제72조는 공개 여부를 건단위·쪽단위로 구분하고 비공개 사유를 함께 제출하도록
 *    하며, 제73조는 열람신청서에 청구인의 이름·주민등록번호·소속·주소·연락처, 대상 기록물과 청구
 *    목적, 목적 내 사용에 대한 동의를 적도록 하고, 청구 목적을 증명할 자료를 요청할 수 있으며,
 *    영구기록물관리기관이 10일 이내에 결정해 통지하고(생산기관 의견조회·기록물공개심의회 심의 시
 *    10일 범위에서 연장) 불복 시 7일 이내 재심의를 요청해 7일 이내 재결정하도록 한다.
 *  · 같은 법 제38조는 기록물공개심의회를 두고 비공개 기간 연장 등 공개 여부를 심의하게 한다.
 *  · 국가기록원 공공표준 NAK/S 25:2015(공공기록물 서비스 표준)은 사본 제공 시 복제물 확인표시
 *    (전자형태는 워터마킹)를 하고 사본임과 복제한 기관명을 표기하며, 법적 증빙용 사본은 적법한
 *    절차로 복제되었음을 증명하고, 개인정보가 포함된 경우 해당 정보를 제외해 제공하며, 수수료는
 *    해당 법률에 근거해 책정하도록 한다.
 *
 * 이 도구는 대장에 적힌 글자와 수치만 센다. 공개 여부의 적법성이나 담당자의 책임을 판정하지 않으며,
 * 기록물공개심의회 심의·정보공개 심사·감사를 대신하지 않는다. 청구인의 주민등록번호는 이 대장에
 * 필요하지 않으며, 도구는 어떤 값도 저장·전송하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const REF_YEAR = 2026;

export const AXES = [
  { key: "case", ko: "접수·식별", en: "Case & identity", max: 12 },
  { key: "ground", ko: "청구 사유·동의", en: "Ground & consent", max: 14 },
  { key: "target", ko: "대상 특정", en: "Record identified", max: 12 },
  { key: "open", ko: "공개 여부·근거", en: "Access & ground", max: 16 },
  { key: "decide", ko: "결정·기한", en: "Decision & deadline", max: 12 },
  { key: "fee", ko: "수수료", en: "Fee", max: 10 },
  { key: "attest", ko: "인증·표시", en: "Attestation & marking", max: 14 },
  { key: "ledger", ko: "대장·기록", en: "Register & record", max: 10 },
];

const COLS = {
  no: ["접수번호", "청구번호", "신청번호", "case no", "case number", "request no", "no", "id"],
  received: ["접수일", "접수일자", "신청일", "received", "received on", "requested"],
  type: ["청구유형", "발급유형", "신청유형", "request type", "type", "service"],
  applicant: ["청구인", "신청인", "applicant", "requester", "name"],
  affiliation: ["소속", "직위", "affiliation", "organisation", "organization"],
  contact: ["연락처", "전화", "이메일", "contact", "phone", "email"],
  ground: ["청구사유", "열람사유", "사유", "ground", "reason", "basis"],
  purpose: ["청구목적", "목적", "purpose", "use"],
  consent: ["목적외사용동의", "목적외사용", "동의", "consent", "undertaking"],
  evidence: ["증명자료", "목적증명", "증빙", "evidence", "proof", "supporting document"],
  recordNo: ["기록물번호", "관리번호", "등록번호", "record no", "record number", "reference no"],
  title: ["건명", "기록물명", "제목", "title", "record title"],
  agency: ["생산기관", "생산자", "agency", "producing agency", "creator"],
  year: ["생산연도", "생산년도", "year", "production year"],
  qty: ["수량", "매수", "쪽수", "quantity", "pages", "sheets", "qty"],
  open: ["공개구분", "공개여부", "공개", "access", "openness", "classification"],
  openGround: ["비공개근거", "공개근거", "근거조항", "access ground", "exemption", "legal basis"],
  redact: ["제외범위", "부분공개범위", "삭제범위", "redaction", "excluded parts"],
  decided: ["결정일", "처리일", "decided", "decision date", "processed"],
  extension: ["연장일수", "연장", "extension", "extended days", "extension days"],
  notified: ["연장통지", "연장안내", "extension notice", "notified"],
  issued: ["발급일", "교부일", "issued", "issued on"],
  issueNo: ["발급번호", "교부번호", "issue no", "issue number", "certificate no"],
  unit: ["단가", "장당단가", "unit price", "rate per sheet"],
  fee: ["수수료", "요금", "fee", "charge"],
  paid: ["납부", "수납", "paid", "payment"],
  attest: ["인증문구", "인증", "원본대조", "attestation", "certification", "certified true copy"],
  attester: ["인증자", "확인자", "attester", "certifying officer"],
  mark: ["사본표시", "복제표시", "표시", "marking", "copy mark", "watermark"],
  review: ["재심의안내", "불복안내", "이의안내", "review notice", "appeal notice"],
  staff: ["담당자", "처리자", "staff", "officer", "handler"],
  note: ["비고", "메모", "반려사유", "note", "remark", "rejection"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%&]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.title === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseMoney(raw) {
  const s = norm(raw).replace(/,/g, "").replace(/원$/, "");
  if (!s || NONE.test(low(s))) return null;
  const units = { "억": 1e8, "천만": 1e7, "백만": 1e6, "만": 1e4, "천": 1e3 };
  const re = /(\d+(?:\.\d+)?)\s*(억|천만|백만|만|천)?/g;
  let total = 0;
  let found = false;
  let m;
  while ((m = re.exec(s)) !== null) {
    const n = Number(m[1]);
    const u = m[2];
    if (u) { total += n * units[u]; found = true; }
    else if (!found && total === 0) total = n;
    else if (n) total += n;
  }
  if (!Number.isFinite(total) || (total === 0 && !/0/.test(s))) return null;
  return total;
}

/* 수량 — 12쪽 · 3건 · 5매 · 10장. */
export function parseQty(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/\d+/);
  return m ? Number(m[0]) : null;
}

/* 생산연도 — 1998 · 1998년 · 1998-01-01. */
export function parseYear(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(1[89]\d{2}|20\d{2})/);
  return m ? Number(m[1]) : null;
}

/* 날짜 — 2026-12-01 · 2026.12.1 · 2026/12/01 · 2026년 12월 1일. */
export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/(\d{4})\D{1,4}(\d{1,2})\D{1,4}(\d{1,2})/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return Date.UTC(y, mo - 1, d);
}

export function dayDiff(fromRaw, toRaw) {
  const a = parseDate(fromRaw);
  const b = parseDate(toRaw);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

/* 청구유형 — 열람·사본·등본·인증. */
export function parseType(raw) {
  const k = low(raw);
  if (!k || NONE.test(low(raw))) return "none";
  if (/(등본|certified\s+copy|exemplified|true\s+copy)/.test(k)) return "certified";
  if (/(인증|attest|certif|authentication|증명서)/.test(k)) return "attest";
  if (/(사본|복사|copy|reproduc|duplicate)/.test(k)) return "copy";
  if (/(열람|조회|read|inspect|viewing|access\s+to)/.test(k)) return "read";
  return "unknown";
}

/* 청구 사유 — 법 제37조제1항의 네 가지. */
export function parseGround(raw) {
  const k = low(raw);
  if (!k || NONE.test(low(raw))) return "none";
  if (/(학술|연구|비영리|academic|research|scholar|non-?profit)/.test(k)) return "4";
  if (/(직무|업무상|공무|duty|official\s+business|job)/.test(k)) return "3";
  if (/(권리|구제|소송|분쟁|rights?|remedy|litigation|claim)/.test(k)) return "2";
  if (/(본인|당사자|상속|위임|대리|self|in\s+person|personal|heir|agent)/.test(k)) return "1";
  return "unknown";
}

/* 공개구분 — 공개·부분공개·비공개. */
export function parseOpen(raw) {
  const k = low(raw);
  if (!k || NONE.test(low(raw))) return "none";
  if (/(부분|일부|partial|redact)/.test(k)) return "partial";
  if (/(비공개|비밀|미공개|제한|closed|not\s+public|restricted|exempt|sealed)/.test(k)) return "closed";
  if (/(공개|open|public|released)/.test(k)) return "open";
  return "unknown";
}

/* 예/아니오 — 동의·통지·납부·표시·안내. */
const NOFLAG = /(없|미비|미조치|미확인|미실시|미이행|미공개|미통지|미납|미표시|미안내|미기재|아니|안\s*됨|거부|반려|^no\b|^none\b|^not\b|false|pending|missing|mismatch|without|not\s+(done|yet|given|sent|paid|marked|notified|required|attached|provided))/i;
const YESFLAG = /(있|완료|조치|이행|공개|동의|통지|안내|납부|표시|확인|첨부|^예$|^yes\b|true|done|complete|given|sent|paid|marked|notified|attached|provided|agreed|consented|watermark|mark|review\s+notice|notice\s+given)/i;

export function parseFlag(raw) {
  const s = norm(raw);
  if (!s || /^[—\-–]$/.test(s)) return "none";
  if (NOFLAG.test(s)) return "no";
  if (/(일부|부분|진행|partial|in\s*progress)/i.test(s)) return "partial";
  if (YESFLAG.test(s)) return "yes";
  return "unknown";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

const round1 = (v) => Math.round(v * 10) / 10;

/* 기대 수수료 — 단가 × 수량. */
export function feeExpected(unit, qty) {
  if (unit === null || qty === null || qty <= 0) return null;
  return unit * qty;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, ledger = null, refYear = REF_YEAR) {
  const type = parseType(row.typeRaw);
  const ground = parseGround(row.groundRaw);
  const open = parseOpen(row.openRaw);
  const qty = parseQty(row.qtyRaw);
  const unit = parseMoney(row.unitRaw);
  const fee = parseMoney(row.feeRaw);
  const expected = feeExpected(unit, qty);
  const year = parseYear(row.yearRaw);
  const age = year === null ? null : refYear - year;
  const extension = parseQty(row.extensionRaw) || 0;
  const days = dayDiff(row.receivedRaw, row.decidedRaw);
  const issueDelay = dayDiff(row.decidedRaw, row.issuedRaw);
  const issued = ["copy", "certified", "attest"].includes(type) || hasText(row.issueNoRaw);
  const certify = ["certified", "attest"].includes(type);
  const no = norm(row.noRaw).toUpperCase();
  return {
    type, ground, open, qty, unit, fee, expected, year, age, extension, days, issueDelay, issued, certify,
    consent: parseFlag(row.consentRaw),
    notified: parseFlag(row.notifiedRaw),
    paid: parseFlag(row.paidRaw),
    mark: parseFlag(row.markRaw),
    review: parseFlag(row.reviewRaw),
    hasNo: hasText(row.noRaw),
    hasReceived: parseDate(row.receivedRaw) !== null,
    hasType: type !== "none" && type !== "unknown",
    hasApplicant: hasText(row.applicantRaw),
    hasContact: hasText(row.contactRaw),
    hasGround: ground !== "none" && ground !== "unknown",
    hasPurpose: hasText(row.purposeRaw),
    hasEvidence: hasText(row.evidenceRaw),
    hasRecordNo: hasText(row.recordNoRaw),
    hasTitle: hasText(row.titleRaw),
    hasAgency: hasText(row.agencyRaw),
    hasYear: year !== null,
    hasQty: qty !== null && qty > 0,
    hasOpen: open !== "none" && open !== "unknown",
    hasOpenGround: hasText(row.openGroundRaw),
    hasRedact: hasText(row.redactRaw),
    hasDecided: parseDate(row.decidedRaw) !== null,
    hasIssued: parseDate(row.issuedRaw) !== null,
    hasIssueNo: hasText(row.issueNoRaw),
    hasUnit: unit !== null,
    hasFee: fee !== null,
    hasAttest: hasText(row.attestRaw),
    hasAttester: hasText(row.attesterRaw),
    hasStaff: hasText(row.staffRaw),
    restricted: open === "closed" || open === "partial",
    aged: age !== null && age > 30,
    late: days !== null && days > 10 + extension,
    extOver: extension > 10,
    noticeMissing: extension > 0 && parseFlag(row.notifiedRaw) !== "yes",
    feeOver: expected !== null && fee !== null && fee > expected,
    feeShort: expected !== null && fee !== null && fee < expected,
    unpaid: fee !== null && parseFlag(row.paidRaw) !== "yes",
    issueBeforeDecision: issueDelay !== null && issueDelay < 0,
    dupNo: !!no && !!ledger && ledger.get(no) > 1,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

/* 어느 신호가 이 행에 적용되는가 — 대상이 아닌 신호로 행을 벌하지 않는다. */
export function applicable(row, c) {
  return {
    case: true,
    ground: c.restricted || c.hasGround,
    target: true,
    open: true,
    decide: true,
    fee: c.issued || c.hasFee || c.hasUnit,
    attest: c.issued,
    ledger: true,
  };
}

export function analyze(text, refDate = RULE_DATE, refYear = REF_YEAR) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applies = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, noCount, refYear);
    const ap = applicable(r, c);
    for (const k of Object.keys(ap)) if (ap[k]) applies[k]++;

    /* 1 — 접수·식별 */
    if (!c.hasNo) { flag("case", r.i); add("no_missing", "high", r.i, { sample: r.titleRaw || `#${r.i}` }); }
    if (!c.hasReceived) { flag("case", r.i); add("received_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasType) { flag("case", r.i); add("type_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasApplicant) { flag("case", r.i); add("applicant_missing", "high", r.i, { sample: r.noRaw }); }
    if (!c.hasContact) { flag("case", r.i); add("contact_missing", "med", r.i, { sample: r.applicantRaw }); }
    if (c.dupNo) { flag("case", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 청구 사유·동의 */
    if (ap.ground) {
      if (!c.hasPurpose) { flag("ground", r.i); add("purpose_missing", "med", r.i, { sample: r.noRaw }); }
      if (c.restricted) {
        if (!c.hasGround) { flag("ground", r.i); add("ground_missing", "high", r.i, { sample: r.titleRaw }); }
        else if (c.ground === "unknown") { flag("ground", r.i); add("ground_unclear", "med", r.i, { sample: r.groundRaw }); }
        if (c.consent !== "yes") { flag("ground", r.i); add("consent_missing", "high", r.i, { sample: r.noRaw }); }
        if (!c.hasEvidence) { flag("ground", r.i); add("evidence_missing", "med", r.i, { sample: r.noRaw }); }
      }
    }

    /* 3 — 대상 특정 */
    if (!c.hasRecordNo) { flag("target", r.i); add("record_missing", "high", r.i, { sample: r.titleRaw }); }
    if (!c.hasTitle) { flag("target", r.i); add("title_missing", "high", r.i, { sample: r.recordNoRaw }); }
    if (!c.hasAgency) { flag("target", r.i); add("agency_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasYear) { flag("target", r.i); add("year_missing", "med", r.i, { sample: r.titleRaw }); }
    if (!c.hasQty) { flag("target", r.i); add("qty_missing", "med", r.i, { sample: r.titleRaw }); }

    /* 4 — 공개 여부·근거 */
    if (!c.hasOpen) { flag("open", r.i); add("open_missing", "high", r.i, { sample: r.titleRaw }); }
    else if (c.restricted && !c.hasOpenGround) { flag("open", r.i); add("open_ground_missing", "high", r.i, { sample: r.titleRaw }); }
    if (c.open === "partial" && !c.hasRedact) { flag("open", r.i); add("redact_missing", "med", r.i, { sample: r.titleRaw }); }
    if (c.aged && c.open !== "open" && !c.hasOpenGround) { flag("open", r.i); add("aged_sealed", "high", r.i, { sample: r.titleRaw, age: c.age }); }

    /* 5 — 결정·기한 */
    if (!c.hasDecided) { flag("decide", r.i); add("decide_missing", "high", r.i, { sample: r.noRaw }); }
    else if (c.late) { flag("decide", r.i); add("decide_late", "high", r.i, { sample: r.noRaw, days: c.days, limit: 10 + c.extension }); }
    if (c.extOver) { flag("decide", r.i); add("ext_over", "med", r.i, { sample: r.noRaw, days: c.extension }); }
    if (c.noticeMissing) { flag("decide", r.i); add("notice_missing", "med", r.i, { sample: r.noRaw }); }

    /* 6 — 수수료 */
    if (ap.fee) {
      if (!c.hasUnit) { flag("fee", r.i); add("unit_missing", "med", r.i, { sample: r.noRaw }); }
      if (!c.hasFee) { flag("fee", r.i); add("fee_missing", "med", r.i, { sample: r.noRaw }); }
      else if (c.feeOver) { flag("fee", r.i); add("fee_over", "high", r.i, { sample: r.noRaw, fee: c.fee, expected: c.expected }); }
      else if (c.feeShort && !hasText(r.noteRaw)) { flag("fee", r.i); add("waiver_missing", "low", r.i, { sample: r.noRaw, fee: c.fee, expected: c.expected }); }
      if (c.unpaid) { flag("fee", r.i); add("unpaid", "med", r.i, { sample: r.noRaw, fee: c.fee }); }
    }

    /* 7 — 인증·표시 */
    if (ap.attest) {
      if (!c.hasIssued) { flag("attest", r.i); add("issue_date_missing", "high", r.i, { sample: r.noRaw }); }
      if (!c.hasIssueNo) { flag("attest", r.i); add("issue_no_missing", "high", r.i, { sample: r.noRaw }); }
      if (c.mark !== "yes") { flag("attest", r.i); add("mark_missing", "med", r.i, { sample: r.noRaw }); }
      if (c.certify && !c.hasAttest) { flag("attest", r.i); add("attest_missing", "high", r.i, { sample: r.noRaw }); }
      if (c.certify && !c.hasAttester) { flag("attest", r.i); add("attester_missing", "med", r.i, { sample: r.noRaw }); }
      if (c.issueBeforeDecision) { flag("attest", r.i); add("issue_before_decision", "high", r.i, { sample: r.noRaw }); }
    }

    /* 8 — 대장·기록 */
    if (c.restricted && c.review !== "yes") { flag("ledger", r.i); add("review_missing", "med", r.i, { sample: r.noRaw }); }
    if (!c.hasStaff) { flag("ledger", r.i); add("staff_missing", "low", r.i, { sample: r.noRaw }); }
    if (!hasText(r.noteRaw) && (c.consent !== "yes" || c.mark !== "yes")) { flag("ledger", r.i); add("note_missing", "low", r.i, { sample: r.noRaw }); }
  }

  /* 축 점수 — 그 신호가 적용되는 행 가운데 걸린 행의 비율만큼 잃는다. */
  const axes = {};
  for (const a of AXES) {
    const denom = applies[a.key];
    const ratio = denom > 0 ? Math.min(1, flags[a.key].size / denom) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, noCount, refYear);
    const ap = applicable(r, c);
    let tank = 0;
    const l = (v) => { tank += v; };
    if (!c.hasNo) l(7);
    if (!c.hasReceived) l(4);
    if (!c.hasType) l(4);
    if (!c.hasApplicant) l(5);
    if (!c.hasContact) l(2);
    if (c.dupNo) l(4);
    if (ap.ground) {
      if (!c.hasPurpose) l(2);
      if (c.restricted) {
        if (!c.hasGround) l(6);
        else if (c.ground === "unknown") l(3);
        if (c.consent !== "yes") l(6);
        if (!c.hasEvidence) l(3);
      }
    }
    if (!c.hasRecordNo) l(6);
    if (!c.hasTitle) l(5);
    if (!c.hasAgency) l(2);
    if (!c.hasYear) l(2);
    if (!c.hasQty) l(2);
    if (!c.hasOpen) l(5);
    else if (c.restricted && !c.hasOpenGround) l(6);
    if (c.open === "partial" && !c.hasRedact) l(3);
    if (c.aged && c.open !== "open" && !c.hasOpenGround) l(4);
    if (!c.hasDecided) l(5);
    else if (c.late) l(6);
    if (c.extOver) l(3);
    if (c.noticeMissing) l(3);
    if (ap.fee) {
      if (!c.hasUnit) l(2);
      if (!c.hasFee) l(3);
      else if (c.feeOver) l(5);
      else if (c.feeShort && !hasText(r.noteRaw)) l(2);
      if (c.unpaid) l(2);
    }
    if (ap.attest) {
      if (!c.hasIssued) l(5);
      if (!c.hasIssueNo) l(5);
      if (c.mark !== "yes") l(4);
      if (c.certify && !c.hasAttest) l(5);
      if (c.certify && !c.hasAttester) l(2);
      if (c.issueBeforeDecision) l(4);
    }
    if (c.restricted && c.review !== "yes") l(3);
    if (!c.hasStaff) l(2);
    rowScore.push({
      i: r.i,
      title: r.titleRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - tank)),
      days: c.days,
      fee: c.fee,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const blockedRows = rows.filter((r) => {
    const c = classifyRow(r, noCount, refYear);
    return (c.restricted && !c.hasOpenGround) || (c.restricted && c.consent !== "yes") || c.late || (c.issued && !c.hasIssueNo);
  }).length;

  const stats = {
    rows: rows.length,
    cases: noCount.size || rows.length,
    blocked: blockedRows,
    restricted: rows.filter((r) => classifyRow(r, noCount, refYear).restricted).length,
    noGround: rows.filter((r) => { const c = classifyRow(r, noCount, refYear); return c.restricted && !c.hasOpenGround; }).length,
    noConsent: rows.filter((r) => { const c = classifyRow(r, noCount, refYear); return c.restricted && c.consent !== "yes"; }).length,
    late: rows.filter((r) => classifyRow(r, noCount, refYear).late).length,
    certified: rows.filter((r) => classifyRow(r, noCount, refYear).certify).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    avgDays: round1(rows.reduce((s, r) => { const d = classifyRow(r, noCount, refYear).days; return s + (d === null ? 0 : d); }, 0) / Math.max(1, rows.length)),
    feeTotal: rowScore.reduce((s, x) => s + (x.fee || 0), 0),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blockedRows > 0), axes, findings,
    rows, rowScore, stats, ruleDate: refDate, version: VERSION,
  };
}

const band = (c) => {
  if (!c.hasNo || !c.hasType || !c.hasApplicant) return "identity";
  if (c.dupNo) return "identity";
  if (!c.hasRecordNo || !c.hasTitle) return "target";
  if (c.restricted && !c.hasGround) return "ground";
  if (c.restricted && c.consent !== "yes") return "consent";
  if (!c.hasOpen) return "open";
  if (c.restricted && !c.hasOpenGround) return "open";
  if (!c.hasDecided) return "decide";
  if (c.late) return "decide";
  if (c.issued && !c.hasIssueNo) return "attest";
  if (c.certify && (!c.hasAttest || !c.hasAttester)) return "attest";
  if (c.feeOver) return "fee";
  if (c.issued && c.mark !== "yes") return "attest";
  if (c.restricted && c.review !== "yes") return "record";
  return "clear";
};

export function rowVerdict(row, ledger = null) {
  const c = classifyRow(row, ledger);
  return band(c);
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Case no", "Received", "Request type", "Applicant", "Affiliation", "Contact", "Ground", "Purpose", "Consent", "Evidence", "Record no", "Title", "Agency", "Year", "Quantity", "Access", "Access ground", "Redaction", "Decided", "Extension days", "Extension notice", "Issued", "Issue no", "Unit price", "Fee", "Paid", "Attestation", "Attester", "Marking", "Review notice", "Officer", "Note", "Verdict", "Days taken", "Row score"]
    : ["행", "접수번호", "접수일", "청구유형", "청구인", "소속", "연락처", "청구사유", "청구목적", "목적외사용동의", "증명자료", "기록물번호", "건명", "생산기관", "생산연도", "수량", "공개구분", "비공개근거", "제외범위", "결정일", "연장일수", "연장통지", "발급일", "발급번호", "단가", "수수료", "납부", "인증문구", "인증자", "사본표시", "재심의안내", "담당자", "비고", "판정", "처리일수", "행 점수"];
  const vmap = en
    ? { identity: "case missing", target: "record not identified", ground: "no ground for access", consent: "no purpose consent", open: "access or ground", decide: "decision or deadline", attest: "attestation or marking", fee: "fee", record: "record missing", clear: "clear" }
    : { identity: "접수·식별 없음", target: "대상 미특정", ground: "청구 사유 없음", consent: "목적 외 사용 동의 없음", open: "공개 여부·근거", decide: "결정·기한 문제", attest: "인증·표시 미비", fee: "수수료 문제", record: "기록 미비", clear: "정상" };
  const counts = new Map();
  for (const row of r.rows) {
    const k = norm(row.noRaw).toUpperCase();
    if (k) counts.set(k, (counts.get(k) || 0) + 1);
  }
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0, days: null };
    const cells = [
      String(row.i), row.noRaw, row.receivedRaw, row.typeRaw, row.applicantRaw, row.affiliationRaw,
      row.contactRaw, row.groundRaw, row.purposeRaw, row.consentRaw, row.evidenceRaw, row.recordNoRaw,
      row.titleRaw, row.agencyRaw, row.yearRaw, row.qtyRaw, row.openRaw, row.openGroundRaw,
      row.redactRaw, row.decidedRaw, row.extensionRaw, row.notifiedRaw, row.issuedRaw, row.issueNoRaw,
      row.unitRaw, row.feeRaw, row.paidRaw, row.attestRaw, row.attesterRaw, row.markRaw,
      row.reviewRaw, row.staffRaw, row.noteRaw,
      vmap[rowVerdict(row, counts)] || "", rs.days === null ? "" : String(rs.days), rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
