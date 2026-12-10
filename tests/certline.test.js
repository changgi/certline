import { describe, it, expect } from "vitest";
import {
  analyze, parseMoney, parseQty, parseYear, parseDate, dayDiff, parseType, parseGround,
  parseOpen, parseFlag, feeExpected, classifyRow, rowVerdict, toCsv, gradeOf, bandOf,
  AXES, parseTable, parseCsvLine,
} from "../assets/certline.js";
import {
  SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN,
} from "../data/samples.js";

const bad = analyze(SAMPLE_BAD_KO);
const clean = analyze(SAMPLE_CLEAN_KO);
const badEn = analyze(SAMPLE_BAD_EN);
const cleanEn = analyze(SAMPLE_CLEAN_EN);

describe("값 해석", () => {
  it("금액·수량·연도를 읽는다", () => {
    expect(parseMoney("2,400")).toBe(2400);
    expect(parseMoney("1만")).toBe(10000);
    expect(parseQty("12쪽")).toBe(12);
    expect(parseQty("5매")).toBe(5);
    expect(parseYear("1998년")).toBe(1998);
    expect(parseYear("2018-05-01")).toBe(2018);
    expect(parseYear("")).toBeNull();
  });

  it("날짜와 일수를 센다", () => {
    expect(parseDate("2026-11-02")).toBe(Date.UTC(2026, 10, 2));
    expect(parseDate("2026.11.2")).toBe(Date.UTC(2026, 10, 2));
    expect(dayDiff("2026-11-02", "2026-11-20")).toBe(18);
    expect(dayDiff("2026-10-05", "2026-10-31")).toBe(26);
  });

  it("청구유형을 네 가지로 읽는다", () => {
    expect(parseType("열람")).toBe("read");
    expect(parseType("사본")).toBe("copy");
    expect(parseType("등본")).toBe("certified");
    expect(parseType("인증")).toBe("attest");
    expect(parseType("Certified copy")).toBe("certified");
    expect(parseType("Reading")).toBe("read");
    expect(parseType("")).toBe("none");
  });

  it("청구 사유를 제37조 네 호로 읽는다", () => {
    expect(parseGround("본인")).toBe("1");
    expect(parseGround("권리구제")).toBe("2");
    expect(parseGround("직무수행")).toBe("3");
    expect(parseGround("학술연구")).toBe("4");
    expect(parseGround("Academic research")).toBe("4");
    expect(parseGround("Rights remedy")).toBe("2");
    expect(parseGround("궁금해서")).toBe("unknown");
    expect(parseGround("")).toBe("none");
  });

  it("공개구분을 세 가지로 읽는다", () => {
    expect(parseOpen("공개")).toBe("open");
    expect(parseOpen("부분공개")).toBe("partial");
    expect(parseOpen("비공개")).toBe("closed");
    expect(parseOpen("Partial")).toBe("partial");
    expect(parseOpen("Closed")).toBe("closed");
    expect(parseOpen("")).toBe("none");
  });

  it("예/아니오 표기", () => {
    expect(parseFlag("동의")).toBe("yes");
    expect(parseFlag("Consented")).toBe("yes");
    expect(parseFlag("미납")).toBe("no");
    expect(parseFlag("납부 완료")).toBe("yes");
    expect(parseFlag("불복 안내")).toBe("yes");
    expect(parseFlag("Review notice")).toBe("yes");
    expect(parseFlag("Copy mark · Gasang Archives")).toBe("yes");
    expect(parseFlag("통지 완료")).toBe("yes");
    expect(parseFlag("—")).toBe("none");
  });

  it("수수료는 단가 × 수량", () => {
    expect(feeExpected(200, 12)).toBe(2400);
    expect(feeExpected(500, 3)).toBe(1500);
    expect(feeExpected(null, 3)).toBeNull();
    expect(feeExpected(200, 0)).toBeNull();
  });
});

describe("대장 파싱", () => {
  it("쉼표와 탭을 모두 받는다", () => {
    const a = parseTable("접수번호\t건명\nCG-\t청사");
    expect(a.ok).toBe(true);
    expect(a.delim).toBe("\t");
    expect(a.rows[0].titleRaw).toBe("청사");
  });

  it("머리글이 없으면 거절한다", () => {
    expect(parseTable("a,b\n1,2").ok).toBe(false);
    expect(parseTable("").ok).toBe(false);
  });

  it("따옴표 안의 쉼표를 지킨다", () => {
    expect(parseCsvLine('1,"가, 나",3', ",")).toEqual(["1", "가, 나", "3"]);
  });

  it("열 이름이 달라도 알아본다", () => {
    const t = parseTable("건명,공개여부,연장일수\n어떤 기록,비공개,5");
    expect(t.rows[0].openRaw).toBe("비공개");
    expect(t.rows[0].extensionRaw).toBe("5");
  });
});

describe("표본 판정", () => {
  it("불량 표본 — 81.2 B, 게이트 닫힘", () => {
    expect(bad.ok).toBe(true);
    expect(bad.score).toBe(81.2);
    expect(bad.grade).toBe("B");
    expect(bad.band).toBe("blocked");
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.findings).toBe(23);
    expect(bad.stats.highCount).toBe(11);
    expect(bad.stats.medCount).toBe(10);
    expect(bad.stats.lowCount).toBe(2);
    expect(bad.stats.worst.i).toBe(12);
    expect(bad.stats.worst.score).toBe(62);
    expect(bad.stats.avgRow).toBe(91.4);
    expect(bad.stats.restricted).toBe(6);
    expect(bad.stats.noGround).toBe(2);
    expect(bad.stats.late).toBe(1);
  });

  it("불량 표본의 여덟 신호 값", () => {
    expect(bad.axes).toEqual({
      case: 11, ground: 12.6, target: 11, open: 12, decide: 10, fee: 7.8, attest: 9.3, ledger: 7.5,
    });
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });

  it("갖춘 표본 — 100.0 A+, 지적 0", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.stats.findings).toBe(0);
    expect(clean.stats.avgRow).toBe(100);
  });

  it("영문 표본이 같은 점수를 낸다", () => {
    expect(badEn.score).toBe(bad.score);
    expect(badEn.stats.findings).toBe(bad.stats.findings);
    expect(badEn.axes).toEqual(bad.axes);
    expect(cleanEn.score).toBe(clean.score);
    expect(cleanEn.stats.findings).toBe(0);
  });

  it("지적 코드와 행 번호가 맞는다", () => {
    const code = (k) => bad.findings.find((f) => f.code === k);
    expect(code("open_ground_missing").rows).toEqual([3, 11]);
    expect(code("consent_missing").rows).toEqual([4]);
    expect(code("decide_late").rows).toEqual([5]);
    expect(code("ext_over").rows).toEqual([6]);
    expect(code("notice_missing").rows).toEqual([6]);
    expect(code("issue_no_missing").rows).toEqual([7, 12]);
    expect(code("attest_missing").rows).toEqual([8]);
    expect(code("fee_over").rows).toEqual([9]);
    expect(code("waiver_missing").rows).toEqual([10]);
    expect(code("aged_sealed").rows).toEqual([11]);
  });

  it("수수료 산정 값을 지적 문장에 싣는다", () => {
    const f = bad.findings.find((x) => x.code === "fee_over");
    expect(f.data.fee).toBe(20000);
    expect(f.data.expected).toBe(2000);
  });

  it("30년 경과 값을 지적에 싣는다", () => {
    const f = bad.findings.find((x) => x.code === "aged_sealed");
    expect(f.data.age).toBe(36);
  });
});

describe("규칙 판정", () => {
  const row = (patch) => ({
    noRaw: "CG-1", receivedRaw: "2026-11-02", typeRaw: "사본", applicantRaw: "김청구",
    affiliationRaw: "", contactRaw: "010-0000-0000", groundRaw: "본인", purposeRaw: "본인 확인",
    consentRaw: "동의", evidenceRaw: "신분증", recordNoRaw: "RD-1", titleRaw: "기록",
    agencyRaw: "가상시청", yearRaw: "2015", qtyRaw: "5쪽", openRaw: "비공개",
    openGroundRaw: "정보공개법 제9조제1항제6호", redactRaw: "", decidedRaw: "2026-11-06",
    extensionRaw: "", notifiedRaw: "", issuedRaw: "2026-11-07", issueNoRaw: "발급 1",
    unitRaw: "200", feeRaw: "1000", paidRaw: "납부 완료", attestRaw: "", attesterRaw: "",
    markRaw: "사본 표시·가상시청", reviewRaw: "불복 안내", staffRaw: "이기록", noteRaw: "",
    ...patch,
  });

  it("기준을 지킨 행은 정상", () => {
    expect(rowVerdict(row({}))).toBe("clear");
  });

  it("결정이 10일을 넘기면 잡는다", () => {
    expect(classifyRow(row({ decidedRaw: "2026-11-13" })).days).toBe(11);
    expect(classifyRow(row({ decidedRaw: "2026-11-13" })).late).toBe(true);
    expect(rowVerdict(row({ decidedRaw: "2026-11-13" }))).toBe("decide");
  });

  it("연장 10일까지는 기한 안", () => {
    expect(classifyRow(row({ decidedRaw: "2026-11-20", extensionRaw: "10" })).late).toBe(false);
    expect(classifyRow(row({ decidedRaw: "2026-11-23", extensionRaw: "10" })).late).toBe(true);
  });

  it("연장이 10일을 넘거나 통지가 없으면 잡는다", () => {
    expect(classifyRow(row({ extensionRaw: "15" })).extOver).toBe(true);
    expect(classifyRow(row({ extensionRaw: "5", notifiedRaw: "" })).noticeMissing).toBe(true);
    expect(classifyRow(row({ extensionRaw: "5", notifiedRaw: "통지 완료" })).noticeMissing).toBe(false);
  });

  it("비공개에 근거가 없으면 잡고 게이트를 닫는다", () => {
    expect(classifyRow(row({ openGroundRaw: "" })).hasOpenGround).toBe(false);
    expect(rowVerdict(row({ openGroundRaw: "" }))).toBe("open");
    const out = analyze("접수번호,건명,청구유형,청구인,공개구분,비공개근거,목적외사용동의\nCG,가,사본,나,비공개,,동의");
    expect(out.band).toBe("blocked");
  });

  it("목적 외 사용 동의가 없으면 잡는다", () => {
    expect(classifyRow(row({ consentRaw: "" })).consent).toBe("none");
    expect(rowVerdict(row({ consentRaw: "" }))).toBe("consent");
  });

  it("30년이 지난 비공개에 근거가 없으면 잡는다", () => {
    const c = classifyRow(row({ yearRaw: "1990", openGroundRaw: "" }));
    expect(c.age).toBe(36);
    expect(c.aged).toBe(true);
    expect(analyze("접수번호,건명,청구유형,청구인,생산연도,공개구분,비공개근거\nCG,가,열람,나,1990,비공개,").findings.some((f) => f.code === "aged_sealed")).toBe(true);
  });

  it("수수료가 단가 × 수량을 넘으면 잡는다", () => {
    expect(classifyRow(row({ feeRaw: "20000" })).feeOver).toBe(true);
    expect(classifyRow(row({ feeRaw: "1000" })).feeOver).toBe(false);
    expect(rowVerdict(row({ feeRaw: "20000" }))).toBe("fee");
  });

  it("등본인데 인증 문구·인증자가 없으면 잡는다", () => {
    expect(classifyRow(row({ typeRaw: "등본" })).certify).toBe(true);
    expect(rowVerdict(row({ typeRaw: "등본" }))).toBe("attest");
    expect(rowVerdict(row({ typeRaw: "등본", attestRaw: "원본과 같음을 증명합니다", attesterRaw: "이기록" }))).toBe("clear");
  });

  it("발급번호가 없으면 잡는다", () => {
    expect(rowVerdict(row({ issueNoRaw: "" }))).toBe("attest");
  });

  it("사본 표시가 없으면 잡는다", () => {
    expect(rowVerdict(row({ markRaw: "" }))).toBe("attest");
  });

  it("대상이 특정되지 않으면 잡는다", () => {
    expect(rowVerdict(row({ recordNoRaw: "" }))).toBe("target");
    expect(rowVerdict(row({ noRaw: "" }))).toBe("identity");
  });
});

describe("내보내기와 등급", () => {
  it("CSV 머리글과 행 수", () => {
    const csv = toCsv(bad, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0].startsWith("행,접수번호,접수일")).toBe(true);
    expect(lines[0].split(",").length).toBe(36);
  });

  it("영문 CSV 머리글", () => {
    expect(toCsv(bad, "en").split("\n")[0].startsWith("Row,Case no,Received")).toBe(true);
  });

  it("CSV 는 쉼표를 인용한다", () => {
    const out = analyze('접수번호,건명,청구유형,청구인\nCG,"가, 나",사본,다');
    expect(toCsv(out, "ko")).toContain('"가, 나"');
  });

  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(81.2)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
  });

  it("게이트 경계", () => {
    expect(bandOf(92, false)).toBe("ready");
    expect(bandOf(92, true)).toBe("blocked");
    expect(bandOf(70, false)).toBe("partial");
    expect(bandOf(69.9, false)).toBe("poor");
  });
});
