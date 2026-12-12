/* 운세 페이지(전체운, 학업운, 연애운, 대인운, 금전운) 공통 출력
 * - <body data-page="study"> 처럼 페이지 종류를 읽어서
 *   data/saju-data.js 에서 해당 운세 글 세 개를 골라 채웁니다.
 */
(function () {
  "use strict";

  const PARTS = ["trait", "y2026", "y2027"];

  const pageKey = document.body.dataset.page;
  const fortune = Common.FORTUNES[pageKey];
  const birth = Common.loadBirth();

  // 생일 정보가 없으면 홈으로 보내 입력부터 하게 합니다.
  if (!birth) {
    location.replace("index.html?need=birth");
    return;
  }

  Common.setupNav(birth.code);

  const ilju = Ilju.getIlju(birth.year, birth.month, birth.day);
  const entry = window.SAJU_DATA ? window.SAJU_DATA[ilju.name] : null;
  const texts = entry ? entry[pageKey] : null;

  setField("ilju-name", ilju.name + " 일주");
  setField("birth", Ilju.formatBirth(birth) + "생 · 양력");
  setField("elements", "천간 " + ilju.stem + "(" + ilju.stemElement + ") · 지지 " + ilju.branch + "(" + ilju.branchElement + ")");
  document.title = ilju.name + " 일주 " + fortune.label + " | 일주 운세";

  if (!texts) {
    const errorBox = document.querySelector('[data-field="error"]');
    errorBox.textContent = "운세 데이터를 불러오지 못했습니다. data/saju-data.js 파일이 있는지 확인해 주세요.";
    errorBox.hidden = false;
    return;
  }

  const titles = {
    trait: ilju.name + " 일주의 " + fortune.traitLabel,
    y2026: "2026년 병오년 " + fortune.label,
    y2027: "2027년 정미년 " + fortune.label
  };

  PARTS.forEach(function (part) {
    const block = document.querySelector('[data-part="' + part + '"]');
    block.querySelector(".section-title").textContent = titles[part];
    block.querySelector(".section-body").textContent = texts[part];
  });

  // 결과 전체 복사
  document.getElementById("copy-button").addEventListener("click", function () {
    Common.copyText(buildShareText())
      .then(function () {
        Common.showToast("결과 전체가 클립보드에 복사되었습니다.");
      })
      .catch(function () {
        Common.showToast("복사하지 못했습니다. 다시 시도해 주세요.");
      });
  });

  function buildShareText() {
    const lines = [
      "[일주 운세] " + ilju.name + " 일주 · " + fortune.label,
      "생년월일: " + Ilju.formatBirth(birth) + " (양력)",
      ""
    ];

    PARTS.forEach(function (part) {
      lines.push("■ " + titles[part]);
      lines.push(texts[part]);
      lines.push("");
    });

    // 배포된 사이트에서는 결과 페이지 주소도 함께 복사합니다.
    if (location.protocol === "http:" || location.protocol === "https:") {
      lines.push("확인하기: " + location.origin + location.pathname + "?b=" + birth.code);
    }

    return lines.join("\n").trim();
  }

  function setField(name, value) {
    const element = document.querySelector('[data-field="' + name + '"]');
    if (element) {
      element.textContent = value;
    }
  }
})();
