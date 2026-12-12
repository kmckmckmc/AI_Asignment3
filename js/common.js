/* 모든 페이지에서 함께 쓰는 기능
 * - 생년월일 저장과 불러오기
 * - 상단 메뉴, 페이지 이동 링크 처리
 * - 클립보드 복사, 알림 메시지
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "ilju-fortune-birth";

  // 운세 종류 (메뉴 순서와 같음)
  const FORTUNES = {
    overall: { label: "전체운", traitLabel: "성향", file: "overall.html" },
    study: { label: "학업운", traitLabel: "학업 성향", file: "study.html" },
    love: { label: "연애운", traitLabel: "연애 성향", file: "love.html" },
    people: { label: "대인운", traitLabel: "대인 관계 성향", file: "people.html" },
    money: { label: "금전운", traitLabel: "재물 성향", file: "money.html" }
  };

  function saveBirth(code) {
    try {
      global.localStorage.setItem(STORAGE_KEY, code);
    } catch (error) {
      // 브라우저 저장소를 쓸 수 없으면 주소의 ?b= 값만으로 동작합니다.
    }
  }

  function readStoredBirth() {
    try {
      return global.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  /**
   * 생년월일 불러오기
   * 1순위: 주소의 ?b=20000101 값
   * 2순위: 브라우저 저장소
   * 둘 다 없으면 null
   */
  function loadBirth() {
    const fromUrl = new URLSearchParams(global.location.search).get("b");
    if (fromUrl) {
      const parsed = Ilju.parseBirth(fromUrl);
      if (parsed.ok) {
        saveBirth(parsed.code);
        return parsed;
      }
    }

    const stored = readStoredBirth();
    if (stored) {
      const parsedStored = Ilju.parseBirth(stored);
      if (parsedStored.ok) {
        return parsedStored;
      }
    }
    return null;
  }

  /** 링크 주소 뒤에 ?b=생년월일 을 붙입니다. */
  function withBirth(href, code) {
    const base = href.split("?")[0];
    return code ? base + "?b=" + encodeURIComponent(code) : base;
  }

  /**
   * data-nav(상단 메뉴), data-link(본문 링크)가 붙은 링크에 생년월일을 붙이고,
   * 지금 보고 있는 페이지의 메뉴를 강조합니다.
   */
  function setupNav(code) {
    const current = global.document.body.dataset.page;
    const links = global.document.querySelectorAll("a[data-nav], a[data-link]");

    links.forEach(function (link) {
      const target = link.dataset.nav || link.dataset.link;

      if (FORTUNES[target]) {
        link.setAttribute("href", withBirth(FORTUNES[target].file, code));
      }
      if (link.dataset.nav && target === current) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  /** 클립보드 복사: 최신 방식이 안 되면 예전 방식으로 한 번 더 시도합니다. */
  function copyText(text) {
    if (global.navigator.clipboard && global.isSecureContext) {
      return global.navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      const area = global.document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      global.document.body.appendChild(area);
      area.select();

      let copied = false;
      try {
        copied = global.document.execCommand("copy");
      } catch (error) {
        copied = false;
      }
      global.document.body.removeChild(area);

      if (copied) {
        resolve();
      } else {
        reject(new Error("복사 실패"));
      }
    });
  }

  let toastTimer = null;

  /** 화면 아래에 잠깐 나타났다 사라지는 알림 */
  function showToast(message) {
    const toast = global.document.getElementById("toast");
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  global.Common = {
    FORTUNES: FORTUNES,
    saveBirth: saveBirth,
    loadBirth: loadBirth,
    withBirth: withBirth,
    setupNav: setupNav,
    copyText: copyText,
    showToast: showToast
  };
})(window);
