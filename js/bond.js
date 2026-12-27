/**
 * APEXON Weather · 好友与聊天数据层（v2.10.0）
 *
 * - 与 family.js 的分工：family 管「单向牵挂」（仅自己可见对方天气），
 *   本模块管「双向牵手」（双方同意后可聊天、可看 TA 那边天气）。界面层合并展示。
 * - 聊天上限：普通用户 30 条/天（服务端每日计数为准）、每条 140 字；
 *   兑换码用户或 unlimited 牵手不限每日条数（服务端防刷限速 10 条/分钟）。
 * - 聊天记录在服务端按月 gzip 永久归档：解除牵手、到期、拉黑都不删历史；
 *   「删除对话」只清空双方界面显示（threadDeletedAt 过滤），后台归档保留。
 * - 本机缓存保留最近 200 条供秒开与离线阅读，更早的通过 fetchHistoryPage 分页拉取。
 */

import { CONFIG, getClientMeta } from './config.js';
import { storage } from './common.js';
import { getLanguage } from './i18n.js';
import { isUnlimited } from './redeem.js';

const BOND_KEY = 'apexon_bonds';
const MSG_KEY = 'apexon_bond_msgs';
const SENT_KEY = 'apexon_bond_sent';
const LAST_PULL_KEY = 'apexon_bond_pull';
const LIMITS_KEY = 'apexon_bond_limits';
const DND_KEY = 'apexon_bond_dnd';

export const DAILY_LIMIT = 30;
export const MAX_BODY = 140;
export const MAX_NAME = 12;
export const MAX_REMARK = 30;
export const RECALL_WINDOW_MS = 120000;

const NICK_HEAD = {
  云: '舒澈岚舟歌序岫帆栖章影遥阙', 星: '河澜野遥澈汐眠序屿辰光阙', 月: '白汐眠影舟清朗明遥华霜隐',
  霜: '序白华雪晨岚叶露降', 雪: '岚映霁落眠松初月晴原', 风: '眠止吟岚渡清来远间',
  雨: '眠霁落汐桐巷初时烟霖', 雾: '眠岚屿漫隐里散失', 岚: '屿舟影烟汐山月风溪',
  汐: '颜月澜音语见落眠', 澜: '清歌静生安听意辞', 霁: '川月雪云白明风岚夜',
  晓: '月风星白霜晨雾岚山语', 暮: '色云雪雨晚山秋春风川', 朝: '晖露颜暮歌辞云霞曦',
  夜: '白舟星航眠岚雨汐光月', 清: '晏辞和澈音宁远白岚欢秋桐溪言越扬', 明: '澈月朗远微晓安照屿霁',
  素: '商年白衣颜月秋心辞', 墨: '白染言汐岚辰书韵', 青: '岚禾桐汐冥溪衣墨山竹舟简',
  白: '露霜鹭汐月浅鹤舟岚榆槿', 苍: '山海岚月梧雪洱远术', 疏: '影桐月星雨窗烟竹荷云',
  浅: '汐川夏月白唱笑安念墨', 深: '蓝巷雪海林夏夜屿', 远: '山舟客方航星川岚帆',
  长: '歌风夜安宁青明忆夏秋河', 晚: '风星霞舟照晴汐月秋吟', 初: '晴雪夏见月白晓秋眠汐颜',
  南: '栀风月乔音汐辞星屿岸柯', 北: '屿辰星海雪栀川冥望', 松: '风间月影雪烟鹤舟石泉',
  竹: '影露风间月青舟韵烟', 梅: '雪影香月溪子落', 兰: '亭舟汐月若心雪烬',
  荷: '风露月汐夏香影塘', 鹤: '归鸣影川梦栖舟云仙', 鹿: '鸣野溪遥屿柴栖林',
  鲸: '落歌汐海眠屿澜遥', 梧: '桐月风影秋雪溪', 桐: '花雨月影华初安语',
  听: '澜风雨雪松汐歌', 望: '舒川月星海云辰岚野极渊', 临: '渊风月川江溪山舟岚汐',
  枕: '流月星河海松石溪云', 映: '雪月日荷霞川山晴', 含: '章笑雪烟月露青',
  景: '行明和年山月风安', 停: '云舟月雨雪星风', 归: '鸿舟途晚山云客鹤野',
  流: '觞萤星云年光岚歌水', 朗: '月晴夜星风润明', 澄: '江月澈明海岚溪雪',
};
const NICK_THREE = '松间月 竹间月 云间月 林间月 山间月 花间月 溪间月 石间月 水间月 窗间月 月下客 花下客 松下客 竹下客 云下客 山下客 林下客 雪下客 灯下客 檐下客 一川雨 一帘风 一枕月 一船星 一窗雪 一壶春 一盏灯 一叶舟 一枝雪 一树花 一山雾 一海星 一江秋 一城烟 半山雪 半城烟 半窗月 半帘雨 半湖星 半江秋 半山云 半城花 江南雨 江南雪 江南月 江南客 北国雪 北国月 西楼月 西楼雪 长街雪 长街雨 旧巷雨 旧巷雪 故里月 故里雪 山海客 山海月 山海间 人间客 人间月 人间雪 天上星 天上月 梦里花 梦里雪 林深处 云深处 云深时 山野客 山野风 听雨眠 听雪眠 听风眠 听松眠 望星河 望山海 望月明 望云归 枕星河 枕山海 枕月眠 枕溪眠 踏雪行 踏月行 踏歌行 拾光者 拾星者 拾月者 逐风人 逐月人 逐星人 云中鹤 云上舟 云中客 云中月 月中仙 林间鹿 雪中行 雨中行 花间酒 花间辞 柳间风 陌上花 陌上桑 陌上客 渡口风 渡口月 南山客 南山月 南山雪 北山雪 西窗月 西窗雨 东篱菊 东篱客 归途客 归途月 青衫客 白衣客 云间鹤 松间鹤 竹间鹤 松间风 竹间风 溪边月 溪边客 溪边鹿 桥边月 桥边雪 江上月 江上风 江上舟 湖心月 湖心亭 海上月 海上星 天边月 天边星 天边云 山外山 楼外楼 云外客 云外月 雪满山 雪满楼 雪满衣 月满楼 花满楼 花满城 花满蹊 春满园 风满楼 星满天 星满河'.split(' ');
const NICK_FOUR = '云深不知 月落星沉 半山听雨 松间听雪 云卷云舒 星河入梦 清风徐来 山海皆平 沧海月明 云淡风轻 月白风清 踏雪寻梅 疏影横斜 暗香浮动 一蓑烟雨 人间星河 停云落月 归鸿落雪 枕流漱石 观海听澜 朗月清风 澄江静练 映雪含章 流觞曲水 鹤鸣九皋 梧桐夜雨 荷风送香 竹露清响 梅雪争春 霜序流年 松风水月 山河远阔 云间听雨 林间听风 月下听风 花间听雨 竹间听风 松间听风 雪中漫步 月满西楼 星河揽月 沧海听澜 望舒揽月 临渊观澜 云间拾光 月下拾光 松间拾光 花间拾月 竹间听雨 云岫出心'.split(' ');
const NICK_HEADS = Object.keys(NICK_HEAD);
const MY_NICK_KEY = 'apexon_my_nickname';

export function randomNickname(avoid = '') {
  for (let i = 0; i < 8; i += 1) {
    const roll = Math.random() * 100;
    let name;
    if (roll < 55) {
      const h = NICK_HEADS[Math.floor(Math.random() * NICK_HEADS.length)];
      const tails = NICK_HEAD[h];
      name = h + tails[Math.floor(Math.random() * tails.length)];
    } else if (roll < 90) {
      name = NICK_THREE[Math.floor(Math.random() * NICK_THREE.length)];
    } else {
      name = NICK_FOUR[Math.floor(Math.random() * NICK_FOUR.length)];
    }
    if (name !== avoid) return name;
  }
  return NICK_THREE[Math.floor(Math.random() * NICK_THREE.length)];
}

export function getMyNickname() {
  return String(storage.get(MY_NICK_KEY, '') || '');
}

const CACHE_CAP = 200;
const PULL_TTL = 45 * 1000;

const isZh = () => String(getLanguage()).startsWith('zh');
const P = (zhText, enText) => (isZh() ? zhText : enText);

const API_BASE = String(CONFIG.bondApiBase || 'https://weather-api.apexon.qzz.io').replace(/\/+$/, '');
const BOND_API = `${API_BASE}/bond`;
const STATE_API = `${API_BASE}/state`;

function headers() {
  return { 'Content-Type': 'application/json' };
}

const ERROR_TEXT = {
  not_found: () => P('没找到这串口令，检查一下，或者请 TA 重新生成一串', 'No such code — check it, or ask them to make a new one'),
  code_expired: () => P('这串口令超过 48 小时，已经失效了，请 TA 重新生成一串', 'That code expired (valid 48h) — ask them for a new one'),
  already_bound: () => P('这串口令已经有人用过了', 'Someone has already used this code'),
  revoked: () => P('这次连接已经结束了，聊天记录仍保留，可重新牵手', 'Connection ended — chat history kept, you can reconnect'),
  expired: () => P('这段牵手到期了，聊天记录还在，重新牵手即可恢复', 'Connection expired — history is kept, reconnect anytime'),
  unauthorized: () => P('这边的凭证过期了，重新发一次就好', 'The credential expired — please try again'),
  nothing_to_approve: () => P('TA 还没点头，过一会儿再看', 'They haven’t said yes yet'),
  inactive: () => P('还差一点才连上，两三秒后再试', 'Almost connected — try again in a few seconds'),
  empty: () => P('先写一句话再发', 'Write a line first'),
  name_required: () => P('先写个名字，让 TA 知道是你', 'Add a name so they know it’s you'),
  daily_limit: () => P('今天 30 句说完啦，明天 0 点再来，或者用兑换码解锁不限量', 'Daily 30 messages used up — resets tomorrow, or redeem a code for unlimited'),
  too_fast: () => P('发得有点快，歇一口气再发（每分钟最多 10 条）', 'Sending too fast — pause a moment (max 10/min)'),
  muted: () => P('发言功能被临时限制中，请稍后再试', 'Messaging is temporarily restricted on this device'),
  bond_muted: () => P('这段对话的发言被临时限制了', 'Messaging in this thread is temporarily restricted'),
  blocked: () => P('对方暂时不能给你发消息', 'They can’t message you right now'),
  blocked_by_peer: () => P('对方暂时不想收消息（已被对方拉黑）', 'You have been blocked by this friend'),
  too_long: () => P('一句话最多 140 个字，精简一点吧', 'Keep it within 140 characters'),
  recall_expired: () => P('超过 2 分钟的消息不能撤回啦', 'Messages older than 2 minutes can’t be recalled'),
  device_banned: () => P('当前设备已被限制访问', 'This device is restricted from using this service'),
};

export function describeBondError(err) {
  const code = String((err && err.message) || '').trim();
  const fn = ERROR_TEXT[code];
  if (fn) return fn();
  return P('这次没成功，网络好一点再试', 'That didn’t work — try again when the network is steadier');
}

async function call(action, payload, timeout = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(BOND_API, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ action, ...getClientMeta(), ...payload }),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.ok === false) throw new Error(data?.error || `bond http ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export function getLimits() {
  const saved = storage.get(LIMITS_KEY, {}) || {};
  return {
    daily: Number(saved.daily ?? DAILY_LIMIT),
    maxBody: Number(saved.maxBody || MAX_BODY),
    remaining: saved.remaining == null ? null : Number(saved.remaining),
    remainingAt: Number(saved.remainingAt || 0),
  };
}

function patchLimits(patch) {
  storage.set(LIMITS_KEY, { ...getLimits(), ...patch });
}

function applyServerQuota(data) {
  if (!data || typeof data !== 'object') return;
  const patch = {};
  if (typeof data.dailyLimit === 'number') patch.daily = data.dailyLimit;
  if (typeof data.maxBody === 'number') patch.maxBody = data.maxBody;
  if (typeof data.remaining === 'number') {
    patch.remaining = data.remaining;
    patch.remainingAt = Date.now();
  }
  if (Object.keys(patch).length) patchLimits(patch);
}

/* ------------------------------------------------------------ 本地状态 */

export function getBonds() {
  const list = storage.get(BOND_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveBonds(list) {
  storage.set(BOND_KEY, list);
  return getBonds();
}

export function getBond(id) {
  return getBonds().find((b) => b.id === id) || null;
}

export function updateBondMeta(id, patch) {
  upsertBond({ id, ...patch });
  return getBond(id);
}

export function hasBonds() {
  return getBonds().length > 0;
}

export function activeBonds() {
  return getBonds().filter((b) => b.status === 'active');
}

export function pendingBonds() {
  return getBonds().filter((b) => b.status === 'pending');
}

function upsertBond(bond) {
  const list = getBonds();
  const i = list.findIndex((b) => b.id === bond.id);
  if (i >= 0) list[i] = { ...list[i], ...bond };
  else list.unshift(bond);
  return saveBonds(list);
}

export function removeBond(id) {
  return saveBonds(getBonds().filter((b) => b.id !== id));
}

/* ------------------------------------------------------ 每日发送限额 */

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sentToday() {
  const map = storage.get(SENT_KEY, {}) || {};
  return Number(map[todayKey()] || 0);
}

function bumpSent() {
  const map = storage.get(SENT_KEY, {}) || {};
  map[todayKey()] = Number(map[todayKey()] || 0) + 1;
  storage.set(SENT_KEY, map);
  const lim = getLimits();
  if (lim.remaining != null && Date.now() - lim.remainingAt < 3600000) {
    patchLimits({ remaining: Math.max(0, lim.remaining - 1), remainingAt: Date.now() });
  }
  return map[todayKey()];
}

export function isBondUnlimited(bond) {
  if (isUnlimited() || getLimits().daily === 0) return true;
  return !!(bond && bond.unlimited);
}

export function canSend(bond) {
  if (isBondUnlimited(bond)) return true;
  const lim = getLimits();
  const daily = lim.daily > 0 ? lim.daily : DAILY_LIMIT;
  if (lim.remaining != null && Date.now() - lim.remainingAt < 10 * 60 * 1000) return lim.remaining > 0;
  return sentToday() < daily;
}

export function remainingToday(bond) {
  if (isBondUnlimited(bond)) return 9999;
  const lim = getLimits();
  const daily = lim.daily > 0 ? lim.daily : DAILY_LIMIT;
  if (lim.remaining != null && Date.now() - lim.remainingAt < 10 * 60 * 1000) return Math.max(0, lim.remaining);
  return Math.max(0, daily - sentToday());
}

/* ------------------------------------------------------- 配对流程 */

export async function createInvite(name, city) {
  const cleanName = String(name || '').trim().slice(0, MAX_NAME) || randomNickname();
  const data = await call('create', {
    name: cleanName,
    city,
    unlimited: isUnlimited(),
  });
  if (!data?.bondId || !data?.code) throw new Error('create failed');
  const myName = data.myName || cleanName;
  storage.set(MY_NICK_KEY, myName);
  upsertBond({
    id: data.bondId,
    role: 'host',
    token: data.token,
    code: data.code,
    expiresAt: Number(data.expiresAt) || 0,
    bondExpiresAt: Number(data.bondExpiresAt) || 0,
    peerLabel: '',
    myName,
    myRemark: '',
    peerName: '',
    peerCity: null,
    status: 'waiting',
    unlimited: isUnlimited(),
    createdAt: Date.now(),
  });
  return { ...data, myName };
}

export async function joinInvite(code, name, city) {
  const clean = String(code || '').replace(/\s/g, '').toUpperCase().slice(0, 16);
  const cleanName = String(name || '').trim().slice(0, MAX_NAME) || randomNickname();
  const data = await call('join', { code: clean, name: cleanName, city });
  if (!data?.bondId) throw new Error('join failed');
  const myName = data.myName || cleanName;
  storage.set(MY_NICK_KEY, myName);
  upsertBond({
    id: data.bondId,
    role: 'guest',
    token: data.joinToken,
    code: clean,
    peerLabel: '',
    myName,
    myRemark: '',
    peerName: data.hostName || '',
    peerCity: data.hostCity || null,
    status: 'pending',
    createdAt: Date.now(),
  });
  return { ...data, myName };
}

export async function setMyRemark(bondId, remark) {
  const bond = getBond(bondId);
  if (!bond) return { ok: false };
  const cleanRemark = String(remark || '').trim().slice(0, MAX_REMARK);
  const data = await call('set_remark', { bondId, token: bond.token, remark: cleanRemark });
  upsertBond({ id: bondId, myRemark: cleanRemark, remark: undefined });
  const list = getBonds().map((b) => {
    if (b.id !== bondId) return b;
    const next = { ...b, myRemark: cleanRemark };
    delete next.remark;
    return next;
  });
  saveBonds(list);
  return { ok: true, myRemark: data.myRemark ?? cleanRemark };
}

export function myRemarkFor(bond) {
  if (!bond) return '';
  return String(bond.myRemark ?? bond.remark ?? '');
}

export function peerDisplayName(bond) {
  if (!bond) return '';
  return myRemarkFor(bond) || bond.peerName || bond.pendingName || bond.peerLabel || '';
}

export async function setMyDisplayName(bondId, name) {
  const cleanName = String(name || '').trim().slice(0, MAX_NAME) || randomNickname();
  const bond = bondId ? getBond(bondId) : null;
  const payload = bond ? { bondId: bond.id, token: bond.token, name: cleanName } : { name: cleanName };
  const data = await call('set_my_name', payload);
  const finalName = data.myName || cleanName;
  storage.set(MY_NICK_KEY, finalName);
  if (bond) upsertBond({ id: bond.id, myName: finalName });
  return { ok: true, myName: finalName };
}

export async function approveInvite(bondId, accept) {
  const bond = getBond(bondId);
  if (!bond) throw new Error('bond missing');
  const data = await call('approve', { bondId, token: bond.token, accept: !!accept });
  if (!accept) {
    removeBond(bondId);
    return { removed: true };
  }
  upsertBond({ id: bondId, status: 'active', pendingGuest: null, bondExpiresAt: Number(data.bondExpiresAt) || bond.bondExpiresAt || 0 });
  return data;
}

export async function renewInvite(bondId) {
  const bond = getBond(bondId);
  if (!bond) throw new Error('bond missing');
  const data = await call('renew', { bondId, token: bond.token });
  if (!data?.code) throw new Error('renew failed');
  upsertBond({ id: bondId, code: data.code, expiresAt: Number(data.expiresAt) || 0 });
  return data;
}

export async function refreshBond(bondId) {
  const bond = getBond(bondId);
  if (!bond) return null;
  try {
    const data = await call('status', { bondId, token: bond.token });
    applyServerQuota(data);
    const patch = {
      status: data.status || bond.status,
      peerName: data.peerName || bond.peerName,
      myName: data.myName || bond.myName,
      myRemark: data.myRemark !== undefined ? String(data.myRemark || '') : myRemarkFor(bond),
      peerCity: data.peerCity || bond.peerCity,
      pendingGuest: data.pendingGuest || null,
      blockedByMe: !!data.blockedByMe,
      blockedByPeer: !!data.blockedByPeer,
      threadDeletedAt: Number(data.threadDeletedAt || 0),
      peerLastRead: Number(data.peerLastRead || 0),
      peerActiveAt: Number(data.peerActiveAt || 0),
      bondExpiresAt: Number(data.bondExpiresAt || 0),
      unlimited: !!data.unlimited || bond.unlimited || false,
    };
    if (data.maxBody) patch.maxBody = data.maxBody;
    if (typeof data.code === 'string') patch.code = data.code;
    if (typeof data.expiresAt === 'number') patch.expiresAt = data.expiresAt;
    if (data.token) patch.token = data.token;
    upsertBond({ id: bondId, ...patch });
    return { ...bond, ...patch };
  } catch (_) {
    return null;
  }
}

/** 结束牵手（关系变为 revoked）：本地聊天与关系条目都保留，聊天变只读。 */
export async function revokeBond(bondId) {
  const bond = getBond(bondId);
  if (!bond) return true;
  upsertBond({ id: bondId, status: 'revoked' });
  try {
    await call('revoke', { bondId, token: bond.token });
  } catch (_) { /* 网络失败保留本地 revoked 状态 */ }
  emitUnreadChanged();
  return true;
}

/* ------------------------------------------------- 拉黑 / 删除对话 */

export async function blockBond(bondId) {
  const bond = getBond(bondId);
  if (!bond) return false;
  try {
    await call('block', { bondId, token: bond.token });
    upsertBond({ id: bondId, blockedByMe: true });
    return true;
  } catch (_) {
    return false;
  }
}

export async function unblockBond(bondId) {
  const bond = getBond(bondId);
  if (!bond) return false;
  try {
    await call('unblock', { bondId, token: bond.token });
    upsertBond({ id: bondId, blockedByMe: false });
    return true;
  } catch (_) {
    return false;
  }
}

/** 删除对话：双方 App 界面清空（threadDeletedAt 之后的消息才显示），服务端归档保留。 */
export async function deleteThread(bondId) {
  const bond = getBond(bondId);
  const now = Date.now();
  upsertBond({ id: bondId, threadDeletedAt: now });
  const map = readMessages();
  if (map[bondId]) {
    map[bondId] = map[bondId].filter((m) => m.id && String(m.id).startsWith('memo_') === false && Number(m.at) > now);
    storage.set(MSG_KEY, map);
  }
  if (!bond) return true;
  try {
    await call('delete_thread', { bondId, token: bond.token });
  } catch (_) { /* 本地已生效 */ }
  emitUnreadChanged();
  return true;
}

/* --------------------------------------------------------- 消息 */

function readMessages() {
  const map = storage.get(MSG_KEY, {});
  return map && typeof map === 'object' ? map : {};
}

function writeLocalList(bondId, list) {
  const map = readMessages();
  map[bondId] = list.slice(-CACHE_CAP);
  storage.set(MSG_KEY, map);
  return map[bondId];
}

function mergeLocalMessages(bondId, incoming) {
  const list = (readMessages()[bondId] || []).slice();
  const byId = new Map(list.map((m) => [m.id, m]));
  incoming.forEach((m) => {
    if (!m || !m.id) return;
    const prev = byId.get(m.id);
    if (prev) byId.set(m.id, { ...prev, ...m });
    else byId.set(m.id, m);
  });
  const merged = [...byId.values()].sort((a, b) => (a.at || 0) - (b.at || 0));
  // 去掉旧版 local_ 占位与随后同步回来的正式消息重复
  const deduped = [];
  merged.forEach((m) => {
    const last = deduped[deduped.length - 1];
    if (last && !String(last.id).startsWith('local_') && String(m.id).startsWith('local_')
      && last.from === m.from && last.body === m.body && Math.abs(last.at - m.at) < 20000) {
      return;
    }
    if (last && String(last.id).startsWith('local_') && !String(m.id).startsWith('local_')
      && last.from === m.from && last.body === m.body && Math.abs(last.at - m.at) < 20000) {
      deduped.pop();
    }
    deduped.push(m);
  });
  writeLocalList(bondId, deduped);
  return deduped;
}

function normServerMsg(bond, m) {
  return {
    id: m.id,
    from: m.role === bond.role ? 'me' : 'peer',
    kind: m.kind || 'warm',
    body: String(m.body || ''),
    at: Number(m.created_at) || Date.now(),
    read: true,
    recalled: !!m.recalled,
    senderName: m.senderName || '',
  };
}

export async function sendMessage(bondId, kind, body) {
  const bond = getBond(bondId);
  if (!bond || bond.status !== 'active') {
    return { ok: false, reason: 'inactive', text: P('这段牵手还没连上或已结束', 'Not connected right now') };
  }
  if (bond.blockedByMe) {
    return { ok: false, reason: 'blocked', text: P('你已拉黑对方，先在聊天菜单里解除拉黑吧', 'You blocked this friend — unblock to send') };
  }
  if (bond.blockedByPeer) {
    return { ok: false, reason: 'blocked', text: P('对方暂时不想收消息（已被对方拉黑）', 'You have been blocked by this friend') };
  }
  const maxLen = Number(bond.maxBody || getLimits().maxBody || MAX_BODY);
  const text = String(body || '').trim().slice(0, maxLen);
  if (!text) return { ok: false, reason: 'empty', text: '' };
  if (!isBondUnlimited(bond) && !canSend(bond)) {
    return { ok: false, reason: 'limit', text: ERROR_TEXT.daily_limit() };
  }
  try {
    let data;
    try {
      data = await call('send', { bondId, token: bond.token, kind: kind || 'warm', body: text });
    } catch (e) {
      if (String((e && e.message) || '') !== 'inactive') throw e;
      await new Promise((r) => setTimeout(r, 2600));
      data = await call('send', { bondId, token: bond.token, kind: kind || 'warm', body: text });
    }
    applyServerQuota(data);
    bumpSent();
    const msg = {
      id: data.id || `local_${Date.now()}`,
      from: 'me',
      kind: kind || 'warm',
      body: text,
      at: Number(data.created_at) || Date.now(),
      read: true,
      recalled: false,
    };
    mergeLocalMessages(bondId, [msg]);
    if (data.bondExpiresAt) upsertBond({ id: bondId, bondExpiresAt: Number(data.bondExpiresAt) });
    return { ok: true, text, message: msg, remaining: remainingToday(bond) };
  } catch (e) {
    if (String((e && e.message) || '') === 'daily_limit') applyServerQuota({ remaining: 0 });
    return { ok: false, reason: 'network', text: describeBondError(e) };
  }
}

/** 天气突变关心提示：kind='care_alert'，服务端不占每日 30 条额度（每段每天限 3 条）。 */
export async function sendCareAlert(bondId, text) {
  const bond = getBond(bondId);
  if (!bond || bond.status !== 'active') return { ok: false, text: P('还没连上，稍后再试', 'Not connected') };
  if (bond.blockedByPeer) return { ok: false, text: ERROR_TEXT.blocked_by_peer() };
  const body = String(text || '').trim().slice(0, MAX_BODY);
  if (!body) return { ok: false, text: '' };
  try {
    const data = await call('send', { bondId, token: bond.token, kind: 'care_alert', body });
    const msg = {
      id: data.id || `local_${Date.now()}`, from: 'me', kind: 'care_alert', body,
      at: Number(data.created_at) || Date.now(), read: true, recalled: false,
    };
    mergeLocalMessages(bondId, [msg]);
    if (data.bondExpiresAt) upsertBond({ id: bondId, bondExpiresAt: Number(data.bondExpiresAt) });
    return { ok: true, text: body, message: msg };
  } catch (e) {
    return { ok: false, text: describeBondError(e) };
  }
}

/** 分页拉取服务端历史（含更早的归档记录）；before=0 拉最新一页。 */
export async function fetchHistoryPage(bondId, { before = 0, limit = 50 } = {}) {
  const bond = getBond(bondId);
  if (!bond) return { ok: false, items: [], hasMore: false, total: 0 };
  try {
    const data = await call('history', { bondId, token: bond.token, before, limit });
    const incoming = (Array.isArray(data.messages) ? data.messages : []).map((m) => normServerMsg(bond, m));
    mergeLocalMessages(bondId, incoming);
    if (typeof data.peerLastRead === 'number' || typeof data.peerActiveAt === 'number' || typeof data.bondExpiresAt === 'number') {
      upsertBond({
        id: bondId,
        peerLastRead: Number(data.peerLastRead || bond.peerLastRead || 0),
        peerActiveAt: Number(data.peerActiveAt || bond.peerActiveAt || 0),
        bondExpiresAt: Number(data.bondExpiresAt ?? bond.bondExpiresAt ?? 0),
      });
    }
    if (data.status) upsertBond({ id: bondId, status: data.status });
    return {
      ok: true,
      items: incoming,
      hasMore: !!data.hasMore,
      total: Number(data.total || 0),
      status: data.status || bond.status,
    };
  } catch (e) {
    return { ok: false, items: [], hasMore: false, total: 0, error: describeBondError(e) };
  }
}

export async function recallMessage(bondId, msgId) {
  const bond = getBond(bondId);
  if (!bond) return { ok: false, text: '关系不存在' };
  try {
    await call('recall', { bondId, token: bond.token, msgId });
    mergeLocalMessages(bondId, [{ id: msgId, recalled: true }]);
    emitUnreadChanged();
    return { ok: true };
  } catch (e) {
    return { ok: false, text: describeBondError(e) };
  }
}

export function getMessages(bondId) {
  const bond = getBond(bondId);
  const cut = Number(bond?.threadDeletedAt || 0);
  const list = readMessages()[bondId] || [];
  return cut ? list.filter((m) => Number(m.at) >= cut) : list;
}

export function unreadCount(bondId) {
  return getMessages(bondId).filter((m) => m.from !== 'me' && !m.read && !m.recalled).length;
}

export function totalUnread() {
  return getBonds().reduce((n, b) => n + unreadCount(b.id), 0);
}

function emitUnreadChanged() {
  try {
    window.dispatchEvent(new CustomEvent('apexon:unread-changed'));
  } catch (_) { /* ignore */ }
}

export function latestUnread() {
  let best = null;
  getBonds().forEach((bond) => {
    const list = getMessages(bond.id).filter((m) => m.from !== 'me' && !m.read && !m.recalled);
    if (!list.length) return;
    const last = list[list.length - 1];
    if (best && Number(last.at) <= best.at) return;
    best = {
      bondId: bond.id,
      count: list.length,
      at: Number(last.at) || 0,
      body: String(last.body || ''),
      name: peerDisplayName(bond),
    };
  });
  return best;
}

/* ------------------------------------------------------ 免打扰（可调时段） */

export function getQuietHours() {
  const saved = storage.get(DND_KEY, {}) || {};
  return {
    enabled: saved.enabled !== false,
    start: Number.isFinite(saved.start) ? saved.start : 22,
    end: Number.isFinite(saved.end) ? saved.end : 8,
  };
}

export function setQuietHours(patch) {
  storage.set(DND_KEY, { ...getQuietHours(), ...patch });
}

export function inQuietHours(now = new Date()) {
  const q = getQuietHours();
  if (!q.enabled) return false;
  const h = now.getHours() + now.getMinutes() / 60;
  const s = Math.max(0, Math.min(23.99, q.start));
  const e = Math.max(0, Math.min(23.99, q.end));
  if (s === e) return false;
  return s < e ? (h >= s && h < e) : (h >= s || h < e);
}

/* ------------------------------------------------------ 拉取与状态同步 */

export async function pullMessages({ force = false } = {}) {
  const bonds = getBonds().filter((b) => b.status === 'active');
  if (!bonds.length) return 0;
  const last = Number(storage.get(LAST_PULL_KEY, 0)) || 0;
  if (!force && Date.now() - last < PULL_TTL) return 0;
  storage.set(LAST_PULL_KEY, Date.now());
  let added = 0;
  await Promise.all(bonds.map(async (bond) => {
    try {
      const data = await call('pull', { bondId: bond.id, token: bond.token });
      applyServerQuota(data);
      upsertBond({
        id: bond.id,
        peerLastRead: Number(data.peerLastRead || bond.peerLastRead || 0),
        peerActiveAt: Number(data.peerActiveAt || bond.peerActiveAt || 0),
        bondExpiresAt: Number(data.bondExpiresAt ?? bond.bondExpiresAt ?? 0),
        threadDeletedAt: Number(data.threadDeletedAt || 0),
        status: data.status || bond.status,
        ...(data.peerName ? { peerName: data.peerName } : {}),
        ...(data.myName ? { myName: data.myName } : {}),
        ...(data.myRemark !== undefined ? { myRemark: String(data.myRemark || '') } : {}),
      });
      const list = Array.isArray(data?.messages) ? data.messages : [];
      const existing = getMessages(bond.id);
      const known = new Set(existing.map((m) => m.id));
      const fresh = list
        .filter((m) => m && m.id && !known.has(m.id))
        .map((m) => ({
          id: m.id,
          from: m.role === bond.role ? 'me' : 'peer',
          kind: m.kind || 'warm',
          body: m.body || '',
          at: Number(m.created_at) || Date.now(),
          read: false,
          recalled: !!m.recalled,
        }));
      if (fresh.length || list.some((m) => m.recalled)) {
        const recalledIds = new Set(list.filter((m) => m.recalled).map((m) => m.id));
        const updatedRecalls = existing
          .filter((m) => recalledIds.has(m.id) && !m.recalled)
          .map((m) => ({ id: m.id, recalled: true }));
        if (updatedRecalls.length) mergeLocalMessages(bond.id, updatedRecalls);
        mergeLocalMessages(bond.id, fresh);
        const countNew = fresh.filter((m) => m.from !== 'me').length;
        added += countNew;
      }
    } catch (_) { /* 静默 */ }
  }));
  if (added && !inQuietHours()) {
    try { navigator.vibrate?.([10, 40, 10]); } catch (_) { /* 忽略 */ }
  }
  if (added) emitUnreadChanged();
  return added;
}

const _lastReadSentAt = {};

export async function markRead(bondId) {
  const map = readMessages();
  map[bondId] = (map[bondId] || []).map((m) => ({ ...m, read: true }));
  storage.set(MSG_KEY, map);
  const bond = getBond(bondId);
  const lastSent = _lastReadSentAt[bondId] || 0;
  if (bond?.status === 'active' && Date.now() - lastSent > 8000) {
    _lastReadSentAt[bondId] = Date.now();
    try { await call('read', { bondId, token: bond.token }); } catch (_) { /* 静默 */ }
  }
  emitUnreadChanged();
}

export function unreadFor(bondId) {
  if (!bondId) return null;
  const list = getMessages(bondId).filter((m) => m.from !== 'me' && !m.read && !m.recalled);
  return list.length ? list[list.length - 1] : null;
}

export function peerNameOf(bondId) {
  return peerDisplayName(getBond(bondId));
}

/* ----------------------------------------- /state 同步与意见反馈、导出 */

let stateInflight = null;
export async function syncState({ force = false } = {}) {
  if (stateInflight && !force) return stateInflight;
  stateInflight = (async () => {
    try {
      const res = await fetch(STATE_API, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ ...getClientMeta(), nickname: getMyNickname() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || data.ok === false) throw new Error('state http ' + res.status);
      if (data.nickname && !getMyNickname()) storage.set(MY_NICK_KEY, String(data.nickname));
      if (data.limits) {
        patchLimits({
          daily: Number(data.limits.daily ?? DAILY_LIMIT),
          maxBody: Number(data.limits.maxBody || MAX_BODY),
        });
      }
      storage.set('apexon_site_state', { at: Date.now(), data });
      try { window.dispatchEvent(new CustomEvent('apexon:site-state', { detail: data })); } catch (_) { /* ignore */ }
      return data;
    } catch (_) {
      return null;
    } finally {
      stateInflight = null;
    }
  })();
  return stateInflight;
}

export async function submitFeedback(text, contact = '') {
  const body = String(text || '').trim().slice(0, 1000);
  if (!body) return { ok: false, error: P('先写点内容再提交', 'Write something first') };
  try {
    const res = await fetch(BOND_API, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        action: 'feedback',
        ...getClientMeta(),
        text: body,
        contact: String(contact || '').trim().slice(0, 120),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.ok === false) return { ok: false, error: P('提交没成功，网络好一点再试', 'Failed to submit — try again later') };
    return { ok: true, id: data.id };
  } catch (_) {
    return { ok: false, error: P('网络不通，稍后重试', 'Network unavailable') };
  }
}

export async function exportOwnChat(bondId) {
  const bond = getBond(bondId);
  if (!bond) return { ok: false, text: '', suggestedName: 'chat.txt' };
  try {
    const data = await call('export_mine', { bondId, token: bond.token }, 20000);
    return { ok: true, text: data.text || '', suggestedName: data.suggestedName || `${bond.peerName || '好友'}.txt` };
  } catch (e) {
    return { ok: false, text: '', suggestedName: 'chat.txt', error: describeBondError(e) };
  }
}

export function downloadTxt(text, filename) {
  const blob = new Blob(['﻿' + String(text || '')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(filename || 'chat.txt').replace(/[\\/:*?"<>|]/g, '_');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
}
