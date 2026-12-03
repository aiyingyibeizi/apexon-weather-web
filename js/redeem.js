/**
 * APEXON Weather · 兑换码与管理后台数据层（v2.9.10）
 *
 * 后端是 Cloudflare Worker：https://weather-api.apexon.qzz.io
 *   POST /redeem  { code, deviceId }        → 一次性核销，返回 { ok, unlimited, plan }
 *   POST /admin   { action, ..., adminToken } → 管理操作
 *
 * 设计约束：
 *  - 兑换结果只落本机 localStorage：一个码全局只能用一次（由服务端保证），
 *    网页版与 App 各自保存自己的兑换状态，不做跨设备同步；
 *  - 管理密钥只进 sessionStorage，关闭标签页即失效，绝不写进 localStorage；
 *  - 所有网络失败都返回结构化错误，不抛异常，界面只负责映射文案。
 */

import { getDeviceId } from './config.js';
import { storage } from './common.js';

const API = 'https://weather-api.apexon.qzz.io';
const KEY = 'apexon.redeem.v1';
const ADMIN_KEY = 'apexon.redeem.admin';

function post(path, body, timeout = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: controller.signal,
  })
    .then(async (res) => {
      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      return { ok: res.ok, status: res.status, data };
    })
    .catch(() => ({ ok: false, status: 0, data: null }))
    .finally(() => clearTimeout(timer));
}

/* ------------------------------------------------------------ 兑换 */

export function getRedeem() {
  return storage.get(KEY, null);
}

export function isUnlimited() {
  const state = getRedeem();
  return !!(state && state.unlimited);
}

export function clearRedeem() {
  storage.remove(KEY);
}

/**
 * 核销兑换码。
 * @returns {Promise<{ok:true, plan:string}|{ok:false, error:string}>}
 *   error: empty / notFound / expired / used / server / net
 */
export async function redeem(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return { ok: false, error: 'empty' };

  const { ok, status, data } = await post('/redeem', {
    code: clean,
    deviceId: getDeviceId() || '',
  });

  if (ok && data && data.ok && data.unlimited) {
    const plan = data.plan || 'chat_unlimited';
    storage.set(KEY, {
      unlimited: true,
      plan,
      redeemedAt: Number(data.redeemedAt) || Date.now(),
    });
    return { ok: true, plan };
  }

  const err = (data && data.error) || '';
  if (err === 'code_not_found') return { ok: false, error: 'notFound' };
  if (err === 'code_expired') return { ok: false, error: 'expired' };
  if (err === 'code_already_used') return { ok: false, error: 'used' };
  if (status >= 500) return { ok: false, error: 'server' };
  return { ok: false, error: 'net' };
}

/* ------------------------------------------------------ 管理后台 */

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    const value = String(token || '').trim();
    if (value) sessionStorage.setItem(ADMIN_KEY, value);
    else sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    // 隐私模式下写入失败：本次会话仍可用，只是刷新后要重新输入
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(ADMIN_KEY);
  } catch {
    // ignore
  }
}

/**
 * 调用管理接口。
 * @returns {Promise<{ok:true, data:object}|{ok:false, status:number, error:string}>}
 */
export async function admin(token, payload) {
  const { ok, status, data } = await post(
    '/admin',
    { ...(payload || {}), adminToken: String(token || '') },
    12000,
  );
  if (ok && data && data.ok !== false) return { ok: true, data };
  if (status === 401) return { ok: false, status, error: 'bad_token' };
  return { ok: false, status, error: (data && data.error) || 'fail' };
}
