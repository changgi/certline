/*!
 * app.js — Certline 화면. 셈은 certline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict } from "./certline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};
const won = (v) => (v === null || v === undefined ? "—" : NF.format(v));

const T = {
  ko: {
    ready: (s) => `청구 ${NF.format(s.stats.rows)}건 · 비공개 ${NF.format(s.stats.restricted)} · 근거 없음 ${NF.format(s.stats.noGround)} · 기한 초과 ${NF.format(s.stats.late)} · 기준 ${s.ruleDate}`,
    empty: "기록물 발급 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 접수번호(또는 건명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 결정 통지와 발급 대장의 확정입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `접수번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 결정 통지·발급대장·감사 자료에서 이 청구를 가리킬 수 없습니다. 접수번호를 부여하세요.` },
      received_missing: { title: (d) => `접수일이 없는 행 ${NF.format(d.n)}건`, text: () => `접수일이 없으면 10일의 결정 기한을 셀 수 없습니다.` },
      type_missing: { title: (d) => `청구유형이 없는 행 ${NF.format(d.n)}건`, text: () => `열람·사본·등본·인증 가운데 무엇인지 없으면 인증과 표시의 요건을 정할 수 없습니다.` },
      applicant_missing: { title: (d) => `청구인이 없는 행 ${NF.format(d.n)}건`, text: () => `누가 청구했는지 없으면 본인·대리인 여부와 결정 통지 대상을 알 수 없습니다.` },
      contact_missing: { title: (d) => `연락처가 없는 행 ${NF.format(d.n)}건`, text: () => `결정을 통지할 연락처가 없습니다. 전화나 전자우편을 적으세요.` },
      dup_no: { title: (d) => `같은 접수번호가 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 번호가 여러 행에 있습니다. 재접수나 보완 청구인지 확인하세요.` },
      purpose_missing: { title: (d) => `청구목적이 없는 행 ${NF.format(d.n)}건`, text: () => `목적이 없으면 목적 외 사용인지 판단할 수 없고, 제37조의 사유도 확인할 수 없습니다.` },
      ground_missing: { title: (d) => `비공개 기록물의 청구 사유가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 비공개인데 제37조제1항의 네 가지 사유 가운데 무엇인지 적혀 있지 않습니다.` },
      ground_unclear: { title: (d) => `청구 사유가 네 가지에 해당하지 않는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 본인·권리구제·직무수행·학술연구 어디에도 해당하지 않습니다. 사유를 다시 적으세요.` },
      consent_missing: { title: (d) => `목적 외 사용에 동의하지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 목적 내 사용 동의가 없습니다. 동의 없이 비공개 기록물을 넘기면 목적 외 사용이 됩니다.` },
      evidence_missing: { title: (d) => `목적을 증명할 자료가 없는 행 ${NF.format(d.n)}건`, text: () => `기관은 청구 목적을 증명할 자료를 요청할 수 있습니다. 신분증·소장·위임장 같은 자료를 적으세요.` },
      record_missing: { title: (d) => `기록물번호가 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? `“${d.sample}” — ` : ""}어떤 기록물인지 번호로 가리킬 수 없습니다. 관리번호나 등록번호를 적으세요.` },
      title_missing: { title: (d) => `건명이 없는 행 ${NF.format(d.n)}건`, text: () => `기록물의 제목이 없으면 결정 통지에 무엇을 냈는지 남지 않습니다.` },
      agency_missing: { title: (d) => `생산기관이 없는 행 ${NF.format(d.n)}건`, text: () => `생산기관이 없으면 비공개 여부를 의견조회할 곳도, 출처를 밝힐 곳도 없습니다.` },
      year_missing: { title: (d) => `생산연도가 없는 행 ${NF.format(d.n)}건`, text: () => `생산연도가 없으면 30년 공개 원칙을 적용할 수 없습니다.` },
      qty_missing: { title: (d) => `수량이 없는 행 ${NF.format(d.n)}건`, text: () => `수량이 없으면 수수료를 셀 수 없고 사본의 범위도 남지 않습니다.` },
      open_missing: { title: (d) => `공개 여부가 없는 행 ${NF.format(d.n)}건`, text: () => `공개·부분공개·비공개 가운데 무엇인지 없습니다. 이 값이 결정의 근거입니다.` },
      open_ground_missing: { title: (d) => `비공개·부분공개에 근거가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 근거 조항이 비어 있습니다. 정보공개법 제9조 같은 근거를 적으세요.` },
      redact_missing: { title: (d) => `부분공개인데 제외 범위가 없는 행 ${NF.format(d.n)}건`, text: () => `부분공개는 어느 부분을 빼고 주는지가 핵심입니다. 제외 범위를 적으세요.` },
      aged_sealed: { title: (d) => `30년이 지난 비공개 기록물에 근거가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 생산연도로부터 ${d.age === undefined ? "" : `${NF.format(d.age)}년`}이 지났습니다. 비공개 기록물은 30년이 지나면 공개하는 것이 원칙이므로 근거가 있어야 합니다.` },
      decide_missing: { title: (d) => `결정일이 없는 행 ${NF.format(d.n)}건`, text: () => `결정일이 없으면 기한을 지켰는지, 언제 통지했는지 남지 않습니다.` },
      decide_late: { title: (d) => `결정이 기한을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 접수부터 ${d.days === undefined ? "" : `${NF.format(d.days)}일`} 걸렸습니다. 한도는 ${d.limit === undefined ? "" : `${NF.format(d.limit)}일`}입니다.` },
      ext_over: { title: (d) => `연장이 10일을 넘은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.days === undefined ? "" : `${NF.format(d.days)}일`}을 연장했습니다. 연장은 10일 범위에서만 할 수 있습니다.` },
      notice_missing: { title: (d) => `연장을 통지하지 않은 행 ${NF.format(d.n)}건`, text: () => `연장하려면 그 사실을 신청인에게 통지해야 합니다.` },
      unit_missing: { title: (d) => `단가가 없는 행 ${NF.format(d.n)}건`, text: () => `장당 단가가 없으면 수수료가 맞는지 계산할 수 없습니다.` },
      fee_missing: { title: (d) => `수수료가 없는 행 ${NF.format(d.n)}건`, text: () => `사본을 내주고 수수료를 적지 않았습니다. 단가 × 수량으로 적으세요.` },
      fee_over: { title: (d) => `수수료가 산정보다 많은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 수수료 ${won(d.fee)}원, 산정 ${won(d.expected)}원입니다. 단가 × 수량과 대조하세요.` },
      waiver_missing: { title: (d) => `감면 사유가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 수수료 ${won(d.fee)}원이 산정 ${won(d.expected)}원보다 적은데 사유가 없습니다. 감면 근거를 비고에 적으세요.` },
      unpaid: { title: (d) => `수수료를 납부하지 않은 행 ${NF.format(d.n)}건`, text: () => `납부 기록이 없습니다. 미납이면 발급을 보류했는지도 함께 남기세요.` },
      issue_date_missing: { title: (d) => `발급일이 없는 행 ${NF.format(d.n)}건`, text: () => `사본을 언제 내줬는지 없으면 발급 대장이 되지 않습니다.` },
      issue_no_missing: { title: (d) => `발급번호가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 발급번호가 없습니다. 사본·등본·인증은 번호로 추적할 수 있어야 합니다.` },
      mark_missing: { title: (d) => `사본 표시·복제기관이 없는 행 ${NF.format(d.n)}건`, text: () => `사본에는 사본임과 복제한 기관명을 표시해야 합니다(전자형태는 워터마킹).` },
      attest_missing: { title: (d) => `원본 대조 문구가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 등본·인증인데 “원본과 같음”을 증명하는 문구가 없습니다.` },
      attester_missing: { title: (d) => `인증자가 없는 행 ${NF.format(d.n)}건`, text: () => `누가 원본과 대조했는지 없으면 증명의 책임 소재가 서지 않습니다.` },
      issue_before_decision: { title: (d) => `결정 전에 발급한 행 ${NF.format(d.n)}건`, text: () => `결정일보다 발급일이 앞섭니다. 날짜를 확인하세요.` },
      review_missing: { title: (d) => `불복 안내가 없는 행 ${NF.format(d.n)}건`, text: () => `비공개·부분공개 결정에는 재심의 요청(7일 이내) 안내가 함께 가야 합니다.` },
      staff_missing: { title: (d) => `담당자가 없는 행 ${NF.format(d.n)}건`, text: () => `누가 처리했는지 없으면 결정과 발급의 책임 소재가 서지 않습니다.` },
      note_missing: { title: (d) => `비고가 비어 있는 행 ${NF.format(d.n)}건`, text: () => `동의나 표시가 빠진 청구인데 사유가 적히지 않았습니다. 왜 그렇게 처리했는지 남기세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 결정 통지와 발급 대장을 확정하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      case: "접수번호·접수일·청구유형·청구인·연락처를 행마다 채웁니다. 같은 번호가 두 번 나오지 않는지 먼저 확인하세요.",
      ground: "비공개·부분공개 청구는 제37조제1항의 네 가지 사유 가운데 하나를 적고, 목적 외 사용 동의와 목적 증명자료를 함께 남깁니다.",
      target: "기록물번호·건명·생산기관·생산연도·수량을 적습니다. 번호가 없으면 관리번호를 부여하세요.",
      open: "공개·부분공개·비공개를 정하고, 비공개·부분공개에는 근거 조항과 제외 범위를 적습니다. 30년이 지난 기록물은 공개 원칙을 먼저 확인합니다.",
      decide: "접수일과 결정일을 적고 10일을 넘지 않게 합니다. 연장은 10일까지만, 연장하면 통지하고 그 사실을 남깁니다.",
      fee: "단가와 수량을 적고 수수료를 단가 × 수량으로 계산합니다. 감면은 근거를, 납부는 날짜를 남깁니다.",
      attest: "발급일과 발급번호를 적고, 등본·인증에는 원본과 같음의 문구와 인증자를, 모든 사본에는 사본 표시와 복제기관을 남깁니다.",
      ledger: "비공개·부분공개 결정에는 재심의 안내를 붙이고, 담당자와 처리 사유를 남깁니다.",
    },
    report: (r) => [
      `기록물 발급 청구 ${NF.format(r.stats.rows)}건을 접수·식별, 청구 사유·동의, 대상 특정, 공개 여부·근거, 결정·기한, 수수료, 인증·표시, 대장·기록의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `비공개·부분공개로 처리한 청구는 ${NF.format(r.stats.restricted)}건이고, 그 가운데 근거 조항이 없는 청구 ${NF.format(r.stats.noGround)}건, 목적 외 사용 동의가 없는 청구 ${NF.format(r.stats.noConsent)}건입니다. 결정이 기한을 넘긴 청구 ${NF.format(r.stats.late)}건, 등본·인증 청구 ${NF.format(r.stats.certified)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " 비공개 기록물에 근거가 없거나 목적 외 사용 동의가 없거나, 결정이 기한을 넘겼거나, 발급번호가 없는 사본이 있어 발급 게이트는 닫혀 있습니다." : ""}`,
      `이 도구는 대장에 적힌 글자와 수치만 셉니다. 공개 여부의 적법성이나 담당자의 책임을 판정하지 않으며, 기록물공개심의회 심의·정보공개 심사·감사를 대신하지 않습니다. 수수료는 기관의 조례·업무규정이 정한 단가와 대장의 값을 견주는 것이고, 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “접수·식별”은 번호·유형·청구인이 빠진 행, “대상 특정”은 기록물번호·건명이 빠진 행, “공개·근거”는 비공개 근거나 동의가 빠진 행, “기한·수수료”는 결정 지연이나 수수료 초과·미납이 있는 행, “인증·기록”은 발급번호·인증 문구·사본 표시가 빠진 행입니다.` : "—"),
    band: {
      ready: "증명으로 설 수 있는 대장 — 남은 것은 결정 통지의 확정",
      partial: "기록이 얇은 대장 — 비공개 근거와 기한부터 보세요",
      poor: "아직 증명이 아닌 목록 — 사유와 결정 근거부터 다시 세우세요",
      blocked: "근거·동의·기한·발급번호가 비어 있는 대장 — 해당 청구부터 다시 보세요",
    },
    verdict: { identity: "접수·식별 없음", target: "대상 미특정", ground: "청구 사유 없음", consent: "동의 없음", open: "공개 근거 없음", decide: "결정·기한", attest: "인증·표시 미비", fee: "수수료", record: "기록 미비", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "청구",
    colA: "처리",
    colB: "수수료",
    colC: "발급번호",
    colD: "판정",
    days: (v) => `${NF.format(v)}일`,
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} requests · ${NF.format(s.stats.restricted)} restricted · ${NF.format(s.stats.noGround)} without ground · ${NF.format(s.stats.late)} late · rules ${s.ruleDate}`,
    empty: "Waiting for a records issuance register.",
    noDoc: "No register to judge.",
    badHeader: "No case-number (or title) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is settling the decision notice and the issuance register.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${rw(d.n)} without a case number`, text: () => `Without a number the request cannot be cited in the decision, the issuance register or an audit. Assign one.` },
      received_missing: { title: (d) => `${rw(d.n)} without a received date`, text: () => `Without a received date the ten-day deadline cannot be counted.` },
      type_missing: { title: (d) => `${rw(d.n)} without a request type`, text: () => `Reading, copy, certified copy or attestation decides what must be certified and marked.` },
      applicant_missing: { title: (d) => `${rw(d.n)} without an applicant`, text: () => `Without an applicant, self or agent status and the notice recipient cannot be settled.` },
      contact_missing: { title: (d) => `${rw(d.n)} without contact details`, text: () => `There is no address to send the decision to. Record a phone or email.` },
      dup_no: { title: (d) => `The same case number appears in ${rw(d.n)}`, text: (d) => `“${d.sample || "—"}” appears more than once. Check whether it was reopened or supplemented.` },
      purpose_missing: { title: (d) => `${rw(d.n)} without a purpose`, text: () => `Without a purpose, use outside it and the ground under article 37 cannot be judged.` },
      ground_missing: { title: (d) => `${rw(d.n)} closed record without a ground`, text: (d) => `“${d.sample || "—"}” — restricted, but none of the four grounds in article 37(1) is recorded.` },
      ground_unclear: { title: (d) => `${rw(d.n)} with a ground outside the four`, text: (d) => `“${d.sample || "—"}” — not self, rights remedy, official duty or academic research. Rewrite the ground.` },
      consent_missing: { title: (d) => `${rw(d.n)} without a purpose undertaking`, text: (d) => `“${d.sample || "—"}” — no undertaking to use the record only for the stated purpose. Without it, use becomes use outside the purpose.` },
      evidence_missing: { title: (d) => `${rw(d.n)} without supporting evidence`, text: () => `The institution may ask for proof of purpose. Record an ID, filing or power of attorney.` },
      record_missing: { title: (d) => `${rw(d.n)} without a record number`, text: (d) => `${d.sample ? `“${d.sample}” — ` : ""}the record cannot be cited by number. Add the management or registration number.` },
      title_missing: { title: (d) => `${rw(d.n)} without a title`, text: () => `Without a title the decision does not say what was requested.` },
      agency_missing: { title: (d) => `${rw(d.n)} without a producing agency`, text: () => `Without an agency there is no one to consult on access and no source to cite.` },
      year_missing: { title: (d) => `${rw(d.n)} without a production year`, text: () => `Without the year the thirty-year rule cannot be applied.` },
      qty_missing: { title: (d) => `${rw(d.n)} without a quantity`, text: () => `Without a quantity the fee cannot be counted and the scope of the copy is unrecorded.` },
      open_missing: { title: (d) => `${rw(d.n)} without an access status`, text: () => `Open, partial or closed is missing. That value is the basis of the decision.` },
      open_ground_missing: { title: (d) => `${rw(d.n)} restricted without a legal basis`, text: (d) => `“${d.sample || "—"}” — the provision is blank. Record the basis, such as article 9 of the Information Disclosure Act.` },
      redact_missing: { title: (d) => `${rw(d.n)} partial without a redaction`, text: () => `A partial release turns on what is withheld. Record the excluded parts.` },
      aged_sealed: { title: (d) => `${rw(d.n)} closed beyond thirty years without a basis`, text: (d) => `“${d.sample || "—"}” — ${d.age === undefined ? "" : `${NF.format(d.age)} years`} since production. Records are in principle opened after thirty years, so a basis is required.` },
      decide_missing: { title: (d) => `${rw(d.n)} without a decision date`, text: () => `Without a decision date there is no record that the deadline was met.` },
      decide_late: { title: (d) => `${rw(d.n)} decided after the deadline`, text: (d) => `“${d.sample || "—"}” — ${d.days === undefined ? "" : `${NF.format(d.days)} days`} from receipt, against a limit of ${d.limit === undefined ? "" : `${NF.format(d.limit)} days`}.` },
      ext_over: { title: (d) => `${rw(d.n)} extended beyond ten days`, text: (d) => `“${d.sample || "—"}” — extended ${d.days === undefined ? "" : `${NF.format(d.days)} days`}. Extension runs to ten days at most.` },
      notice_missing: { title: (d) => `${rw(d.n)} extended without notice`, text: () => `An extension must be notified to the applicant.` },
      unit_missing: { title: (d) => `${rw(d.n)} without a unit price`, text: () => `Without the per-sheet price the fee cannot be checked.` },
      fee_missing: { title: (d) => `${rw(d.n)} without a fee`, text: () => `A copy went out with no fee recorded. Record unit price × quantity.` },
      fee_over: { title: (d) => `${rw(d.n)} charged above the calculation`, text: (d) => `“${d.sample || "—"}” — fee ${won(d.fee)}, calculated ${won(d.expected)}. Compare with unit price × quantity.` },
      waiver_missing: { title: (d) => `${rw(d.n)} reduced without a ground`, text: (d) => `“${d.sample || "—"}” — ${won(d.fee)} against ${won(d.expected)} with no reason. Record the reduction ground in the note.` },
      unpaid: { title: (d) => `${rw(d.n)} with the fee unpaid`, text: () => `No payment recorded. Note also whether issue was held back.` },
      issue_date_missing: { title: (d) => `${rw(d.n)} without an issue date`, text: () => `Without a date the register does not show when the copy went out.` },
      issue_no_missing: { title: (d) => `${rw(d.n)} without an issue number`, text: (d) => `“${d.sample || "—"}” — no issue number. Copies and certified copies must be traceable by number.` },
      mark_missing: { title: (d) => `${rw(d.n)} without a copy mark`, text: () => `A copy carries a mark and the name of the reproducing institution (a watermark in electronic form).` },
      attest_missing: { title: (d) => `${rw(d.n)} without an attestation`, text: (d) => `“${d.sample || "—"}” — a certified copy or attestation with no statement that it matches the original.` },
      attester_missing: { title: (d) => `${rw(d.n)} without a certifier`, text: () => `Who compared it with the original is missing, so the certification carries no responsibility.` },
      issue_before_decision: { title: (d) => `${rw(d.n)} issued before the decision`, text: () => `The issue date precedes the decision. Check the dates.` },
      review_missing: { title: (d) => `${rw(d.n)} without a review notice`, text: () => `A closed or partial decision carries notice of review within seven days.` },
      staff_missing: { title: (d) => `${rw(d.n)} without an officer`, text: () => `Without an officer the decision and issue carry no responsibility.` },
      note_missing: { title: (d) => `${rw(d.n)} with no note`, text: () => `Consent or marking was missing but nothing says why. Record the reason.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is settling the decision notice and the register.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      case: "Fill the case number, received date, request type, applicant and contact on every row. Check first that no number appears twice.",
      ground: "For a closed or partial record, record one of the four grounds in article 37(1) with the purpose undertaking and supporting evidence.",
      target: "Record the record number, title, agency, year and quantity. Assign a management number where none exists.",
      open: "Set open, partial or closed, and give the legal basis and excluded parts for anything restricted. Check the thirty-year rule first.",
      decide: "Record received and decision dates and keep within ten days. Extend by ten at most and give notice, and record that you did.",
      fee: "Record the unit price and quantity and calculate the fee. Record the ground for any reduction and the date of payment.",
      attest: "Record the issue date and number; for certified copies add the attestation and certifier; for every copy add the mark and reproducing institution.",
      ledger: "Attach the review notice to closed and partial decisions, and record the officer and the reason for the handling.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} records requests were judged on case and identity, ground and consent, record identified, access and basis, decision and deadline, fee, attestation and marking, and register and record (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.restricted)} requests were handled as closed or partial, of which ${NF.format(r.stats.noGround)} carry no legal basis and ${NF.format(r.stats.noConsent)} lack a purpose undertaking. ${NF.format(r.stats.late)} decisions ran past the deadline and ${NF.format(r.stats.certified)} were certified copies or attestations.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.${r.band === "blocked" ? " A closed record lacks a basis or a purpose undertaking, a decision ran past the deadline, or a copy went out without an issue number, so the issuance gate is closed." : ""}`,
      `This tool counts what the register says. It does not judge the legality of an access decision or the responsibility of an officer, and does not replace a records access review, an information disclosure review or an audit. The fee is the register's own unit price against its quantity; this page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Case” is a row missing number, type or applicant; “Record” a missing record number or title; “Access” a restricted request without a basis or undertaking; “Deadline & fee” a late decision or an overcharge or unpaid fee; “Issue” a missing issue number, attestation or mark.` : "—"),
    band: {
      ready: "A register that can stand as proof — what remains is settling the decision notices",
      partial: "A thin record — start with the access basis and the deadline",
      poor: "Not yet proof — rebuild the ground and the decision basis",
      blocked: "A register missing basis, undertaking, deadline or issue number — start with those requests",
    },
    verdict: { identity: "case missing", target: "record not identified", ground: "no ground", consent: "no undertaking", open: "no access basis", decide: "decision or deadline", attest: "attestation or marking", fee: "fee", record: "record missing", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    colTitle: "Request",
    colA: "Days",
    colB: "Fee",
    colC: "Issue no",
    colD: "Verdict",
    days: (v) => `${NF.format(v)}`,
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-sealed", "#k-noground", "#k-late"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-sealed").textContent = t.countCell(r.stats.restricted);
  $("#k-noground").textContent = t.countCell(r.stats.noGround);
  $("#k-late").textContent = t.countCell(r.stats.late);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    identity: !c.hasNo || !c.hasType || !c.hasApplicant || !c.hasReceived,
    target: !c.hasRecordNo || !c.hasTitle,
    access: !c.hasOpen || (c.restricted && (!c.hasGround || !c.hasOpenGround || c.consent !== "yes")),
    time: c.late || c.extOver || c.noticeMissing || c.feeOver || (c.hasFee && c.unpaid),
    issue: c.issued && (!c.hasIssueNo || c.mark !== "yes" || (c.certify && (!c.hasAttest || !c.hasAttester))),
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row);
    const c = classifyRow(row);
    const who = clip(row.titleRaw || row.noRaw || "—", 28);
    const days = c.days === null ? t.noDate : t.days(c.days);
    const fee = c.fee === null ? t.noDate : NF.format(c.fee);
    const issueNo = c.hasIssueNo ? clip(row.issueNoRaw, 14) : t.noDate;
    const cells = [
      [who, ""],
      [days, c.late || c.extOver ? "bad" : ""],
      [fee, c.feeOver || (c.hasFee && c.unpaid) ? "bad" : ""],
      [issueNo, c.issued && !c.hasIssueNo ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("certline-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "certline", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("certline-register.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Records issuance register — Certline" : "기록물 발급 대장 — Certline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("certline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("certline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
