/* ==========================================================================
   Life Forecast — 공용 이미지 저장 · SNS 공유 도구 (share-kit.js)
   - iOS Safari / 카카오톡·인스타 인앱 브라우저에서 <a download>가 먹히지 않는 문제 보완
   - 이미지 저장: ① 파일 공유(canShare) 지원 시 공유 시트 → ② PC는 파일 다운로드
                → ③ 모바일·인앱은 '길게 눌러 사진에 저장' 미리보기 모달
   - SNS 공유: 공유하기(navigator.share, 미지원 시 링크 복사) · X 공유 · 링크 복사
   - 페이지마다 <script src="share-kit.js">로 불러 쓰며, 디자인은 각 페이지 CSS를 건드리지 않는다.
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------- 문구 */
  var STR = {
    ko: {
      sns: 'SNS 공유', share: '공유하기', x: 'X(트위터) 공유', copy: '링크 복사',
      copied: '링크를 복사했어요. 붙여넣기만 하면 됩니다.',
      title: '인생예보',
      hold: '이미지를 길게 눌러 사진에 저장하세요',
      holdSub: '아래 이미지를 길게 누르면 ‘사진에 저장’이 나옵니다. 이 창을 닫으면 저장되지 않습니다.',
      close: '닫기',
      fail: '이미지를 만들지 못했어요',
      saved: '이미지를 저장했어요',
      nofile: '이 브라우저는 이미지 공유를 지원하지 않아 파일로 저장했어요'
    },
    en: {
      sns: 'Share', share: 'Share', x: 'Share on X', copy: 'Copy link',
      copied: 'Link copied. Paste it anywhere.',
      title: 'Life Forecast',
      hold: 'Press and hold the image to save it to Photos',
      holdSub: 'Touch and hold the image, then choose “Save to Photos”. Nothing is saved if you close this window.',
      close: 'Close',
      fail: 'Could not create the image',
      saved: 'Image saved',
      nofile: 'This browser cannot share images, so the card was saved as a file'
    },
    ja: {
      sns: 'シェア', share: 'シェアする', x: 'Xでシェア', copy: 'リンクをコピー',
      copied: 'リンクをコピーしました。貼り付けるだけで使えます。',
      title: 'ライフ予報',
      hold: '画像を長押しして写真に保存',
      holdSub: '下の画像を長押しすると「写真に保存」が表示されます。この画面を閉じると保存されません。',
      close: '閉じる',
      fail: '画像を作成できませんでした',
      saved: '画像を保存しました',
      nofile: 'このブラウザは画像シェアに対応していないため、ファイルとして保存しました'
    },
    'zh-CN': {
      sns: '分享', share: '分享', x: '分享到 X', copy: '复制链接',
      copied: '链接已复制，粘贴即可使用。',
      title: '人生预报',
      hold: '长按图片保存到相册',
      holdSub: '长按下方图片，选择“保存图像”。关闭此窗口则不会保存。',
      close: '关闭',
      fail: '无法生成图片',
      saved: '图片已保存',
      nofile: '此浏览器不支持图片分享，已改为保存文件'
    },
    'zh-TW': {
      sns: '分享', share: '分享', x: '分享到 X', copy: '複製連結',
      copied: '已複製連結，貼上即可使用。',
      title: '人生預報',
      hold: '長按圖片儲存到相簿',
      holdSub: '長按下方圖片，選擇「儲存影像」。關閉此視窗則不會儲存。',
      close: '關閉',
      fail: '無法產生圖片',
      saved: '圖片已儲存',
      nofile: '此瀏覽器不支援圖片分享，已改為儲存檔案'
    },
    es: {
      sns: 'Compartir', share: 'Compartir', x: 'Compartir en X', copy: 'Copiar enlace',
      copied: 'Enlace copiado. Pégalo donde quieras.',
      title: 'Life Forecast',
      hold: 'Mantén pulsada la imagen para guardarla en Fotos',
      holdSub: 'Mantén pulsada la imagen y elige «Guardar en Fotos». Si cierras esta ventana no se guarda nada.',
      close: 'Cerrar',
      fail: 'No se pudo crear la imagen',
      saved: 'Imagen guardada',
      nofile: 'Este navegador no comparte imágenes, así que la tarjeta se guardó como archivo'
    },
    pt: {
      sns: 'Compartilhar', share: 'Compartilhar', x: 'Compartilhar no X', copy: 'Copiar link',
      copied: 'Link copiado. Cole onde quiser.',
      title: 'Life Forecast',
      hold: 'Toque e segure a imagem para salvar em Fotos',
      holdSub: 'Toque e segure a imagem e escolha “Salvar em Fotos”. Se fechar esta janela nada é salvo.',
      close: 'Fechar',
      fail: 'Não foi possível criar a imagem',
      saved: 'Imagem salva',
      nofile: 'Este navegador não compartilha imagens, então o cartão foi salvo como arquivo'
    },
    fr: {
      sns: 'Partager', share: 'Partager', x: 'Partager sur X', copy: 'Copier le lien',
      copied: 'Lien copié. Collez-le où vous voulez.',
      title: 'Life Forecast',
      hold: 'Appuyez longuement sur l’image pour l’enregistrer dans Photos',
      holdSub: 'Appuyez longuement sur l’image puis choisissez « Enregistrer dans Photos ». Si vous fermez cette fenêtre, rien n’est enregistré.',
      close: 'Fermer',
      fail: 'Impossible de créer l’image',
      saved: 'Image enregistrée',
      nofile: 'Ce navigateur ne partage pas les images, la carte a donc été enregistrée en fichier'
    },
    de: {
      sns: 'Teilen', share: 'Teilen', x: 'Auf X teilen', copy: 'Link kopieren',
      copied: 'Link kopiert. Einfach einfügen.',
      title: 'Life Forecast',
      hold: 'Bild lange drücken, um es in Fotos zu sichern',
      holdSub: 'Bild lange drücken und „In Fotos sichern“ wählen. Beim Schließen wird nichts gespeichert.',
      close: 'Schließen',
      fail: 'Bild konnte nicht erstellt werden',
      saved: 'Bild gespeichert',
      nofile: 'Dieser Browser teilt keine Bilder, die Karte wurde als Datei gespeichert'
    },
    id: {
      sns: 'Bagikan', share: 'Bagikan', x: 'Bagikan ke X', copy: 'Salin tautan',
      copied: 'Tautan disalin. Tempel di mana saja.',
      title: 'Life Forecast',
      hold: 'Tekan lama gambar untuk menyimpan ke Foto',
      holdSub: 'Tekan lama gambar lalu pilih “Simpan ke Foto”. Menutup jendela ini tidak menyimpan apa pun.',
      close: 'Tutup',
      fail: 'Gagal membuat gambar',
      saved: 'Gambar tersimpan',
      nofile: 'Browser ini tidak mendukung berbagi gambar, kartu disimpan sebagai berkas'
    }
  };

  var LANG = 'ko';
  function L(l) { return STR[l] || STR.en; }

  /* ------------------------------------------------------------ 환경 판별 */
  var UA = (global.navigator && navigator.userAgent) || '';
  var IS_IOS = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && (navigator.maxTouchPoints || 0) > 1);
  var IS_ANDROID = /Android/i.test(UA);
  var IS_MOBILE = IS_IOS || IS_ANDROID || /Mobile|IEMobile|Opera Mini|Windows Phone/i.test(UA);
  function isDesktop() { return !IS_MOBILE; }

  function baseUrl() { return global.location.href.split('#')[0].split('?')[0]; }

  /* -------------------------------------------------------------- 토스트 */
  function toast(msg) {
    var el = document.getElementById('toast-banner');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._lfT);
      el._lfT = setTimeout(function () { el.classList.remove('show'); }, 2600);
      return;
    }
    el = document.getElementById('toast');
    if (el) {
      el.textContent = msg;
      el.classList.add('on');
      clearTimeout(el._lfT);
      el._lfT = setTimeout(function () { el.classList.remove('on'); }, 2600);
      return;
    }
    ensureStyle();
    el = document.getElementById('lf-share-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lf-share-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = 'on';
    clearTimeout(el._lfT);
    el._lfT = setTimeout(function () { el.className = ''; }, 2600);
  }

  /* ------------------------------------------------------ dataURL ↔ Blob */
  function dataUrlToBlob(d) {
    var i = d.indexOf(',');
    var head = d.slice(0, i), body = d.slice(i + 1);
    var m = head.match(/data:([^;]+)/);
    var mime = (m && m[1]) || 'image/png';
    if (/;base64/.test(head)) {
      var bin = atob(body), len = bin.length, arr = new Uint8Array(len);
      for (var k = 0; k < len; k++) arr[k] = bin.charCodeAt(k);
      return new Blob([arr], { type: mime });
    }
    return new Blob([decodeURIComponent(body)], { type: mime });
  }

  function download(dataUrl, filename) {
    var href = dataUrl, objUrl = null;
    try {
      objUrl = URL.createObjectURL(dataUrlToBlob(dataUrl));
      href = objUrl;
    } catch (e) { href = dataUrl; }
    var a = document.createElement('a');
    a.href = href;
    a.download = filename || 'life-forecast.png';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (objUrl) setTimeout(function () { try { URL.revokeObjectURL(objUrl); } catch (e) {} }, 8000);
  }

  /* ------------------------------------------------------- 모달(길게 눌러 저장) */
  var styleDone = false;
  function ensureStyle() {
    if (styleDone) return;
    styleDone = true;
    var s = document.createElement('style');
    s.id = 'lf-share-style';
    s.textContent = [
      '#lf-save-modal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;',
      'background:rgba(14,11,24,.74);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);padding:16px;}',
      '#lf-save-modal.on{display:flex;}',
      '#lf-save-modal .lf-sm{width:100%;max-width:420px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;',
      'background:#fff;color:#211b32;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.45);',
      'font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;}',
      '#lf-save-modal .lf-sm-head{padding:16px 18px 10px;}',
      '#lf-save-modal .lf-sm-title{margin:0;font-size:15px;font-weight:800;line-height:1.4;}',
      '#lf-save-modal .lf-sm-sub{margin:6px 0 0;font-size:12px;line-height:1.6;color:#6b6580;}',
      '#lf-save-modal .lf-sm-body{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 18px 8px;text-align:center;}',
      '#lf-save-modal .lf-sm-body img{display:inline-block;width:auto;max-width:100%;max-height:58vh;border-radius:12px;',
      'box-shadow:0 8px 24px rgba(0,0,0,.2);-webkit-touch-callout:default;touch-callout:default;user-select:auto;-webkit-user-select:auto;}',
      '#lf-save-modal .lf-sm-foot{padding:12px 18px 16px;}',
      '#lf-save-modal .lf-sm-btn{width:100%;min-height:46px;border-radius:12px;border:1px solid #d8d3e6;background:#f4f2fa;',
      'color:#211b32;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;}',
      '#lf-save-modal .lf-sm-btn:active{background:#e8e3f5;}',
      '#lf-share-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(10px);z-index:2147483001;',
      'max-width:88vw;padding:11px 16px;border-radius:12px;background:rgba(20,16,32,.92);color:#fff;font-size:13px;line-height:1.45;',
      'opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;',
      'font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;}',
      '#lf-share-toast.on{opacity:1;transform:translateX(-50%) translateY(0);}'
    ].join('');
    document.head.appendChild(s);
  }

  function closeModal() {
    var m = document.getElementById('lf-save-modal');
    if (m) m.classList.remove('on');
    document.removeEventListener('keydown', modalKey);
  }
  function modalKey(e) {
    if (e.key === 'Escape' || e.keyCode === 27) closeModal();
  }

  function openModal(dataUrl, lang) {
    ensureStyle();
    var t = L(lang || LANG);
    var m = document.getElementById('lf-save-modal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'lf-save-modal';
      m.innerHTML = '<div class="lf-sm" role="dialog" aria-modal="true" aria-labelledby="lf-sm-title">' +
        '<div class="lf-sm-head"><p class="lf-sm-title" id="lf-sm-title"></p><p class="lf-sm-sub"></p></div>' +
        '<div class="lf-sm-body"><img alt=""></div>' +
        '<div class="lf-sm-foot"><button type="button" class="lf-sm-btn"></button></div>' +
        '</div>';
      document.body.appendChild(m);
      m.addEventListener('click', function (e) { if (e.target === m) closeModal(); });
      m.querySelector('.lf-sm-btn').addEventListener('click', closeModal);
    }
    m.querySelector('.lf-sm-title').textContent = t.hold;
    m.querySelector('.lf-sm-sub').textContent = t.holdSub;
    m.querySelector('.lf-sm-btn').textContent = t.close;
    var img = m.querySelector('img');
    img.src = dataUrl;
    img.alt = t.hold;
    m.classList.add('on');
    document.addEventListener('keydown', modalKey);
  }

  /* --------------------------------------------------------------- 저장 */
  function fallbackSave(dataUrl, o, t) {
    if (isDesktop()) {
      download(dataUrl, o.filename);
      toast(o.savedText || t.saved);
      return;
    }
    openModal(dataUrl, o.lang || LANG);
  }

  /* o = {dataUrl, filename, title, text, lang, savedText, failText} */
  function saveImage(o) {
    o = o || {};
    var t = L(o.lang || LANG);
    if (!o.dataUrl) { toast(o.failText || t.fail); return; }

    /* ① 파일 공유가 되는 환경(iOS Safari 등)은 공유 시트에서 '이미지 저장'을 고르게 한다.
          navigator.share는 사용자 제스처가 있어야 하므로 비동기 처리 없이 바로 호출한다. */
    if (!isDesktop() && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      var file = null, can = false;
      try {
        file = new File([dataUrlToBlob(o.dataUrl)], o.filename || 'life-forecast.png', { type: 'image/png' });
      } catch (e) { file = null; }
      if (file) { try { can = navigator.canShare({ files: [file] }); } catch (e2) { can = false; } }
      if (can) {
        try {
          var p = navigator.share({ files: [file], title: o.title || t.title, text: o.text || '' });
          if (p && typeof p.catch === 'function') {
            p.catch(function (err) {
              if (err && err.name === 'AbortError') return; /* 사용자가 취소 — 조용히 넘어간다 */
              fallbackSave(o.dataUrl, o, t);
            });
          }
          return;
        } catch (e3) { /* 동기 예외 → 폴백 */ }
      }
    }

    /* ② PC는 파일 다운로드, ③ 모바일·인앱은 길게 눌러 저장 모달 */
    fallbackSave(o.dataUrl, o, t);
  }

  /* --------------------------------------------------------------- 복사 */
  function legacyCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt)['catch'](function () { legacyCopy(txt); });
    }
    legacyCopy(txt);
    return Promise.resolve();
  }
  function copyLink(url, o) {
    var t = L((o && o.lang) || LANG);
    copyText(url || baseUrl()).then(function () {
      toast((o && o.copiedText) || t.copied);
    });
  }

  /* --------------------------------------------------------------- 공유 */
  /* o = {title, text, url, lang, copiedText} */
  function sharePage(o) {
    o = o || {};
    var t = L(o.lang || LANG);
    var url = o.url || baseUrl();
    if (typeof navigator.share === 'function') {
      try {
        var p = navigator.share({ title: o.title || document.title || t.title, text: o.text || '', url: url });
        if (p && typeof p['catch'] === 'function') {
          p['catch'](function (err) {
            if (err && err.name === 'AbortError') return;
            copyLink(url, o);
          });
        }
        return;
      } catch (e) { /* 동기 예외 → 복사 폴백 */ }
    }
    copyLink(url, o);
  }

  function xUrl(text, url) {
    return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text || '') +
      '&url=' + encodeURIComponent(url || baseUrl());
  }

  global.LFShare = {
    setLang: function (l) { if (STR[l]) LANG = l; },
    getLang: function () { return LANG; },
    t: function (k) { return L(LANG)[k]; },
    strings: function (l) { return L(l || LANG); },
    saveImage: saveImage,
    sharePage: sharePage,
    copyLink: copyLink,
    copyText: copyText,
    xUrl: xUrl,
    toast: toast,
    openModal: function (dataUrl, l) { openModal(dataUrl, l || LANG); },
    closeModal: closeModal,
    download: download,
    isMobile: function () { return IS_MOBILE; },
    isDesktop: isDesktop,
    baseUrl: baseUrl
  };
})(window);
