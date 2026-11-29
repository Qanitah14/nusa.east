/* NUSA EAST — pembatas input numerik.
   Berlaku untuk nomor telepon/WhatsApp, umur, dan field yang ditandai data-numeric-only.
   Memfilter ketikan, paste, drag-drop, dan input dari perangkat mobile. */
(() => {
  "use strict";

  const selector = [
  'input[type="tel"]',
  'input[data-numeric-only]',
  'input[name*="phone" i]',
  'input[id*="phone" i]',
  'input[name*="whatsapp" i]',
  'input[id*="whatsapp" i]',
  'input[name*="age" i]',
  'input[id*="age" i]',
  'input[name*="umur" i]',
  'input[id*="umur" i]',
  'input#brandTarget'
].join(",");

  function normalize(input) {
    const before = input.value;
    const max = Number(input.getAttribute("maxlength")) || 20;
    const digits = before.replace(/[^0-9]/g, "").slice(0, max);
    if (before !== digits) {
      const start = input.selectionStart;
      input.value = digits;
      if (document.activeElement === input && start !== null) {
        const pos = Math.min(digits.length, start);
        try { input.setSelectionRange(pos, pos); } catch (_) {}
      }
    }
  }

  function bind(input) {
    if (input.dataset.numericOnlyBound === "true") return;
    input.dataset.numericOnlyBound = "true";
    input.setAttribute("inputmode", "numeric");
    input.setAttribute("pattern", "[0-9]*");
    input.setAttribute("autocomplete", input.type === "tel" ? "tel" : "off");
    input.addEventListener("input", () => normalize(input));
    input.addEventListener("change", () => normalize(input));
    input.addEventListener("paste", () => requestAnimationFrame(() => normalize(input)));
    input.addEventListener("drop", () => requestAnimationFrame(() => normalize(input)));
    input.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey ||
          ["Backspace", "Delete", "Tab", "Enter", "Escape", "ArrowLeft",
           "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      if (event.key.length === 1 && !/[0-9]/.test(event.key)) event.preventDefault();
    });
    normalize(input);
  }

  function scan(scope = document) {
    scope.querySelectorAll(selector).forEach(bind);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scan());
  } else {
    scan();
  }

  // Menangani field numerik yang ditambahkan kemudian oleh form dinamis.
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach((node) => {
      if (node.nodeType !== 1) return;
      if (node.matches?.(selector)) bind(node);
      scan(node);
    }));
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
