// TrustPilot Exporter — Popup Script (mode navigation guidée, sécurisé)

(function () {
  'use strict';

  const DISCLAIMER_KEY = 'tp_exporter_disclaimer_v1';

  // ── Éléments DOM ────────────────────────────────
  const screens = {
    disclaimer: document.getElementById('screen-disclaimer'),
    wrong:      document.getElementById('screen-wrong'),
    collecting: document.getElementById('screen-collecting'),
    done:       document.getElementById('screen-done'),
    error:      document.getElementById('screen-error'),
  };

  const companyCard    = document.getElementById('company-card');
  const companyName    = document.getElementById('company-name');
  const trustScore     = document.getElementById('trust-score');
  const totalReviews   = document.getElementById('total-reviews');
  const btnAccept      = document.getElementById('btn-accept-disclaimer');
  const btnCapture     = document.getElementById('btn-capture');
  const collectCount   = document.getElementById('collect-count');
  const collectTotal   = document.getElementById('collect-total');
  const progressFill   = document.getElementById('progress-fill');
  const pagesInfo      = document.getElementById('pages-info');
  const navGuide       = document.getElementById('nav-guide');
  const allDoneMsg     = document.getElementById('all-done-msg');
  const doneTitle      = document.getElementById('done-title');
  const ratingDist     = document.getElementById('rating-distribution');
  const doneMeta       = document.getElementById('done-meta');
  const exportButtons  = document.querySelectorAll('.btn-export');
  const btnCopyJson    = document.getElementById('btn-copy-json');
  const exportResult   = document.getElementById('export-result');
  const btnReset       = document.getElementById('btn-reset');
  const errorMsg       = document.getElementById('error-msg');
  const btnResetError  = document.getElementById('btn-reset-error');

  let currentTabId = null;

  // ── Helpers sécurisés (pas d'innerHTML) ─────────
  function clearChildren(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined) el.textContent = textContent;
    return el;
  }

  // ── Init ────────────────────────────────────────
  async function init() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    currentTabId = tab?.id;

    if (!tab?.url?.match(/trustpilot\.com\/review\//)) {
      showScreen('wrong');
      return;
    }

    const accepted = await getDisclaimerAccepted();
    if (!accepted) {
      showScreen('disclaimer');
      btnAccept.addEventListener('click', async () => {
        await setDisclaimerAccepted();
        loadMainUI(tab.id);
      });
      return;
    }

    loadMainUI(tab.id);
  }

  async function loadMainUI(tabId) {
    let response;
    try {
      response = await chrome.tabs.sendMessage(tabId, { type: 'GET_STATUS' });
    } catch (_) {
      showScreen('wrong');
      return;
    }

    if (!response?.ok || !response.info) {
      showScreen('wrong');
      return;
    }

    renderCompanyCard(response.info);
    bindActions(tabId);

    if (response.allDone) {
      showScreen('done');
      renderDone(response);
    } else {
      showScreen('collecting');
      renderCollecting(response);
    }
  }

  // ── Disclaimer ──────────────────────────────────
  async function getDisclaimerAccepted() {
    return new Promise((resolve) => {
      chrome.storage.local.get(DISCLAIMER_KEY, (r) => resolve(!!r[DISCLAIMER_KEY]));
    });
  }

  async function setDisclaimerAccepted() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [DISCLAIMER_KEY]: Date.now() }, resolve);
    });
  }

  // ── Company card ────────────────────────────────
  function renderCompanyCard(info) {
    companyName.textContent  = info.displayName || info.businessUnit || '—';
    trustScore.textContent   = '\u2605 ' + (info.trustScore || 0) + '/5';
    totalReviews.textContent = (info.totalReviews || 0) + ' avis';
    companyCard.classList.remove('hidden');
  }

  // ── Collecting ──────────────────────────────────
  function renderCollecting(state) {
    const { reviewCount, totalExpected, currentPage, totalPages, pagesCollected, missingPages, allDone } = state;

    collectCount.textContent = String(reviewCount);
    collectTotal.textContent = String(totalExpected);

    const pct = totalExpected > 0 ? Math.round((reviewCount / totalExpected) * 100) : 0;
    progressFill.style.width = Math.max(pct, 2) + '%';

    // Page badges (sécurisé, sans innerHTML)
    clearChildren(pagesInfo);
    const label = createEl('div', null, 'Pages :');
    label.style.marginBottom = '4px';
    label.style.fontWeight = '600';
    pagesInfo.appendChild(label);

    for (let p = 1; p <= totalPages; p++) {
      let cls = 'page-badge ';
      if (pagesCollected.includes(p)) cls += 'page-done';
      else if (p === currentPage) cls += 'page-current';
      else cls += 'page-missing';
      const badge = createEl('span', cls, String(p));
      pagesInfo.appendChild(badge);
    }

    // Bouton capture
    const pageAlreadyCaptured = pagesCollected.includes(currentPage);
    btnCapture.disabled = pageAlreadyCaptured;
    btnCapture.textContent = pageAlreadyCaptured
      ? '\u2713 Page ' + currentPage + ' d\u00e9j\u00e0 captur\u00e9e'
      : '\uD83D\uDCF8 Capturer la page ' + currentPage;

    // Guide navigation
    if (allDone) {
      navGuide.classList.add('hidden');
      allDoneMsg.classList.remove('hidden');
      setTimeout(() => {
        showScreen('done');
        renderDone(state);
      }, 1200);
    } else if (missingPages.length > 0 && pageAlreadyCaptured) {
      navGuide.classList.remove('hidden');
      allDoneMsg.classList.add('hidden');
      const guideText = navGuide.querySelector('.nav-guide-text');
      clearChildren(guideText);
      guideText.appendChild(document.createTextNode('Naviguez vers la '));
      const strong = createEl('strong', null, 'page ' + missingPages[0]);
      guideText.appendChild(strong);
      guideText.appendChild(document.createTextNode(' sur TrustPilot, puis revenez ici pour capturer.'));
    } else {
      navGuide.classList.add('hidden');
      allDoneMsg.classList.add('hidden');
    }
  }

  // ── Done ────────────────────────────────────────
  function renderDone(state) {
    doneTitle.textContent = state.reviewCount + ' avis collect\u00e9s';

    clearChildren(ratingDist);
    if (state.ratingDistribution) {
      [5, 4, 3, 2, 1].forEach((n) => {
        const count = state.ratingDistribution[n];
        if (count > 0) {
          const pill = createEl('span', 'rating-pill');
          const starSpan = createEl('span', 'rating-pill-star', '\u2605'.repeat(n));
          pill.appendChild(starSpan);
          pill.appendChild(document.createTextNode(' ' + count));
          ratingDist.appendChild(pill);
        }
      });
    }

    clearChildren(doneMeta);
    if (state.replyCount > 0) {
      const span = createEl('span', null,
        '\uD83D\uDCAC ' + state.replyCount + ' r\u00e9ponse' + (state.replyCount > 1 ? 's' : '') + ' entreprise'
      );
      doneMeta.appendChild(span);
    }
  }

  // ── Actions ─────────────────────────────────────
  function bindActions(tabId) {
    btnCapture.addEventListener('click', async () => {
      btnCapture.disabled = true;
      btnCapture.textContent = '\u23F3 Capture en cours\u2026';

      try {
        const result = await chrome.tabs.sendMessage(tabId, { type: 'CAPTURE_PAGE' });
        if (result?.ok) {
          const status = await chrome.tabs.sendMessage(tabId, { type: 'GET_STATUS' });
          if (status?.ok) {
            if (status.allDone) {
              showScreen('done');
              renderDone(status);
            } else {
              renderCollecting(status);
            }
          }
        } else {
          showScreen('error');
          errorMsg.textContent = result?.error || 'Erreur lors de la capture.';
        }
      } catch (err) {
        showScreen('error');
        errorMsg.textContent = err.message || 'Erreur de communication.';
      }
    });

    exportButtons.forEach((btn) => {
      btn.addEventListener('click', () => triggerExport(tabId, btn.dataset.format));
    });
    btnCopyJson.addEventListener('click', () => triggerExport(tabId, 'copy-json'));

    btnReset.addEventListener('click', () => doReset(tabId));
    btnResetError.addEventListener('click', () => doReset(tabId));
  }

  async function doReset(tabId) {
    await chrome.tabs.sendMessage(tabId, { type: 'RESET' });
    exportResult.classList.add('hidden');
    const status = await chrome.tabs.sendMessage(tabId, { type: 'GET_STATUS' });
    if (status?.ok) {
      showScreen('collecting');
      renderCollecting(status);
    }
  }

  // ── Export ──────────────────────────────────────
  async function triggerExport(tabId, format) {
    setExportLoading(true);
    exportResult.classList.add('hidden');

    try {
      const res = await chrome.tabs.sendMessage(tabId, { type: 'EXPORT', format });
      if (res?.ok) {
        const msg = format === 'copy-json'
          ? 'JSON copi\u00e9 dans le presse-papier (' + res.count + ' avis)'
          : '\u2713 T\u00e9l\u00e9chargement lanc\u00e9 \u2014 ' + res.count + ' avis';
        showExportResult(msg, format === 'copy-json' ? 'copied' : 'success');
      } else {
        showExportResult('Erreur : ' + (res?.error || 'inconnue'), 'error');
      }
    } catch (err) {
      showExportResult('Erreur : ' + err.message, 'error');
    } finally {
      setExportLoading(false);
    }
  }

  function setExportLoading(loading) {
    exportButtons.forEach((b) => (b.disabled = loading));
    btnCopyJson.disabled = loading;
  }

  function showExportResult(msg, type) {
    exportResult.textContent = msg;
    exportResult.className = 'export-result ' + type;
    exportResult.classList.remove('hidden');
    setTimeout(() => exportResult.classList.add('hidden'), 4000);
  }

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.add('hidden'));
    if (screens[name]) screens[name].classList.remove('hidden');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
