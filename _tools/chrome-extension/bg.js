// Ovel side panel: toolbar click opens it; right-click selected text to send it to Ovel.
chrome.runtime.onInstalled.addListener(function () {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(function () {});
  chrome.contextMenus.create({ id: "ovel-ask", title: chrome.i18n.getMessage("ask"), contexts: ["selection"] });
});
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId !== "ovel-ask" || !tab) return;
  // open() must run right away inside the click, before any await.
  chrome.sidePanel.open({ windowId: tab.windowId }).catch(function () {});
  chrome.storage.session.set({ pending: String(info.selectionText || "").slice(0, 4000) });
});
