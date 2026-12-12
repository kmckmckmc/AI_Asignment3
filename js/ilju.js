/* 일주 계산
 *
 * 원리
 * - 일주는 60갑자가 하루에 하나씩 순서대로 돌아가는 값입니다.
 * - 기준일: 양력 1900년 1월 1일 = 갑술일
 *   (갑자를 0번으로 셀 때 갑술은 10번)
 * - 일주 번호 = (기준일부터 생일까지 지난 날수 + 10) ÷ 60의 나머지
 *
 * 검증 예시
 * - 1900년 1월 1일 → 갑술
 * - 2000년 1월 1일 → 무오
 * - 2024년 1월 1일 → 갑자
 */
(function (global) {
  "use strict";

  const STEMS = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
  const BRANCHES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

  // 화면에 보여 줄 오행 이름
  const STEM_ELEMENTS = ["나무", "나무", "불", "불", "흙", "흙", "쇠", "쇠", "물", "물"];
  const BRANCH_ELEMENTS = ["물", "흙", "나무", "나무", "흙", "불", "불", "흙", "쇠", "쇠", "흙", "물"];

  const BASE_UTC = Date.UTC(1900, 0, 1);
  const BASE_INDEX = 10;
  const DAY_MS = 24 * 60 * 60 * 1000;

  /**
   * 사용자가 입력한 생년월일을 검사합니다.
   * 20000101, 2000/01/01, 2000-01-01, 2000.01.01 을 모두 받습니다.
   * 성공: { ok: true, year, month, day, code: "20000101" }
   * 실패: { ok: false, error: "안내 문구" }
   */
  function parseBirth(raw) {
    const digits = String(raw || "").replace(/[^0-9]/g, "");

    if (digits.length === 0) {
      return fail("생년월일 8자리를 입력해 주세요. 예: 20000101");
    }
    if (digits.length !== 8) {
      return fail("숫자 8자리로 입력해 주세요. 예: 20000101");
    }

    const year = Number(digits.slice(0, 4));
    const month = Number(digits.slice(4, 6));
    const day = Number(digits.slice(6, 8));

    if (year < 1900) {
      return fail("1900년 1월 1일 이후 날짜만 입력할 수 있습니다.");
    }

    // 2월 30일처럼 없는 날짜는 Date가 다음 달로 넘겨 버리므로, 다시 꺼내 비교해서 걸러 냅니다.
    const time = Date.UTC(year, month - 1, day);
    const check = new Date(time);
    if (
      month < 1 || month > 12 ||
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day
    ) {
      return fail("존재하지 않는 날짜입니다. 다시 확인해 주세요.");
    }

    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    if (time > todayUtc) {
      return fail("오늘 이후 날짜는 입력할 수 없습니다.");
    }

    return { ok: true, year: year, month: month, day: day, code: digits };
  }

  function fail(message) {
    return { ok: false, error: message };
  }

  /** 60갑자 번호(0~59)를 돌려줍니다. */
  function getIljuIndex(year, month, day) {
    const days = Math.round((Date.UTC(year, month - 1, day) - BASE_UTC) / DAY_MS);
    return (((days + BASE_INDEX) % 60) + 60) % 60;
  }

  /** 일주 정보: 이름, 천간, 지지, 오행 */
  function getIlju(year, month, day) {
    const index = getIljuIndex(year, month, day);
    const stemIndex = index % 10;
    const branchIndex = index % 12;
    return {
      index: index,
      name: STEMS[stemIndex] + BRANCHES[branchIndex],
      stem: STEMS[stemIndex],
      branch: BRANCHES[branchIndex],
      stemElement: STEM_ELEMENTS[stemIndex],
      branchElement: BRANCH_ELEMENTS[branchIndex]
    };
  }

  /** "2000년 1월 1일" 형태로 바꿉니다. */
  function formatBirth(birth) {
    return birth.year + "년 " + birth.month + "월 " + birth.day + "일";
  }

  const Ilju = {
    STEMS: STEMS,
    BRANCHES: BRANCHES,
    parseBirth: parseBirth,
    getIljuIndex: getIljuIndex,
    getIlju: getIlju,
    formatBirth: formatBirth
  };

  global.Ilju = Ilju;

  // Node.js에서 테스트할 때 쓰는 부분 (브라우저에서는 무시됨)
  if (typeof module !== "undefined" && module.exports) {
    module.exports = Ilju;
  }
})(typeof window !== "undefined" ? window : globalThis);
