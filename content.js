// TrustPilot Exporter — Content Script (mode lecture passive)
// Fonctionne sur : https://*.trustpilot.com/review/*
// AUCUNE requête HTTP automatique — lecture DOM uniquement.

(function () {
  'use strict';

  // ─────────────────────────────────────────
  //  CONSTANTES
  // ─────────────────────────────────────────

  const VALID_FORMATS = ['csv', 'json', 'md', 'xlsx', 'copy-json'];

  // ─────────────────────────────────────────
  //  ÉTAT GLOBAL (persiste tant que l'onglet est ouvert)
  // ─────────────────────────────────────────

  const state = {
    status: 'idle',
    reviews: [],
    seenIds: new Set(),
    info: null,
    pagesCollected: [],
    error: null,
  };

  // ─────────────────────────────────────────
  //  SANITISATION (défense en profondeur)
  // ─────────────────────────────────────────

  function sanitize(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'number' || typeof val === 'boolean') return val;
    if (typeof val !== 'string') return String(val);
    return val
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(val) {
    // Pour les exports fichiers : nettoyage léger (pas d'échappement HTML)
    if (val === null || val === undefined) return '';
    return typeof val === 'string' ? val : String(val);
  }

  // ─────────────────────────────────────────
  //  EXTRACTION DES DONNÉES (lecture DOM pure)
  // ─────────────────────────────────────────

  function getPageInfo() {
    const nextData = window.__NEXT_DATA__;
    if (!nextData) return null;
    const bu = nextData?.props?.pageProps?.businessUnit;
    if (!bu) return null;
    return {
      businessUnit: sanitizeText(bu.identifyingName),
      displayName: sanitizeText(bu.displayName),
      totalReviews: typeof bu.numberOfReviews === 'number' ? bu.numberOfReviews : 0,
      trustScore: typeof bu.trustScore === 'number' ? bu.trustScore : 0,
      stars: typeof bu.stars === 'number' ? bu.stars : 0,
    };
  }

  function getCurrentPageNumber() {
    const params = new URLSearchParams(window.location.search);
    return Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  }

  function getTotalPages(totalReviews) {
    return Math.max(1, Math.ceil(totalReviews / 20));
  }

  function extractReviewsFromCurrentPage() {
    const nextData = window.__NEXT_DATA__;
    if (!nextData) return [];
    return (nextData?.props?.pageProps?.reviews || []).map((r) => ({
      id: sanitizeText(r.id),
      name: sanitizeText(r.consumer?.displayName),
      rating: typeof r.rating === 'number' ? r.rating : 0,
      country: sanitizeText(r.consumer?.countryCode),
      reviewerTotalReviews: typeof r.consumer?.numberOfReviews === 'number' ? r.consumer.numberOfReviews : 0,
      isVerified: Boolean(r.labels?.verification?.isVerified),
      verificationLevel: sanitizeText(r.labels?.verification?.verificationLevel),
      source: sanitizeText(r.source),
      language: sanitizeText(r.language),
      experiencedDate: formatDate(r.dates?.experiencedDate),
      publishedDate: formatDate(r.dates?.publishedDate),
      updatedDate: formatDate(r.dates?.updatedDate),
      title: sanitizeText(r.title),
      text: sanitizeText(r.text),
      replyMessage: sanitizeText(r.reply?.message),
      replyDate: formatDate(r.reply?.publishedDate),
    }));
  }

  function formatDate(iso) {
    if (!iso || typeof iso !== 'string') return '';
    const match = iso.match(/^\d{4}-\d{2}-\d{2}/);
    return match ? match[0] : '';
  }

  // ─────────────────────────────────────────
  //  CAPTURE DE LA PAGE COURANTE
  // ─────────────────────────────────────────

  function captureCurrentPage() {
    const info = getPageInfo();
    if (!info) return { ok: false, error: 'Page TrustPilot non reconnue.' };

    state.info = info;
    const pageNum = getCurrentPageNumber();

    if (state.pagesCollected.includes(pageNum)) {
      return {
        ok: true,
        alreadyCaptured: true,
        pageNum,
        newReviews: 0,
        totalCollected: state.reviews.length,
      };
    }

    const pageReviews = extractReviewsFromCurrentPage();
    let newCount = 0;

    pageReviews.forEach((r) => {
      if (r.id && !state.seenIds.has(r.id)) {
        state.seenIds.add(r.id);
        state.reviews.push(r);
        newCount++;
      }
    });

    state.pagesCollected.push(pageNum);
    state.pagesCollected.sort((a, b) => a - b);

    const totalPages = getTotalPages(info.totalReviews);
    const allPagesCaptured = state.pagesCollected.length >= totalPages;

    state.status = allPagesCaptured ? 'done' : 'collecting';
    if (allPagesCaptured) notifyDone();
    broadcastState();

    return {
      ok: true,
      alreadyCaptured: false,
      pageNum,
      newReviews: newCount,
      totalCollected: state.reviews.length,
      totalExpected: info.totalReviews,
      pagesCollected: [...state.pagesCollected],
      totalPages,
      allDone: allPagesCaptured,
    };
  }

  // ─────────────────────────────────────────
  //  ÉTAT PUBLIC
  // ─────────────────────────────────────────

  function getPublicState() {
    const info = state.info || getPageInfo();
    const totalPages = info ? getTotalPages(info.totalReviews) : 1;
    const currentPage = getCurrentPageNumber();
    const allPages = Array.from({ length: totalPages }, (_, i) => i + 1);

    return {
      status: state.status,
      info,
      error: state.error,
      reviewCount: state.reviews.length,
      totalExpected: info?.totalReviews || 0,
      currentPage,
      totalPages,
      pagesCollected: [...state.pagesCollected],
      missingPages: allPages.filter((p) => !state.pagesCollected.includes(p)),
      allDone: state.status === 'done',
      ratingDistribution: state.reviews.length > 0 ? getRatingDistribution() : null,
      replyCount: state.reviews.filter((r) => r.replyMessage).length,
    };
  }

  function getRatingDistribution() {
    const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    state.reviews.forEach((r) => {
      if (r.rating >= 1 && r.rating <= 5) dist[r.rating]++;
    });
    return dist;
  }

  function broadcastState() {
    try {
      chrome.runtime.sendMessage({ type: 'STATE_UPDATE', payload: getPublicState() });
    } catch (_) { /* popup fermé */ }
  }

  function notifyDone() {
    try {
      chrome.runtime.sendMessage({
        type: 'SCRAPING_DONE',
        payload: {
          displayName: state.info?.displayName || '',
          count: state.reviews.length,
        },
      });
    } catch (_) {}
  }

  function resetState() {
    state.status = 'idle';
    state.reviews = [];
    state.seenIds = new Set();
    state.info = null;
    state.pagesCollected = [];
    state.error = null;
    try { chrome.runtime.sendMessage({ type: 'BADGE_CLEAR' }); } catch (_) {}
  }

  // ─────────────────────────────────────────
  //  EXPORT CSV
  // ─────────────────────────────────────────

  function toCSV(reviews, info) {
    const SEP = ';';
    const headers = [
      'ID', 'Nom', 'Note', 'Pays', 'Nb Avis Reviewer',
      'Vérifié', 'Niveau Vérification', 'Source', 'Langue',
      'Date Expérience', 'Date Publication', 'Date Mise à jour',
      'Titre', 'Avis', 'Réponse Entreprise', 'Date Réponse',
    ];

    function esc(val) {
      if (val === null || val === undefined) return '';
      const s = String(val).replace(/[\r\n]+/g, ' ');
      return (s.includes('"') || s.includes(SEP)) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }

    const rows = reviews.map((r) => [
      r.id, r.name, r.rating, r.country, r.reviewerTotalReviews,
      r.isVerified ? 'Oui' : 'Non', r.verificationLevel, r.source, r.language,
      r.experiencedDate, r.publishedDate, r.updatedDate,
      r.title, r.text, r.replyMessage, r.replyDate,
    ].map(esc).join(SEP));

    return '\uFEFF' + headers.join(SEP) + '\n' + rows.join('\n');
  }

  // ─────────────────────────────────────────
  //  EXPORT JSON
  // ─────────────────────────────────────────

  function toJSON(reviews, info) {
    return JSON.stringify({
      meta: {
        exportedAt: new Date().toISOString(),
        company: info.displayName,
        domain: info.businessUnit,
        totalReviews: info.totalReviews,
        trustScore: info.trustScore,
        exportedCount: reviews.length,
      },
      reviews,
    }, null, 2);
  }

  // ─────────────────────────────────────────
  //  EXPORT MARKDOWN
  // ─────────────────────────────────────────

  function toMarkdown(reviews, info) {
    const today = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric',
    });
    const starsBar = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

    const lines = [
      `# Avis TrustPilot — ${info.displayName}`,
      '',
      `> **Score** : ${info.trustScore}/5 | **Total avis** : ${info.totalReviews} | **Exporté le** : ${today}`,
      '', '---', '',
    ];

    reviews.forEach((r, i) => {
      lines.push(`## ${i + 1}. ${r.name || 'Anonyme'} — ${starsBar(r.rating)} (${r.rating}/5)`);
      lines.push('');
      lines.push(
        '| Champ | Valeur |', '|-------|--------|',
        `| Pays | ${r.country || '—'} |`,
        `| Date d'expérience | ${r.experiencedDate || '—'} |`,
        `| Date de publication | ${r.publishedDate || '—'} |`,
        `| Vérifié | ${r.isVerified ? 'Oui' : 'Non'} |`,
        `| Source | ${r.source || '—'} |`, ''
      );
      if (r.title) lines.push(`**${r.title}**`, '');
      if (r.text) lines.push(r.text, '');
      if (r.replyMessage) {
        lines.push(
          `> **Réponse de ${info.displayName}** *(${r.replyDate})*`, '>',
          ...r.replyMessage.split('\n').map((l) => `> ${l}`), ''
        );
      }
      lines.push('---', '');
    });

    return lines.join('\n');
  }

  // ─────────────────────────────────────────
  //  EXPORT XLSX
  // ─────────────────────────────────────────

  function toXLSX(reviews, info) {
    if (typeof XLSX === 'undefined') throw new Error('SheetJS non chargé. Relancez setup.sh.');

    const wb = XLSX.utils.book_new();
    const headers = [
      'ID', 'Nom', 'Note', 'Pays', 'Nb Avis Reviewer',
      'Vérifié', 'Niveau Vérification', 'Source', 'Langue',
      'Date Expérience', 'Date Publication', 'Date Mise à jour',
      'Titre', 'Avis', 'Réponse Entreprise', 'Date Réponse',
    ];
    const rows = reviews.map((r) => [
      r.id, r.name, r.rating, r.country, r.reviewerTotalReviews,
      r.isVerified ? 'Oui' : 'Non', r.verificationLevel, r.source, r.language,
      r.experiencedDate, r.publishedDate, r.updatedDate,
      r.title, r.text, r.replyMessage, r.replyDate,
    ]);

    const wsReviews = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    wsReviews['!cols'] = [
      {wch:26},{wch:22},{wch:6},{wch:6},{wch:16},{wch:8},{wch:18},{wch:12},{wch:8},
      {wch:16},{wch:16},{wch:16},{wch:30},{wch:60},{wch:50},{wch:16},
    ];
    XLSX.utils.book_append_sheet(wb, wsReviews, 'Avis');

    const dist = getRatingDistribution();
    const summaryData = [
      ['Résumé TrustPilot', ''], ['', ''],
      ['Entreprise', info.displayName], ['Domaine', info.businessUnit],
      ['Score TrustPilot', info.trustScore], ['Total avis', info.totalReviews],
      ['Avis exportés', reviews.length],
      ['Date export', new Date().toLocaleDateString('fr-FR')],
      ['', ''], ['Répartition des notes', ''],
      ['5 étoiles', dist[5]], ['4 étoiles', dist[4]], ['3 étoiles', dist[3]],
      ['2 étoiles', dist[2]], ['1 étoile', dist[1]], ['', ''],
      ['Avis avec réponse', reviews.filter((r) => r.replyMessage).length],
      ['Avis vérifiés', reviews.filter((r) => r.isVerified).length],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    wsSummary['!cols'] = [{wch:25},{wch:30}];
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Résumé');

    return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  }

  // ─────────────────────────────────────────
  //  TÉLÉCHARGEMENT
  // ─────────────────────────────────────────

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function downloadText(content, filename, mime) {
    downloadBlob(new Blob([content], { type: mime }), filename);
  }

  function buildFilename(info, ext) {
    const slug = (info.businessUnit || 'export').replace(/[^a-z0-9]/gi, '_');
    const date = new Date().toISOString().split('T')[0];
    return `trustpilot_${slug}_${date}${ext}`;
  }

  function handleExport(format) {
    if (state.reviews.length === 0) throw new Error('Aucun avis collecté.');
    const { reviews, info } = state;
    const base = buildFilename(info, '');

    switch (format) {
      case 'csv':
        downloadText(toCSV(reviews, info), `${base}_sep-semicolon.csv`, 'text/csv;charset=utf-8;');
        break;
      case 'json':
        downloadText(toJSON(reviews, info), `${base}.json`, 'application/json');
        break;
      case 'md':
        downloadText(toMarkdown(reviews, info), `${base}.md`, 'text/markdown;charset=utf-8;');
        break;
      case 'xlsx': {
        const data = toXLSX(reviews, info);
        downloadBlob(
          new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
          `${base}.xlsx`
        );
        break;
      }
      case 'copy-json':
        navigator.clipboard.writeText(toJSON(reviews, info));
        break;
    }
  }

  // ─────────────────────────────────────────
  //  ÉCOUTE DES MESSAGES DU POPUP
  // ─────────────────────────────────────────

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Vérifier que le message vient de notre extension
    if (sender.id !== chrome.runtime.id) return;

    if (message.type === 'GET_STATUS') {
      sendResponse({ ok: true, ...getPublicState() });
      return;
    }

    if (message.type === 'CAPTURE_PAGE') {
      sendResponse(captureCurrentPage());
      return;
    }

    if (message.type === 'EXPORT') {
      // Whitelist des formats autorisés
      if (!VALID_FORMATS.includes(message.format)) {
        sendResponse({ ok: false, error: 'Format non autorisé.' });
        return;
      }
      try {
        handleExport(message.format);
        sendResponse({ ok: true, count: state.reviews.length });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
      return;
    }

    if (message.type === 'RESET') {
      resetState();
      sendResponse({ ok: true });
      return;
    }
  });

})();
