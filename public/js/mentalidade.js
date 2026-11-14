// Página /mentalidade-faixa-preta/: validação, máscara de WhatsApp e envio para a aba "Hotmart" da planilha.
(function () {
  var form = document.getElementById('form-mentalidade');
  if (!form) return;

  var nomeInput = document.getElementById('nome');
  var emailInput = document.getElementById('email');
  var whatsInput = document.getElementById('whats');
  var aviso = document.getElementById('aviso-form');
  var sucesso = document.getElementById('sucesso-form');
  var btnReset = document.getElementById('btn-outro-cadastro');
  var btnSubmit = form.querySelector('button[type="submit"]');
  var btnLabel = btnSubmit ? btnSubmit.querySelector('span') : null;
  var labelOriginal = btnLabel ? btnLabel.textContent : 'Quero acesso prioritário';

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var editados = new WeakSet();
  var enviados = false;

  function formatarWhatsapp(valor) {
    var d = valor.replace(/\D/g, '');
    if (!d) return '';
    if (d.length <= 2) return d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7, 11);
    if (d.slice(0, 2) === '55' && d.length <= 13) {
      return '+55 (' + d.slice(2, 4) + ') ' + d.slice(4, 9) + '-' + d.slice(9, 13);
    }
    return '+' + d.slice(0, 15);
  }

  function campoValido(input) {
    var val = input.value.trim();
    if (input === nomeInput) return val.length >= 2;
    if (input === emailInput) return emailRegex.test(val);
    if (input === whatsInput) return val.replace(/\D/g, '').length >= 10;
    return true;
  }

  function atualizarErroCampo(input, mostrar) {
    var errorId = input.getAttribute('data-error');
    var errorEl = errorId ? document.getElementById(errorId) : null;
    input.classList.toggle('is-invalid', mostrar);
    input.setAttribute('aria-invalid', mostrar ? 'true' : 'false');
    if (errorEl) {
      errorEl.hidden = !mostrar;
    }
    if (errorId) {
      if (mostrar) {
        input.setAttribute('aria-describedby', errorId);
      } else {
        input.removeAttribute('aria-describedby');
      }
    }
  }

  [nomeInput, emailInput, whatsInput].forEach(function (input) {
    if (!input) return;

    input.addEventListener('input', function () {
      if (input === whatsInput) {
        var formatted = formatarWhatsapp(input.value);
        if (input.value !== formatted) {
          input.value = formatted;
        }
      }
      editados.add(input);
      if (input.getAttribute('aria-invalid') === 'true' && campoValido(input)) {
        atualizarErroCampo(input, false);
      }
      if (aviso.textContent && !enviados) {
        aviso.textContent = '';
        aviso.className = 'mfp-aviso';
      }
    });

    input.addEventListener('blur', function () {
      if (editados.has(input)) {
        atualizarErroCampo(input, !campoValido(input));
      }
    });
  });

  function resetarEstadoBotao() {
    if (btnSubmit) btnSubmit.disabled = false;
    if (btnLabel) btnLabel.textContent = labelOriginal;
    enviados = false;
  }

  function concluirEnvio(checkoutHotmart) {
    if (checkoutHotmart) {
      window.location.href = checkoutHotmart;
      return;
    }
    aviso.textContent = '';
    aviso.className = 'mfp-aviso';
    form.hidden = true;
    sucesso.hidden = false;
    resetarEstadoBotao();
    sucesso.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (enviados) return;

    var campos = [nomeInput, emailInput, whatsInput];
    var primeiroInvalido = null;

    campos.forEach(function (input) {
      if (!input) return;
      editados.add(input);
      var invalido = !campoValido(input);
      atualizarErroCampo(input, invalido);
      if (invalido && !primeiroInvalido) {
        primeiroInvalido = input;
      }
    });

    if (primeiroInvalido) {
      aviso.className = 'mfp-aviso';
      aviso.textContent = 'Revise os campos destacados antes de enviar.';
      primeiroInvalido.focus();
      return;
    }

    var cfg = window.CAVENATTI || {};
    var sheetUrl = cfg.sheetUrl || 'https://script.google.com/macros/s/AKfycby4eLwOEmWBFy-3IvZpaCOeqI6uyniPZ1MVYwMp-6RXjOVMYwl-1FtHz9NMJDj2H6DL_A/exec';
    var checkoutHotmart = cfg.checkoutHotmart || '';

    var payload = {
      aba: 'Hotmart',
      produto: 'Mentalidade Faixa Preta',
      nome: nomeInput.value.trim(),
      email: emailInput.value.trim(),
      whatsapp: whatsInput.value.trim(),
      ingresso: 'Hotmart - Lista de Espera',
      dataHora: new Date().toISOString()
    };

    enviados = true;
    if (btnSubmit) btnSubmit.disabled = true;
    if (btnLabel) btnLabel.textContent = checkoutHotmart ? 'Redirecionando...' : 'Enviando cadastro...';
    aviso.className = 'mfp-aviso is-sending';
    aviso.textContent = checkoutHotmart
      ? 'Registrando seus dados e abrindo a Hotmart...'
      : 'Registrando seu cadastro na lista prioritária...';

    var targetUrl = sheetUrl + (sheetUrl.indexOf('?') === -1 ? '?aba=Hotmart' : '&aba=Hotmart');

    fetch(targetUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () {
      concluirEnvio(checkoutHotmart);
    }).catch(function () {
      if (checkoutHotmart) {
        concluirEnvio(checkoutHotmart);
        return;
      }
      resetarEstadoBotao();
      aviso.className = 'mfp-aviso';
      aviso.textContent = 'Não foi possível enviar agora. Verifique sua conexão e tente novamente.';
    });
  });

  if (btnReset) {
    btnReset.addEventListener('click', function () {
      form.reset();
      [nomeInput, emailInput, whatsInput].forEach(function (input) {
        if (!input) return;
        editados.delete(input);
        atualizarErroCampo(input, false);
      });
      aviso.textContent = '';
      aviso.className = 'mfp-aviso';
      sucesso.hidden = true;
      form.hidden = false;
      resetarEstadoBotao();
      if (nomeInput) nomeInput.focus();
    });
  }
})();
