/**
 * APEXON Weather · 隐私合规交互（v2.10.0）
 *
 * 对外导出：
 *   PRIVACY_VERSION               → 当前政策版本号（与 js/privacy-data.js 一致）
 *   hasConsented()                → 是否已同意当前版本（localStorage: apexon_privacy_consent）
 *   initPrivacy({ onAgreed })     → 已同意则调用一次 onAgreed 并返回 true；否则渲染首启强制弹窗并返回 false
 *   openPrivacyPage(lang)         → 渲染全屏内置离线隐私政策页（支持 10 语言切换）
 *   closePrivacyPage()            → 关闭内置政策页（返回 true 表示确实关闭了）
 *
 * 与 app.js 的约定：
 *   - app.js 通过 window.__privacyGateActive?.() 判断首启弹窗是否仍在显示；
 *   - app.js 通过 window.__privacyPageClose?.() 关闭内置政策页（返回 true 表示确实关闭了）。
 *
 * 依赖：仅 ./privacy-data.js 与 ./i18n.js 的 getLanguage；样式由本模块注入 <style id="pv-style">，
 * 不改动 main.css，所有类名以 pv- 前缀隔离。
 */

import { PRIVACY_VERSION, PRIVACY_LANGS, PRIVACY_POLICY } from './privacy-data.js';
import { getLanguage } from './i18n.js';

export { PRIVACY_VERSION };

const CONSENT_KEY = 'apexon_privacy_consent';
const GATE_ID = 'pv-gate';
const PAGE_ID = 'pv-page';
const STYLE_ID = 'pv-style';

const LANG_NAMES = {
  'zh-CN': '简体中文',
  'zh-TW': '繁體中文',
  en: 'English',
  ja: '日本語',
  ko: '한국어',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  pt: 'Português',
  ru: 'Русский',
};

const UI_TEXT = {
  'zh-CN': {
    agree: '同意并继续',
    view: '查看完整隐私政策',
    back: '返回',
    lang: '语言',
    updated: '更新日期',
    version: '版本',
    effective: '生效日期',
    intro: '使用前请阅读并同意《隐私政策》。',
    points: [
      '收集经 SHA-256 哈希的设备标识、IP 地址与聊天内容，用于提供好友与聊天服务。',
      '可随时查看完整隐私政策。',
      '点击「同意并继续」即表示你已阅读并同意本政策，随后继续使用。',
    ],
    total: '完整政策共 {n} 节，可点下方按钮查看。',
  },
  'zh-TW': {
    agree: '同意並繼續',
    view: '查看完整隱私權政策',
    back: '返回',
    lang: '語言',
    updated: '更新日期',
    version: '版本',
    effective: '生效日期',
    intro: '使用前請閱讀並同意《隱私權政策》。',
    points: [
      '蒐集經 SHA-256 雜湊的裝置識別碼、IP 位址與聊天內容，用於提供好友與聊天服務。',
      '可隨時查看完整隱私權政策。',
      '點選「同意並繼續」即表示你已閱讀並同意本政策，隨後繼續使用。',
    ],
    total: '完整政策共 {n} 節，可點下方按鈕查看。',
  },
  en: {
    agree: 'Agree and continue',
    view: 'View full privacy policy',
    back: 'Back',
    lang: 'Language',
    updated: 'Updated',
    version: 'Version',
    effective: 'Effective',
    intro: 'Read and agree to the Privacy Policy before use.',
    points: [
      'We collect a SHA-256 hashed device identifier, IP address and chat content to provide friend and chat features.',
      'You can view the full privacy policy at any time.',
      'By tapping “Agree and continue” you confirm that you have read and agree to this policy, and then continue using the app.',
    ],
    total: 'The full policy has {n} sections — use the button below to read it.',
  },
  ja: {
    agree: '同意して続行',
    view: 'プライバシーポリシー全文を見る',
    back: '戻る',
    lang: '言語',
    updated: '更新日',
    version: 'バージョン',
    effective: '施行日',
    intro: 'ご利用前にプライバシーポリシーをお読みのうえ同意してください。',
    points: [
      'SHA-256 でハッシュ化した端末識別子、IP アドレス、チャット内容を、つながりとチャット機能の提供のために収集します。',
      'プライバシーポリシー全文はいつでも確認できます。',
      '「同意して続行」を押すと、本ポリシーを読み同意したものとして利用を続行します。',
    ],
    total: '全文は全 {n} 項目です。下のボタンからご覧いただけます。',
  },
  ko: {
    agree: '동의하고 계속',
    view: '전체 개인정보 처리방침 보기',
    back: '뒤로',
    lang: '언어',
    updated: '최종 수정일',
    version: '버전',
    effective: '시행일',
    intro: '사용 전에 개인정보 처리방침을 읽고 동의해 주세요.',
    points: [
      'SHA-256으로 해시한 기기 식별자, IP 주소, 채팅 내용을 친구와 채팅 기능 제공을 위해 수집합니다.',
      '전체 개인정보 처리방침은 언제든 확인할 수 있습니다.',
      '“동의하고 계속”을 누르면 본 방침을 읽고 동의한 것으로 보며 계속 이용합니다.',
    ],
    total: '전체 방침은 총 {n}개 항목이며 아래 버튼에서 확인할 수 있습니다.',
  },
  fr: {
    agree: 'Accepter et continuer',
    view: 'Voir la politique complète',
    back: 'Retour',
    lang: 'Langue',
    updated: 'Mise à jour',
    version: 'Version',
    effective: 'Entrée en vigueur',
    intro: 'Veuillez lire et accepter la politique de confidentialité avant d’utiliser le service.',
    points: [
      'Nous collectons un identifiant d’appareil haché en SHA-256, l’adresse IP et le contenu des discussions pour fournir les fonctions d’amis et de messagerie.',
      'Vous pouvez consulter la politique complète à tout moment.',
      'En appuyant sur « Accepter et continuer », vous confirmez avoir lu et accepté cette politique, puis poursuivez l’utilisation.',
    ],
    total: 'La politique complète comporte {n} sections — utilisez le bouton ci-dessous pour la lire.',
  },
  de: {
    agree: 'Zustimmen und fortfahren',
    view: 'Vollständige Datenschutzerklärung ansehen',
    back: 'Zurück',
    lang: 'Sprache',
    updated: 'Aktualisiert',
    version: 'Version',
    effective: 'Gültig ab',
    intro: 'Bitte lies und akzeptiere die Datenschutzerklärung, bevor du den Dienst nutzt.',
    points: [
      'Wir erheben eine per SHA-256 gehashte Gerätekennung, die IP-Adresse und Chat-Inhalte, um Freunde- und Chat-Funktionen bereitzustellen.',
      'Die vollständige Datenschutzerklärung kannst du jederzeit ansehen.',
      'Mit „Zustimmen und fortfahren“ bestätigst du, diese Richtlinie gelesen und akzeptiert zu haben, und nutzt den Dienst weiter.',
    ],
    total: 'Die vollständige Erklärung umfasst {n} Abschnitte — über die Schaltfläche unten kannst du sie lesen.',
  },
  es: {
    agree: 'Aceptar y continuar',
    view: 'Ver la política completa',
    back: 'Volver',
    lang: 'Idioma',
    updated: 'Actualizado',
    version: 'Versión',
    effective: 'Vigente desde',
    intro: 'Lee y acepta la política de privacidad antes de usar el servicio.',
    points: [
      'Recopilamos un identificador de dispositivo cifrado con SHA-256, la dirección IP y el contenido del chat para ofrecer las funciones de amigos y chat.',
      'Puedes consultar la política completa en cualquier momento.',
      'Al pulsar «Aceptar y continuar» confirmas que has leído y aceptas esta política y continúas usando la app.',
    ],
    total: 'La política completa tiene {n} secciones; usa el botón de abajo para leerla.',
  },
  pt: {
    agree: 'Concordar e continuar',
    view: 'Ver a política completa',
    back: 'Voltar',
    lang: 'Idioma',
    updated: 'Atualizado',
    version: 'Versão',
    effective: 'Vigente desde',
    intro: 'Leia e concorde com a política de privacidade antes de usar o serviço.',
    points: [
      'Coletamos um identificador de dispositivo com hash SHA-256, o endereço IP e o conteúdo do chat para oferecer os recursos de amigos e chat.',
      'Você pode consultar a política completa a qualquer momento.',
      'Ao tocar em “Concordar e continuar”, você confirma que leu e concorda com esta política e segue usando o app.',
    ],
    total: 'A política completa tem {n} seções; use o botão abaixo para lê-la.',
  },
  ru: {
    agree: 'Принять и продолжить',
    view: 'Открыть полную политику',
    back: 'Назад',
    lang: 'Язык',
    updated: 'Обновлено',
    version: 'Версия',
    effective: 'Действует с',
    intro: 'Перед использованием прочитайте и примите Политику конфиденциальности.',
    points: [
      'Мы собираем хэш идентификатора устройства (SHA-256), IP-адрес и содержимое чатов, чтобы предоставлять функции друзей и чата.',
      'Полную политику можно открыть в любой момент.',
      'Нажимая «Принять и продолжить», вы подтверждаете, что прочитали и принимаете эту политику, после чего использование продолжается.',
    ],
    total: 'Полная политика содержит разделов: {n}. Нажмите кнопку ниже, чтобы открыть её.',
  },
};

const PV_CSS = `
#pv-gate, #pv-page {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", "Noto Sans CJK SC", "Yu Gothic", "Meiryo", "Malgun Gothic", "Apple SD Gothic Neo", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 15px;
  line-height: 1.6;
  font-weight: 400;
  letter-spacing: 0;
  text-align: left;
  color: #0D2438;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
#pv-gate *, #pv-page * { box-sizing: border-box; }

/* ---------------- 首启强制同意弹窗 ---------------- */
#pv-gate {
  z-index: 2147483000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: rgba(8, 24, 40, 0.68);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
.pv-gate-card {
  width: 100%;
  max-width: 440px;
  margin: auto;
  padding: 28px 24px 22px;
  background: #FFFFFF;
  color: #0D2438;
  border: 1px solid rgba(40, 108, 235, 0.18);
  border-radius: 22px;
  box-shadow: 0 24px 64px rgba(4, 18, 32, 0.35);
}
.pv-gate-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #286CEB;
}
.pv-gate-dot {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #FFAC1A;
  box-shadow: 0 0 0 4px rgba(255, 172, 26, 0.22);
}
.pv-gate-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.pv-gate-lang {
  flex: none;
  display: inline-flex;
  align-items: center;
  margin: 0;
}
.pv-gate-lang .pv-select {
  height: 34px;
  max-width: 132px;
  padding: 5px 28px 5px 10px;
  font-size: 13px;
  background-position: right 9px center;
}
.pv-gate-title {
  margin: 14px 0 8px;
  padding: 0;
  font-size: 24px;
  line-height: 1.3;
  font-weight: 800;
  color: #0D2438;
  overflow-wrap: anywhere;
}
.pv-gate-intro {
  margin: 0 0 14px;
  padding: 0;
  font-size: 15px;
  line-height: 1.7;
  color: #2B4760;
  overflow-wrap: anywhere;
}
.pv-gate-points {
  list-style: none;
  margin: 0 0 10px;
  padding: 12px 14px;
  background: #F2F8FF;
  border: 1px solid #D5E7FC;
  border-radius: 14px;
}
.pv-gate-point {
  position: relative;
  margin: 0;
  padding: 4px 0 4px 16px;
  font-size: 14px;
  line-height: 1.55;
  color: #17324A;
  overflow-wrap: anywhere;
}
.pv-gate-point::before {
  content: "";
  position: absolute;
  left: 0;
  top: 13px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #286CEB;
}
.pv-gate-total {
  margin: 0 0 18px;
  padding: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #5A7591;
  overflow-wrap: anywhere;
}
.pv-gate-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pv-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 46px;
  margin: 0;
  padding: 11px 16px;
  border-radius: 14px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.4;
  letter-spacing: 0;
  text-transform: none;
  text-decoration: none;
  text-align: center;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  outline: none;
  box-shadow: none;
}
.pv-btn:focus-visible { outline: 2px solid #286CEB; outline-offset: 2px; }
.pv-btn-primary {
  background: #286CEB;
  color: #FFFFFF;
  box-shadow: 0 8px 20px rgba(40, 108, 235, 0.28);
}
.pv-btn-primary:hover { background: #1F5ED6; }
.pv-btn-ghost {
  background: #FFFFFF;
  color: #286CEB;
  border-color: rgba(40, 108, 235, 0.35);
}
.pv-btn-ghost:hover { background: #F2F8FF; }
.pv-gate-mail {
  margin: 14px 0 0;
  padding: 0;
  text-align: center;
  font-size: 12px;
  color: #7A93AC;
  letter-spacing: 0.02em;
}

/* ---------------- 内置全屏隐私政策页 ---------------- */
#pv-page {
  z-index: 2147483001;
  display: flex;
  flex-direction: column;
  background: #E9F4FF;
  color: #0D2438;
}
.pv-topbar {
  flex: none;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid rgba(40, 108, 235, 0.16);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
}
.pv-topbar-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 920px;
  margin: 0 auto;
  padding: 10px 16px;
  padding-top: max(10px, env(safe-area-inset-top));
}
.pv-back {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin: 0;
  padding: 8px 12px;
  border: 1px solid rgba(40, 108, 235, 0.28);
  border-radius: 999px;
  background: #FFFFFF;
  color: #286CEB;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
  outline: none;
}
.pv-back:hover { background: #F2F8FF; }
.pv-back:focus-visible { outline: 2px solid #286CEB; outline-offset: 2px; }
.pv-topbar-title {
  flex: 1 1 auto;
  min-width: 0;
  font-size: 15px;
  font-weight: 700;
  color: #0D2438;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pv-lang-wrap {
  flex: none;
  display: inline-flex;
  align-items: center;
  margin: 0;
}
.pv-select {
  display: block;
  height: 38px;
  max-width: 140px;
  margin: 0;
  padding: 6px 30px 6px 12px;
  border: 1px solid rgba(40, 108, 235, 0.32);
  border-radius: 999px;
  background-color: #FFFFFF;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5 6 6.5 11 1.5' fill='none' stroke='%23FFAC1A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 12px 8px;
  color: #0D2438;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  appearance: none;
  -webkit-appearance: none;
  outline: none;
  cursor: pointer;
}
.pv-select:focus-visible { outline: 2px solid #286CEB; outline-offset: 2px; }
.pv-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  padding: 22px 16px calc(32px + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, #E9F4FF 0%, #F6FBFF 46%, #E9F4FF 100%);
}
.pv-doc {
  max-width: 860px;
  margin: 0 auto;
  padding: 32px 36px 26px;
  background: #FFFFFF;
  border: 1px solid rgba(40, 108, 235, 0.14);
  border-radius: 22px;
  box-shadow: 0 14px 44px rgba(13, 36, 56, 0.10);
}
.pv-doc-title {
  margin: 0 0 8px;
  padding: 0;
  font-size: 30px;
  line-height: 1.25;
  font-weight: 800;
  color: #0D2438;
  overflow-wrap: anywhere;
}
.pv-doc-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0 0 22px;
  padding: 0;
  font-size: 13px;
  color: #5A7591;
}
.pv-dot { opacity: 0.6; }
.pv-sec { margin: 0; padding: 0; }
.pv-sec + .pv-sec {
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px dashed rgba(40, 108, 235, 0.22);
}
.pv-sec-title {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 0 0 10px;
  padding: 0;
  font-size: 18px;
  line-height: 1.45;
  font-weight: 800;
  color: #0D2438;
  overflow-wrap: anywhere;
}
.pv-sec-title::before {
  content: "";
  flex: none;
  width: 4px;
  height: 18px;
  margin-top: 4px;
  border-radius: 2px;
  background: linear-gradient(180deg, #FFAC1A, #FF8A00);
}
.pv-sec-p {
  margin: 0 0 10px;
  padding: 0;
  font-size: 15px;
  line-height: 1.85;
  color: #24405A;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.pv-sec-p:last-child { margin-bottom: 0; }
.pv-doc-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 28px;
  padding-top: 16px;
  border-top: 1px solid rgba(40, 108, 235, 0.18);
  font-size: 13px;
  color: #5A7591;
}

/* ---------------- 深色模式 ---------------- */
@media (prefers-color-scheme: dark) {
  #pv-gate { background: rgba(3, 10, 18, 0.78); color: #E9F4FF; }
  .pv-gate-card { background: #0F2236; color: #E9F4FF; border-color: rgba(120, 170, 235, 0.22); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55); }
  .pv-gate-brand { color: #8FC0FF; }
  .pv-gate-title { color: #F2F8FF; }
  .pv-gate-intro { color: #C9DAEC; }
  .pv-gate-points { background: rgba(40, 108, 235, 0.12); border-color: rgba(120, 170, 235, 0.22); }
  .pv-gate-point { color: #D7E6F5; }
  .pv-gate-point::before { background: #FFAC1A; }
  .pv-gate-total { color: #9DB4CC; }
  .pv-btn-primary { background: #3B7DF0; color: #FFFFFF; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35); }
  .pv-btn-primary:hover { background: #4C8BF5; }
  .pv-btn-ghost { background: transparent; color: #8FC0FF; border-color: rgba(120, 170, 235, 0.4); }
  .pv-btn-ghost:hover { background: rgba(40, 108, 235, 0.16); }
  .pv-gate-mail { color: #7E99B4; }
  #pv-page { background: #08131F; color: #E9F4FF; }
  .pv-topbar { background: rgba(8, 19, 31, 0.92); border-bottom-color: rgba(120, 170, 235, 0.18); }
  .pv-back { background: #132A42; color: #8FC0FF; border-color: rgba(120, 170, 235, 0.32); }
  .pv-back:hover { background: #1A3552; }
  .pv-topbar-title { color: #F2F8FF; }
  .pv-select { background-color: #132A42; color: #E9F4FF; border-color: rgba(120, 170, 235, 0.32); }
  .pv-body { background: linear-gradient(180deg, #08131F 0%, #0B1B2C 48%, #08131F 100%); }
  .pv-doc { background: #0F2236; border-color: rgba(120, 170, 235, 0.18); box-shadow: 0 14px 44px rgba(0, 0, 0, 0.45); }
  .pv-doc-title { color: #F2F8FF; }
  .pv-doc-meta { color: #9DB4CC; }
  .pv-sec + .pv-sec { border-top-color: rgba(120, 170, 235, 0.2); }
  .pv-sec-title { color: #F2F8FF; }
  .pv-sec-p { color: #C9DAEC; }
  .pv-doc-foot { color: #9DB4CC; border-top-color: rgba(120, 170, 235, 0.2); }
}

/* 应用内显式切换深色主题（html[data-theme="dark"]） */
html[data-theme="dark"] #pv-gate { background: rgba(3, 10, 18, 0.78); color: #E9F4FF; }
html[data-theme="dark"] .pv-gate-card { background: #0F2236; color: #E9F4FF; border-color: rgba(120, 170, 235, 0.22); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55); }
html[data-theme="dark"] .pv-gate-brand { color: #8FC0FF; }
html[data-theme="dark"] .pv-gate-title { color: #F2F8FF; }
html[data-theme="dark"] .pv-gate-intro { color: #C9DAEC; }
html[data-theme="dark"] .pv-gate-points { background: rgba(40, 108, 235, 0.12); border-color: rgba(120, 170, 235, 0.22); }
html[data-theme="dark"] .pv-gate-point { color: #D7E6F5; }
html[data-theme="dark"] .pv-gate-point::before { background: #FFAC1A; }
html[data-theme="dark"] .pv-gate-total { color: #9DB4CC; }
html[data-theme="dark"] .pv-btn-primary { background: #3B7DF0; color: #FFFFFF; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35); }
html[data-theme="dark"] .pv-btn-primary:hover { background: #4C8BF5; }
html[data-theme="dark"] .pv-btn-ghost { background: transparent; color: #8FC0FF; border-color: rgba(120, 170, 235, 0.4); }
html[data-theme="dark"] .pv-btn-ghost:hover { background: rgba(40, 108, 235, 0.16); }
html[data-theme="dark"] .pv-gate-mail { color: #7E99B4; }
html[data-theme="dark"] #pv-page { background: #08131F; color: #E9F4FF; }
html[data-theme="dark"] .pv-topbar { background: rgba(8, 19, 31, 0.92); border-bottom-color: rgba(120, 170, 235, 0.18); }
html[data-theme="dark"] .pv-back { background: #132A42; color: #8FC0FF; border-color: rgba(120, 170, 235, 0.32); }
html[data-theme="dark"] .pv-back:hover { background: #1A3552; }
html[data-theme="dark"] .pv-topbar-title { color: #F2F8FF; }
html[data-theme="dark"] .pv-select { background-color: #132A42; color: #E9F4FF; border-color: rgba(120, 170, 235, 0.32); }
html[data-theme="dark"] .pv-body { background: linear-gradient(180deg, #08131F 0%, #0B1B2C 48%, #08131F 100%); }
html[data-theme="dark"] .pv-doc { background: #0F2236; border-color: rgba(120, 170, 235, 0.18); box-shadow: 0 14px 44px rgba(0, 0, 0, 0.45); }
html[data-theme="dark"] .pv-doc-title { color: #F2F8FF; }
html[data-theme="dark"] .pv-doc-meta { color: #9DB4CC; }
html[data-theme="dark"] .pv-sec + .pv-sec { border-top-color: rgba(120, 170, 235, 0.2); }
html[data-theme="dark"] .pv-sec-title { color: #F2F8FF; }
html[data-theme="dark"] .pv-sec-p { color: #C9DAEC; }
html[data-theme="dark"] .pv-doc-foot { color: #9DB4CC; border-top-color: rgba(120, 170, 235, 0.2); }

/* ---------------- 移动端适配 ---------------- */
@media (max-width: 600px) {
  #pv-gate { padding: 16px 12px; }
  .pv-gate-card { padding: 24px 18px 18px; border-radius: 20px; }
  .pv-gate-title { font-size: 22px; }
  .pv-gate-intro { font-size: 14.5px; }
  .pv-topbar-inner { gap: 8px; padding: 8px 12px; padding-top: max(8px, env(safe-area-inset-top)); }
  .pv-back { padding: 7px 10px; font-size: 13px; }
  .pv-topbar-title { font-size: 14px; }
  .pv-select { height: 36px; max-width: 112px; padding: 6px 26px 6px 10px; font-size: 13px; background-position: right 9px center; }
  .pv-body { padding: 14px 10px calc(26px + env(safe-area-inset-bottom)); }
  .pv-doc { padding: 22px 16px 20px; border-radius: 18px; }
  .pv-doc-title { font-size: 24px; }
  .pv-doc-meta { margin-bottom: 16px; font-size: 12.5px; }
  .pv-sec + .pv-sec { margin-top: 18px; padding-top: 16px; }
  .pv-sec-title { font-size: 16.5px; }
  .pv-sec-p { font-size: 14.5px; line-height: 1.8; }
}
`;

/* ------------------------------------------------------------ 工具函数 */

function getLangList() {
  return Array.isArray(PRIVACY_LANGS) && PRIVACY_LANGS.length ? PRIVACY_LANGS : ['zh-CN'];
}

function normalizeLang(raw) {
  const list = getLangList();
  const s = String(raw == null ? '' : raw).replace(/_/g, '-');
  if (!s) return '';
  if (list.indexOf(s) >= 0) return s;
  const low = s.toLowerCase();
  if (low.indexOf('zh') === 0) {
    return /(tw|hk|mo|hant)/.test(low) ? 'zh-TW' : 'zh-CN';
  }
  const base = low.split('-')[0];
  if (list.indexOf(base) >= 0) return base;
  return '';
}

function resolveLang(lang) {
  const list = getLangList();
  let l = normalizeLang(lang);
  if (l) return l;
  try {
    l = normalizeLang(getLanguage());
  } catch (_) {
    l = '';
  }
  if (l) return l;
  try {
    l = normalizeLang(typeof navigator !== 'undefined' ? navigator.language : '');
  } catch (_) {
    l = '';
  }
  return l || (list.indexOf('zh-CN') >= 0 ? 'zh-CN' : list[0]);
}

function policyOf(lang) {
  const list = getLangList();
  const l = resolveLang(lang);
  const fallback = PRIVACY_POLICY[list[0]] || { title: 'Privacy Policy', updated: PRIVACY_VERSION, sections: [] };
  return { lang: l, policy: PRIVACY_POLICY[l] || fallback };
}

function uiOf(lang) {
  const l = resolveLang(lang);
  return UI_TEXT[l] || UI_TEXT['zh-CN'];
}

function totalText(ui, n) {
  return String(ui.total || '').replace('{n}', String(n));
}

function h(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach((k) => {
      const v = attrs[k];
      if (v == null) return;
      if (k === 'text') node.textContent = v;
      else if (k === 'class') node.className = v;
      else if (k === 'style') node.style.cssText = v;
      else node.setAttribute(k, v);
    });
  }
  (children || []).forEach((c) => {
    if (c == null || c === false) return;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  });
  return node;
}

function ensureStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = PV_CSS;
  (document.head || document.documentElement).appendChild(style);
}

let scrollLocked = false;
let savedHtmlOverflow = '';

function lockScroll() {
  if (scrollLocked) return;
  try {
    savedHtmlOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    scrollLocked = true;
  } catch (_) { /* 忽略 */ }
}

function unlockScrollIfIdle() {
  if (!scrollLocked) return;
  if (document.getElementById(GATE_ID) || document.getElementById(PAGE_ID)) return;
  try {
    document.documentElement.style.overflow = savedHtmlOverflow;
  } catch (_) { /* 忽略 */ }
  scrollLocked = false;
}

/* ------------------------------------------------------------ 同意状态 */

export function hasConsented() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    return !!(data && data.version === PRIVACY_VERSION);
  } catch (_) {
    return false;
  }
}

/* ------------------------------------------------------------ 首启强制弹窗 */

let pendingOnAgreed = null;

function renderGate(lang, onAgreed) {
  const { lang: l, policy } = policyOf(lang);
  const ui = uiOf(l);
  const sections = Array.isArray(policy.sections) ? policy.sections : [];
  if (typeof onAgreed === 'function') pendingOnAgreed = onAgreed;

  const old = document.getElementById(GATE_ID);
  if (old) old.remove();

  ensureStyle();
  lockScroll();

  const agreeBtn = h('button', {
    type: 'button',
    id: 'pv-gate-agree',
    class: 'pv-btn pv-btn-primary',
    text: ui.agree,
  });
  const viewBtn = h('button', {
    type: 'button',
    id: 'pv-gate-view',
    class: 'pv-btn pv-btn-ghost',
    text: ui.view,
  });

  agreeBtn.addEventListener('click', () => {
    const record = { version: PRIVACY_VERSION, at: Date.now() };
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
    } catch (_) { /* 隐私模式下写入失败：本次会话继续，下次启动会再次提示 */ }
    const gate = document.getElementById(GATE_ID);
    if (gate) gate.remove();
    if (typeof window !== 'undefined') window.__privacyGateActive = () => false;
    unlockScrollIfIdle();
    const cb = pendingOnAgreed;
    pendingOnAgreed = null;
    if (typeof cb === 'function') {
      try {
        const ret = cb();
        if (ret && typeof ret.catch === 'function') ret.catch(() => {});
      } catch (_) { /* 忽略回调异常 */ }
    }
  });

  viewBtn.addEventListener('click', () => {
    openPrivacyPage(l);
  });

  // 弹窗内语言切换（10 种语言），切换即重绘文案
  const langSelect = h('select', { id: 'pv-gate-lang', class: 'pv-select' });
  getLangList().forEach((code) => {
    langSelect.appendChild(h('option', { value: code, text: LANG_NAMES[code] || code }));
  });
  langSelect.value = l;
  langSelect.setAttribute('aria-label', ui.lang || 'Language');
  langSelect.addEventListener('change', () => {
    renderGate(langSelect.value, pendingOnAgreed);
  });

  // 极简摘要：只列客观要点（收集范围、可查看完整政策、同意后继续使用）
  const pointTexts = Array.isArray(ui.points) && ui.points.length
    ? ui.points
    : sections.slice(0, 3).map((sec) => String((sec && sec.h) || ''));
  const points = pointTexts.map((text) => h('li', {
    class: 'pv-gate-point',
    text: String(text),
  }));

  const card = h('div', { class: 'pv-gate-card' }, [
    h('div', { class: 'pv-gate-top' }, [
      h('div', { class: 'pv-gate-brand' }, [
        h('span', { class: 'pv-gate-dot', 'aria-hidden': 'true' }),
        h('span', { text: 'APEXON Weather' }),
      ]),
      h('label', { class: 'pv-gate-lang' }, [langSelect]),
    ]),
    h('h1', { id: 'pv-gate-title', class: 'pv-gate-title', text: String(policy.title || '') }),
    h('p', { class: 'pv-gate-intro', text: ui.intro }),
    points.length ? h('ul', { class: 'pv-gate-points' }, points) : null,
    h('p', { class: 'pv-gate-total', text: totalText(ui, sections.length) }),
    h('div', { class: 'pv-gate-actions' }, [agreeBtn, viewBtn]),
    h('p', { class: 'pv-gate-mail', text: 'support@apexon.qzz.io' }),
  ]);

  const gate = h('div', {
    id: GATE_ID,
    class: 'pv-gate',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'pv-gate-title',
  }, [card]);

  // 关键定位与层级使用内联样式兜底，确保任何情况下都全屏覆盖且位于最上层
  gate.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;';
  document.body.appendChild(gate);

  if (typeof window !== 'undefined') {
    window.__privacyGateActive = () => true;
  }
  try { agreeBtn.focus({ preventScroll: true }); } catch (_) { /* 忽略 */ }
}

export function initPrivacy({ onAgreed } = {}) {
  if (typeof window === 'undefined') return false;
  if (hasConsented()) {
    window.__privacyGateActive = () => false;
    if (typeof onAgreed === 'function') {
      try {
        const ret = onAgreed();
        if (ret && typeof ret.catch === 'function') ret.catch(() => {});
      } catch (_) { /* 忽略回调异常 */ }
    }
    return true;
  }
  if (typeof document === 'undefined' || !document.body) return false;
  pendingOnAgreed = typeof onAgreed === 'function' ? onAgreed : null;
  renderGate(resolveLang(), pendingOnAgreed);
  return false;
}

/* ------------------------------------------------------------ 内置隐私政策页 */

let escHandler = null;
let activePageClose = null;

export function openPrivacyPage(lang) {
  if (typeof document === 'undefined' || typeof window === 'undefined' || !document.body) return false;
  ensureStyle();
  lockScroll();

  const existing = document.getElementById(PAGE_ID);
  if (existing) existing.remove();

  const curLang = resolveLang(lang);
  const select = h('select', { id: 'pv-lang-select', class: 'pv-select' });
  getLangList().forEach((code) => {
    select.appendChild(h('option', { value: code, text: LANG_NAMES[code] || code }));
  });
  select.value = curLang;

  const backBtn = h('button', { type: 'button', id: 'pv-back', class: 'pv-back' });
  const titleEl = h('div', { class: 'pv-topbar-title' });
  const docEl = h('article', { class: 'pv-doc' });
  const bodyEl = h('main', { class: 'pv-body' }, [docEl]);

  const closePage = () => {
    const el = document.getElementById(PAGE_ID);
    if (el) el.remove();
    if (escHandler) {
      document.removeEventListener('keydown', escHandler, true);
      escHandler = null;
    }
    if (activePageClose === closePage) activePageClose = null;
    window.__privacyPageClose = () => false;
    unlockScrollIfIdle();
    return true;
  };
  activePageClose = closePage;

  const renderDoc = (nextLang) => {
    const l = resolveLang(nextLang);
    const { policy } = policyOf(l);
    const ui = uiOf(l);
    const sections = Array.isArray(policy.sections) ? policy.sections : [];
    const updated = String(policy.updated || PRIVACY_VERSION);

    backBtn.textContent = '← ' + ui.back;
    titleEl.textContent = String(policy.title || '');
    select.value = l;
    select.setAttribute('aria-label', ui.lang || 'Language');
    docEl.setAttribute('lang', l);
    bodyEl.scrollTop = 0;

    docEl.textContent = '';
    docEl.appendChild(h('h1', { class: 'pv-doc-title', text: String(policy.title || '') }));
    docEl.appendChild(h('p', { class: 'pv-doc-meta' }, [
      h('span', { text: ui.updated + ': ' + updated }),
      h('span', { class: 'pv-dot', 'aria-hidden': 'true', text: '·' }),
      h('span', { text: ui.version + ': ' + PRIVACY_VERSION }),
    ]));

    sections.forEach((sec, i) => {
      const list = Array.isArray(sec && sec.p) ? sec.p : (sec && sec.p ? [sec.p] : []);
      const node = h('section', { class: 'pv-sec', id: 'pv-sec-' + (i + 1) }, [
        h('h2', { class: 'pv-sec-title', text: String((sec && sec.h) || '') }),
      ]);
      list.forEach((text) => {
        node.appendChild(h('p', { class: 'pv-sec-p', text: String(text == null ? '' : text) }));
      });
      docEl.appendChild(node);
    });

    docEl.appendChild(h('footer', { class: 'pv-doc-foot' }, [
      h('span', { text: 'APEXON Weather' }),
      h('span', { class: 'pv-dot', 'aria-hidden': 'true', text: '·' }),
      h('span', { text: ui.version + ': ' + PRIVACY_VERSION }),
      h('span', { class: 'pv-dot', 'aria-hidden': 'true', text: '·' }),
      h('span', { text: ui.effective + ': ' + updated }),
    ]));
  };

  select.addEventListener('change', () => renderDoc(select.value));
  backBtn.addEventListener('click', () => closePage());

  const topbar = h('header', { class: 'pv-topbar' }, [
    h('div', { class: 'pv-topbar-inner' }, [
      backBtn,
      titleEl,
      h('label', { class: 'pv-lang-wrap' }, [select]),
    ]),
  ]);

  const page = h('div', {
    id: PAGE_ID,
    class: 'pv-page',
    role: 'dialog',
    'aria-modal': 'true',
  }, [topbar, bodyEl]);
  page.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483001;display:flex;flex-direction:column;';

  renderDoc(curLang);
  document.body.appendChild(page);

  escHandler = (ev) => {
    if (ev && ev.key === 'Escape') closePage();
  };
  document.addEventListener('keydown', escHandler, true);

  window.__privacyPageClose = () => closePrivacyPage();
  return true;
}

/* 关闭当前打开的内置隐私政策页；未打开时返回 false */
export function closePrivacyPage() {
  if (typeof activePageClose === 'function') {
    activePageClose();
    return true;
  }
  return false;
}

/* 模块加载时即声明两个约定钩子，未打开任何界面时均返回 false */
if (typeof window !== 'undefined') {
  window.__privacyGateActive = () => false;
  window.__privacyPageClose = () => false;
}
