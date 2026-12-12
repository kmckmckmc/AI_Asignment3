/* 홈 페이지: 생년월일 입력과 일주 미리 보기 */
(function () {
  "use strict";

  const form = document.getElementById("birth-form");
  const input = document.getElementById("birth-input");
  const preview = document.getElementById("birth-preview");
  const message = document.getElementById("form-message");
  const recentBox = document.getElementById("recent-box");
  const defaultHint = preview.textContent;

  const saved = Common.loadBirth();
  Common.setupNav(saved ? saved.code : null);

  // 생일 없이 운세 페이지에 들어갔다가 되돌아온 경우
  if (new URLSearchParams(location.search).get("need") === "birth") {
    showError("먼저 양력 생년월일 8자리를 입력해 주세요.");
  }

  // 전에 입력한 생일이 있으면 바로 다시 볼 수 있게 보여 줍니다.
  if (saved) {
    const ilju = Ilju.getIlju(saved.year, saved.month, saved.day);
    recentBox.querySelector('[data-field="recent-text"]').textContent =
      Ilju.formatBirth(saved) + "생 · " + ilju.name + " 일주";
    recentBox.hidden = false;
    input.value = saved.code;
  }

  updatePreview();

  // 입력하는 동안 일주를 미리 보여 줍니다.
  input.addEventListener("input", function () {
    clearError();
    updatePreview();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const result = Ilju.parseBirth(input.value);
    if (!result.ok) {
      showError(result.error);
      input.focus();
      return;
    }

    Common.saveBirth(result.code);
    location.href = Common.withBirth("overall.html", result.code);
  });

  function updatePreview() {
    const result = Ilju.parseBirth(input.value);
    if (result.ok) {
      const ilju = Ilju.getIlju(result.year, result.month, result.day);
      preview.textContent = Ilju.formatBirth(result) + " → " + ilju.name + " 일주";
      preview.classList.add("is-ready");
    } else {
      preview.textContent = defaultHint;
      preview.classList.remove("is-ready");
    }
  }

  function showError(text) {
    message.textContent = text;
    input.classList.add("is-error");
  }

  function clearError() {
    message.textContent = "";
    input.classList.remove("is-error");
  }
})();
