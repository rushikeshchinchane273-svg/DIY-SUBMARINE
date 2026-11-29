/*
 * DIY Submarine: start the app once every view has registered itself.
 * Script order (index.html): content.js → core.js → views/*.js → main.js
 */
(function () {
  "use strict";

  if (!window.App || !window.SUB) {
    return;
  }
  window.App.start();
})();
