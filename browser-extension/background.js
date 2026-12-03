// Open in Pear Desktop — redirects YouTube Music links to the
// youtubemusic://open?url=... protocol handled by the Pear Desktop app.

const PROTOCOL = 'youtubemusic';
const YT_HOSTS = new Set([
  'music.youtube.com',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

// Paths on music.youtube.com worth handing to the app (skip login, etc.)
const MUSIC_PATHS = /^\/(watch|playlist|browse|channel|search|explore|library)?(\/|$)/;

// Tabs where the user chose to stay in the browser this session.
const bypassTabs = new Set();

function toProtocolUrl(url) {
  return `${PROTOCOL}://open?url=${encodeURIComponent(url)}`;
}

function isYouTubeUrl(url) {
  try {
    return YT_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

async function isEnabled() {
  const { enabled = true } = await chrome.storage.local.get('enabled');
  return enabled;
}

async function updateBadge() {
  const on = await isEnabled();
  await chrome.action.setBadgeText({ text: on ? '' : 'OFF' });
  await chrome.action.setBadgeBackgroundColor({ color: '#777' });
  await chrome.action.setTitle({
    title: `Pear Desktop: auto-open ${on ? 'ON' : 'OFF'} (click to toggle)`,
  });
}

function openInApp(tabId, url) {
  chrome.tabs.update(tabId, { url: toProtocolUrl(url) });
}

// Auto-redirect top-level navigations to music.youtube.com.
chrome.webNavigation.onBeforeNavigate.addListener(
  async ({ tabId, frameId, url }) => {
    if (frameId !== 0 || bypassTabs.has(tabId)) return;
    if (!(await isEnabled())) return;

    const { pathname } = new URL(url);
    if (!MUSIC_PATHS.test(pathname)) return;

    openInApp(tabId, url);
  },
  { url: [{ hostEquals: 'music.youtube.com' }] },
);

chrome.tabs.onRemoved.addListener((tabId) => bypassTabs.delete(tabId));

// Toolbar button toggles auto-open.
chrome.action.onClicked.addListener(async () => {
  await chrome.storage.local.set({ enabled: !(await isEnabled()) });
  await updateBadge();
});

function createMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'open-link',
      title: 'Open link in Pear Desktop',
      contexts: ['link'],
      targetUrlPatterns: [
        '*://music.youtube.com/*',
        '*://*.youtube.com/*',
        '*://youtu.be/*',
      ],
    });
    chrome.contextMenus.create({
      id: 'open-page',
      title: 'Open this page in Pear Desktop',
      contexts: ['page'],
      documentUrlPatterns: [
        '*://music.youtube.com/*',
        '*://*.youtube.com/*',
      ],
    });
    chrome.contextMenus.create({
      id: 'stay-here',
      title: 'Keep this tab in the browser',
      contexts: ['page'],
      documentUrlPatterns: ['*://music.youtube.com/*'],
    });
  });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;
  if (info.menuItemId === 'open-link' && isYouTubeUrl(info.linkUrl)) {
    openInApp(tab.id, info.linkUrl);
  } else if (info.menuItemId === 'open-page' && isYouTubeUrl(info.pageUrl)) {
    openInApp(tab.id, info.pageUrl);
  } else if (info.menuItemId === 'stay-here') {
    bypassTabs.add(tab.id);
  }
});

chrome.runtime.onInstalled.addListener(() => {
  createMenus();
  updateBadge();
});
chrome.runtime.onStartup.addListener(updateBadge);
