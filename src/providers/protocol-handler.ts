import path from 'node:path';

import { app, type BrowserWindow } from 'electron';

import { getSongControls } from './song-controls';

export const APP_PROTOCOL =
  '\u0079\u006f\u0075\u0074\u0075\u0062\u0065\u006d\u0075\u0073\u0069\u0063';

let protocolHandler: ((cmd: string, ...args: string[]) => void) | undefined;

export function setupProtocolHandler(win: BrowserWindow) {
  if (process.defaultApp && process.argv.length >= 2) {
    app.setAsDefaultProtocolClient(APP_PROTOCOL, process.execPath, [
      path.resolve(process.argv[1]),
    ]);
  } else {
    app.setAsDefaultProtocolClient(APP_PROTOCOL);
  }

  const songControls = getSongControls(win);

  protocolHandler = ((cmd: keyof typeof songControls, ...args) => {
    if (Object.keys(songControls).includes(cmd)) {
      // @ts-expect-error: cmd is a key of songControls
      songControls[cmd](...args);
    }
  }) as (cmd: string, ...args: string[]) => void;
}

const ALLOWED_HOSTS = new Set([
  'music.youtube.com',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

/**
 * Normalize a user-supplied YouTube / YouTube Music link into a
 * music.youtube.com URL. Returns null for anything not on an allowed host.
 */
export function toYouTubeMusicUrl(input: string): string | null {
  let raw = input.trim();
  if (!raw) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `https://${raw}`;

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) return null;

  const out = new URL('https://music.youtube.com');
  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1).split('/')[0];
    if (!id) return null;
    out.pathname = '/watch';
    out.searchParams.set('v', id);
    const list = parsed.searchParams.get('list');
    if (list) out.searchParams.set('list', list);
    return out.toString();
  }

  out.pathname = parsed.pathname;
  out.search = parsed.search;
  return out.toString();
}

/**
 * Parse a `youtubemusic://open?url=...` (or `youtubemusic://open/<url>`)
 * protocol argument. Returns the normalized URL, or null if it isn't one.
 */
export function parseOpenUrlProtocol(protocolArg: string): string | null {
  const prefix = `${APP_PROTOCOL}://open`;
  if (!protocolArg.toLowerCase().startsWith(prefix)) return null;
  const rest = protocolArg.slice(prefix.length).replace(/^\/+/, '');
  let target: string | null = null;
  if (rest.startsWith('?')) {
    target = new URLSearchParams(rest.slice(1)).get('url');
  } else if (rest) {
    target = decodeURIComponent(rest);
  }
  return target ? toYouTubeMusicUrl(target) : null;
}

/** Bring the window forward and navigate it to a validated YTM URL. */
export function openYouTubeMusicUrl(win: BrowserWindow, url: string) {
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.focus();
  win.webContents.loadURL(url);
}

export function handleProtocol(cmd: string, ...args: string[]) {
  protocolHandler?.(cmd, ...args);
}

export function changeProtocolHandler(
  f: (cmd: string, ...args: string[]) => void,
) {
  protocolHandler = f;
}
