// Página /imersao/: mantém os links de inscrição apontando para o checkout configurado em config.js.
(function () {
  var cfg = window.CAVENATTI || {};
  var checkoutUrl = cfg.checkoutImersao;
  if (!checkoutUrl) return;

  document.querySelectorAll('[data-checkout-imersao]').forEach(function (link) {
    link.setAttribute('href', checkoutUrl);
  });
})();
