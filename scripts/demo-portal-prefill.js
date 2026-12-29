// Install on demo.kingasterisk.com only, in the public sample login templates.
// Render the same HTML-escaped sample values already displayed to visitors:
// Load this file with defer, data-demo-user and data-demo-password on its script tag.
// Use the matching sample for each template. Never supply a private account.
(() => {
  const { demoUser, demoPassword } = document.currentScript.dataset;
  if (!demoUser || !demoPassword) return;
  const sites = new Set(["https://kingasterisk.com", "https://www.kingasterisk.com", "http://127.0.0.1:5173"]);
  function fill() {
    for (const form of document.forms) {
      if (new URL(form.action).origin !== location.origin || form.method !== "post") continue;
      for (const [id, key] of [["user","pass"], ["phone_login","phone_pass"], ["VD_login","VD_pass"]]) {
        const user = form.elements.namedItem(id);
        const password = form.elements.namedItem(key);
        if (!(user instanceof HTMLInputElement) || !(password instanceof HTMLInputElement) ||
            user.type === "hidden" || password.type !== "password" || user.value || password.value) continue;
        user.value = demoUser;
        password.value = demoPassword;
        for (const input of [user, password]) {
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
        return;
      }
    }
  }
  if (window === parent) fill();
  else window.addEventListener("message", event => {
    if (event.source === parent && sites.has(event.origin) &&
        event.data?.type === "kingasterisk:fill-public-demo") fill();
  });
})();
