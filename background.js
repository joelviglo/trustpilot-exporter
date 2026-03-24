// TrustPilot Exporter — Service Worker (background)
// Gère : notifications navigateur + badge sur l'icône

chrome.runtime.onMessage.addListener((message, sender) => {
  // Vérifier que le message provient de notre propre extension
  if (sender.id !== chrome.runtime.id) return;

  if (message.type === 'SCRAPING_DONE') {
    const { displayName, count } = message.payload || {};

    // Badge vert sur l'icône
    chrome.action.setBadgeText({ text: String(count || 0) });
    chrome.action.setBadgeBackgroundColor({ color: '#00B67A' });

    // Notification navigateur
    chrome.notifications.create('tp-done', {
      type:    'basic',
      iconUrl: 'icons/icon48.png',
      title:   'TrustPilot Exporter',
      message: (count || 0) + ' avis collectes. Cliquez sur l\'extension pour telecharger.',
    });
  }

  if (message.type === 'BADGE_CLEAR') {
    chrome.action.setBadgeText({ text: '' });
  }
});

chrome.notifications.onClicked.addListener((notifId) => {
  if (notifId === 'tp-done') {
    chrome.notifications.clear(notifId);
  }
});
