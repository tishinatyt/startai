(function (window) {
  'use strict';

  var BOT = '8741925031:AAHacGEzHZFa3OHe81g1C07tTEBEr-jVaHk';
  var CHAT = '503549265';

  // Form-encoded body is a "simple" request: no CORS preflight, fewer ways for a browser or extension to block it.
  function post(params) {
    return fetch('https://api.telegram.org/bot' + BOT + '/sendMessage', {
      method: 'POST',
      body: new URLSearchParams(params)
    }).then(function (response) {
      return response.json().catch(function () {
        return { ok: false, error_code: response.status, description: 'HTTP ' + response.status };
      });
    });
  }

  function fail(result) {
    var error = new Error(result.description || ('Telegram error ' + result.error_code));
    error.code = result.error_code;
    throw error;
  }

  // Sends with Markdown; if Telegram can't parse it (400), resends the same text as plain text so the lead is never lost.
  window.STARTAI_SEND_LEAD = function (text) {
    return post({ chat_id: CHAT, text: text, parse_mode: 'Markdown' }).then(function (result) {
      if (result.ok) return result;
      if (result.error_code === 400) {
        return post({ chat_id: CHAT, text: text.replace(/[*_`]/g, '') }).then(function (plain) {
          return plain.ok ? plain : fail(plain);
        });
      }
      return fail(result);
    });
  };
})(window);
