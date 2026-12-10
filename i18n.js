/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Certline — 그 사본, 무엇을 증명하는가": "Certline — what does that copy prove?",
"발급 대장 넣기로 바로 가기": "Skip to the issuance register",
"Certline 홈": "Certline home",
"기록물 사본·인증 발급 대장": "Records copy and attestation register",
"주요 섹션": "Main sections",
"대장": "Register",
"판정": "Verdict",
"청구별": "By request",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"그 사본,": "This copy,",
"무엇을 증명하는가": "what does it prove?",
"비공개 기록물을 열람하려는 사유가 법이 정한 네 가지 가운데 하나인지, 목적 외 사용에 동의했는지, 비공개와 부분공개에 근거 조항과 제외 범위가 있는지, 접수한 날부터 10일 안에 결정하고 연장하면 통지했는지, 장당 단가와 수수료가 맞고 납부되었는지, 등본·인증에 “원본과 같음”의 문구와 인증자가 있는지, 사본임과 복제한 기관을 표시했는지, 불복 절차를 안내했는지. 사본은 종이 한 장이 아니라 이 여덟 개의 선 위에 서 있는 증명입니다. 이 도구는 발급 대장을 그 선과 견주어 비어 있거나 넘어선 자리를 행 번호로 먼저 짚습니다. 이 도구는 어떤 값도 저장하거나 전송하지 않습니다.": "Whether the ground for reading a closed record is one of the four the Act allows, whether the applicant undertook to use it only for that purpose, whether a closed or partial release carries a legal basis and a stated redaction, whether the decision came within ten days of receipt and an extension was notified, whether the per-sheet price and the fee agree and were paid, whether a certified copy carries a statement that it matches the original and the name of the certifier, whether it is marked as a copy and names the institution that reproduced it, and whether review was explained. A copy is not a sheet of paper but a proof standing on these eight lines. This tool sets an issuance register against them and points, row by row, to what is blank or beyond. It stores and sends nothing.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 청구": "sample requests",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 기록물 발급 대장 판정 요약": "Sample records issuance register, verdict summary",
"표본 · 가상 발급 청구 12건": "Sample · 12 fictional requests",
"12행 · 32열": "12 rows · 32 fields",
"지적 23건": "23 findings",
"청구별 판정 분포 — 정상 4 · 공개와 근거 2 · 결정과 동의 2 · 인증·수수료·식별 4": "Verdict mix — 4 sound · 2 access and basis · 2 decision and undertaking · 4 attestation, fee or identity",
"정상": "Sound",
"공개·근거": "Access & basis",
"결정·동의": "Decision & undertaking",
"인증·수수료·식별": "Attestation, fee, identity",
"청구": "Request",
"선을 넘은 곳": "Where the line was crossed",
"가상시 도시계획 심의록": "Gasang urban planning minutes",
"비공개 근거 없음": "Closed without a basis",
"근거 조항 미기재": "No provision recorded",
"가상시 토지대장 정리부": "Gasang land register",
"연장 15일": "15-day extension",
"통지·10일 한도": "No notice, past ten days",
"가상시 준공검사 조서": "Gasang completion inspection",
"인증 없음": "No attestation",
"원본 대조 문구 없음": "No statement against the original",
"비공개": "Closed records",
"근거 없음": "No basis",
"기한 초과": "Over deadline",
"01 — 대장": "01 — Register",
"청구 한 건에 한 줄이면 됩니다": "One line per request is enough",
"머리글 한 줄과 청구 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 청구유형은 열람·사본·등본·인증, 공개구분은 공개·부분공개·비공개로 적습니다. 청구사유는 본인·권리구제·직무수행·학술연구 가운데 하나로 적고, 비공개 기록물이면 목적 외 사용 동의와 증명자료를 함께 적습니다. 금액은 원 단위 숫자로, 수량은 12쪽·5매처럼 적어도 됩니다. 청구인의 주민등록번호는 이 대장에 필요하지 않습니다 — 이름과 연락처만 적으세요. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per request. Commas and tabs both work, and a table copied from Excel pastes straight in. Write the type as reading, copy, certified copy or attestation, and access as open, partial or closed. Give the ground as self, rights remedy, official duty or academic research, and for a closed record add the purpose undertaking and supporting evidence. Amounts are plain won figures; a quantity may read 12 pages or 5 sheets. The applicant's resident number is not needed in this register — a name and contact are enough. The register is read inside the browser only.",
"열람·사본·등본·인증 발급 대장": "Records issuance register",
"대장 파일 고르기": "Choose a register file",
"표본 — 선을 넘은 대장": "Sample — a register that crossed the line",
"표본 — 선을 지킨 대장": "Sample — a register that held the line",
"판정하기": "Judge",
"비우기": "Clear",
"기록물 발급 대장": "Records issuance register",
"머리글 예 — 접수번호, 접수일, 청구유형, 청구인, 소속, 연락처, 청구사유, 청구목적, 목적외사용동의, 증명자료, 기록물번호, 건명, 생산기관, 생산연도, 수량, 공개구분, 비공개근거, 제외범위, 결정일, 연장일수, 연장통지, 발급일, 발급번호, 단가, 수수료, 납부, 인증문구, 인증자, 사본표시, 재심의안내, 담당자, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case no, received, request type, applicant, affiliation, contact, ground, purpose, consent, evidence, record no, title, agency, year, quantity, access, access ground, redaction, decided, extension days, extension notice, issued, issue no, unit price, fee, paid, attestation, attester, marking, review notice, officer, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 발급은 그 선을 지켰는가": "Did this issuance hold the line?",
"여덟 신호는 각각 다른 질문을 합니다. 접수·식별은 번호와 청구인으로 이 청구를 특정할 수 있는가, 청구 사유·동의는 비공개 기록물에 법이 정한 사유·목적 외 사용 동의·증명자료가 있는가, 대상 특정은 기록물번호·건명·생산기관·생산연도로 기록물을 가리킬 수 있는가, 공개 여부·근거는 비공개·부분공개에 근거 조항과 제외 범위가 있고 30년이 지난 기록물이 원칙대로 공개되는가, 결정·기한은 10일 안에 결정하고 연장은 10일을 넘지 않으며 통지했는가, 수수료는 단가 × 수량과 같고 납부되었는가, 인증·표시는 발급번호·발급일과 원본 대조 문구·인증자·사본 표시가 있는가, 대장·기록은 불복 안내와 담당자가 남았는가입니다. 각 신호는 그 신호가 적용되는 행 가운데 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals asks a different question. Case and identity: can the request be fixed by number and applicant? Ground and consent: for a closed record, is there a ground the Act allows, an undertaking to use it only for that purpose, and supporting evidence? Record identified: do the record number, title, agency and year point to one record? Access and basis: is there a legal basis and a stated redaction for anything restricted, and are records past thirty years opened as the rule requires? Decision and deadline: was it decided within ten days, extended by no more than ten, and notified? Fee: does it equal unit price × quantity and was it paid? Attestation and marking: are there an issue number and date, a statement against the original, a certifier and a copy mark? Register and record: is the review notice recorded with an officer? Each signal loses points in proportion to the applicable rows it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 청구별": "03 — By request",
"어느 청구부터 다시 볼까": "Which request to look at first",
"막대 하나가 청구 한 건이고, 길이는 그 행에 접수·사유·대상·공개·결정·수수료·인증·기록이 얼마나 붙었는지입니다. 점수가 낮은 행은 “아직 증명으로 서지 못하는 사본”입니다. 비공개 기록물의 근거가 비어 있는 청구와 발급번호가 없는 청구부터 손대면, 다시 결정할 목록과 다시 발급할 목록을 나눌 수 있습니다.": "One bar is one request, and its length is how much case, ground, record, access, decision, fee, attestation and record that row carries. A low row is a copy that cannot yet stand as proof. Starting with closed records that carry no basis and copies that carry no issue number leaves a list to decide again and a list to reissue.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"청구·결정·발급": "Request, decision, issue",
"문제 유형 필터": "Issue filter",
"접수·식별": "Case & id",
"대상 특정": "Record",
"기한·수수료": "Deadline & fee",
"인증·기록": "Issue & record",
"처리": "Days",
"수수료": "Fee",
"발급번호": "Issue no",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 비공개 기록물의 근거가 비어 있으면 해당 조항을 찾아 적고, 목적 외 사용 동의가 없으면 결정 전에 동의를 받습니다. 기한을 넘긴 청구는 연장 통지와 결정 통지를 다시 확인하고, 발급번호나 인증 문구가 없는 사본·등본은 지금이라도 원본과 대조해 인증자와 함께 남깁니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. Where a closed record has no basis, find the provision and record it; where the purpose undertaking is missing, take it before deciding. For a late decision, check the extension and the decision notice again; for a copy or certified copy without an issue number or attestation, compare it with the original now and record the certifier. After fixing, run the same register again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 공개 여부의 적법성이나 담당자의 책임을 판정하지 않고, 발급 대장을 감사 자료로 만들기 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which rules. The report does not judge the legality of an access decision or the responsibility of an officer; it lists what to look at again before the register becomes an audit file.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"비공개 기록물의 제한 열람": "Restricted access to closed records",
"「공공기록물 관리에 관한 법률」 제37조는 비공개 기록물의 열람 청구를 네 가지로 좁힙니다 — 본인 또는 위임받은 대리인, 권리구제 등으로 그 기록물이 아니면 확인이 불가능한 경우, 공공기관의 직무수행상 필요, 학술연구 등 비영리 목적. 같은 조 제2항은 열람한 자가 신청서에 적은 목적 외로 그 정보를 쓰지 못하게 하고, 제51조는 이를 어기면 3년 이하 징역 또는 2천만원 이하 벌금에 처합니다. 시행령 제73조는 신청서에 청구인의 이름·소속·연락처, 대상 기록물과 청구 목적, 목적 내 사용 동의를 적게 하고 증명자료를 요청할 수 있게 합니다. 이 도구는 그 네 가지 사유와 동의·증명자료가 대장에 있는지를 셉니다.": "Article 37 of the Public Records Management Act narrows a request to read a closed record to four grounds: the person concerned or an authorised agent; a rights remedy where the fact cannot be established without that record; the official duty of a public institution; and non-profit academic research. Paragraph 2 forbids using the information for any purpose other than the one stated, and article 51 punishes that with up to three years' imprisonment or a fine of up to twenty million won. Article 73 of the Enforcement Decree requires the application to carry the applicant's name, affiliation and contact, the record and purpose, and an undertaking to use it only for that purpose, and allows the institution to ask for proof. This tool checks whether those four grounds, the undertaking and the evidence are in the register.",
"10일의 결정과 연장": "The ten-day decision and its extension",
"시행령 제73조는 영구기록물관리기관이 10일 이내에 제한적 열람 가능 여부를 결정해 통지하도록 하고, 생산기관 의견조회나 기록물공개심의회 심의가 필요하면 10일 범위에서 연장하되 그 사실을 신청인에게 통지하도록 합니다. 결정에 불복하면 7일 이내에 재심의를 요청할 수 있고, 기관은 7일 이내에 심의회에서 재결정합니다. 이 도구는 접수일과 결정일의 차이를 세어 10일 + 연장일수를 넘는지, 연장했는데 통지가 비었는지, 불복 안내가 남았는지를 봅니다.": "Article 73 of the Enforcement Decree requires the archives to decide and notify within ten days whether restricted access is possible, and allows a further ten days where an agency opinion or the records access review is needed, with notice to the applicant. A refusal can be taken to review within seven days, and the review decides within seven days. This tool counts the days from receipt to decision against ten plus any extension, checks whether an extension was notified, and whether review was explained.",
"사본·인증의 표시": "The marking of a copy or certified copy",
"법 제35조는 공개 여부를 건단위·쪽단위로 분류하고, 비공개 기록물은 생산연도 종료 후 30년이 지나면 모두 공개하는 것을 원칙으로 합니다. 국가기록원 공공표준 NAK/S 25:2015는 사본을 제공할 때 복제물 확인표시(전자형태는 워터마킹)를 하고 사본임과 복제한 기관명을 표기하며, 법적 증빙용 사본은 적법한 절차로 복제되었음을 증명하고, 개인정보가 든 부분은 제외해 제공하며, 수수료는 법률 근거로 책정하도록 합니다. 이 도구는 발급번호·발급일, 원본 대조 문구와 인증자, 사본 표시, 단가 × 수량과 수수료를 셉니다.": "Article 35 classifies access record by record and page by page, and records closed are in principle opened thirty years after the year of production. The National Archives standard NAK/S 25:2015 requires a reproduction mark (a watermark in electronic form), the word copy and the name of the reproducing institution, proof that a copy for legal evidence was reproduced lawfully, the exclusion of personal information, and fees set on a legal basis. This tool checks the issue number and date, the statement against the original and the certifier, the copy mark, and unit price × quantity against the fee.",
"낮은 점수는 “이 발급은 아직 증명으로 서지 못한다”는 뜻입니다. 공개 여부의 적법성이나 담당자의 책임에 대한 판단이 아니며, 기록물공개심의회 심의·정보공개 심사·감사를 대신하지 않습니다. 기관의 조례·업무규정이 수수료를 다르게 정하면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this issuance cannot yet stand as proof”. It is not a judgment on the legality of an access decision or on the responsibility of an officer, and does not replace a records access review, an information disclosure review or an audit. Where an ordinance or service rule sets a different fee, that value prevails. This page is not an audit or a staff appraisal.",
"기록물 열람·사본·등본·인증 발급 대장을 여덟 신호와 견주어, 청구 사유·공개 근거·결정 기한·수수료·인증과 표시의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a records reading, copy, certified copy and attestation register against eight signals and points, row by row, to gaps in ground, legal basis, decision deadline, fee, attestation and marking. The register is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Certline — what does that copy prove?";
  var META_EN = {"og:locale": "en_US", "og:title": "What does that copy prove?", "og:description": "A copy is not a sheet of paper. Ground, legal basis, ten-day decision, fee, attestation, marking — row by row. Never sent.", "twitter:title": "Certline — what does that copy prove?", "twitter:description": "Four grounds under article 37, ten-day decision, extension notice, per-sheet fee, certified-true-copy wording, copy mark and review notice. Eight signals on an issuance register.", "og:image:alt": "Certline screen — eight signals on a records issuance register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
