/**
 * lunar.js — 农历（1900–2100）纯 JS 实现。
 *
 * 零外部依赖、无 DOM 依赖，浏览器与 Node 均可直接 import。
 *
 * 导出：
 *   solarToLunar(y, m, d) -> { year, month, day, isLeap, monthChinese, dayChinese }
 *   lunarToSolarYearly(lunarMonth, lunarDay, isLeap, targetYear) -> { year, month, day }
 *   lunarText(date) -> '农历十一月十七' / '农历闰六月初一'
 *   getLunarYearInfo(year) -> { year, leapMonth, leapDays, months, totalDays }
 *   solarDaysInMonth(year, month) -> number
 */

// 1900–2100 年农历压缩数据表（每年 1 项）：
//   bit 0-3   : 闰月月份（0 表示无闰月）
//   bit 4-15  : 十二个月大小（1 = 30 天，0 = 29 天），bit 15 对应正月，bit 4 对应腊月
//   bit 16    : 闰月大小（1 = 30 天，0 = 29 天），仅在有闰月时有效
const LUNAR_INFO = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2, // 1900-1909
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977, // 1910-1919
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970, // 1920-1929
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950, // 1930-1939
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557, // 1940-1949
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0, // 1950-1959
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0, // 1960-1969
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6, // 1970-1979
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570, // 1980-1989
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0, // 1990-1999
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5, // 2000-2009
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930, // 2010-2019
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530, // 2020-2029
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45, // 2030-2039
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0, // 2040-2049
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0, // 2050-2059
  0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4, // 2060-2069
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0, // 2070-2079
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160, // 2080-2089
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252, // 2090-2099
  0x0d520, // 2100
];

export const MIN_LUNAR_YEAR = 1900;
export const MAX_LUNAR_YEAR = MIN_LUNAR_YEAR + LUNAR_INFO.length - 1; // 2100

const MS_PER_DAY = 86400000;
// 1900-01-31 为农历 1900 年正月初一
const BASE_UTC = Date.UTC(1900, 0, 31);

const MONTH_NAMES = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '腊月'];
const DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

function toInt(value, fallback = 0) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? n : fallback;
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function infoOf(year) {
  const idx = year - MIN_LUNAR_YEAR;
  return idx >= 0 && idx < LUNAR_INFO.length ? LUNAR_INFO[idx] : 0;
}

/**
 * 某农历年的结构信息；年份超出 1900–2100 返回 null。
 * months 为十二个常规月的大小（天数），leapMonth 为 0 表示无闰月。
 */
export function getLunarYearInfo(year) {
  const y = toInt(year);
  if (y < MIN_LUNAR_YEAR || y > MAX_LUNAR_YEAR) return null;
  const info = infoOf(y);
  const leapMonth = info & 0x0f;
  const leapDays = leapMonth ? (info & 0x10000 ? 30 : 29) : 0;
  const months = [];
  let totalDays = 0;
  for (let m = 1; m <= 12; m += 1) {
    const days = info & (0x10000 >> m) ? 30 : 29;
    months.push(days);
    totalDays += days;
  }
  totalDays += leapDays;
  return { year: y, leapMonth, leapDays, months, totalDays };
}

/** 公历某年某月的天数（month 为 1–12）。 */
export function solarDaysInMonth(year, month) {
  const y = toInt(year);
  const m = toInt(month);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// 该农历年正月初一距 1900-01-31 的天数偏移
function yearStartOffset(lunarYear) {
  let offset = 0;
  for (let y = MIN_LUNAR_YEAR; y < lunarYear; y += 1) {
    const info = infoOf(y);
    let days = 0;
    for (let bit = 0x8000; bit >= 0x10; bit >>= 1) {
      days += info & bit ? 30 : 29;
    }
    if (info & 0x0f) days += info & 0x10000 ? 30 : 29;
    offset += days;
  }
  return offset;
}

/**
 * 公历 -> 农历。
 * @param {number} y 公历年份
 * @param {number} m 公历月份 1–12
 * @param {number} d 公历日 1–31
 * @returns {{year:number, month:number, day:number, isLeap:boolean, monthChinese:string, dayChinese:string}}
 */
export function solarToLunar(y, m, d) {
  const year = toInt(y, 1900);
  const month = toInt(m, 1);
  const day = toInt(d, 1);

  let offset = Math.round((Date.UTC(year, month - 1, day) - BASE_UTC) / MS_PER_DAY);
  if (!Number.isFinite(offset) || offset < 0) offset = 0;

  let lunarYear = MIN_LUNAR_YEAR;
  let matched = false;
  for (; lunarYear <= MAX_LUNAR_YEAR; lunarYear += 1) {
    const info = getLunarYearInfo(lunarYear);
    if (offset < info.totalDays) {
      matched = true;
      break;
    }
    offset -= info.totalDays;
  }

  let lunarMonth = 12;
  let lunarDay = 29;
  let isLeap = false;

  if (!matched) {
    // 超出数据表末尾（2101 年春节之后）：固定落在 2100 年腊月廿九
    const info = getLunarYearInfo(MAX_LUNAR_YEAR);
    lunarYear = MAX_LUNAR_YEAR;
    lunarMonth = 12;
    lunarDay = info.months[11];
    isLeap = false;
  } else {
    const info = getLunarYearInfo(lunarYear);
    for (let mm = 1; mm <= 12; mm += 1) {
      const regularDays = info.months[mm - 1];
      if (offset < regularDays) {
        lunarMonth = mm;
        lunarDay = offset + 1;
        isLeap = false;
        break;
      }
      offset -= regularDays;
      if (info.leapMonth === mm) {
        if (offset < info.leapDays) {
          lunarMonth = mm;
          lunarDay = offset + 1;
          isLeap = true;
          break;
        }
        offset -= info.leapDays;
      }
    }
  }

  return {
    year: lunarYear,
    month: lunarMonth,
    day: lunarDay,
    isLeap,
    monthChinese: (isLeap ? '闰' : '') + MONTH_NAMES[lunarMonth - 1],
    dayChinese: DAY_NAMES[lunarDay - 1],
  };
}

/**
 * 农历某年（targetYear 为农历年份）的月日 -> 公历日期。
 * - 该农历年没有对应闰月时，回退到非闰同月同日；
 * - 该月没有三十时，回退到廿九；
 * - 十一月/十二月可能落在公历 targetYear + 1 年。
 * @param {number} lunarMonth 农历月份 1–12
 * @param {number} lunarDay 农历日 1–30
 * @param {boolean} isLeap 是否闰月
 * @param {number} targetYear 农历年份（1900–2100）
 * @returns {{year:number, month:number, day:number}}
 */
export function lunarToSolarYearly(lunarMonth, lunarDay, isLeap, targetYear) {
  const lm = clamp(toInt(lunarMonth, 1), 1, 12);
  const ld = clamp(toInt(lunarDay, 1), 1, 30);
  const ly = clamp(toInt(targetYear, new Date().getFullYear()), MIN_LUNAR_YEAR, MAX_LUNAR_YEAR);
  const info = getLunarYearInfo(ly);

  const useLeap = Boolean(isLeap) && info.leapMonth === lm;
  const daysInMonth = useLeap ? info.leapDays : info.months[lm - 1];
  const day = Math.min(ld, daysInMonth);

  let offset = yearStartOffset(ly);
  for (let mm = 1; mm < lm; mm += 1) {
    offset += info.months[mm - 1];
    if (info.leapMonth === mm) offset += info.leapDays;
  }
  if (useLeap) offset += info.months[lm - 1];
  offset += day - 1;

  const dt = new Date(BASE_UTC + offset * MS_PER_DAY);
  return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
}

/**
 * 公历日期 -> 农历中文文本，如 '农历十一月十七'、'农历闰六月初一'。
 * @param {Date|string|number} date Date 对象、'YYYY-MM-DD' 字符串或时间戳
 * @returns {string} 无法解析时返回 ''
 */
export function lunarText(date) {
  let y;
  let m;
  let d;

  if (date instanceof Date) {
    if (Number.isNaN(date.getTime())) return '';
    y = date.getFullYear();
    m = date.getMonth() + 1;
    d = date.getDate();
  } else if (typeof date === 'string') {
    const str = date.trim();
    const match = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T\s])/.exec(str);
    if (match) {
      y = Number(match[1]);
      m = Number(match[2]);
      d = Number(match[3]);
    } else {
      const parsed = new Date(str);
      if (Number.isNaN(parsed.getTime())) return '';
      y = parsed.getFullYear();
      m = parsed.getMonth() + 1;
      d = parsed.getDate();
    }
  } else if (typeof date === 'number' && Number.isFinite(date)) {
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return '';
    y = parsed.getFullYear();
    m = parsed.getMonth() + 1;
    d = parsed.getDate();
  } else {
    return '';
  }

  const info = solarToLunar(y, m, d);
  return `农历${info.monthChinese}${info.dayChinese}`;
}
