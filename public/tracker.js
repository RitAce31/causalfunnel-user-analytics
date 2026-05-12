(function () {
  var storageKey = "cf_session_id";
  var endpoint = "/api/events";

  function createSessionId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    return "sess_" + Date.now() + "_" + Math.random().toString(16).slice(2);
  }

  function getSessionId() {
    try {
      var existing = window.localStorage.getItem(storageKey);
      if (existing) return existing;

      var next = createSessionId();
      window.localStorage.setItem(storageKey, next);
      return next;
    } catch {
      return createSessionId();
    }
  }

  function sendEvent(event) {
    var payload = JSON.stringify({
      session_id: getSessionId(),
      type: event.type,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      x: event.x,
      y: event.y,
    });

    if (navigator.sendBeacon) {
      var blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      sendEvent({ type: "page_view" });
    });
  } else {
    sendEvent({ type: "page_view" });
  }

  document.addEventListener(
    "click",
    function (event) {
      sendEvent({
        type: "click",
        x: event.clientX,
        y: event.clientY,
      });
    },
    { passive: true },
  );
})();
