(() => {
  const notice = document.querySelector("#analytics-notice");
  const settings = document.querySelector("#analytics-settings");
  const allow = document.querySelector("#analytics-allow");
  const decline = document.querySelector("#analytics-decline");
  const id = notice.dataset.measurementId;
  const preferenceKey = "lion-analytics-consent";
  const disableKey = `ga-disable-${id}`;
  const consent = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  let loaded = false;
  let editing = false;

  function startAnalytics() {
    window[disableKey] = false;
    if (loaded) {
      window.gtag("consent", "update", { ...consent, analytics_storage: "granted" });
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", { ...consent, analytics_storage: "granted" });
    window.gtag("set", {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : "",
    });
    window.gtag("js", new Date());
    window.gtag("config", id);
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.append(tag);
  }

  function applyPreference(preference) {
    notice.hidden = true;
    if (preference === "allow") {
      startAnalytics();
    } else {
      window[disableKey] = true;
      if (loaded) window.gtag("consent", "update", { ...consent, analytics_storage: "denied" });
      for (const name of ["_ga", `_ga_${id.slice(2)}`]) {
        document.cookie = `${name}=; Max-Age=0; Path=/`;
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${location.hostname}`;
      }
    }
  }

  function choose(preference) {
    try { localStorage.setItem(preferenceKey, preference); } catch {}
    applyPreference(preference);
    if (editing) {
      editing = false;
      settings.focus();
    }
  }

  settings.hidden = false;
  let preference;
  try { preference = localStorage.getItem(preferenceKey); } catch {}
  if (preference === "allow" || preference === "decline") applyPreference(preference);
  else notice.hidden = false;
  settings.addEventListener("click", () => {
    editing = true;
    notice.hidden = false;
    allow.focus();
  });
  allow.addEventListener("click", () => choose("allow"));
  decline.addEventListener("click", () => choose("decline"));
  window.addEventListener("storage", (event) => {
    if (event.key === preferenceKey && ["allow", "decline"].includes(event.newValue)) {
      applyPreference(event.newValue);
    }
  });
})();
