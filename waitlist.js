// 대기자 신청 폼. 외부 스크립트·추적기 없이 Supabase Edge Function waitlist 로 POST 한다.
// 요청 형식 출처: re1yun/petwidget supabase/functions/waitlist/index.ts (action 생략 = signup).
(function () {
  "use strict";

  var CONSENT_COPY_VERSION = "v2";
  var PLACEHOLDER = "__WAITLIST_ENDPOINT__";

  var MESSAGES = {
    invalid_email: "이메일 주소를 다시 확인해 주세요.",
    launch_notice_required: "[필수] 출시 안내 이메일 수신에 동의해야 신청할 수 있어요.",
    age16_confirmation_required: "만 16세 이상 확인이 필요해요.",
    invalid_consent_copy_version: "신청 정보를 처리하지 못했어요. 페이지를 새로 고친 뒤 다시 시도해 주세요.",
    origin_not_allowed: "허용되지 않은 주소에서의 요청이에요. 공식 안내 페이지에서 다시 시도해 주세요.",
    already_registered: "이미 신청된 이메일이에요. 출시되면 이 주소로 알려 드릴게요.",
    consent_copy_version_required: "신청 정보를 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
    invalid_opt_in: "선택 동의 값을 처리하지 못했어요. 페이지를 새로 고친 뒤 다시 시도해 주세요.",
    invalid_json: "신청 정보를 처리하지 못했어요. 페이지를 새로 고친 뒤 다시 시도해 주세요.",
    rate_limited: "요청이 많아요. 잠시 뒤 다시 시도해 주세요.",
    server: "서버에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.",
    network: "인터넷 연결을 확인한 뒤 다시 시도해 주세요.",
    not_ready: "신청 접수를 준비 중이에요. 조금만 기다려 주세요.",
    unknown: "신청하지 못했어요. 잠시 뒤 다시 시도해 주세요."
  };

  var form = document.getElementById("waitlist-form");
  if (!form) return;
  var emailInput = document.getElementById("wl-email");
  var launchBox = document.getElementById("wl-launch");
  var ageBox = document.getElementById("wl-age");
  var marketingBox = document.getElementById("wl-marketing");
  var submitBtn = document.getElementById("wl-submit");
  var status = document.getElementById("wl-status");
  var result = document.getElementById("wl-result");
  var codeOut = document.getElementById("wl-code");
  var linkOut = document.getElementById("wl-link");
  var copyBtn = document.getElementById("wl-copy");

  var endpoint = String(window.WAITLIST_ENDPOINT || "");
  var ready = endpoint !== "" && endpoint !== PLACEHOLDER && /^https:\/\//.test(endpoint);

  function query(name, max) {
    var v = new URLSearchParams(window.location.search).get(name);
    if (v === null) return null;
    v = v.trim().slice(0, max);
    return v === "" ? null : v;
  }

  function say(text, isError) {
    status.textContent = text;
    status.className = isError ? "wl-status wl-error" : "wl-status";
  }

  function shareLink(code) {
    var u = new URL(window.location.href);
    u.search = "";
    u.hash = "";
    u.searchParams.set("ref", code);
    return u.toString();
  }

  if (!ready) {
    say(MESSAGES.not_ready, false);
    submitBtn.disabled = true;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!ready) { say(MESSAGES.not_ready, false); return; }

    var email = emailInput.value.trim();
    if (!email || !emailInput.checkValidity()) {
      say(MESSAGES.invalid_email, true);
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
      return;
    }
    emailInput.removeAttribute("aria-invalid");
    if (!launchBox.checked) {
      say(MESSAGES.launch_notice_required, true);
      launchBox.focus();
      return;
    }

    if (!ageBox.checked) { say("만 16세 이상 확인이 필요해요.", true); ageBox.focus(); return; }

    var body = {
      email: email,
      age16_confirmed: true,
      launch_notice_opt_in: true,
      marketing_opt_in: marketingBox.checked === true,
      consent_copy_version: CONSENT_COPY_VERSION
    };
    // DB 는 utm 을 64자로 자른다(waitlist_signup). 추천 코드는 8자.
    var utmSource = query("utm_source", 64);
    var utmCampaign = query("utm_campaign", 64);
    var ref = query("ref", 8);
    if (utmSource) body.utm_source = utmSource;
    if (utmCampaign) body.utm_campaign = utmCampaign;
    if (ref) body.referred_by = ref;

    submitBtn.disabled = true;
    form.setAttribute("aria-busy", "true");
    say("신청하는 중이에요…", false);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "omit",
      referrerPolicy: "no-referrer"
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { status: res.status, ok: res.ok, data: data || {} };
      });
    }).then(function (r) {
      if (r.ok && typeof r.data.referral_code === "string" && r.data.referral_code) {
        var code = r.data.referral_code;
        codeOut.textContent = code;
        var link = shareLink(code);
        linkOut.value = link;
        result.hidden = false;
        form.reset();
        say("신청됐어요. 온둥이 출시되면 이메일로 알려 드릴게요.", false);
        return;
      }
      var key = r.data.error;
      var msg = MESSAGES[key];
      if (!msg) {
        if (r.status === 429) msg = MESSAGES.rate_limited;
        else if (r.status >= 500) msg = MESSAGES.server;
        else msg = MESSAGES.unknown;
      }
      if (key === "invalid_email") emailInput.setAttribute("aria-invalid", "true");
      say(msg, true);
    }).catch(function () {
      say(MESSAGES.network, true);
    }).then(function () {
      submitBtn.disabled = false;
      form.removeAttribute("aria-busy");
    });
  });

  copyBtn.addEventListener("click", function () {
    var text = linkOut.value;
    function done() { say("공유 링크를 복사했어요.", false); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        linkOut.select();
        say("링크를 길게 눌러 복사해 주세요.", false);
      });
    } else {
      linkOut.select();
      say("링크를 길게 눌러 복사해 주세요.", false);
    }
  });
})();
