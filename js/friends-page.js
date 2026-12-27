/**
 * APEXON Weather 2.10.0 · 好友页（好友 + 聊天 + 纪念日 + 天气名片）
 *
 * 导出：
 *   initFriendsPage(hooks)
 *   onFriendsPageEnter()
 *   openFriendChatByBondId(bondId)
 *   handleFriendsBack()
 *   closeFriendsOverlays()
 *   renderFriendHomeStrip()
 *
 * 依赖：bond.js / family.js / api.js / redeem.js / i18n.js / common.js
 * 动态依赖：share-cards.js（卡片绘制）、lunar.js（农历换算）—— 失败不影响页面加载。
 */

import * as BOND from './bond.js';
import * as FAM from './family.js';
import * as API from './api.js';
import { getLanguage, onLanguageChange } from './i18n.js';
import { storage } from './common.js';

/* ------------------------------------------------------------ 基础工具 */

function tr(zhCN, zhTW, en) {
  const lang = String(getLanguage() || 'zh-CN');
  if (lang === 'zh-CN') return zhCN;
  if (lang.indexOf('zh') === 0) return zhTW;
  return en;
}

function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function firstChar(s) {
  const str = String(s || '').trim();
  if (!str) return '·';
  try { return Array.from(str)[0].toUpperCase(); } catch (_) { return str.slice(0, 1).toUpperCase(); }
}

function numOrNull(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function deg(v) {
  const n = numOrNull(v);
  return n === null ? '' : `${Math.round(n)}°`;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function ymd(d = new Date()) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function todayStart() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isDesktop() {
  try { return window.matchMedia('(min-width: 1024px)').matches; } catch (_) { return window.innerWidth >= 1024; }
}

function isPageActive() {
  const p = document.getElementById('page-friends');
  return !!(p && p.classList.contains('page--active'));
}

function toast(msg, dur) {
  const m = String(msg == null ? '' : msg);
  if (!m) return;
  try {
    if (hooks && typeof hooks.toast === 'function') { hooks.toast(m, dur); return; }
  } catch (_) { /* ignore */ }
  try { window.dispatchEvent(new CustomEvent('apexon:toast', { detail: { message: m } })); } catch (_) { /* ignore */ }
}

async function copyText(text) {
  const val = String(text == null ? '' : text);
  if (!val) return false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(val);
      toast(tr('已复制', '已複製', 'Copied'));
      return true;
    }
  } catch (_) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = val;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? tr('已复制', '已複製', 'Copied') : tr('复制失败', '複製失敗', 'Copy failed'));
    return ok;
  } catch (_) {
    toast(tr('复制失败', '複製失敗', 'Copy failed'));
    return false;
  }
}

function weatherGlyph(text) {
  const s = String(text || '').toLowerCase();
  if (/雷|thunder|storm/.test(s)) return '⛈️';
  if (/雪|snow|sleet/.test(s)) return '❄️';
  if (/暴雨|大雨|雨|rain|shower|drizzle/.test(s)) return '🌧️';
  if (/雾|霾|fog|haze|mist/.test(s)) return '🌫️';
  if (/阴|overcast/.test(s)) return '☁️';
  if (/多云|云|cloud|partly/.test(s)) return '⛅';
  if (/晴|sun|clear/.test(s)) return '☀️';
  return '🌤️';
}

const ICON = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"></circle><circle cx="12" cy="12" r="1.7"></circle><circle cx="19" cy="12" r="1.7"></circle></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
};

/* ------------------------------------------------------------ 全局状态 */

let hooks = {};
let inited = false;
let pageEl = null;
let rootEl = null;
let listEl = null;
let paneEl = null;
let statEl = null;

let currentBondId = null;
let chatOpen = false;
let chatTimer = null;
let chatTick = 0;
let chatRenderKey = '';
let composerKey = '';
let hasMoreMap = new Map(); // bondId -> boolean
let loadingOlder = false;
let sending = false;
let suppressClickUntil = 0;
let longPressTimer = null;
let longPressPoint = null;
let weatherGen = 0;
let stripGen = 0;
let overlaySeq = 0;
let overlayStack = [];

/* ------------------------------------------------------------ 本地天气 */

function normalizeLocalWeather(raw) {
  const empty = { temp: null, text: '', city: null, cityName: '', high: null, low: null };
  if (!raw || typeof raw !== 'object') return empty;
  const rt = raw.realtime || raw;
  const city = raw.city || raw.currentCity || raw.location || null;
  const cityObj = city && typeof city === 'object' ? city : (city ? { name: String(city) } : null);
  const daily0 = Array.isArray(raw.daily) ? raw.daily[0] : null;
  return {
    temp: numOrNull(rt.temp != null ? rt.temp : raw.temp),
    text: String((rt.text != null ? rt.text : raw.text) || ''),
    city: cityObj,
    cityName: (cityObj && cityObj.name) || '',
    high: numOrNull(raw.high != null ? raw.high : daily0 && daily0.tempMax),
    low: numOrNull(raw.low != null ? raw.low : daily0 && daily0.tempMin),
  };
}

function localWeather() {
  let raw = null;
  try { raw = hooks.getLocalWeather ? hooks.getLocalWeather() : null; } catch (_) { raw = null; }
  return normalizeLocalWeather(raw);
}

function localCityPayload() {
  const lw = localWeather();
  const c = lw.city;
  if (c && c.id) return { id: c.id, name: c.name || lw.cityName, lon: c.lon, lat: c.lat };
  return null;
}

/* ------------------------------------------------------------ 天气缓存 */

const WX_KEY = 'apexon_fp_wx_v1';
const WX_TTL = 10 * 60 * 1000;
let bondWxCache = null;

function readBondWx() {
  if (!bondWxCache || typeof bondWxCache !== 'object') {
    const saved = storage.get(WX_KEY, {});
    bondWxCache = saved && typeof saved === 'object' ? saved : {};
  }
  return bondWxCache;
}

function saveBondWx() {
  try { storage.set(WX_KEY, bondWxCache || {}); } catch (_) { /* ignore */ }
}

function cityWeather(city) {
  if (!city || !city.id) return null;
  return readBondWx()[city.id] || null;
}

async function fetchCityWeather(city, { force = false } = {}) {
  if (!city || !city.id) return null;
  const cache = readBondWx();
  const hit = cache[city.id];
  if (!force && hit && Date.now() - (hit.at || 0) < WX_TTL) return hit;
  try {
    const [rt, daily] = await Promise.all([
      API.getRealtimeWeather(city.id),
      API.getDailyForecast(city.id, 3).catch(() => null),
    ]);
    const entry = { at: Date.now(), rt: rt || (hit && hit.rt) || null, daily: daily || (hit && hit.daily) || null };
    if (entry.rt || entry.daily) {
      cache[city.id] = entry;
      saveBondWx();
    }
    return entry;
  } catch (_) {
    return hit || null;
  }
}

function personWeather(person) {
  if (!person || !person.id) return null;
  const map = FAM.getPeopleWeather();
  return (map && map[person.id]) || null;
}

/* ------------------------------------------------------------ 行数据 */

function displayNameOf(bond) {
  if (!bond) return tr('朋友', '朋友', 'Friend');
  const remark = BOND.myRemarkFor(bond);
  if (remark) return remark;
  if (bond.peerName) return bond.peerName;
  if (bond.pendingGuest && bond.pendingGuest.name) return String(bond.pendingGuest.name);
  return tr('朋友', '朋友', 'Friend');
}

function peerAvatarChar(bond, person) {
  if (person && person.emoji) return { char: person.emoji, emoji: true };
  return { char: firstChar(displayNameOf(bond)), emoji: false };
}

function isOnline(bond) {
  const at = Number(bond && bond.peerActiveAt || 0);
  return at > 0 && Date.now() - at < 10 * 60 * 1000;
}

function lastMessageAt(bondId) {
  const list = BOND.getMessages(bondId);
  return list.length ? Number(list[list.length - 1].at || 0) : 0;
}

function bondSubText(bond, person, wx) {
  const st = bond.status;
  if (st === 'active') {
    const list = BOND.getMessages(bond.id);
    const last = list[list.length - 1];
    if (!last) return tr('打个招呼', '打個招呼', 'Say hi');
    if (last.recalled) return tr('撤回了一条消息', '撤回了一則訊息', 'Message recalled');
    const prefix = last.from === 'me' ? tr('我：', '我：', 'Me: ') : '';
    return prefix + String(last.body || '');
  }
  if (st === 'waiting') return tr('等待对方加入', '等待對方加入', 'Waiting for them');
  if (st === 'pending') return tr('待确认', '待確認', 'Pending');
  if (st === 'revoked' || st === 'expired') return tr('已结束', '已結束', 'Ended');
  return '';
}

function buildRows() {
  const bonds = BOND.getBonds();
  const people = FAM.getPeople();
  const paired = new Set();
  const rows = [];
  bonds.forEach((bond) => {
    const person = FAM.findPersonByBond(bond.id);
    if (person) paired.add(person.id);
    rows.push({ type: 'bond', bond, person: person || null });
  });
  people.forEach((p) => {
    if (!paired.has(p.id)) rows.push({ type: 'person', person: p });
  });
  return rows;
}

function rowRank(row) {
  if (row.type === 'person') return 3;
  const st = row.bond.status;
  if (st === 'active') return 0;
  if (st === 'pending') return 1;
  if (st === 'waiting') return 2;
  return 4;
}

function sortRows(rows) {
  return rows.slice().sort((a, b) => {
    const ra = rowRank(a);
    const rb = rowRank(b);
    if (ra !== rb) return ra - rb;
    if (ra === 0) {
      const ta = Math.max(lastMessageAt(a.bond.id), Number(a.bond.createdAt || 0));
      const tb = Math.max(lastMessageAt(b.bond.id), Number(b.bond.createdAt || 0));
      return tb - ta;
    }
    const ca = Number((a.bond || a.person || {}).createdAt || 0);
    const cb = Number((b.bond || b.person || {}).createdAt || 0);
    return cb - ca;
  });
}

function bondWeatherEntry(bond, person) {
  if (bond && bond.peerCity && bond.peerCity.id) {
    const e = cityWeather(bond.peerCity);
    if (e && (e.rt || e.daily)) return e;
  }
  if (person) return personWeather(person);
  return null;
}

function rowWeather(row) {
  if (row.type === 'bond') return bondWeatherEntry(row.bond, row.person);
  return personWeather(row.person);
}

function rowCityName(row) {
  if (row.type === 'bond') {
    return (row.bond.peerCity && row.bond.peerCity.name) || (row.person && row.person.city && row.person.city.name) || '';
  }
  return (row.person.city && row.person.city.name) || '';
}

/* ------------------------------------------------------------ 弹层系统 */

function openOverlay(opts = {}) {
  const { title = '', html = '', center = false, bottom = false, className = '', onMount, onClose, dismissible = true } = opts;
  const el = document.createElement('div');
  el.className = `fp-modal${center ? ' fp-modal--center' : ''}${bottom ? ' fp-modal--bottom' : ''}${className ? ' ' + className : ''}`;
  const id = `fp-ov-${++overlaySeq}`;
  el.innerHTML = `
    <div class="fp-modal__backdrop" data-fp-backdrop></div>
    <div class="fp-sheet" role="dialog" aria-modal="true" ${title ? `aria-labelledby="${id}"` : ''}>
      ${title ? `<div class="fp-sheet__head">
        <h2 class="fp-sheet__title" id="${id}">${esc(title)}</h2>
        <button type="button" class="fp-iconbtn fp-sheet__close" data-fp-close aria-label="${esc(tr('关闭', '關閉', 'Close'))}">${ICON.close}</button>
      </div>` : ''}
      <div class="fp-sheet__body">${html}</div>
    </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => { try { el.classList.add('fp-modal--in'); } catch (_) { /* ignore */ } });
  const entry = { el, onClose: typeof onClose === 'function' ? onClose : null, closed: false };
  overlayStack.push(entry);
  el.addEventListener('click', (e) => {
    if (!dismissible) return;
    if (e.target.closest('[data-fp-backdrop]') || e.target.closest('[data-fp-close]')) closeOverlay(el);
  });
  try { onMount && onMount(el); } catch (err) { console.error('[friends] overlay mount', err); }
  return el;
}

function closeOverlay(el) {
  if (!el) return false;
  const idx = overlayStack.findIndex((o) => o.el === el);
  let entry = null;
  if (idx >= 0) {
    entry = overlayStack[idx];
    overlayStack.splice(idx, 1);
  }
  if (entry && entry.closed) return false;
  if (entry) entry.closed = true;
  el.classList.remove('fp-modal--in');
  el.classList.add('fp-modal--out');
  setTimeout(() => { try { el.remove(); } catch (_) { /* ignore */ } }, 200);
  if (entry && entry.onClose) {
    try { entry.onClose(); } catch (_) { /* ignore */ }
  }
  return true;
}

function closeTopOverlay() {
  if (!overlayStack.length) return false;
  const top = overlayStack[overlayStack.length - 1];
  return closeOverlay(top.el);
}

function confirmOverlay(opts = {}) {
  const { title = '', message = '', okText, cancelText, danger = false, onOk } = opts;
  return openOverlay({
    title,
    center: true,
    className: 'fp-modal--confirm',
    html: `
      <p class="fp-confirm__msg">${esc(message)}</p>
      <div class="fp-actions">
        <button type="button" class="fp-btn fp-btn--ghost" data-fp-cancel>${esc(cancelText || tr('取消', '取消', 'Cancel'))}</button>
        <button type="button" class="fp-btn ${danger ? 'fp-btn--danger' : 'fp-btn--primary'}" data-fp-ok>${esc(okText || tr('确定', '確定', 'OK'))}</button>
      </div>`,
    onMount(el) {
      el.addEventListener('click', async (e) => {
        if (e.target.closest('[data-fp-cancel]')) { closeOverlay(el); return; }
        const okBtn = e.target.closest('[data-fp-ok]');
        if (!okBtn || okBtn.disabled) return;
        okBtn.disabled = true;
        try { if (onOk) await onOk(); } catch (_) { /* ignore */ }
        okBtn.disabled = false;
        closeOverlay(el);
      });
    },
  });
}

/* ------------------------------------------------------------ 初始化 */

export function initFriendsPage(h) {
  if (inited) return;
  const el = document.getElementById('page-friends');
  if (!el) return;
  pageEl = el;
  hooks = h && typeof h === 'object' ? h : {};
  inited = true;

  el.innerHTML = `
    <div class="fp-root" data-fp-root>
      <div class="fp-layout" data-fp-layout>
        <aside class="fp-side">
          <header class="fp-head">
            <div class="fp-head__bar">
              <h1 class="fp-head__title">${esc(tr('好友', '好友', 'Friends'))}</h1>
              <button type="button" class="fp-iconbtn fp-add-btn" data-fp-act="add" aria-label="${esc(tr('添加好友', '新增好友', 'Add friend'))}">${ICON.plus}</button>
            </div>
            <div class="fp-head__stat" data-fp-stat></div>
          </header>
          <div class="fp-list" data-fp-list role="list"></div>
        </aside>
        <section class="fp-pane" data-fp-pane aria-label="${esc(tr('聊天', '聊天', 'Chat'))}"></section>
      </div>
    </div>`;
  rootEl = el.querySelector('[data-fp-root]');
  listEl = el.querySelector('[data-fp-list]');
  paneEl = el.querySelector('[data-fp-pane]');
  statEl = el.querySelector('[data-fp-stat]');

  bindPageEvents();
  bindLongPress();

  try { onLanguageChange(() => rerenderAll()); } catch (_) { /* ignore */ }
  window.addEventListener('apexon:unread-changed', onUnreadChanged);
  window.addEventListener('resize', onWindowResize);
  document.addEventListener('visibilitychange', onVisibilityChange);
  if (window.visualViewport) {
    try {
      window.visualViewport.addEventListener('resize', onVisualViewport);
      window.visualViewport.addEventListener('scroll', onVisualViewport);
    } catch (_) { /* ignore */ }
  }
  document.addEventListener('keydown', onDocKeydown);
  try {
    if (typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(() => {
        if (!isPageActive()) {
          if (chatOpen) closeChat();
          if (overlayStack.length) closeFriendsOverlays();
        }
      });
      obs.observe(el, { attributes: true, attributeFilter: ['class'] });
    }
  } catch (_) { /* ignore */ }

  renderList();
  renderPane();
  renderFriendHomeStrip();
}

function rerenderAll() {
  if (!inited) return;
  closeFriendsOverlays();
  const titleEl = pageEl && pageEl.querySelector('.fp-head__title');
  if (titleEl) titleEl.textContent = tr('好友', '好友', 'Friends');
  const addBtn = pageEl && pageEl.querySelector('.fp-add-btn');
  if (addBtn) addBtn.setAttribute('aria-label', tr('添加好友', '新增好友', 'Add friend'));
  renderList();
  if (currentBondId) {
    chatRenderKey = '';
    composerKey = '';
    renderPane();
  } else {
    renderPane();
  }
  renderFriendHomeStrip();
}

function onUnreadChanged() {
  if (!inited) return;
  renderList({ keepScroll: true });
  if (currentBondId && chatOpen) updateChatMeta();
  renderFriendHomeStrip();
}

function onWindowResize() {
  if (!inited) return;
  const wasOpen = chatOpen;
  mountPane();
  if (wasOpen && isDesktop()) {
    // 从移动端尺寸拉到桌面端：聊天已在右栏，无需覆盖层
    updateChatMeta();
  }
  if (!isDesktop() && wasOpen && !paneEl.classList.contains('fp-pane--open')) {
    mountPane();
  }
}

function onVisibilityChange() {
  if (!inited) return;
  if (!document.hidden && currentBondId && chatOpen && isPageActive()) {
    void chatTickNow();
  }
}

function onVisualViewport() {
  if (!paneEl || !paneEl.classList.contains('fp-pane--open')) return;
  const vv = window.visualViewport;
  if (!vv) return;
  paneEl.style.height = `${Math.round(vv.height)}px`;
  paneEl.style.top = `${Math.round(vv.offsetTop)}px`;
  paneEl.style.bottom = 'auto';
  requestAnimationFrame(() => {
    const msgs = paneEl.querySelector('[data-fp-msgs]');
    if (msgs && nearBottom(msgs)) msgs.scrollTop = msgs.scrollHeight;
  });
}

function onDocKeydown(e) {
  if (e.key !== 'Escape') return;
  if (overlayStack.length) {
    e.preventDefault();
    closeTopOverlay();
  }
}

/* ------------------------------------------------------------ 事件绑定 */

function bindPageEvents() {
  const onClick = async (e) => {
    if (Date.now() < suppressClickUntil) return;
    const actEl = e.target.closest('[data-fp-act]');
    if (actEl) {
      await handleAct(actEl, e);
      return;
    }
    const rowEl = e.target.closest('[data-fp-row]');
    if (rowEl) {
      await handleRowClick(rowEl);
    }
  };
  const onInput = (e) => {
    const ta = e.target.closest('[data-fp-input]');
    if (ta) autoGrow(ta);
  };
  const onKeydown = (e) => {
    const ta = e.target.closest('[data-fp-input]');
    if (!ta) return;
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      void sendChat();
    }
  };
  // 桌面右键自己的可撤回消息 → 小菜单
  const onContext = (e) => {
    const msgEl = e.target.closest('[data-msg]');
    if (!msgEl) return;
    const bondId = msgEl.getAttribute('data-bond');
    const msgId = msgEl.getAttribute('data-msg');
    const bond = bondId ? BOND.getBond(bondId) : null;
    if (!bond) return;
    const msg = BOND.getMessages(bondId).find((m) => String(m.id) === String(msgId));
    if (!msg || !canRecall(msg)) return;
    e.preventDefault();
    openMsgMenu(bondId, msgId);
  };
  pageEl.addEventListener('click', onClick);
  pageEl.addEventListener('input', onInput);
  pageEl.addEventListener('keydown', onKeydown);
  pageEl.addEventListener('contextmenu', onContext);
  // 移动端聊天面板会挂到 body（脱离 #page-friends），事件委托需同时绑在面板上
  if (paneEl) {
    const stop = (fn) => (e) => { e.stopPropagation(); fn(e); };
    paneEl.addEventListener('click', stop(onClick));
    paneEl.addEventListener('input', stop(onInput));
    paneEl.addEventListener('keydown', stop(onKeydown));
    paneEl.addEventListener('contextmenu', stop(onContext));
  }
}

function bindLongPress() {
  const onDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target.closest('[data-fp-longpress]');
    if (!target) return;
    if (e.target.closest('[data-fp-act]') && target.getAttribute('data-fp-longpress') !== 'msg') return;
    longPressPoint = { x: e.clientX, y: e.clientY };
    if (longPressTimer) clearTimeout(longPressTimer);
    longPressTimer = setTimeout(() => {
      longPressTimer = null;
      suppressClickUntil = Date.now() + 450;
      try { navigator.vibrate && navigator.vibrate(12); } catch (_) { /* ignore */ }
      const kind = target.getAttribute('data-fp-longpress');
      if (kind === 'bond-weather') {
        const id = target.getAttribute('data-bond');
        if (id) openWeatherCard(id);
      } else if (kind === 'msg') {
        const msgId = target.getAttribute('data-msg');
        const bondId = target.getAttribute('data-bond');
        if (msgId && bondId) openMsgMenu(bondId, msgId);
      }
    }, 550);
  };
  const cancel = (e) => {
    if (!longPressTimer) return;
    if (e && longPressPoint && e.clientX != null) {
      if (Math.abs(e.clientX - longPressPoint.x) > 10 || Math.abs(e.clientY - longPressPoint.y) > 10) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
      return;
    }
    clearTimeout(longPressTimer);
    longPressTimer = null;
  };
  const targets = paneEl ? [pageEl, paneEl] : [pageEl];
  targets.forEach((root) => {
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointermove', cancel);
    root.addEventListener('pointerup', () => cancel());
    root.addEventListener('pointercancel', () => cancel());
    root.addEventListener('pointerleave', () => cancel());
  });
}

async function handleRowClick(rowEl) {
  const kind = rowEl.getAttribute('data-fp-row');
  if (kind === 'bond') {
    const bondId = rowEl.getAttribute('data-bond');
    const bond = BOND.getBond(bondId);
    if (!bond) { renderList(); return; }
    if (bond.status === 'active' || bond.status === 'revoked' || bond.status === 'expired') {
      selectBond(bondId, { open: true });
    } else if (bond.status === 'waiting') {
      openWaitingOverlay(bondId);
    } else if (bond.status === 'pending') {
      if (bond.role === 'host') {
        openWaitingOverlay(bondId);
      } else {
        await checkPending(bondId);
      }
    }
    return;
  }
  if (kind === 'person') {
    const pid = rowEl.getAttribute('data-person');
    const person = FAM.getPeople().find((p) => p.id === pid);
    if (person) openPersonDetail(person.id);
  }
}

async function handleAct(actEl, e) {
  const act = actEl.getAttribute('data-fp-act');
  const bondId = actEl.getAttribute('data-bond');
  const code = actEl.getAttribute('data-code');
  switch (act) {
    case 'add': openAddFriendOverlay(); break;
    case 'copy-code': if (code) void copyText(code); break;
    case 'renew': if (bondId) await renewInvite(bondId, actEl); break;
    case 'revoke': if (bondId) confirmRevoke(bondId); break;
    case 'approve': if (bondId) await approveBond(bondId, true, actEl); break;
    case 'reject': if (bondId) await approveBond(bondId, false, actEl); break;
    case 'check': if (bondId) await checkPending(bondId, actEl); break;
    case 'row-weather': if (bondId) openWeatherCard(bondId); break;
    case 'chat-back': closeChat(); break;
    case 'chat-menu': if (currentBondId) openChatMenu(currentBondId); break;
    case 'send': await sendChat(); break;
    case 'load-more': await loadOlder(); break;
    case 'care-send': if (bondId) await sendCare(bondId, actEl); break;
    case 'recall': {
      const msgId = actEl.getAttribute('data-msg-id');
      if (bondId && msgId) openMsgMenu(bondId, msgId);
      break;
    }
    case 'overlay-close': {
      const ov = actEl.closest('.fp-modal');
      if (ov) closeOverlay(ov);
      break;
    }
    default: break;
  }
  if (e && typeof e.stopPropagation === 'function') { /* keep default */ }
}

/* ------------------------------------------------------------ 列表渲染 */

function avatarHtml(char, isEmoji, extraClass) {
  return `<span class="fp-avatar ${isEmoji ? 'fp-avatar--emoji' : 'fp-avatar--char'}${extraClass ? ' ' + extraClass : ''}" aria-hidden="true">${esc(char)}</span>`;
}

function codeSpans(code) {
  const str = String(code || '');
  return Array.from(str).map((c) => `<span>${esc(c)}</span>`).join('');
}

function remainHours(expiresAt) {
  const ms = Number(expiresAt || 0) - Date.now();
  return ms > 0 ? Math.max(1, Math.ceil(ms / 3600000)) : 0;
}

function waitingBlockHtml(bond) {
  const hrs = remainHours(bond.expiresAt);
  const code = String(bond.code || '');
  return `
    <div class="fp-wait">
      <div class="fp-wait__row">
        <div class="fp-wait__code" aria-label="${esc(tr('口令', '口令', 'Code'))}">${code ? codeSpans(code) : `<span class="fp-wait__expired">${esc(tr('口令已过期', '口令已過期', 'Code expired'))}</span>`}</div>
        ${code ? `<button type="button" class="fp-mini-btn" data-fp-act="copy-code" data-code="${esc(code)}" aria-label="${esc(tr('复制口令', '複製口令', 'Copy code'))}">${ICON.copy}</button>` : ''}
      </div>
      <div class="fp-wait__meta">
        <span class="fp-wait__ttl">${hrs > 0 ? esc(tr(`剩余 ${hrs} 小时`, `剩餘 ${hrs} 小時`, `${hrs}h left`)) : esc(tr('已过期', '已過期', 'Expired'))}</span>
        <button type="button" class="fp-mini-btn fp-mini-btn--text" data-fp-act="renew" data-bond="${esc(bond.id)}">${esc(tr('重新生成', '重新產生', 'Regenerate'))}</button>
        <button type="button" class="fp-mini-btn fp-mini-btn--text fp-mini-btn--danger" data-fp-act="revoke" data-bond="${esc(bond.id)}">${esc(tr('取消', '取消', 'Cancel'))}</button>
      </div>
    </div>`;
}

function pendingBlockHtml(bond) {
  if (bond.role === 'host' && bond.pendingGuest) {
    const name = String(bond.pendingGuest.name || bond.pendingGuest.peerName || tr('对方', '對方', 'Someone'));
    return `
      <div class="fp-pending">
        <span class="fp-pending__text">${esc(tr(`${name} 想加入`, `${name} 想加入`, `${name} wants to join`))}</span>
        <button type="button" class="fp-mini-btn fp-mini-btn--primary" data-fp-act="approve" data-bond="${esc(bond.id)}">${esc(tr('同意', '同意', 'Accept'))}</button>
        <button type="button" class="fp-mini-btn fp-mini-btn--text fp-mini-btn--danger" data-fp-act="reject" data-bond="${esc(bond.id)}">${esc(tr('拒绝', '拒絕', 'Reject'))}</button>
      </div>`;
  }
  return `
    <div class="fp-pending">
      <span class="fp-pending__text">${esc(tr('等待对方同意', '等待對方同意', 'Waiting for approval'))}</span>
      <button type="button" class="fp-mini-btn" data-fp-act="check" data-bond="${esc(bond.id)}">${esc(tr('检查', '檢查', 'Check'))}</button>
    </div>`;
}

function bondRowHtml(row) {
  const { bond, person } = row;
  const name = displayNameOf(bond);
  const av = peerAvatarChar(bond, person);
  const st = bond.status;
  const unread = BOND.unreadCount(bond.id);
  const online = isOnline(bond);
  const entry = bondWeatherEntry(bond, person);
  const rt = entry && entry.rt;
  const tempText = rt && rt.temp != null ? deg(rt.temp) : '';
  const sub = bondSubText(bond, person, entry);
  const selected = currentBondId === bond.id && isDesktop();
  return `
    <div class="fp-row fp-row--${esc(st)}${selected ? ' fp-row--selected' : ''}" role="listitem">
      <div class="fp-row__line">
        <button type="button" class="fp-row__main" data-fp-row="bond" data-bond="${esc(bond.id)}" data-fp-longpress="bond-weather">
          ${avatarHtml(av.char, av.emoji)}
          <span class="fp-row__body">
            <span class="fp-row__top">
              <span class="fp-row__name">${esc(name)}</span>
              <span class="fp-row__meta">
                ${online ? `<span class="fp-online" aria-hidden="true"></span>` : ''}
                ${tempText ? `<span class="fp-row__temp">${esc(tempText)}</span>` : ''}
                ${unread > 0 ? `<span class="fp-badge" aria-label="${esc(tr(`${unread} 条未读`, `${unread} 則未讀`, `${unread} unread`))}">${unread > 99 ? '99+' : unread}</span>` : ''}
              </span>
            </span>
            <span class="fp-row__sub">${esc(sub)}</span>
          </span>
        </button>
        ${rt ? `<button type="button" class="fp-row__wx" data-fp-act="row-weather" data-bond="${esc(bond.id)}" aria-label="${esc(tr('24h 天气名片', '24h 天氣名片', '24h weather card'))}"><span aria-hidden="true">${weatherGlyph(rt.text)}</span></button>` : ''}
      </div>
      ${st === 'waiting' ? waitingBlockHtml(bond) : ''}
      ${st === 'pending' ? pendingBlockHtml(bond) : ''}
    </div>`;
}

function personRowHtml(row) {
  const p = row.person;
  const cityName = (p.city && p.city.name) || '';
  const entry = personWeather(p);
  const rt = entry && entry.rt;
  const tempText = rt && rt.temp != null ? deg(rt.temp) : '';
  const name = p.label || cityName || tr('牵挂的人', '牽掛的人', 'Someone');
  const char = p.emoji || firstChar(name);
  const sub = `${cityName}${rt && rt.text ? ` · ${rt.text}` : ''}`;
  return `
    <div class="fp-row fp-row--person" role="listitem">
      <div class="fp-row__line">
        <button type="button" class="fp-row__main" data-fp-row="person" data-person="${esc(p.id)}">
          ${avatarHtml(char, !!p.emoji)}
          <span class="fp-row__body">
            <span class="fp-row__top">
              <span class="fp-row__name">${esc(name)}</span>
              <span class="fp-tag">${esc(tr('仅自己可见', '僅自己可見', 'Only you'))}</span>
              <span class="fp-row__meta">
                ${rt ? `<span class="fp-row__wx-inline" aria-hidden="true">${weatherGlyph(rt.text)}</span>` : ''}
                ${tempText ? `<span class="fp-row__temp">${esc(tempText)}</span>` : ''}
              </span>
            </span>
            <span class="fp-row__sub">${esc(sub)}</span>
          </span>
        </button>
      </div>
    </div>`;
}

function emptyListHtml() {
  return `
    <div class="fp-empty">
      <div class="fp-empty__icon" aria-hidden="true">${ICON.people}</div>
      <div class="fp-empty__title">${esc(tr('还没有好友', '還沒有好友', 'No friends yet'))}</div>
      <button type="button" class="fp-btn fp-btn--primary" data-fp-act="add">＋ ${esc(tr('添加好友', '新增好友', 'Add friend'))}</button>
    </div>`;
}

function renderList({ keepScroll = false } = {}) {
  if (!inited || !listEl) return;
  const prevTop = keepScroll ? listEl.scrollTop : 0;
  const rows = sortRows(buildRows());
  const unread = BOND.totalUnread();
  if (statEl) {
    statEl.textContent = tr(
      `${rows.length} 位好友 · ${unread} 条未读`,
      `${rows.length} 位好友 · ${unread} 則未讀`,
      `${rows.length} ${rows.length === 1 ? 'friend' : 'friends'} · ${unread} unread`,
    );
  }
  if (!rows.length) {
    listEl.innerHTML = emptyListHtml();
    return;
  }
  listEl.innerHTML = rows.map((r) => (r.type === 'bond' ? bondRowHtml(r) : personRowHtml(r))).join('');
  if (keepScroll) listEl.scrollTop = prevTop;
}

/* ------------------------------------------------------------ 关系动作 */

async function renewInvite(bondId, btn) {
  if (btn) btn.disabled = true;
  try {
    await BOND.renewInvite(bondId);
    toast(tr('已重新生成', '已重新產生', 'Code regenerated'));
  } catch (err) {
    toast(BOND.describeBondError(err));
  } finally {
    if (btn) btn.disabled = false;
  }
  renderList({ keepScroll: true });
}

function confirmRevoke(bondId) {
  confirmOverlay({
    title: tr('取消牵手', '取消牽手', 'Cancel connection'),
    message: tr('取消后关系结束，聊天记录仍可查看。', '取消後關係結束，聊天紀錄仍可查看。', 'The connection ends; chat history stays readable.'),
    okText: tr('取消牵手', '取消牽手', 'Cancel'),
    cancelText: tr('再想想', '再想想', 'Keep'),
    danger: true,
    onOk: async () => {
      await BOND.revokeBond(bondId);
      toast(tr('已解除牵手', '已解除牽手', 'Disconnected'));
      afterBondChange(bondId);
    },
  });
}

async function approveBond(bondId, accept, btn) {
  if (btn) btn.disabled = true;
  try {
    await BOND.approveInvite(bondId, accept);
    if (accept) {
      try { navigator.vibrate && navigator.vibrate(15); } catch (_) { /* ignore */ }
      toast(tr('已牵手', '已牽手', 'Connected'));
      afterBondChange(bondId);
      if (isDesktop() && isPageActive()) selectBond(bondId, { open: true });
    } else {
      toast(tr('已拒绝', '已拒絕', 'Rejected'));
      afterBondChange(bondId);
    }
  } catch (err) {
    toast(BOND.describeBondError(err));
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function checkPending(bondId, btn) {
  if (btn) btn.disabled = true;
  try {
    const fresh = await BOND.refreshBond(bondId);
    if (!fresh) { toast(tr('网络不通，稍后重试', '網路不通，稍後重試', 'Network unavailable')); return; }
    if (fresh.status === 'active') {
      toast(tr('已牵手', '已牽手', 'Connected'));
      afterBondChange(bondId);
      if (isDesktop() && isPageActive()) selectBond(bondId, { open: true });
    } else if (fresh.status === 'pending') {
      toast(tr('等待对方同意', '等待對方同意', 'Waiting for approval'));
    } else if (fresh.status === 'revoked' || fresh.status === 'expired') {
      toast(tr('已结束', '已結束', 'Ended'));
      afterBondChange(bondId);
    }
  } finally {
    if (btn) btn.disabled = false;
    renderList({ keepScroll: true });
  }
}

function afterBondChange(bondId) {
  renderList({ keepScroll: true });
  renderFriendHomeStrip();
  if (currentBondId === bondId) {
    chatRenderKey = '';
    composerKey = '';
    renderPane();
  }
}

/* ------------------------------------------------------------ 列表页进入/刷新 */

export function onFriendsPageEnter() {
  if (!inited) return;
  if (!isDesktop() && chatOpen) {
    chatOpen = false;
    mountPane();
  }
  renderList();
  renderPane();
  renderFriendHomeStrip();
  void refreshOnEnter();
}

async function refreshOnEnter() {
  const bonds = BOND.getBonds();
  const refreshable = bonds.filter((b) => b.status === 'waiting' || b.status === 'pending' || b.status === 'active');
  await Promise.all(refreshable.map((b) => BOND.refreshBond(b.id).catch(() => null)));
  await BOND.pullMessages({ force: true }).catch(() => 0);
  if (!inited || !isPageActive()) return;

  if (currentBondId && chatOpen && isChatVisible()) {
    void BOND.markRead(currentBondId).catch(() => {});
  }
  if (isDesktop()) {
    const cur = currentBondId ? BOND.getBond(currentBondId) : null;
    if (!cur) {
      const first = BOND.getBonds().find((b) => b.status === 'active');
      if (first) {
        selectBond(first.id, { open: true });
        void refreshWeatherAndRepaint();
        return;
      }
      currentBondId = null;
      chatOpen = false;
      renderPane();
    }
  }
  renderList({ keepScroll: true });
  if (currentBondId && chatOpen) updateChatMeta();
  renderFriendHomeStrip();
  void refreshWeatherAndRepaint();
}

async function refreshWeatherAndRepaint() {
  const gen = ++weatherGen;
  const rows = buildRows();
  const cities = [];
  const persons = [];
  rows.forEach((r) => {
    if (r.type === 'bond' && r.bond.peerCity && r.bond.peerCity.id) cities.push(r.bond.peerCity);
    if (r.person && r.person.city && r.person.city.id) persons.push(r.person);
  });
  if (!cities.length && !persons.length) return;
  await Promise.all([
    ...cities.map((c) => fetchCityWeather(c)),
    persons.length ? FAM.fetchPeopleWeather(persons).catch(() => null) : Promise.resolve(null),
  ]);
  if (gen !== weatherGen || !inited || !isPageActive()) return;
  renderList({ keepScroll: true });
  if (currentBondId && chatOpen) updateChatMeta();
  renderFriendHomeStrip();
}

/* ------------------------------------------------------------ 添加好友弹层 */

function nickRowHtml(inputId, value, placeholder) {
  return `
    <div class="fp-input-row">
      <input id="${inputId}" class="fp-input" type="text" maxlength="${BOND.MAX_NAME}" autocomplete="off" spellcheck="false"
        value="${esc(value || '')}" placeholder="${esc(placeholder || tr('我的昵称', '我的暱稱', 'My name'))}">
      <button type="button" class="fp-btn fp-btn--ghost fp-btn--sm" data-fp-random="${inputId}">${esc(tr('随机', '隨機', 'Random'))}</button>
    </div>`;
}

function openAddFriendOverlay(initialTab = 'create') {
  const lw = localWeather();
  const cityName = lw.cityName || (lw.city && lw.city.name) || '';
  const one = { emoji: '', city: null, results: [], seq: 0, timer: null };

  const el = openOverlay({
    title: tr('添加好友', '新增好友', 'Add friend'),
    bottom: true,
    className: 'fp-modal--add',
    html: `
      <div class="fp-tabs" role="tablist">
        <button type="button" class="fp-tab" data-fp-tab="create" role="tab">${esc(tr('生成口令', '產生口令', 'Create code'))}</button>
        <button type="button" class="fp-tab" data-fp-tab="join" role="tab">${esc(tr('输入口令', '輸入口令', 'Enter code'))}</button>
        <button type="button" class="fp-tab" data-fp-tab="one" role="tab">${esc(tr('单向牵挂', '單向牽掛', 'One-way care'))}</button>
      </div>
      <div class="fp-add-panel" data-fp-panel="create">
        <label class="fp-label" for="fp-add-name">${esc(tr('我的昵称', '我的暱稱', 'My name'))}</label>
        ${nickRowHtml('fp-add-name', BOND.getMyNickname(), tr('留空自动生成', '留空自動產生', 'Auto if empty'))}
        <div class="fp-hint">${esc(cityName ? tr(`城市：${cityName}`, `城市：${cityName}`, `City: ${cityName}`) : tr('城市：未选择', '城市：未選擇', 'City: not set'))}</div>
        <button type="button" class="fp-btn fp-btn--primary fp-btn--block" data-fp-do="create">${esc(tr('生成口令', '產生口令', 'Create code'))}</button>
        <div class="fp-add-result" data-fp-result></div>
      </div>
      <div class="fp-add-panel" data-fp-panel="join" hidden>
        <label class="fp-label" for="fp-join-code">${esc(tr('口令', '口令', 'Code'))}</label>
        <input id="fp-join-code" class="fp-input fp-input--code" type="text" maxlength="16" inputmode="text"
          autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="${esc(tr('12 位口令', '12 位口令', '12-character code'))}">
        <label class="fp-label" for="fp-join-name">${esc(tr('我的昵称', '我的暱稱', 'My name'))}</label>
        ${nickRowHtml('fp-join-name', BOND.getMyNickname(), tr('留空自动生成', '留空自動產生', 'Auto if empty'))}
        <button type="button" class="fp-btn fp-btn--primary fp-btn--block" data-fp-do="join">${esc(tr('加入', '加入', 'Join'))}</button>
      </div>
      <div class="fp-add-panel" data-fp-panel="one" hidden>
        <label class="fp-label" for="fp-one-label">${esc(tr('称呼', '稱呼', 'Name'))}</label>
        <input id="fp-one-label" class="fp-input" type="text" maxlength="8" autocomplete="off" spellcheck="false" placeholder="${esc(tr('TA 的称呼', 'TA 的稱呼', 'Their name'))}">
        <div class="fp-label">${esc(tr('记号', '記號', 'Mark'))}</div>
        <div class="fp-emoji-row" data-fp-emoji-row>
          ${(FAM.EMOJI_PRESETS || []).map((em) => `<button type="button" class="fp-emoji-opt" data-fp-emoji="${esc(em)}">${esc(em)}</button>`).join('')}
        </div>
        <label class="fp-label" for="fp-one-city">${esc(tr('城市', '城市', 'City'))}</label>
        <div class="fp-city-search">
          <input id="fp-one-city" class="fp-input" type="search" autocomplete="off" spellcheck="false" placeholder="${esc(tr('搜索城市', '搜尋城市', 'Search city'))}">
          <div class="fp-city-results" data-fp-city-results hidden></div>
        </div>
        <div class="fp-city-selected" data-fp-city-selected hidden></div>
        <label class="fp-label" for="fp-one-note">${esc(tr('便签', '便籤', 'Note'))}</label>
        <input id="fp-one-note" class="fp-input" type="text" maxlength="60" autocomplete="off" placeholder="${esc(tr('可选', '可選', 'Optional'))}">
        <button type="button" class="fp-btn fp-btn--primary fp-btn--block" data-fp-do="one">${esc(tr('添加', '新增', 'Add'))}</button>
      </div>`,
  });

  const switchTab = (tab) => {
    el.querySelectorAll('[data-fp-tab]').forEach((b) => {
      const on = b.getAttribute('data-fp-tab') === tab;
      b.classList.toggle('fp-tab--active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    el.querySelectorAll('[data-fp-panel]').forEach((p) => {
      p.hidden = p.getAttribute('data-fp-panel') !== tab;
    });
  };
  switchTab(initialTab);

  const renderCityResults = () => {
    const box = el.querySelector('[data-fp-city-results]');
    if (!box) return;
    if (!one.results.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = one.results.map((c, i) => `
      <button type="button" class="fp-city-opt" data-fp-city-idx="${i}">
        <span class="fp-city-opt__name">${esc(c.name || '')}</span>
        <span class="fp-city-opt__adm">${esc([c.adm1, c.adm2].filter(Boolean).join(' · '))}</span>
      </button>`).join('');
  };

  const renderCitySelected = () => {
    const box = el.querySelector('[data-fp-city-selected]');
    if (!box) return;
    if (!one.city) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `<span class="fp-chip">${esc(one.city.name || '')}<button type="button" class="fp-chip__x" data-fp-city-clear aria-label="${esc(tr('移除', '移除', 'Remove'))}">×</button></span>`;
  };

  el.addEventListener('input', (e) => {
    if (e.target.id === 'fp-join-code') {
      const clean = String(e.target.value || '').replace(/\s+/g, '').toUpperCase().slice(0, 16);
      if (e.target.value !== clean) e.target.value = clean;
      return;
    }
    if (e.target.id === 'fp-one-city') {
      const kw = String(e.target.value || '').trim();
      if (one.timer) clearTimeout(one.timer);
      const box = el.querySelector('[data-fp-city-results]');
      if (!kw) { one.results = []; renderCityResults(); return; }
      if (box) { box.hidden = false; box.innerHTML = `<div class="fp-city-tip">${esc(tr('搜索中…', '搜尋中…', 'Searching…'))}</div>`; }
      const seq = ++one.seq;
      one.timer = setTimeout(async () => {
        try {
          const list = await API.searchCities(kw);
          if (seq !== one.seq) return;
          one.results = Array.isArray(list) ? list.slice(0, 8) : [];
          renderCityResults();
        } catch (_) {
          if (seq !== one.seq) return;
          one.results = [];
          if (box) { box.hidden = false; box.innerHTML = `<div class="fp-city-tip">${esc(tr('搜索失败', '搜尋失敗', 'Search failed'))}</div>`; }
        }
      }, 300);
    }
  });

  el.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-fp-tab]');
    if (tabBtn) { switchTab(tabBtn.getAttribute('data-fp-tab')); return; }

    const randBtn = e.target.closest('[data-fp-random]');
    if (randBtn) {
      const input = el.querySelector(`#${randBtn.getAttribute('data-fp-random')}`);
      if (input) { input.value = BOND.randomNickname(input.value); input.focus(); }
      return;
    }

    const copyBtn = e.target.closest('[data-fp-copy]');
    if (copyBtn) { void copyText(copyBtn.getAttribute('data-fp-copy')); return; }

    const emojiBtn = e.target.closest('[data-fp-emoji]');
    if (emojiBtn) {
      const em = emojiBtn.getAttribute('data-fp-emoji');
      one.emoji = one.emoji === em ? '' : em;
      el.querySelectorAll('[data-fp-emoji]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-fp-emoji') === one.emoji));
      return;
    }

    const cityOpt = e.target.closest('[data-fp-city-idx]');
    if (cityOpt) {
      const idx = Number(cityOpt.getAttribute('data-fp-city-idx'));
      const c = one.results[idx];
      if (c) {
        one.city = { id: c.id, name: c.name, adm1: c.adm1 || '', lon: c.lon, lat: c.lat };
        one.results = [];
        const box = el.querySelector('[data-fp-city-results]');
        if (box) { box.hidden = true; box.innerHTML = ''; }
        const input = el.querySelector('#fp-one-city');
        if (input) input.value = '';
        renderCitySelected();
      }
      return;
    }
    if (e.target.closest('[data-fp-city-clear]')) {
      one.city = null;
      renderCitySelected();
      return;
    }

    const doBtn = e.target.closest('[data-fp-do]');
    if (!doBtn) return;
    const doType = doBtn.getAttribute('data-fp-do');

    if (doType === 'create') {
      const input = el.querySelector('#fp-add-name');
      let name = String(input ? input.value : '').trim().slice(0, BOND.MAX_NAME);
      if (!name) { name = BOND.randomNickname(); if (input) input.value = name; }
      const result = el.querySelector('[data-fp-result]');
      doBtn.disabled = true;
      try {
        const data = await BOND.createInvite(name, localCityPayload() || undefined);
        const code = String(data.code || '');
        if (result) {
          result.innerHTML = `
            <div class="fp-codecard">
              <div class="fp-codecard__code">${codeSpans(code)}</div>
              <div class="fp-codecard__meta">${esc(tr('48 小时内有效', '48 小時內有效', 'Valid for 48 hours'))}</div>
              <button type="button" class="fp-btn fp-btn--primary fp-btn--sm" data-fp-copy="${esc(code)}">${esc(tr('复制口令', '複製口令', 'Copy code'))}</button>
            </div>`;
        }
        toast(tr('口令已生成', '口令已產生', 'Code created'));
        renderList({ keepScroll: true });
        renderFriendHomeStrip();
      } catch (err) {
        toast(BOND.describeBondError(err));
      } finally {
        doBtn.disabled = false;
      }
      return;
    }

    if (doType === 'join') {
      const codeInput = el.querySelector('#fp-join-code');
      const nameInput = el.querySelector('#fp-join-name');
      const code = String(codeInput ? codeInput.value : '').replace(/\s+/g, '').toUpperCase();
      if (!code) { toast(tr('先输入口令', '先輸入口令', 'Enter a code first')); return; }
      let name = String(nameInput ? nameInput.value : '').trim().slice(0, BOND.MAX_NAME);
      if (!name) { name = BOND.randomNickname(); if (nameInput) nameInput.value = name; }
      doBtn.disabled = true;
      try {
        await BOND.joinInvite(code, name, localCityPayload() || undefined);
        toast(tr('已申请，等待对方同意', '已申請，等待對方同意', 'Request sent — waiting for approval'));
        closeOverlay(el);
        renderList({ keepScroll: true });
        renderFriendHomeStrip();
        if (isDesktop() && isPageActive()) renderPane();
      } catch (err) {
        toast(BOND.describeBondError(err));
      } finally {
        doBtn.disabled = false;
      }
      return;
    }

    if (doType === 'one') {
      const labelInput = el.querySelector('#fp-one-label');
      const noteInput = el.querySelector('#fp-one-note');
      const label = String(labelInput ? labelInput.value : '').trim().slice(0, 8);
      if (!label) { toast(tr('先写个称呼', '先寫個稱呼', 'Add a name')); if (labelInput) labelInput.focus(); return; }
      if (!one.city || !one.city.id) { toast(tr('先选一个城市', '先選一個城市', 'Pick a city')); return; }
      const person = FAM.makePerson({
        label,
        emoji: one.emoji || '',
        city: { id: one.city.id, name: one.city.name, adm1: one.city.adm1 || '', lon: one.city.lon, lat: one.city.lat },
        note: String(noteInput ? noteInput.value : '').trim().slice(0, 60),
      });
      FAM.upsertPerson(person);
      toast(tr('已添加', '已新增', 'Added'));
      closeOverlay(el);
      renderList({ keepScroll: true });
      renderFriendHomeStrip();
      void refreshWeatherAndRepaint();
      return;
    }
  });

  const codeInput = el.querySelector('#fp-join-code');
  if (codeInput) codeInput.addEventListener('focus', () => { try { codeInput.select(); } catch (_) { /* ignore */ } });
}

/* ------------------------------------------------------------ 等待中口令弹层 */

function openWaitingOverlay(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const render = () => {
    const cur = BOND.getBond(bondId);
    if (!cur) return;
    const hrs = remainHours(cur.expiresAt);
    const code = String(cur.code || '');
    const isHostPending = cur.status === 'pending' && cur.role === 'host' && cur.pendingGuest;
    const el = openOverlay({
      title: displayNameOf(cur),
      center: true,
      html: `
        ${code ? `<div class="fp-codecard"><div class="fp-codecard__code fp-codecard__code--lg">${codeSpans(code)}</div>
          <div class="fp-codecard__meta">${esc(hrs > 0 ? tr(`剩余 ${hrs} 小时`, `剩餘 ${hrs} 小時`, `${hrs}h left`) : tr('已过期', '已過期', 'Expired'))}</div>
          <button type="button" class="fp-btn fp-btn--primary fp-btn--sm" data-fp-copy="${esc(code)}">${esc(tr('复制口令', '複製口令', 'Copy code'))}</button></div>`
          : `<p class="fp-hint">${esc(tr('口令已过期，请重新生成', '口令已過期，請重新產生', 'Code expired — regenerate it'))}</p>`}
        ${isHostPending ? `<p class="fp-confirm__msg">${esc(tr(`${cur.pendingGuest.name || tr('对方', '對方', 'Someone')} 想加入`, `${cur.pendingGuest.name || tr('對方', '對方', 'Someone')} 想加入`, `${cur.pendingGuest.name || 'Someone'} wants to join`))}</p>` : ''}
        <div class="fp-actions">
          ${isHostPending ? `<button type="button" class="fp-btn fp-btn--ghost" data-fp-w-act="reject">${esc(tr('拒绝', '拒絕', 'Reject'))}</button>
            <button type="button" class="fp-btn fp-btn--primary" data-fp-w-act="approve">${esc(tr('同意', '同意', 'Accept'))}</button>` : ''}
          ${cur.role === 'host' ? `<button type="button" class="fp-btn fp-btn--ghost" data-fp-w-act="renew">${esc(tr('重新生成', '重新產生', 'Regenerate'))}</button>` : ''}
          ${cur.role === 'guest' ? `<button type="button" class="fp-btn fp-btn--primary" data-fp-w-act="check">${esc(tr('检查', '檢查', 'Check'))}</button>` : ''}
          ${cur.role === 'host' && !isHostPending ? `<button type="button" class="fp-btn fp-btn--ghost fp-btn--danger" data-fp-w-act="revoke">${esc(tr('取消', '取消', 'Cancel'))}</button>` : ''}
        </div>`,
    });
    el.addEventListener('click', async (e) => {
      const cp = e.target.closest('[data-fp-copy]');
      if (cp) { void copyText(cp.getAttribute('data-fp-copy')); return; }
      const btn = e.target.closest('[data-fp-w-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-fp-w-act');
      if (act === 'renew') {
        btn.disabled = true;
        try { await BOND.renewInvite(bondId); toast(tr('已重新生成', '已重新產生', 'Code regenerated')); } catch (err) { toast(BOND.describeBondError(err)); }
        closeOverlay(el);
        renderList({ keepScroll: true });
        openWaitingOverlay(bondId);
        return;
      }
      if (act === 'revoke') {
        closeOverlay(el);
        confirmRevoke(bondId);
        return;
      }
      if (act === 'approve' || act === 'reject') {
        btn.disabled = true;
        try {
          await BOND.approveInvite(bondId, act === 'approve');
          closeOverlay(el);
          toast(act === 'approve' ? tr('已牵手', '已牽手', 'Connected') : tr('已拒绝', '已拒絕', 'Rejected'));
          afterBondChange(bondId);
          if (act === 'approve' && isDesktop() && isPageActive()) selectBond(bondId, { open: true });
        } catch (err) { toast(BOND.describeBondError(err)); btn.disabled = false; }
        return;
      }
      if (act === 'check') {
        btn.disabled = true;
        try {
          const fresh = await BOND.refreshBond(bondId);
          closeOverlay(el);
          if (fresh && fresh.status === 'active') {
            toast(tr('已牵手', '已牽手', 'Connected'));
            afterBondChange(bondId);
            if (isDesktop() && isPageActive()) selectBond(bondId, { open: true });
          } else {
            toast(tr('等待对方同意', '等待對方同意', 'Waiting for approval'));
            renderList({ keepScroll: true });
          }
        } finally { btn.disabled = false; }
      }
    });
  };
  render();
}

/* ------------------------------------------------------------ 单向详情弹层 */

function openPersonDetail(personId) {
  const getPerson = () => FAM.getPeople().find((p) => p.id === personId) || null;
  let person = getPerson();
  if (!person) return;

  const wxHtml = (p) => {
    const entry = personWeather(p);
    const rt = entry && entry.rt;
    const d0 = entry && Array.isArray(entry.daily) ? entry.daily[0] : null;
    const temp = rt && rt.temp != null ? deg(rt.temp) : '--';
    const text = rt && rt.text ? rt.text : tr('暂无天气', '暫無天氣', 'No weather');
    const range = d0 ? `${deg(d0.tempMin)} / ${deg(d0.tempMax)}` : '';
    return `
      <span class="fp-detail__temp">${esc(temp)}</span>
      <span class="fp-detail__wxtext">${esc(text)}</span>
      ${range ? `<span class="fp-detail__range">${esc(range)}</span>` : ''}`;
  };

  const el = openOverlay({
    title: tr('单向牵挂', '單向牽掛', 'One-way care'),
    bottom: true,
    className: 'fp-modal--person',
    html: `
      <div class="fp-detail">
        <div class="fp-detail__head">
          ${avatarHtml(person.emoji || firstChar(person.label || (person.city && person.city.name) || '·'), !!person.emoji, 'fp-avatar--lg')}
          <div class="fp-detail__ident">
            <div class="fp-detail__name">${esc(person.label || (person.city && person.city.name) || tr('牵挂的人', '牽掛的人', 'Someone'))}</div>
            <div class="fp-detail__city">${esc((person.city && person.city.name) || '')}</div>
          </div>
          <span class="fp-tag">${esc(tr('仅自己可见', '僅自己可見', 'Only you'))}</span>
        </div>
        <div class="fp-detail__wx" data-fp-detail-wx>${wxHtml(person)}</div>
        ${person.note ? `<div class="fp-detail__note">${esc(person.note)}</div>` : ''}
        <div class="fp-detail__actions" data-fp-detail-actions>
          <button type="button" class="fp-btn fp-btn--primary" data-fp-do="person-invite">${esc(tr('邀请牵手', '邀請牽手', 'Invite to connect'))}</button>
          <button type="button" class="fp-btn fp-btn--ghost fp-btn--danger" data-fp-do="person-delete">${esc(tr('删除', '刪除', 'Delete'))}</button>
        </div>
      </div>`,
  });

  const actionsBox = () => el.querySelector('[data-fp-detail-actions]');

  const showInviteForm = () => {
    const box = actionsBox();
    if (!box) return;
    box.innerHTML = `
      <div class="fp-invite-form">
        <label class="fp-label" for="fp-invite-name">${esc(tr('我的昵称', '我的暱稱', 'My name'))}</label>
        ${nickRowHtml('fp-invite-name', BOND.getMyNickname(), tr('留空自动生成', '留空自動產生', 'Auto if empty'))}
        <div class="fp-actions">
          <button type="button" class="fp-btn fp-btn--ghost" data-fp-do="invite-cancel">${esc(tr('取消', '取消', 'Cancel'))}</button>
          <button type="button" class="fp-btn fp-btn--primary" data-fp-do="invite-submit">${esc(tr('生成口令', '產生口令', 'Create code'))}</button>
        </div>
      </div>`;
    const input = el.querySelector('#fp-invite-name');
    if (input) { try { input.focus(); } catch (_) { /* ignore */ } }
  };

  el.addEventListener('click', async (e) => {
    const randBtn = e.target.closest('[data-fp-random]');
    if (randBtn) {
      const input = el.querySelector(`#${randBtn.getAttribute('data-fp-random')}`);
      if (input) { input.value = BOND.randomNickname(input.value); input.focus(); }
      return;
    }
    const cp = e.target.closest('[data-fp-copy]');
    if (cp) { void copyText(cp.getAttribute('data-fp-copy')); return; }
    const doBtn = e.target.closest('[data-fp-do]');
    if (!doBtn) return;
    const act = doBtn.getAttribute('data-fp-do');

    if (act === 'person-invite') { showInviteForm(); return; }
    if (act === 'invite-cancel') {
      const box = actionsBox();
      if (box) box.innerHTML = `
        <button type="button" class="fp-btn fp-btn--primary" data-fp-do="person-invite">${esc(tr('邀请牵手', '邀請牽手', 'Invite to connect'))}</button>
        <button type="button" class="fp-btn fp-btn--ghost fp-btn--danger" data-fp-do="person-delete">${esc(tr('删除', '刪除', 'Delete'))}</button>`;
      return;
    }
    if (act === 'person-delete') {
      confirmOverlay({
        title: tr('删除', '刪除', 'Delete'),
        message: tr('删除后仅移除本机的这份牵挂。', '刪除後僅移除本機的這份牽掛。', 'Removes this one-way care from this device.'),
        okText: tr('删除', '刪除', 'Delete'),
        danger: true,
        onOk: () => {
          FAM.removePerson(personId);
          closeOverlay(el);
          toast(tr('已删除', '已刪除', 'Deleted'));
          renderList({ keepScroll: true });
          renderFriendHomeStrip();
        },
      });
      return;
    }
    if (act === 'invite-submit') {
      const input = el.querySelector('#fp-invite-name');
      let name = String(input ? input.value : '').trim().slice(0, BOND.MAX_NAME);
      if (!name) { name = BOND.randomNickname(); if (input) input.value = name; }
      doBtn.disabled = true;
      try {
        const city = person.city ? { id: person.city.id, name: person.city.name, lon: person.city.lon, lat: person.city.lat } : localCityPayload();
        const data = await BOND.createInvite(name, city || undefined);
        FAM.setBondId(person.id, data.bondId);
        const code = String(data.code || '');
        const box = actionsBox();
        if (box) {
          box.innerHTML = `
            <div class="fp-codecard">
              <div class="fp-codecard__code">${codeSpans(code)}</div>
              <div class="fp-codecard__meta">${esc(tr('48 小时内有效', '48 小時內有效', 'Valid for 48 hours'))}</div>
              <div class="fp-actions">
                <button type="button" class="fp-btn fp-btn--primary fp-btn--sm" data-fp-copy="${esc(code)}">${esc(tr('复制口令', '複製口令', 'Copy code'))}</button>
                <button type="button" class="fp-btn fp-btn--ghost fp-btn--sm" data-fp-close>${esc(tr('完成', '完成', 'Done'))}</button>
              </div>
            </div>`;
        }
        toast(tr('口令已生成', '口令已產生', 'Code created'));
        renderList({ keepScroll: true });
        renderFriendHomeStrip();
      } catch (err) {
        toast(BOND.describeBondError(err));
      } finally {
        doBtn.disabled = false;
      }
    }
  });

  // 补拉天气后刷新详情里的天气行
  if (person.city && person.city.id) {
    FAM.fetchPeopleWeather([person]).then(() => {
      const p = getPerson();
      const wxBox = el.querySelector('[data-fp-detail-wx]');
      if (p && wxBox) wxBox.innerHTML = wxHtml(p);
    }).catch(() => {});
  }
}

/* ------------------------------------------------------------ 聊天视图 */

function isChatVisible() {
  if (!currentBondId || !chatOpen) return false;
  if (isDesktop()) return isPageActive();
  return !!(paneEl && paneEl.classList.contains('fp-pane--open'));
}

function mountPane() {
  if (!inited || !paneEl || !pageEl) return;
  const layout = pageEl.querySelector('[data-fp-layout]');
  const desktop = isDesktop();
  const overlay = !desktop && chatOpen && !!currentBondId;
  if (overlay) {
    if (paneEl.parentElement !== document.body) document.body.appendChild(paneEl);
    paneEl.classList.add('fp-pane--open');
  } else {
    if (layout && paneEl.parentElement !== layout) layout.appendChild(paneEl);
    paneEl.classList.remove('fp-pane--open');
    paneEl.style.height = '';
    paneEl.style.top = '';
    paneEl.style.bottom = '';
  }
}

function computeChatRenderKey(bond) {
  return JSON.stringify([
    bond.id, bond.status, bond.role,
    bond.blockedByMe ? 1 : 0, bond.blockedByPeer ? 1 : 0,
    BOND.myRemarkFor(bond), bond.peerName || '',
    bond.unlimited ? 1 : 0,
    bond.pendingGuest ? (bond.pendingGuest.name || '') : '',
    (bond.peerCity && bond.peerCity.name) || '',
  ]);
}

function chatHeaderName(bond, person) {
  return displayNameOf(bond);
}

function chatHeaderSubHtml(bond) {
  const online = isOnline(bond);
  if (bond.status === 'active') {
    if (online) {
      return `<span class="fp-online" aria-hidden="true"></span><span>${esc(tr('刚来过', '剛來過', 'Online'))}</span>`;
    }
    return `<span>${esc(tr('已牵手', '已牽手', 'Connected'))}</span>`;
  }
  const map = {
    waiting: tr('等待对方加入', '等待對方加入', 'Waiting for them'),
    pending: tr('待确认', '待確認', 'Pending'),
    revoked: tr('已结束', '已結束', 'Ended'),
    expired: tr('已到期', '已到期', 'Expired'),
  };
  return `<span>${esc(map[bond.status] || '')}</span>`;
}

function renderPane() {
  if (!inited || !paneEl) return;
  mountPane();
  if (!currentBondId) {
    paneEl.innerHTML = `
      <div class="fp-pane__empty">
        <div class="fp-pane__empty-icon" aria-hidden="true">${ICON.chat}</div>
        <div class="fp-pane__empty-title">${esc(tr('选择一位好友开始聊天', '選擇一位好友開始聊天', 'Pick a friend to start chatting'))}</div>
      </div>`;
    chatRenderKey = '';
    composerKey = '';
    stopChatTimer();
    return;
  }
  const bond = BOND.getBond(currentBondId);
  if (!bond) {
    currentBondId = null;
    chatOpen = false;
    renderPane();
    return;
  }
  const person = FAM.findPersonByBond(bond.id);
  const av = peerAvatarChar(bond, person);
  chatRenderKey = computeChatRenderKey(bond);
  composerKey = '';
  paneEl.innerHTML = `
    <div class="fp-chat" data-fp-chat data-bond="${esc(bond.id)}">
      <header class="fp-chat__head">
        <button type="button" class="fp-iconbtn fp-chat__back" data-fp-act="chat-back" aria-label="${esc(tr('返回', '返回', 'Back'))}">${ICON.back}</button>
        <span class="fp-chat__avatar" aria-hidden="true">${esc(av.char)}</span>
        <div class="fp-chat__ident">
          <div class="fp-chat__name" data-fp-chat-name>${esc(chatHeaderName(bond, person))}</div>
          <div class="fp-chat__sub" data-fp-chat-sub>${chatHeaderSubHtml(bond)}</div>
        </div>
        <button type="button" class="fp-iconbtn" data-fp-act="chat-menu" aria-label="${esc(tr('更多', '更多', 'More'))}">${ICON.more}</button>
      </header>
      <div class="fp-chat__care" data-fp-care hidden></div>
      <div class="fp-chat__msgs" data-fp-msgs></div>
      <div class="fp-chat__composer" data-fp-composer></div>`;
  const msgs = paneEl.querySelector('[data-fp-msgs]');
  if (msgs) {
    msgs.addEventListener('scroll', () => {
      if (loadingOlder) return;
      if (msgs.scrollTop < 48) void loadOlder();
    }, { passive: true });
  }
  fillMessages({ toBottom: true });
  updateComposer();
  void updateCareCard();
}

function selectBond(bondId, { open = false } = {}) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const switching = currentBondId !== bondId;
  currentBondId = bondId;
  if (open) chatOpen = true;
  if (switching) {
    stopChatTimer();
    loadingOlder = false;
    sending = false;
    chatRenderKey = '';
    composerKey = '';
    chatTick = 0;
  }
  renderList({ keepScroll: true });
  renderPane();
  if (chatOpen) {
    startChatTimer();
    void BOND.markRead(bondId).catch(() => {});
    void BOND.refreshBond(bondId).then(() => {
      if (currentBondId === bondId) updateChatMeta();
    }).catch(() => null);
    void chatTickNow();
  }
}

function closeChat() {
  chatOpen = false;
  currentBondId = null;
  loadingOlder = false;
  sending = false;
  stopChatTimer();
  mountPane();
  renderPane();
  renderList({ keepScroll: true });
}

function startChatTimer() {
  stopChatTimer();
  chatTimer = setInterval(() => { void chatTickNow(); }, 20000);
}

function stopChatTimer() {
  if (chatTimer) { clearInterval(chatTimer); chatTimer = null; }
}

async function chatTickNow() {
  const bondId = currentBondId;
  if (!inited || !bondId || !chatOpen) return;
  if (!isPageActive() || document.hidden) return;
  chatTick += 1;
  await BOND.pullMessages({ force: true }).catch(() => 0);
  if (chatTick % 3 === 0) await BOND.refreshBond(bondId).catch(() => null);
  if (!inited || currentBondId !== bondId || !chatOpen) return;
  if (isChatVisible()) {
    const bond = BOND.getBond(bondId);
    if (bond) {
      const msgs = paneEl.querySelector('[data-fp-msgs]');
      const wasBottom = msgs ? nearBottom(msgs) : true;
      void BOND.markRead(bondId).catch(() => {});
      fillMessages({ toBottom: wasBottom, keepScroll: !wasBottom });
      updateComposer();
      if (chatRenderKey !== computeChatRenderKey(bond)) {
        renderPane();
        return;
      }
      updateChatMeta();
    }
  }
  renderList({ keepScroll: true });
}

function updateChatMeta() {
  if (!inited || !paneEl || !currentBondId) return;
  const bond = BOND.getBond(currentBondId);
  if (!bond) return;
  if (chatRenderKey !== computeChatRenderKey(bond)) {
    renderPane();
    return;
  }
  const person = FAM.findPersonByBond(bond.id);
  const nameEl = paneEl.querySelector('[data-fp-chat-name]');
  if (nameEl) nameEl.textContent = chatHeaderName(bond, person);
  const subEl = paneEl.querySelector('[data-fp-chat-sub]');
  if (subEl) subEl.innerHTML = chatHeaderSubHtml(bond);
  updateComposer();
  void updateCareCard();
}

/* ------------------------------------------------------------ 消息渲染 */

function nearBottom(el) {
  if (!el) return true;
  return el.scrollHeight - el.scrollTop - el.clientHeight < 90;
}

function timeSepText(d) {
  const now = new Date();
  const diffDays = Math.round((todayStart() - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
  const hh = pad2(d.getHours());
  const mm = pad2(d.getMinutes());
  if (diffDays === 0) return `${tr('今天', '今天', 'Today')} ${hh}:${mm}`;
  if (diffDays === 1) return `${tr('昨天', '昨天', 'Yesterday')} ${hh}:${mm}`;
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${hh}:${mm}`;
}

function canRecall(msg) {
  return msg && msg.from === 'me' && !msg.recalled && (Date.now() - Number(msg.at || 0)) <= BOND.RECALL_WINDOW_MS;
}

function messagesHtml(bond, person) {
  const msgs = BOND.getMessages(bond.id);
  const more = hasMoreMap.get(bond.id);
  const peerRead = Number(bond.peerLastRead || 0);
  let lastMine = null;
  for (let i = msgs.length - 1; i >= 0; i -= 1) {
    if (msgs[i].from === 'me' && !msgs[i].recalled) { lastMine = msgs[i]; break; }
  }
  const av = peerAvatarChar(bond, person);
  let html = '';
  if (msgs.length) {
    if (more === false) {
      html += `<div class="fp-nomore">${esc(tr('没有更早的消息', '沒有更早的訊息', 'No earlier messages'))}</div>`;
    } else {
      html += `<button type="button" class="fp-loadmore" data-fp-act="load-more" ${loadingOlder ? 'disabled' : ''}>${esc(loadingOlder ? tr('加载中…', '載入中…', 'Loading…') : tr('加载更早的消息', '載入更早的訊息', 'Load earlier messages'))}</button>`;
    }
  }
  if (!msgs.length) {
    html += `<div class="fp-chat__empty"><div class="fp-chat__empty-icon" aria-hidden="true">${ICON.chat}</div><div>${esc(tr('还没有消息，打个招呼吧', '還沒有訊息，打個招呼吧', 'No messages yet — say hi'))}</div></div>`;
    return html;
  }
  let prevAt = 0;
  msgs.forEach((m) => {
    const at = Number(m.at || 0);
    const d = new Date(at);
    const prevD = prevAt ? new Date(prevAt) : null;
    if (!prevAt || d.toDateString() !== prevD.toDateString() || at - prevAt > 10 * 60 * 1000) {
      html += `<div class="fp-time"><span>${esc(timeSepText(d))}</span></div>`;
    }
    prevAt = at;
    const me = m.from === 'me';
    if (m.recalled) {
      html += `<div class="fp-msg fp-msg--recalled${me ? ' fp-msg--me' : ''}"><div class="fp-recall-text">${esc(me ? tr('你撤回了一条消息', '你撤回了一則訊息', 'You recalled a message') : tr('对方撤回了一条消息', '對方撤回了一則訊息', 'They recalled a message'))}</div></div>`;
      return;
    }
    const care = m.kind === 'care_alert';
    const recallable = canRecall(m);
    const showRead = me && lastMine && m.id === lastMine.id && peerRead >= at;
    html += `
      <div class="fp-msg ${me ? 'fp-msg--me' : 'fp-msg--peer'}${care ? ' fp-msg--care' : ''}" data-msg="${esc(m.id)}" data-bond="${esc(bond.id)}"${recallable ? ' data-fp-longpress="msg"' : ''}>
        ${me ? '' : `<span class="fp-msg__avatar" aria-hidden="true">${esc(av.char)}</span>`}
        <div class="fp-msg__stack">
          ${care ? `<span class="fp-msg__tag">${esc(tr('关心', '關心', 'Care'))}</span>` : ''}
          <div class="fp-bubble ${me ? 'fp-bubble--me' : 'fp-bubble--peer'}${care ? ' fp-bubble--care' : ''}">${esc(m.body)}</div>
          ${showRead ? `<span class="fp-msg__read">${esc(tr('已读', '已讀', 'Read'))}</span>` : ''}
        </div>
        ${recallable ? `<button type="button" class="fp-msg__more" data-fp-act="recall" data-bond="${esc(bond.id)}" data-msg-id="${esc(m.id)}" aria-label="${esc(tr('撤回', '撤回', 'Recall'))}">⋯</button>` : ''}
      </div>`;
  });
  return html;
}

function fillMessages({ toBottom = false, keepScroll = false } = {}) {
  if (!inited || !paneEl) return;
  const bond = BOND.getBond(currentBondId);
  const box = paneEl.querySelector('[data-fp-msgs]');
  if (!bond || !box) return;
  const prevHeight = box.scrollHeight;
  const prevTop = box.scrollTop;
  const wasBottom = nearBottom(box);
  const person = FAM.findPersonByBond(bond.id);
  box.innerHTML = messagesHtml(bond, person);
  if (toBottom || wasBottom) {
    box.scrollTop = box.scrollHeight;
    requestAnimationFrame(() => { if (box.isConnected) box.scrollTop = box.scrollHeight; });
  } else if (keepScroll) {
    box.scrollTop = Math.max(0, box.scrollHeight - prevHeight + prevTop);
  }
}

async function loadOlder() {
  const bondId = currentBondId;
  if (!bondId || loadingOlder) return;
  if (hasMoreMap.get(bondId) === false) return;
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const list = BOND.getMessages(bondId);
  const before = list.length ? Number(list[0].at || 0) : 0;
  if (!before) {
    // 本地为空时也尝试拉一页最新历史
    const res = await BOND.fetchHistoryPage(bondId, { before: 0, limit: 50 });
    if (currentBondId !== bondId) return;
    if (res && res.ok) {
      hasMoreMap.set(bondId, !!res.hasMore && res.items.length >= 50);
      fillMessages({ toBottom: true });
    }
    return;
  }
  loadingOlder = true;
  const box = paneEl.querySelector('[data-fp-msgs]');
  const btn = box && box.querySelector('[data-fp-act="load-more"]');
  if (btn) { btn.disabled = true; btn.textContent = tr('加载中…', '載入中…', 'Loading…'); }
  try {
    const res = await BOND.fetchHistoryPage(bondId, { before, limit: 50 });
    if (currentBondId !== bondId) return;
    if (!res || !res.ok) {
      if (res && res.error) toast(res.error);
      loadingOlder = false;
      fillMessages({ keepScroll: true });
      return;
    }
    const gotNew = Array.isArray(res.items) && res.items.length > 0;
    hasMoreMap.set(bondId, !!res.hasMore && gotNew);
    loadingOlder = false;
    fillMessages({ keepScroll: true });
  } catch (_) {
    loadingOlder = false;
    fillMessages({ keepScroll: true });
  } finally {
    loadingOlder = false;
  }
}

/* ------------------------------------------------------------ 输入区 */

function composerState(bond) {
  if (!bond) return { mode: 'hidden' };
  if (bond.status !== 'active') {
    let text = tr('仅可查看', '僅可查看', 'Read only');
    if (bond.status === 'revoked') text = tr('已结束 · 仅可查看', '已結束 · 僅可查看', 'Ended · read only');
    else if (bond.status === 'expired') text = tr('已到期 · 仅可查看', '已到期 · 僅可查看', 'Expired · read only');
    else if (bond.status === 'waiting') text = tr('等待对方加入', '等待對方加入', 'Waiting for them');
    else if (bond.status === 'pending') text = tr('待确认', '待確認', 'Pending');
    return { mode: 'readonly', text };
  }
  if (bond.blockedByMe) return { mode: 'blocked', text: tr('你已拉黑对方', '你已封鎖對方', 'You blocked them') };
  if (bond.blockedByPeer) return { mode: 'blocked', text: tr('已被对方拉黑', '已被對方封鎖', 'Blocked by them') };
  const unlimited = BOND.isBondUnlimited(bond);
  const remain = BOND.remainingToday(bond);
  const quota = unlimited || remain >= 9999
    ? tr('不限', '不限', 'Unlimited')
    : tr(`今日还剩 ${remain} 条`, `今日還剩 ${remain} 條`, `${remain} left today`);
  const limits = BOND.getLimits();
  const maxBody = Number((bond && bond.maxBody) || (limits && limits.maxBody) || BOND.MAX_BODY || 140);
  return { mode: 'input', quota, maxBody, remain };
}

function updateComposer() {
  if (!inited || !paneEl) return;
  const bond = BOND.getBond(currentBondId);
  const box = paneEl.querySelector('[data-fp-composer]');
  if (!bond || !box) return;
  const st = composerState(bond);
  const key = JSON.stringify([st.mode, st.text || '', st.quota || '', st.maxBody || 0]);
  if (key !== composerKey) {
    const prevInput = box.querySelector('[data-fp-input]');
    const draft = prevInput && !prevInput.disabled ? prevInput.value : '';
    composerKey = key;
    if (st.mode === 'readonly') {
      box.innerHTML = `<div class="fp-readonly">${esc(st.text)}</div>`;
    } else if (st.mode === 'blocked') {
      box.innerHTML = `
        <div class="fp-composer fp-composer--blocked">
          <div class="fp-composer__quota">${esc(st.text)}</div>
          <div class="fp-composer__row">
            <textarea class="fp-composer__input" rows="1" disabled placeholder="${esc(st.text)}"></textarea>
            <button type="button" class="fp-composer__send" disabled aria-label="${esc(tr('发送', '傳送', 'Send'))}">${ICON.send}</button>
          </div>
        </div>`;
    } else {
      box.innerHTML = `
        <div class="fp-composer">
          <div class="fp-composer__quota" data-fp-quota>${esc(st.quota)}</div>
          <div class="fp-composer__row">
            <textarea class="fp-composer__input" data-fp-input rows="1" maxlength="${st.maxBody}" placeholder="${esc(tr('说点什么…', '說點什麼…', 'Say something…'))}" enterkeyhint="send"></textarea>
            <button type="button" class="fp-composer__send" data-fp-act="send" aria-label="${esc(tr('发送', '傳送', 'Send'))}">${ICON.send}</button>
          </div>
        </div>`;
      const input = box.querySelector('[data-fp-input]');
      if (input) {
        if (draft) { input.value = draft; autoGrow(input); }
      }
    }
    return;
  }
  if (st.mode === 'input') {
    const q = box.querySelector('[data-fp-quota]');
    if (q) q.textContent = st.quota;
  }
}

function autoGrow(ta) {
  if (!ta) return;
  try {
    ta.style.height = 'auto';
    const cs = window.getComputedStyle(ta);
    const line = parseFloat(cs.lineHeight) || 22;
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const border = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const max = line * 4 + pad + border;
    ta.style.height = `${Math.min(ta.scrollHeight + border, max)}px`;
    ta.style.overflowY = ta.scrollHeight > max ? 'auto' : 'hidden';
  } catch (_) { /* ignore */ }
}

async function sendChat() {
  const bondId = currentBondId;
  if (!inited || !bondId || sending) return;
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const input = paneEl.querySelector('[data-fp-input]');
  if (!input || input.disabled) return;
  const text = String(input.value || '').trim();
  if (!text) return;
  sending = true;
  const sendBtn = paneEl.querySelector('[data-fp-act="send"]');
  if (sendBtn) sendBtn.disabled = true;
  try {
    const res = await BOND.sendMessage(bondId, 'warm', text);
    if (currentBondId !== bondId) return;
    if (res && res.ok) {
      input.value = '';
      autoGrow(input);
      fillMessages({ toBottom: true });
      updateComposer();
    } else if (res && res.text) {
      toast(res.text);
    } else if (res && res.reason && res.reason !== 'empty') {
      toast(tr('发送失败', '傳送失敗', 'Failed to send'));
    }
  } catch (_) {
    toast(tr('发送失败', '傳送失敗', 'Failed to send'));
  } finally {
    sending = false;
    const btnNow = paneEl && paneEl.querySelector('[data-fp-act="send"]');
    if (btnNow) btnNow.disabled = false;
  }
}

/* ------------------------------------------------------------ 撤回菜单 */

function openMsgMenu(bondId, msgId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const msgs = BOND.getMessages(bondId);
  const msg = msgs.find((m) => String(m.id) === String(msgId));
  if (!msg) return;
  if (msg.from !== 'me' || msg.recalled) return;
  if (Date.now() - Number(msg.at || 0) > BOND.RECALL_WINDOW_MS) {
    toast(tr('超过 2 分钟的消息不能撤回', '超過 2 分鐘的訊息不能撤回', 'Messages older than 2 minutes cannot be recalled'));
    return;
  }
  const el = openOverlay({
    bottom: true,
    className: 'fp-modal--menu',
    html: `
      <div class="fp-menu">
        <button type="button" class="fp-menu__item fp-menu__item--danger" data-fp-menu="recall">${esc(tr('撤回', '撤回', 'Recall'))}</button>
        <button type="button" class="fp-menu__item fp-menu__item--cancel" data-fp-close>${esc(tr('取消', '取消', 'Cancel'))}</button>
      </div>`,
  });
  el.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-fp-menu="recall"]');
    if (!btn) return;
    btn.disabled = true;
    const res = await BOND.recallMessage(bondId, msgId);
    closeOverlay(el);
    if (res && res.ok) {
      toast(tr('已撤回', '已撤回', 'Recalled'));
      if (currentBondId === bondId) fillMessages({ keepScroll: true });
      renderList({ keepScroll: true });
    } else {
      toast((res && res.text) || tr('撤回失败', '撤回失敗', 'Recall failed'));
    }
  });
}

/* ------------------------------------------------------------ 关心卡 */

function careCountKey(bondId) {
  return `apexon_care_sent_${bondId}_${ymd()}`;
}

function readCareCount(bondId) {
  try { return Number(localStorage.getItem(careCountKey(bondId)) || 0) || 0; } catch (_) { return 0; }
}

function bumpCareCount(bondId) {
  const n = readCareCount(bondId) + 1;
  try { localStorage.setItem(careCountKey(bondId), String(n)); } catch (_) { /* ignore */ }
  return n;
}

function careInfoFor(bond, peerRt, local) {
  if (!bond || bond.status !== 'active' || bond.blockedByMe || bond.blockedByPeer) return null;
  if (!peerRt || !local || local.temp == null) return null;
  if (readCareCount(bond.id) >= 3) return null;
  const text = String(peerRt.text || '');
  const weatherRules = [
    { keys: ['冰雹'], label: tr('TA 那边在下冰雹', 'TA 那邊在下冰雹', 'Hail over there'), alert: tr('那边下冰雹了，别出门，注意安全', '那邊下冰雹了，別出門，注意安全', 'Hail over there — stay in and stay safe') },
    { keys: ['暴雨'], label: tr('TA 那边在下暴雨', 'TA 那邊在下暴雨', 'Heavy rain over there'), alert: tr('那边在下暴雨，出门注意安全', '那邊在下暴雨，出門注意安全', 'Heavy rain over there — stay safe') },
    { keys: ['大雨'], label: tr('TA 那边在下大雨', 'TA 那邊在下大雨', 'Pouring over there'), alert: tr('那边在下大雨，记得带伞', '那邊在下大雨，記得帶傘', 'Pouring over there — take an umbrella') },
    { keys: ['雷'], label: tr('TA 那边在打雷', 'TA 那邊在打雷', 'Thunder over there'), alert: tr('那边在打雷，注意安全', '那邊在打雷，注意安全', 'Thunder over there — stay safe') },
    { keys: ['雪'], label: tr('TA 那边在下雪', 'TA 那邊在下雪', 'Snowing over there'), alert: tr('那边下雪了，多穿点', '那邊下雪了，多穿點', 'Snowing over there — dress warm') },
    { keys: ['大风'], label: tr('TA 那边在刮大风', 'TA 那邊在刮大風', 'Windy over there'), alert: tr('那边风很大，出门注意安全', '那邊風很大，出門注意安全', 'Very windy over there — take care') },
    { keys: ['寒潮'], label: tr('TA 那边有寒潮', 'TA 那邊有寒潮', 'Cold wave over there'), alert: tr('那边寒潮来了，多穿点', '那邊寒潮來了，多穿點', 'A cold wave over there — dress warm') },
  ];
  for (const rule of weatherRules) {
    if (rule.keys.some((k) => text.includes(k))) return { label: rule.label, alert: rule.alert };
  }
  const peerTemp = numOrNull(peerRt.temp);
  if (peerTemp == null) return null;
  const diff = peerTemp - local.temp;
  if (diff <= -8) {
    const d = Math.round(Math.abs(diff));
    return {
      label: tr(`TA 那边降温 ${d}°`, `TA 那邊降溫 ${d}°`, `${d}° colder over there`),
      alert: tr('那边降温了，记得加衣', '那邊降溫了，記得加衣', 'It got colder over there — dress warm'),
    };
  }
  if (diff >= 8) {
    const d = Math.round(diff);
    return {
      label: tr(`TA 那边升温 ${d}°`, `TA 那邊升溫 ${d}°`, `${d}° warmer over there`),
      alert: tr('那边升温了，注意别中暑', '那邊升溫了，注意別中暑', 'It got warmer over there — stay cool'),
    };
  }
  return null;
}

async function updateCareCard() {
  if (!inited || !paneEl || !currentBondId) return;
  const bondId = currentBondId;
  const box = paneEl.querySelector('[data-fp-care]');
  if (!box) return;
  const bond = BOND.getBond(bondId);
  if (!bond || bond.status !== 'active' || !bond.peerCity || !bond.peerCity.id) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  const local = localWeather();
  if (local.temp == null) { box.hidden = true; box.innerHTML = ''; return; }
  const entry = await fetchCityWeather(bond.peerCity);
  if (!inited || currentBondId !== bondId) return;
  const boxNow = paneEl.querySelector('[data-fp-care]');
  if (!boxNow) return;
  const curBond = BOND.getBond(bondId);
  const info = careInfoFor(curBond, entry && entry.rt, local);
  if (!info) {
    boxNow.hidden = true;
    boxNow.innerHTML = '';
    return;
  }
  boxNow.hidden = false;
  boxNow.innerHTML = `
    <span class="fp-care__icon" aria-hidden="true">🔔</span>
    <span class="fp-care__text">${esc(info.label)}</span>
    <button type="button" class="fp-care__btn" data-fp-act="care-send" data-bond="${esc(bondId)}">${esc(tr('发关心', '發關心', 'Send care'))}</button>`;
  boxNow.dataset.alert = info.alert;
}

async function sendCare(bondId, btn) {
  const box = paneEl && paneEl.querySelector('[data-fp-care]');
  const alertText = (box && box.dataset.alert) || tr('注意天气变化，照顾好自己', '注意天氣變化，照顧好自己', 'Take care of yourself');
  if (btn) btn.disabled = true;
  try {
    const res = await BOND.sendCareAlert(bondId, alertText);
    if (res && res.ok) {
      bumpCareCount(bondId);
      toast(tr('已发送关心', '已發送關心', 'Care sent'));
      if (currentBondId === bondId) {
        fillMessages({ toBottom: true });
        updateComposer();
        void updateCareCard();
      }
      renderList({ keepScroll: true });
    } else {
      toast((res && res.text) || tr('发送失败', '傳送失敗', 'Failed to send'));
    }
  } catch (_) {
    toast(tr('发送失败', '傳送失敗', 'Failed to send'));
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ------------------------------------------------------------ 聊天菜单 */

function openChatMenu(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const items = [
    ['remark', tr('备注', '備註', 'Remark'), ''],
    ['nickname', tr('我的昵称', '我的暱稱', 'My name'), ''],
    ['wxcard', tr('24h 天气名片', '24h 天氣名片', '24h weather card'), ''],
    ['memo', tr('纪念日', '紀念日', 'Anniversaries'), ''],
    ['duo', tr('同一片天', '同一片天', 'Same sky'), ''],
    ['export', tr('导出聊天记录', '匯出聊天紀錄', 'Export chat'), ''],
    ['clear', tr('清空聊天显示', '清空聊天顯示', 'Clear chat'), 'danger'],
    [bond.blockedByMe ? 'unblock' : 'block', bond.blockedByMe ? tr('解除拉黑', '解除封鎖', 'Unblock') : tr('拉黑', '封鎖', 'Block'), 'danger'],
    ['revoke', tr('解除牵手', '解除牽手', 'Disconnect'), 'danger'],
  ];
  const el = openOverlay({
    title: tr('更多', '更多', 'More'),
    bottom: true,
    className: 'fp-modal--menu',
    html: `<div class="fp-menu">
      ${items.map(([key, label, tone]) => `<button type="button" class="fp-menu__item${tone === 'danger' ? ' fp-menu__item--danger' : ''}" data-fp-menu="${key}">${esc(label)}</button>`).join('')}
      <button type="button" class="fp-menu__item fp-menu__item--cancel" data-fp-close>${esc(tr('取消', '取消', 'Cancel'))}</button>
    </div>`,
  });
  el.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-fp-menu]');
    if (!btn) return;
    const act = btn.getAttribute('data-fp-menu');
    closeOverlay(el);
    if (act === 'remark') openRemarkDialog(bondId);
    else if (act === 'nickname') openNicknameDialog(bondId);
    else if (act === 'wxcard') openWeatherCard(bondId);
    else if (act === 'memo') openMemoOverlay(bondId);
    else if (act === 'duo') void openDuoCard(bondId);
    else if (act === 'export') await exportChat(bondId);
    else if (act === 'clear') confirmClearThread(bondId);
    else if (act === 'block') confirmBlock(bondId, true);
    else if (act === 'unblock') confirmBlock(bondId, false);
    else if (act === 'revoke') confirmRevoke(bondId);
  });
}

function openRemarkDialog(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const el = openOverlay({
    title: tr('备注', '備註', 'Remark'),
    center: true,
    html: `
      <input id="fp-remark-input" class="fp-input" type="text" maxlength="${BOND.MAX_REMARK}" autocomplete="off" spellcheck="false"
        value="${esc(BOND.myRemarkFor(bond))}" placeholder="${esc(tr('给 TA 起个备注', '給 TA 起個備註', 'A name only you see'))}">
      <div class="fp-actions">
        <button type="button" class="fp-btn fp-btn--ghost" data-fp-close>${esc(tr('取消', '取消', 'Cancel'))}</button>
        <button type="button" class="fp-btn fp-btn--primary" data-fp-save>${esc(tr('保存', '儲存', 'Save'))}</button>
      </div>`,
  });
  const input = el.querySelector('#fp-remark-input');
  if (input) setTimeout(() => { try { input.focus(); input.select(); } catch (_) { /* ignore */ } }, 60);
  const save = async () => {
    const btn = el.querySelector('[data-fp-save]');
    if (btn) btn.disabled = true;
    try {
      const val = String(input ? input.value : '').trim().slice(0, BOND.MAX_REMARK);
      await BOND.setMyRemark(bondId, val);
      toast(tr('已保存', '已儲存', 'Saved'));
      closeOverlay(el);
      renderList({ keepScroll: true });
      if (currentBondId === bondId) updateChatMeta();
      renderFriendHomeStrip();
    } catch (err) {
      toast(BOND.describeBondError(err));
    } finally {
      if (btn) btn.disabled = false;
    }
  };
  el.addEventListener('click', (e) => { if (e.target.closest('[data-fp-save]')) void save(); });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === input) { e.preventDefault(); void save(); } });
}

function openNicknameDialog(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const prefill = bond.myName || BOND.getMyNickname() || '';
  const el = openOverlay({
    title: tr('我的昵称', '我的暱稱', 'My name'),
    center: true,
    html: `
      ${nickRowHtml('fp-nick-input', prefill, tr('留空自动生成', '留空自動產生', 'Auto if empty'))}
      <div class="fp-actions">
        <button type="button" class="fp-btn fp-btn--ghost" data-fp-close>${esc(tr('取消', '取消', 'Cancel'))}</button>
        <button type="button" class="fp-btn fp-btn--primary" data-fp-save>${esc(tr('保存', '儲存', 'Save'))}</button>
      </div>`,
  });
  const input = el.querySelector('#fp-nick-input');
  if (input) setTimeout(() => { try { input.focus(); } catch (_) { /* ignore */ } }, 60);
  el.addEventListener('click', async (e) => {
    const randBtn = e.target.closest('[data-fp-random]');
    if (randBtn) {
      const target = el.querySelector(`#${randBtn.getAttribute('data-fp-random')}`);
      if (target) { target.value = BOND.randomNickname(target.value); target.focus(); }
      return;
    }
    const btn = e.target.closest('[data-fp-save]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    try {
      let val = String(input ? input.value : '').trim().slice(0, BOND.MAX_NAME);
      if (!val) { val = BOND.randomNickname(); if (input) input.value = val; }
      await BOND.setMyDisplayName(bondId, val);
      toast(tr('已保存', '已儲存', 'Saved'));
      closeOverlay(el);
      renderList({ keepScroll: true });
    } catch (err) {
      toast(BOND.describeBondError(err));
    } finally {
      btn.disabled = false;
    }
  });
}

/* ------------------------------------------------------------ 卡片工具 */

async function saveCanvasPng(canvas, filename) {
  if (!canvas) return;
  const blob = await new Promise((resolve) => {
    try { canvas.toBlob(resolve, 'image/png'); } catch (_) { resolve(null); }
  });
  if (!blob) throw new Error('blob');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(filename || 'card.png');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { try { a.remove(); URL.revokeObjectURL(url); } catch (_) { /* ignore */ } }, 1000);
}

function buildDuoCardOpts(bond, entry, dateText) {
  const lw = localWeather();
  const rt = entry && entry.rt;
  const d0 = entry && Array.isArray(entry.daily) ? entry.daily[0] : null;
  return {
    mode: 'duo',
    me: {
      name: BOND.getMyNickname() || tr('我', '我', 'Me'),
      city: lw.cityName || '',
      temp: lw.temp != null ? lw.temp : '--',
      weather: lw.text || '',
      high: lw.high != null ? lw.high : '--',
      low: lw.low != null ? lw.low : '--',
      unit: '°C',
    },
    friend: {
      name: displayNameOf(bond),
      city: (bond.peerCity && bond.peerCity.name) || '',
      temp: rt && rt.temp != null ? rt.temp : '--',
      weather: (rt && rt.text) || '',
      high: d0 && d0.tempMax != null ? d0.tempMax : '--',
      low: d0 && d0.tempMin != null ? d0.tempMin : '--',
      unit: '°C',
    },
    dateText: dateText || ymd(),
  };
}

async function importShareCards() {
  try { return await import('./share-cards.js'); } catch (_) { return null; }
}

function previewHtml(dataUrl, hint) {
  return `
    <div class="fp-preview">
      <img class="fp-preview__img" src="${dataUrl}" alt="${esc(tr('卡片预览', '卡片預覽', 'Card preview'))}">
      <div class="fp-hint">${esc(hint || tr('长按图片可保存', '長按圖片可儲存', 'Long-press the image to save'))}</div>
    </div>`;
}

/* ------------------------------------------------------------ 24h 天气名片 */

function openWeatherCard(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const city = bond.peerCity;
  if (!city || !city.id) {
    toast(tr('暂无对方城市天气', '暫無對方城市天氣', 'No weather for their city yet'));
    return;
  }
  const st = { rt: null, daily: null, hourly: null, at: 0, canvas: null, dataUrl: '' };
  const el = openOverlay({
    title: tr('24h 天气名片', '24h 天氣名片', '24h weather card'),
    bottom: true,
    className: 'fp-modal--wx',
    html: `<div class="fp-wxcard" data-fp-wxcard><div class="fp-wxcard__loading">${esc(tr('加载中…', '載入中…', 'Loading…'))}</div></div>`,
  });
  const box = el.querySelector('[data-fp-wxcard]');

  const hourlyHtml = () => {
    const arr = Array.isArray(st.hourly) ? st.hourly.slice(0, 24) : [];
    if (!arr.length) return '';
    const temps = arr.map((h) => numOrNull(h.temp)).filter((v) => v !== null);
    if (!temps.length) return '';
    const min = Math.min(...temps);
    const max = Math.max(...temps);
    const span = max - min || 1;
    const cols = arr.map((h, i) => {
      const t = numOrNull(h.temp);
      const pct = t === null ? 30 : 22 + Math.round(((t - min) / span) * 78);
      let hh = '';
      const m = String(h.fxTime || '').match(/T(\d{2}):/);
      if (m) hh = m[1];
      else { try { hh = pad2(new Date(h.fxTime).getHours()); } catch (_) { hh = ''; } }
      const label = (i % 3 === 0) ? hh : '';
      return `<div class="fp-hour" title="${esc(`${hh} ${t != null ? Math.round(t) + '°' : ''}`)}">
        <span class="fp-hour__t">${t != null ? Math.round(t) + '°' : ''}</span>
        <span class="fp-hour__barwrap"><span class="fp-hour__bar" style="height:${pct}%"></span></span>
        <span class="fp-hour__h">${esc(label)}</span>
      </div>`;
    }).join('');
    return `<div class="fp-wxcard__hourly" aria-label="${esc(tr('24 小时预报', '24 小時預報', '24h forecast'))}">${cols}</div>`;
  };

  const sendText = () => {
    const name = city.name || '';
    const temp = st.rt && st.rt.temp != null ? Math.round(Number(st.rt.temp)) : null;
    const text = (st.rt && st.rt.text) || '';
    const d0 = Array.isArray(st.daily) ? st.daily[0] : null;
    const low = d0 && d0.tempMin != null ? Math.round(Number(d0.tempMin)) : null;
    const high = d0 && d0.tempMax != null ? Math.round(Number(d0.tempMax)) : null;
    const parts = [tr('天气名片', '天氣名片', 'Weather card'), name];
    if (temp !== null) parts.push(`${temp}°`);
    if (text) parts.push(text);
    if (low !== null && high !== null) parts.push(`${low}°/${high}°`);
    return parts.join(' · ');
  };

  const paint = () => {
    if (!box || !el.isConnected) return;
    const rt = st.rt;
    const d0 = Array.isArray(st.daily) ? st.daily[0] : null;
    const temp = rt && rt.temp != null ? `${Math.round(Number(rt.temp))}°` : '--';
    const text = (rt && rt.text) || tr('暂无数据', '暫無資料', 'No data');
    const range = d0 ? `${esc(tr('最高', '最高', 'High'))} ${esc(deg(d0.tempMax))} · ${esc(tr('最低', '最低', 'Low'))} ${esc(deg(d0.tempMin))}` : '';
    const at = new Date(st.at || Date.now());
    const updated = `${pad2(at.getHours())}:${pad2(at.getMinutes())}`;
    box.innerHTML = `
      <div class="fp-wxcard__city">${esc(city.name || '')}</div>
      <div class="fp-wxcard__now">
        <span class="fp-wxcard__glyph" aria-hidden="true">${weatherGlyph(text)}</span>
        <span class="fp-wxcard__temp">${esc(temp)}</span>
        <span class="fp-wxcard__desc">${esc(text)}</span>
      </div>
      ${range ? `<div class="fp-wxcard__range">${range}</div>` : ''}
      ${hourlyHtml()}
      <div class="fp-wxcard__updated">${esc(tr(`更新于 ${updated}`, `更新於 ${updated}`, `Updated ${updated}`))}</div>
      <div class="fp-wxcard__preview" data-fp-wx-preview></div>
      <div class="fp-actions">
        <button type="button" class="fp-btn fp-btn--primary" data-fp-wx-act="send">${esc(tr('发到聊天', '發到聊天', 'Send to chat'))}</button>
        <button type="button" class="fp-btn fp-btn--ghost" data-fp-wx-act="gen">${esc(tr('存为图片', '存為圖片', 'Save as image'))}</button>
      </div>`;
  };

  (async () => {
    const entry = await fetchCityWeather(city);
    st.rt = (entry && entry.rt) || null;
    st.daily = (entry && entry.daily) || null;
    st.at = (entry && entry.at) || Date.now();
    try {
      const list = await API.getHourlyForecast(city.id, 24);
      st.hourly = Array.isArray(list) ? list : null;
    } catch (_) { st.hourly = null; }
    paint();
  })();

  el.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-fp-wx-act]');
    if (!btn || btn.disabled) return;
    const act = btn.getAttribute('data-fp-wx-act');
    if (act === 'send') {
      btn.disabled = true;
      try {
        const res = await BOND.sendMessage(bondId, 'warm', sendText());
        if (res && res.ok) {
          toast(tr('已发送', '已發送', 'Sent'));
          closeOverlay(el);
          if (currentBondId === bondId) { fillMessages({ toBottom: true }); updateComposer(); }
          renderList({ keepScroll: true });
        } else {
          toast((res && res.text) || tr('发送失败', '傳送失敗', 'Failed to send'));
        }
      } catch (_) { toast(tr('发送失败', '傳送失敗', 'Failed to send')); }
      finally { btn.disabled = false; }
      return;
    }
    if (act === 'gen') {
      btn.disabled = true;
      try {
        const sc = await importShareCards();
        if (!sc || typeof sc.drawDuoWeatherCard !== 'function') throw new Error('card module');
        const canvas = await sc.drawDuoWeatherCard(buildDuoCardOpts(bond, { rt: st.rt, daily: st.daily }, ymd()));
        st.canvas = canvas;
        st.dataUrl = canvas.toDataURL('image/png');
        const pv = el.querySelector('[data-fp-wx-preview]');
        if (pv) {
          pv.innerHTML = previewHtml(st.dataUrl);
          const acts = el.querySelector('.fp-actions');
          if (acts && !acts.querySelector('[data-fp-wx-act="save"]')) {
            const saveBtn = document.createElement('button');
            saveBtn.type = 'button';
            saveBtn.className = 'fp-btn fp-btn--primary';
            saveBtn.setAttribute('data-fp-wx-act', 'save');
            saveBtn.textContent = tr('保存图片', '儲存圖片', 'Save image');
            acts.appendChild(saveBtn);
          }
        }
      } catch (_) {
        toast(tr('卡片生成失败', '卡片產生失敗', 'Card generation failed'));
      } finally {
        btn.disabled = false;
      }
      return;
    }
    if (act === 'save') {
      if (!st.canvas) return;
      btn.disabled = true;
      try {
        await saveCanvasPng(st.canvas, `apexon-weather-${ymd()}.png`);
        toast(tr('已保存', '已儲存', 'Saved'));
      } catch (_) {
        toast(tr('保存失败', '儲存失敗', 'Save failed'));
      } finally { btn.disabled = false; }
    }
  });
}

/* ------------------------------------------------------------ 纪念日 */

const MEMO_KEY = 'apexon_memos';
const MEMO_KINDS = [
  ['birthday', '生日', '生日', 'Birthday', '🎂'],
  ['meet', '相识', '相識', 'Met', '🤝'],
  ['love', '恋爱纪念', '戀愛紀念', 'Anniversary', '💞'],
  ['promise', '约定', '約定', 'Promise', '🎯'],
  ['custom', '自定义', '自訂', 'Custom', '✨'],
];

function memoKind(kind) {
  return MEMO_KINDS.find((k) => k[0] === kind) || MEMO_KINDS[4];
}

function memoKindLabel(kind) {
  const k = memoKind(kind);
  return tr(k[1], k[2], k[3]);
}

function readMemos() {
  const list = storage.get(MEMO_KEY, []);
  return Array.isArray(list) ? list.filter((m) => m && m.id) : [];
}

function saveMemos(list) {
  storage.set(MEMO_KEY, list);
}

function parseDateStr(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

async function memoNextInfo(item) {
  const today = todayStart();
  if (item.lunar && item.lunarMonth && item.lunarDay) {
    try {
      const lunar = await import('./lunar.js');
      const nl = lunar.solarToLunar(today.getFullYear(), today.getMonth() + 1, today.getDate());
      for (let i = 0; i < 2; i += 1) {
        const s = lunar.lunarToSolarYearly(item.lunarMonth, item.lunarDay, !!item.isLeap, nl.year + i);
        const cand = new Date(s.year, s.month - 1, s.day);
        if (cand >= today) {
          return {
            days: Math.round((cand - today) / 86400000),
            dateText: `${s.year}-${pad2(s.month)}-${pad2(s.day)}`,
          };
        }
      }
    } catch (_) { /* 降级按公历 */ }
  }
  const d = parseDateStr(item.date);
  if (!d) return { days: null, dateText: String(item.date || '') };
  let cand = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (cand < today) cand = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
  return { days: Math.round((cand - today) / 86400000), dateText: item.date };
}

function memoNextText(days) {
  if (days === null || days === undefined) return '';
  if (days === 0) return tr('就是今天', '就是今天', "It's today");
  return tr(`距下次还有 ${days} 天`, `距下次還有 ${days} 天`, `${days} days to go`);
}

function openMemoOverlay(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  const peerName = displayNameOf(bond);
  const el = openOverlay({
    title: tr('纪念日', '紀念日', 'Anniversaries'),
    bottom: true,
    className: 'fp-modal--memo',
    html: `
      <div class="fp-memo">
        <div class="fp-memo__list" data-fp-memo-list><div class="fp-hint">${esc(tr('加载中…', '載入中…', 'Loading…'))}</div></div>
        <div class="fp-memo__form">
          <div class="fp-label">${esc(tr('添加纪念日', '新增紀念日', 'Add anniversary'))}</div>
          <div class="fp-memo__row">
            <select class="fp-select" data-fp-memo-kind>
              ${MEMO_KINDS.map((k) => `<option value="${k[0]}">${esc(tr(k[1], k[2], k[3]))} ${k[4]}</option>`).join('')}
            </select>
            <input class="fp-input" type="text" data-fp-memo-title maxlength="20" placeholder="${esc(tr('名称', '名稱', 'Title'))}" autocomplete="off">
          </div>
          <div class="fp-memo__row">
            <input class="fp-input" type="date" data-fp-memo-date value="${ymd()}">
            <label class="fp-check" data-fp-memo-lunar-wrap hidden><input type="checkbox" data-fp-memo-lunar> ${esc(tr('农历', '農曆', 'Lunar'))}</label>
          </div>
          <button type="button" class="fp-btn fp-btn--primary fp-btn--block" data-fp-memo-save>${esc(tr('保存', '儲存', 'Save'))}</button>
        </div>
      </div>`,
  });

  const listBox = () => el.querySelector('[data-fp-memo-list]');
  const kindSel = el.querySelector('[data-fp-memo-kind]');
  const lunarWrap = el.querySelector('[data-fp-memo-lunar-wrap]');
  const syncLunar = () => {
    if (lunarWrap && kindSel) lunarWrap.hidden = kindSel.value !== 'birthday';
  };
  syncLunar();
  if (kindSel) kindSel.addEventListener('change', syncLunar);

  const paintList = async () => {
    const box = listBox();
    if (!box) return;
    const items = readMemos().filter((m) => m.bondId === bondId);
    if (!items.length) {
      box.innerHTML = `<div class="fp-hint">${esc(tr('还没有纪念日', '還沒有紀念日', 'No anniversaries yet'))}</div>`;
      return;
    }
    const infos = await Promise.all(items.map((it) => memoNextInfo(it)));
    if (!box.isConnected) return;
    box.innerHTML = items.map((it, i) => {
      const k = memoKind(it.kind);
      const info = infos[i];
      const dateStr = it.lunar && it.lunarMonth
        ? tr(`农历${it.lunarMonth}月${it.lunarDay}日`, `農曆${it.lunarMonth}月${it.lunarDay}日`, `Lunar ${it.lunarMonth}/${it.lunarDay}`)
        : String(it.date || '');
      return `
        <div class="fp-memo__item" data-memo-id="${esc(it.id)}">
          <span class="fp-memo__emoji" aria-hidden="true">${k[4]}</span>
          <span class="fp-memo__main">
            <span class="fp-memo__title">${esc(it.title || memoKindLabel(it.kind))}</span>
            <span class="fp-memo__sub">${esc(dateStr)} · ${esc(memoNextText(info.days))}</span>
          </span>
          <button type="button" class="fp-mini-btn fp-mini-btn--text" data-fp-memo-card="${esc(it.id)}">${esc(tr('生成卡片', '產生卡片', 'Card'))}</button>
          <button type="button" class="fp-mini-btn fp-mini-btn--text fp-mini-btn--danger" data-fp-memo-del="${esc(it.id)}">${esc(tr('删除', '刪除', 'Delete'))}</button>
        </div>`;
    }).join('');
  };
  void paintList();

  el.addEventListener('click', async (e) => {
    const saveBtn = e.target.closest('[data-fp-memo-save]');
    if (saveBtn) {
      const titleInput = el.querySelector('[data-fp-memo-title]');
      const dateInput = el.querySelector('[data-fp-memo-date]');
      const lunarInput = el.querySelector('[data-fp-memo-lunar]');
      const kind = kindSel ? kindSel.value : 'custom';
      const date = String(dateInput ? dateInput.value : '').trim();
      if (!parseDateStr(date)) { toast(tr('先选日期', '先選日期', 'Pick a date')); return; }
      const title = String(titleInput ? titleInput.value : '').trim().slice(0, 20) || memoKindLabel(kind);
      const item = {
        id: `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        bondId,
        kind,
        title,
        date,
        lunar: false,
        lunarMonth: 0,
        lunarDay: 0,
        isLeap: false,
        createdAt: Date.now(),
      };
      if (kind === 'birthday' && lunarInput && lunarInput.checked) {
        try {
          const lunar = await import('./lunar.js');
          const [y, m, d] = date.split('-').map(Number);
          const info = lunar.solarToLunar(y, m, d);
          item.lunar = true;
          item.lunarMonth = info.month;
          item.lunarDay = info.day;
          item.isLeap = !!info.isLeap;
        } catch (_) {
          toast(tr('农历换算失败', '農曆換算失敗', 'Lunar conversion failed'));
          return;
        }
      }
      const all = readMemos();
      all.push(item);
      saveMemos(all);
      if (titleInput) titleInput.value = '';
      toast(tr('已保存', '已儲存', 'Saved'));
      void paintList();
      return;
    }

    const delBtn = e.target.closest('[data-fp-memo-del]');
    if (delBtn) {
      const id = delBtn.getAttribute('data-fp-memo-del');
      saveMemos(readMemos().filter((m) => m.id !== id));
      toast(tr('已删除', '已刪除', 'Deleted'));
      void paintList();
      return;
    }

    const cardBtn = e.target.closest('[data-fp-memo-card]');
    if (cardBtn) {
      const id = cardBtn.getAttribute('data-fp-memo-card');
      const item = readMemos().find((m) => m.id === id);
      if (!item) return;
      cardBtn.disabled = true;
      try {
        await openMemoCardPreview(bondId, item, peerName);
      } catch (_) {
        toast(tr('卡片生成失败', '卡片產生失敗', 'Card generation failed'));
      } finally {
        cardBtn.disabled = false;
      }
    }
  });
}

async function openMemoCardPreview(bondId, item, peerName) {
  const sc = await importShareCards();
  if (!sc || typeof sc.drawMemoCard !== 'function') throw new Error('card module');
  const info = await memoNextInfo(item);
  const kindLabel = memoKindLabel(item.kind);
  const title = item.title || kindLabel;
  const orig = parseDateStr(item.date);
  const daysSince = orig ? Math.max(0, Math.round((todayStart() - orig) / 86400000)) : 0;
  const dateText = item.lunar && item.lunarMonth
    ? tr(`农历${item.lunarMonth}月${item.lunarDay}日`, `農曆${item.lunarMonth}月${item.lunarDay}日`, `Lunar ${item.lunarMonth}/${item.lunarDay}`)
    : String(item.date || '');
  const nextText = memoNextText(info.days);
  const canvas = await sc.drawMemoCard({
    mode: 'memo',
    kind: item.kind,
    title,
    subtitle: nextText,
    dateText,
    footerText: tr(`与 ${peerName}`, `與 ${peerName}`, `with ${peerName}`),
  });
  const dataUrl = canvas.toDataURL('image/png');
  const sendText = tr(`纪念日 · ${title} ${daysSince} 天`, `紀念日 · ${title} ${daysSince} 天`, `Anniversary · ${title} ${daysSince} days`);
  const el = openOverlay({
    title,
    bottom: true,
    className: 'fp-modal--preview',
    html: `
      ${previewHtml(dataUrl)}
      <div class="fp-actions">
        <button type="button" class="fp-btn fp-btn--primary" data-fp-pv-save>${esc(tr('保存图片', '儲存圖片', 'Save image'))}</button>
        <button type="button" class="fp-btn fp-btn--ghost" data-fp-pv-send>${esc(tr('发到聊天', '發到聊天', 'Send to chat'))}</button>
      </div>`,
  });
  el.addEventListener('click', async (e) => {
    const saveBtn = e.target.closest('[data-fp-pv-save]');
    if (saveBtn) {
      saveBtn.disabled = true;
      try {
        await saveCanvasPng(canvas, `apexon-memo-${ymd()}.png`);
        toast(tr('已保存', '已儲存', 'Saved'));
      } catch (_) { toast(tr('保存失败', '儲存失敗', 'Save failed')); }
      finally { saveBtn.disabled = false; }
      return;
    }
    const sendBtn = e.target.closest('[data-fp-pv-send]');
    if (sendBtn) {
      sendBtn.disabled = true;
      try {
        const res = await BOND.sendMessage(bondId, 'warm', sendText);
        if (res && res.ok) {
          toast(tr('已发送', '已發送', 'Sent'));
          closeOverlay(el);
          if (currentBondId === bondId) { fillMessages({ toBottom: true }); updateComposer(); }
          renderList({ keepScroll: true });
        } else {
          toast((res && res.text) || tr('发送失败', '傳送失敗', 'Failed to send'));
        }
      } catch (_) { toast(tr('发送失败', '傳送失敗', 'Failed to send')); }
      finally { sendBtn.disabled = false; }
    }
  });
}

/* ------------------------------------------------------------ 同一片天 */

async function openDuoCard(bondId) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  try {
    const city = bond.peerCity;
    const entry = city && city.id ? await fetchCityWeather(city) : null;
    const sc = await importShareCards();
    if (!sc || typeof sc.drawDuoWeatherCard !== 'function') throw new Error('card module');
    const canvas = await sc.drawDuoWeatherCard(buildDuoCardOpts(bond, entry, ymd()));
    const dataUrl = canvas.toDataURL('image/png');
    const lw = localWeather();
    const rt = entry && entry.rt;
    const meTemp = lw.temp != null ? `${Math.round(lw.temp)}°` : '--';
    const peerTemp = rt && rt.temp != null ? `${Math.round(Number(rt.temp))}°` : '--';
    const sendText = tr(
      `同一片天 · ${lw.cityName || ''} ${meTemp} · ${(city && city.name) || ''} ${peerTemp}`,
      `同一片天 · ${lw.cityName || ''} ${meTemp} · ${(city && city.name) || ''} ${peerTemp}`,
      `Same sky · ${lw.cityName || ''} ${meTemp} · ${(city && city.name) || ''} ${peerTemp}`,
    );
    const el = openOverlay({
      title: tr('同一片天', '同一片天', 'Same sky'),
      bottom: true,
      className: 'fp-modal--preview',
      html: `
        ${previewHtml(dataUrl)}
        <div class="fp-actions">
          <button type="button" class="fp-btn fp-btn--primary" data-fp-pv-save>${esc(tr('保存图片', '儲存圖片', 'Save image'))}</button>
          <button type="button" class="fp-btn fp-btn--ghost" data-fp-pv-send>${esc(tr('发到聊天', '發到聊天', 'Send to chat'))}</button>
        </div>`,
    });
    el.addEventListener('click', async (e) => {
      const saveBtn = e.target.closest('[data-fp-pv-save]');
      if (saveBtn) {
        saveBtn.disabled = true;
        try {
          await saveCanvasPng(canvas, `apexon-sky-${ymd()}.png`);
          toast(tr('已保存', '已儲存', 'Saved'));
        } catch (_) { toast(tr('保存失败', '儲存失敗', 'Save failed')); }
        finally { saveBtn.disabled = false; }
        return;
      }
      const sendBtn = e.target.closest('[data-fp-pv-send]');
      if (sendBtn) {
        sendBtn.disabled = true;
        try {
          const res = await BOND.sendMessage(bondId, 'warm', sendText);
          if (res && res.ok) {
            toast(tr('已发送', '已發送', 'Sent'));
            closeOverlay(el);
            if (currentBondId === bondId) { fillMessages({ toBottom: true }); updateComposer(); }
            renderList({ keepScroll: true });
          } else {
            toast((res && res.text) || tr('发送失败', '傳送失敗', 'Failed to send'));
          }
        } catch (_) { toast(tr('发送失败', '傳送失敗', 'Failed to send')); }
        finally { sendBtn.disabled = false; }
      }
    });
  } catch (_) {
    toast(tr('卡片生成失败', '卡片產生失敗', 'Card generation failed'));
  }
}

/* ------------------------------------------------------------ 导出 / 清空 / 拉黑 */

async function exportChat(bondId) {
  toast(tr('导出中…', '匯出中…', 'Exporting…'), 1200);
  try {
    const res = await BOND.exportOwnChat(bondId);
    if (res && res.ok && res.text) {
      BOND.downloadTxt(res.text, res.suggestedName || 'chat.txt');
      toast(tr('已导出', '已匯出', 'Exported'));
    } else {
      toast((res && res.error) || tr('导出失败', '匯出失敗', 'Export failed'));
    }
  } catch (_) {
    toast(tr('导出失败', '匯出失敗', 'Export failed'));
  }
}

function confirmClearThread(bondId) {
  confirmOverlay({
    title: tr('清空聊天显示', '清空聊天顯示', 'Clear chat'),
    message: tr('清空后双方界面都不再显示这些消息。', '清空後雙方介面都不再顯示這些訊息。', 'Messages will be hidden on both sides.'),
    okText: tr('清空', '清空', 'Clear'),
    danger: true,
    onOk: async () => {
      await BOND.deleteThread(bondId);
      hasMoreMap.delete(bondId);
      toast(tr('已清空', '已清空', 'Cleared'));
      if (currentBondId === bondId) {
        chatRenderKey = '';
        composerKey = '';
        renderPane();
      }
      renderList({ keepScroll: true });
    },
  });
}

function confirmBlock(bondId, block) {
  const bond = BOND.getBond(bondId);
  if (!bond) return;
  confirmOverlay({
    title: block ? tr('拉黑', '封鎖', 'Block') : tr('解除拉黑', '解除封鎖', 'Unblock'),
    message: block
      ? tr('拉黑后双方暂时无法发消息。', '封鎖後雙方暫時無法傳訊息。', 'Neither side can message while blocked.')
      : tr('解除后可以正常收发消息。', '解除後可以正常收發訊息。', 'Messaging works again after unblocking.'),
    okText: block ? tr('拉黑', '封鎖', 'Block') : tr('解除拉黑', '解除封鎖', 'Unblock'),
    danger: block,
    onOk: async () => {
      const ok = block ? await BOND.blockBond(bondId) : await BOND.unblockBond(bondId);
      if (!ok) {
        toast(tr('操作失败，稍后重试', '操作失敗，稍後重試', 'Failed — try again'));
        return;
      }
      toast(block ? tr('已拉黑', '已封鎖', 'Blocked') : tr('已解除拉黑', '已解除封鎖', 'Unblocked'));
      if (currentBondId === bondId) {
        chatRenderKey = '';
        composerKey = '';
        renderPane();
      }
      renderList({ keepScroll: true });
    },
  });
}

/* ------------------------------------------------------------ 首页好友天气窄条 */

function stripEntries() {
  const rows = sortRows(buildRows()).filter((r) => {
    if (r.type === 'bond') return r.bond.status === 'active' && r.bond.peerCity && r.bond.peerCity.id;
    return !!(r.person && r.person.city && r.person.city.id);
  });
  return rows.slice(0, 3);
}

function stripItemHtml(row) {
  if (row.type === 'bond') {
    const { bond, person } = row;
    const name = displayNameOf(bond);
    const av = peerAvatarChar(bond, person);
    const city = (bond.peerCity && bond.peerCity.name) || (person && person.city && person.city.name) || '';
    const entry = bondWeatherEntry(bond, person);
    const rt = entry && entry.rt;
    const unread = BOND.unreadCount(bond.id);
    return `
      <button type="button" class="fp-strip__item" data-fp-strip="open" data-kind="bond" data-id="${esc(bond.id)}">
        <span class="fp-strip__avatar${av.emoji ? ' fp-strip__avatar--emoji' : ''}" aria-hidden="true">${esc(av.char)}</span>
        <span class="fp-strip__info">
          <span class="fp-strip__name">${esc(name)}</span>
          <span class="fp-strip__meta">${esc(city)}${rt && rt.temp != null ? ` · ${esc(deg(rt.temp))}` : ''}${rt && rt.text ? ` ${esc(rt.text)}` : ''}</span>
        </span>
        ${unread > 0 ? '<span class="fp-strip__dot" aria-hidden="true"></span>' : ''}
      </button>`;
  }
  const p = row.person;
  const name = p.label || (p.city && p.city.name) || tr('牵挂的人', '牽掛的人', 'Someone');
  const entry = personWeather(p);
  const rt = entry && entry.rt;
  return `
    <button type="button" class="fp-strip__item" data-fp-strip="open" data-kind="person" data-id="${esc(p.id)}">
      <span class="fp-strip__avatar${p.emoji ? ' fp-strip__avatar--emoji' : ''}" aria-hidden="true">${esc(p.emoji || firstChar(name))}</span>
      <span class="fp-strip__info">
        <span class="fp-strip__name">${esc(name)}</span>
        <span class="fp-strip__meta">${esc((p.city && p.city.name) || '')}${rt && rt.temp != null ? ` · ${esc(deg(rt.temp))}` : ''}${rt && rt.text ? ` ${esc(rt.text)}` : ''}</span>
      </span>
    </button>`;
}

function stripHtml(entries) {
  return `
    <div class="fp-strip">
      <div class="fp-strip__head">
        <span class="fp-strip__title">${esc(tr('好友', '好友', 'Friends'))}</span>
        <button type="button" class="fp-strip__all" data-fp-strip="all">${esc(tr('全部', '全部', 'All'))} ›</button>
      </div>
      <div class="fp-strip__row">${entries.map(stripItemHtml).join('')}</div>
    </div>`;
}

function goFriendsPage() {
  const page = document.getElementById('page-friends');
  if (!page) return;
  const active = page.classList.contains('page--active');
  if (!active) {
    try { if (hooks && typeof hooks.navigate === 'function') hooks.navigate('friends'); } catch (_) { /* ignore */ }
  }
  if (inited) onFriendsPageEnter();
}

async function onStripClick(e) {
  const all = e.target.closest('[data-fp-strip="all"]');
  if (all) {
    goFriendsPage();
    return;
  }
  const item = e.target.closest('[data-fp-strip="open"]');
  if (!item) return;
  const kind = item.getAttribute('data-kind');
  const id = item.getAttribute('data-id');
  if (kind === 'bond') {
    if (openFriendChatByBondId(id)) return;
    goFriendsPage();
  } else {
    goFriendsPage();
    if (inited) openPersonDetail(id);
  }
}

async function fetchStripWeather(entries, gen) {
  const cities = [];
  const persons = [];
  entries.forEach((r) => {
    if (r.type === 'bond' && r.bond.peerCity && r.bond.peerCity.id) cities.push(r.bond.peerCity);
    if (r.person && r.person.city && r.person.city.id) persons.push(r.person);
  });
  await Promise.all([
    ...cities.map((c) => fetchCityWeather(c)),
    persons.length ? FAM.fetchPeopleWeather(persons).catch(() => null) : Promise.resolve(null),
  ]);
  if (gen !== stripGen) return;
  const el = document.getElementById('bp-care');
  if (!el) return;
  const fresh = stripEntries();
  if (!fresh.length) { el.hidden = true; el.innerHTML = ''; return; }
  el.hidden = false;
  el.innerHTML = stripHtml(fresh);
}

export function renderFriendHomeStrip() {
  const el = document.getElementById('bp-care');
  if (!el) return;
  el.classList.add('fp-home-strip');
  const gen = ++stripGen;
  const entries = stripEntries();
  if (!entries.length) {
    el.hidden = true;
    el.innerHTML = '';
    return;
  }
  el.hidden = false;
  el.innerHTML = stripHtml(entries);
  if (!el.dataset.fpStripBound) {
    el.dataset.fpStripBound = '1';
    el.addEventListener('click', (e) => { void onStripClick(e); });
  }
  void fetchStripWeather(entries, gen);
}

/* ------------------------------------------------------------ 对外入口 */

export function openFriendChatByBondId(bondId) {
  if (!inited) return false;
  const bond = BOND.getBond(bondId);
  const person = !bond ? FAM.findPersonByBond(bondId) : null;
  if (!bond && !person) return false;
  const page = document.getElementById('page-friends');
  const wasActive = !!(page && page.classList.contains('page--active'));
  if (!wasActive) {
    try { if (hooks && typeof hooks.navigate === 'function') hooks.navigate('friends'); } catch (_) { /* ignore */ }
    onFriendsPageEnter();
  }
  if (bond) selectBond(bondId, { open: true });
  else openPersonDetail(person.id);
  return true;
}

export function handleFriendsBack() {
  if (overlayStack.length) {
    closeTopOverlay();
    return true;
  }
  if (chatOpen || currentBondId) {
    closeChat();
    return true;
  }
  return false;
}

export function closeFriendsOverlays() {
  let any = false;
  while (overlayStack.length) {
    const top = overlayStack[overlayStack.length - 1];
    closeOverlay(top.el);
    any = true;
  }
  return any;
}
