(function () {
  function placeRequirement() {
    var blocks = Array.prototype.slice.call(document.querySelectorAll(".api-requirement"));
    if (!blocks.length) return;
    var host =
      document.querySelector("#content-area") ||
      document.querySelector("article") ||
      document.querySelector("[data-layout-item='content']") ||
      document.querySelector("main");
    if (!host) return;
    var block = blocks[blocks.length - 1];
    for (var i = 0; i < blocks.length - 1; i++) blocks[i].remove();
    var footer = host.querySelector(":scope > .border-t");
    if (footer) {
      if (block.nextElementSibling !== footer) host.insertBefore(block, footer);
    } else if (block.parentElement !== host || host.lastElementChild !== block) {
      host.appendChild(block);
    }
  }

  function schedule() {
    placeRequirement();
    window.setTimeout(placeRequirement, 300);
    window.setTimeout(placeRequirement, 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule);
  } else {
    schedule();
  }
  window.addEventListener("mintlify:navigate", schedule);
})();
