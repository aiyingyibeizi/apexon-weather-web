/**
 * APEXON Weather · 隐私政策数据（v2.10.0）
 *
 * 单一数据源：App 内置隐私页（js/privacy.js）、首启同意弹窗与独立页面 privacy.html
 * 均读取本文件中的 PRIVACY_POLICY。修改文案只需改这里，然后重新生成 privacy.html。
 *
 * 字段说明：
 *   PRIVACY_VERSION  政策版本号（与 App 版本一致），同时用于同意记录；
 *   PRIVACY_LANGS    支持的 10 种语言（与 js/i18n.js 一致）；
 *   PRIVACY_POLICY   每种语言包含 title（标题）、updated（更新/生效日期）、sections（章节数组）。
 */

export const PRIVACY_VERSION = "2.10.0";

export const PRIVACY_LANGS = ["zh-CN","zh-TW","en","ja","ko","fr","de","es","pt","ru"];

export const PRIVACY_POLICY = {
  "zh-CN": {
    "title": "隐私政策",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "一、我们收集的信息",
        "p": [
          "使用 APEXON 天气时，以下信息会被收集并用于提供服务：设备标识、IP 地址及历史 IP、平台与系统信息、App 版本、使用行为计数，以及你在授权后提供的当前城市与定位。",
          "设备标识：应用首次运行时随机生成一串设备 ID（保存在本机 localStorage 的 apexon_device_id 中）。服务端对它做 SHA-256 哈希后得到 devHash，作为用户档案的键；我们不以原始设备号作为档案标识。",
          "IP 地址：每次请求都会记录来源 IP，并在用户档案中保留最近 5 条历史 IP，以及 Cloudflare 提供的国家、地区、城市与运营商归属地。另有 24 小时滚动过期的活跃 IP 计数。",
          "设备与版本：平台（android / ios / windows / web）、操作系统版本、App 版本号、User-Agent（截断至 120 字符）以及可选的设备型号。",
          "使用行为：请求次数、各类操作次数、累计发消息数、每日发送计数、最近 14 天的活跃日期、风控事件与风险分，以及管理员在后台为用户档案填写的管理员备注。",
          "位置与城市：只有在系统或浏览器授权定位后才获取经纬度，用于查询当地天气；拒绝授权时可手动搜索城市。无法定位时，会使用 IP 归属地估算到城市级位置。你选择的城市、上次定位与单向牵挂对象保存在本机；建立双向牵手时，城市名称与经纬度会提交到服务端，用于向对方展示你所在城市的天气。"
        ]
      },
      {
        "h": "二、账号与昵称",
        "p": [
          "本服务没有传统账号体系，不要求手机号、邮箱或密码。你可以给自己设置昵称（最长 12 个字符），用于好友在牵手关系中识别你。",
          "你可以给好友设置单方面备注（最长 30 个字符）。该备注保存在服务端对应关系的记录中，仅你本人与后台管理员可见，好友看不到，也不会收到通知。",
          "好友自己设置的昵称会展示给你；当你没有为对方设置备注时，界面显示对方自己起的昵称。"
        ]
      },
      {
        "h": "三、好友与聊天",
        "p": [
          "单向牵挂：你在本机添加的牵挂对象、称呼、私人便签与提醒偏好仅保存在本机 localStorage，不会上传，对方不会收到任何通知。",
          "双向牵手：一方向另一方发出 12 位邀请口令（48 小时内有效），对方输入并同意后关系建立；双方均可随时解除关系或拉黑对方。",
          "聊天内容：消息正文、发送者、消息类型（普通消息或天气突变关心提示）、发送时间、已撤回标记、已读时间（lastReadAt）以及用于「刚来过」提示的活跃时间（peerActiveAt）会保存在服务端。",
          "发送限制：普通用户每天 30 条、每条最多 140 字；兑换码用户或长期关系不限每日条数。所有用户每分钟最多 10 条（防刷限速）。消息在发送后 2 分钟内可撤回，撤回后正文被清空，仅保留撤回标记。",
          "归档与删除：聊天记录在服务端按月以 gzip 压缩永久归档；解除关系、关系到期、拉黑都不会删除历史。「删除对话」只会清空双方 App 界面上的显示，服务端归档仍然保留。本机仅缓存最近 200 条，用于快速打开与离线阅读。",
          "关系期限：非长期关系默认 90 天未互动即到期，双方有互动时自动顺延；期限天数可由后台调整。",
          "导出：你可以随时在 App 内将自己参与的聊天记录导出为 TXT 文件，仅持有本人会话凭证的一方可导出。"
        ]
      },
      {
        "h": "四、兑换码",
        "p": [
          "你可以在应用内输入兑换码解锁聊天不限量。服务端以兑换码的 SHA-256 哈希作为存储键；核销成功后立即擦除明文码，只保留尾号，并记录套餐类型与核销时间。兑换状态同时保存在本机（localStorage 键 apexon.redeem.v1）。",
          "为防止滥用，兑换失败会在服务端按 IP 记录失败次数；1 小时内失败 10 次，会在用户档案中记录一次风控事件。"
        ]
      },
      {
        "h": "五、意见反馈",
        "p": [
          "你可以通过反馈入口提交文字反馈（最多 1000 字）以及可选的联系方式（最多 120 字，例如邮箱或账号）。提交时会附带设备标识哈希、平台、系统、App 版本、IP 地址与提交时间，仅用于回复你与排查问题。"
        ]
      },
      {
        "h": "六、本地存储",
        "p": [
          "以下数据仅保存在你设备上的 localStorage 中，不会主动上传；清除缓存或卸载应用即被删除：",
          "apexon_device_id（随机设备 ID）、apexon_cities / apexon_last_location / apexon_settings（城市、上次定位、主题、语言、单位等设置）、apexon_bonds（牵手关系与本机缓存）、apexon_bond_msgs（最近 200 条聊天缓存）、apexon_bond_sent（每日发送计数）、apexon_bond_pull（上次拉取时间）、apexon_bond_limits（额度信息）、apexon_bond_dnd（免打扰时段）、apexon_my_nickname（我的昵称）、apexon_people / apexon_people_wx / apexon_person_notes（单向牵挂对象、称呼与便签）、apexon_promises（天气约定与纪念日）、apexon_letters / apexon_day_capsule / apexon_heirloom（纪念内容）、apexon_diary_v1（天气日记）、apexon_daily_history / apexon_city_snapshots（本地历史缓存）、apexon_bp_prefs（蓝图偏好）、apexon_sync_code / apexon_sync_at（可选云同步码与时间）、apexon.redeem.v1（兑换状态）、输入草稿等未发送内容。",
          "若你主动使用「云同步」功能，城市列表、设置、上次定位、牵挂对象与便签、蓝图偏好会上传到服务端，以同步码的 SHA-256 哈希作为存储键，服务端不保存同步码原文；不使用该功能则不会上传。"
        ]
      },
      {
        "h": "七、信息用途",
        "p": [
          "天气查询与展示：处理定位、城市搜索、实时天气、逐小时与多日预报、空气质量、生活指数与天气预警请求。",
          "好友与聊天：建立与维护牵手关系、收发消息、按月归档、同步已读状态与活跃时间，以及展示「刚来过」提示。",
          "防滥用与风控：执行每日 30 条与每分钟 10 条的发送限制、兑换码防刷、异常行为识别，以及设备封禁与 IP 封禁。",
          "服务统计与改进：统计请求量、消息量、新增关系、兑换量、活跃设备等聚合指标，用于容量规划、故障排查与功能改进。",
          "安全与合规：管理操作审计、争议处理以及遵守法律要求。",
          "我们不会将上述信息用于广告投放，也不会出售你的个人信息。"
        ]
      },
      {
        "h": "八、后台管理与权限",
        "p": [
          "管理员通过口令加二次验证（TOTP）登录后台管理界面。后台可查看用户档案（昵称、设备哈希、平台、系统、版本、首次与最近访问时间、请求与发消息计数、用量、风险分、管理员备注）、IP 地址与历史、兑换状态与尾号、好友关系与双方各自设置的备注，以及聊天归档内容。",
          "管理员权限仅用于运营、安全与合规：处理用户问题、风控核查、响应你的请求或满足法律要求。所有管理操作（包括查看敏感的聊天归档）都会写入审计日志，记录操作类型、操作者、对象与时间，并按数据保留期自动清理。管理接口仅对后台开放，普通用户端不提供管理入口，用户无法绕过上述权限与审计。"
        ]
      },
      {
        "h": "九、风控与封禁",
        "p": [
          "为保障服务可用性，异常行为（例如高频请求、批量建立关系、刷消息、暴力尝试兑换码、绕过限速等）可能触发风控措施：临时禁言、禁止建立新关系、设备封禁（更换 IP 后仍然生效）或 IP / IP 段封禁。",
          "风控事件与风险分会记录在用户档案中。若你认为被误判，可通过 App 内「设置 → 隐私与反馈」或邮箱 support@apexon.qzz.io 联系我们申诉。"
        ]
      },
      {
        "h": "十、数据保留期",
        "p": [
          "聊天归档：按月分片永久保留；不因关系解除、到期或拉黑而删除，除法律要求或你申请删除外。",
          "用户档案与活跃记录（含最近 5 个历史 IP、最近 14 天活跃日期）、每日统计、审计日志、意见反馈等运营数据按数据保留期清理；默认保留期为 90 天（用于部分运营数据），该参数由站点策略配置，可在后台调整。",
          "活跃 IP 计数采用 24 小时滚动过期。超过保留期的数据会被自动清理；聊天归档按本节第一段规则处理。"
        ]
      },
      {
        "h": "十一、第三方服务",
        "p": [
          "QWeather（和风天气）：提供天气、空气质量与预警数据；请求经服务端代理转发，App 包内不含密钥。",
          "Supabase：在适用时提供 Edge Function 代理与请求配额管理，转发天气与地理编码请求。",
          "Cloudflare：提供 Workers / KV 托管、请求转发、IP 归属地识别与网络加速。",
          "Lemon Squeezy：仅在你自愿打赏时作为收银台使用；我们不接触也不保存你的银行卡号，支付信息由 Lemon Squeezy 处理。",
          "上述第三方按其各自的隐私政策处理数据；我们仅向其传输提供服务所必需的最小字段（如查询坐标、城市关键字或请求标识），不会把你的聊天内容、昵称或备注提供给这些第三方。"
        ]
      },
      {
        "h": "十二、数据安全",
        "p": [
          "传输安全：App 与服务器之间的通信全程使用 HTTPS 加密。",
          "标识与权限：原始设备 ID 不上传，服务端仅保存其 SHA-256 哈希；管理后台使用口令加 TOTP 双因素登录；管理员按最小权限原则授予权限，所有管理操作写入审计日志。",
          "我们会采取合理的技术与管理措施保护数据安全，但任何系统都无法保证绝对安全；如发生安全事件，我们会按法律要求及时告知并采取补救措施。"
        ]
      },
      {
        "h": "十三、未成年人保护",
        "p": [
          "打赏仅限成年人。未成年人应在监护人的同意和指导下使用本服务，不得进行打赏；若未成年人未经监护人同意进行了打赏，监护人可联系我们申请全额退回。",
          "若我们发现在未经监护人同意的情况下收集了未成年人的个人信息，会在核实后尽快删除。"
        ]
      },
      {
        "h": "十四、你的权利",
        "p": [
          "查询与更正：可通过 App 内「设置 → 隐私与反馈」或邮件联系我们，查询或更正昵称、备注等信息。",
          "导出：可在 App 内将自己的聊天记录导出为 TXT 文件，也可导出本机备份；聊天记录仅本人持有的会话凭证可导出。",
          "删除：可随时解除牵手关系、删除对话（仅清空双方界面显示），或申请删除个人档案。",
          "撤回同意：可停止使用并清除本机数据（包括清除缓存或卸载应用）；撤回不影响撤回前基于你的同意已进行的处理。",
          "上述请求可通过 App 内「设置 → 隐私与反馈」或邮件 support@apexon.qzz.io 提出，我们收到后尽快处理，通常 15 个工作日内完成。"
        ]
      },
      {
        "h": "十五、联系我们与数据删除申请",
        "p": [
          "如对本政策有疑问，或需要查询、更正、导出、删除个人数据，可通过 App 内「设置 → 隐私与反馈」提交，或发送邮件至 support@apexon.qzz.io。",
          "申请删除个人档案时，请注明与设备标识相关的信息以便核实；我们收到后尽快处理，通常 15 个工作日内完成。",
          "如对处理结果有异议，可通过同一渠道再次联系我们。"
        ]
      },
      {
        "h": "十六、政策更新与生效日期",
        "p": [
          "本政策版本为 2.10.0，更新日期与生效日期为 2026-12-27。",
          "若政策发生重大变更，我们会在应用内公告或弹窗提示，并在你继续使用前重新征求同意；继续使用即表示接受更新后的政策。"
        ]
      }
    ]
  },
  "zh-TW": {
    "title": "隱私權政策",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "一、我們蒐集的資訊",
        "p": [
          "使用 APEXON 天氣時，以下資訊會被蒐集並用於提供服務：裝置識別碼、IP 位址與歷史 IP、平台與系統資訊、App 版本、使用行為計數，以及你在授權後提供的目前城市與定位。",
          "裝置識別碼：應用程式首次執行時隨機產生一組裝置 ID（儲存在本機 localStorage 的 apexon_device_id 中）。伺服器對它做 SHA-256 雜湊後得到 devHash，作為使用者檔案的鍵；我們不以原始裝置號作為檔案識別。",
          "IP 位址：每次請求都會記錄來源 IP，並在使用者檔案中保留最近 5 筆歷史 IP，以及 Cloudflare 提供的國家、地區、城市與電信業者歸屬地。另有 24 小時滾動過期的活躍 IP 計數。",
          "裝置與版本：平台（android / ios / windows / web）、作業系統版本、App 版本號、User-Agent（截斷至 120 字元）以及可選的裝置型號。",
          "使用行為：請求次數、各類操作次數、累計傳送訊息數、每日傳送計數、最近 14 天的活躍日期、風控事件與風險分數，以及管理員在後台為使用者檔案填寫的管理員備註。",
          "位置與城市：只有在系統或瀏覽器授權定位後才取得經緯度，用於查詢當地天氣；拒絕授權時可手動搜尋城市。無法定位時，會使用 IP 歸屬地估算到城市級位置。你選擇的城市、上次定位與單向牽掛對象儲存在本機；建立雙向牽手時，城市名稱與經緯度會提交到伺服器，用於向對方顯示你所在城市的天氣。"
        ]
      },
      {
        "h": "二、帳號與暱稱",
        "p": [
          "本服務沒有傳統帳號體系，不要求手機號碼、電子郵件或密碼。你可以為自己設定暱稱（最長 12 個字元），讓好友在牽手關係中辨識你。",
          "你可以為好友設定單方面備註（最長 30 個字元）。該備註儲存在伺服器對應關係的紀錄中，僅你本人與後台管理員可見，好友看不到，也不會收到通知。",
          "好友自己設定的暱稱會顯示給你；當你沒有為對方設定備註時，介面顯示對方自己取的暱稱。"
        ]
      },
      {
        "h": "三、好友與聊天",
        "p": [
          "單向牽掛：你在本機新增的牽掛對象、稱呼、私人便箋與提醒偏好僅儲存在本機 localStorage，不會上傳，對方不會收到任何通知。",
          "雙向牽手：一方向另一方發出 12 碼邀請口令（48 小時內有效），對方輸入並同意後關係建立；雙方均可隨時解除關係或封鎖對方。",
          "聊天內容：訊息內文、傳送者、訊息類型（一般訊息或天氣驟變關心提示）、傳送時間、已撤回標記、已讀時間（lastReadAt）以及用於「剛來過」提示的活躍時間（peerActiveAt）會儲存在伺服器。",
          "傳送限制：一般使用者每天 30 則、每則最多 140 字；兌換碼使用者或長期關係不限每日則數。所有使用者每分鐘最多 10 則（防濫用限速）。訊息在傳送後 2 分鐘內可撤回，撤回後內文被清空，僅保留撤回標記。",
          "封存與刪除：聊天紀錄在伺服器按月以 gzip 壓縮永久封存；解除關係、關係到期、封鎖都不會刪除歷史。「刪除對話」只會清空雙方 App 介面上的顯示，伺服器封存仍然保留。本機僅快取最近 200 則，用於快速開啟與離線閱讀。",
          "關係期限：非長期關係預設 90 天未互動即到期，雙方有互動時自動順延；期限天數可由後台調整。",
          "匯出：你可以隨時在 App 內將自己參與的聊天紀錄匯出為 TXT 檔案，僅持有本人工作階段憑證的一方可匯出。"
        ]
      },
      {
        "h": "四、兌換碼",
        "p": [
          "你可以在應用程式內輸入兌換碼解鎖聊天不限量。伺服器以兌換碼的 SHA-256 雜湊作為儲存鍵；核銷成功後立即擦除明文碼，只保留尾碼，並記錄方案類型與核銷時間。兌換狀態同時儲存在本機（localStorage 鍵 apexon.redeem.v1）。",
          "為防止濫用，兌換失敗會在伺服器按 IP 記錄失敗次數；1 小時內失敗 10 次，會在使用者檔案中記錄一次風控事件。"
        ]
      },
      {
        "h": "五、意見回饋",
        "p": [
          "你可以透過回饋入口提交文字回饋（最多 1000 字）以及可選的聯絡方式（最多 120 字，例如電子郵件或帳號）。提交時會附帶裝置識別碼雜湊、平台、系統、App 版本、IP 位址與提交時間，僅用於回覆你與排查問題。"
        ]
      },
      {
        "h": "六、本機儲存",
        "p": [
          "以下資料僅儲存在你裝置上的 localStorage 中，不會主動上傳；清除快取或解除安裝應用程式即被刪除：",
          "apexon_device_id（隨機裝置 ID）、apexon_cities / apexon_last_location / apexon_settings（城市、上次定位、主題、語言、單位等設定）、apexon_bonds（牽手關係與本機快取）、apexon_bond_msgs（最近 200 則聊天快取）、apexon_bond_sent（每日傳送計數）、apexon_bond_pull（上次拉取時間）、apexon_bond_limits（額度資訊）、apexon_bond_dnd（免打擾時段）、apexon_my_nickname（我的暱稱）、apexon_people / apexon_people_wx / apexon_person_notes（單向牽掛對象、稱呼與便箋）、apexon_promises（天氣約定與紀念日）、apexon_letters / apexon_day_capsule / apexon_heirloom（紀念內容）、apexon_diary_v1（天氣日記）、apexon_daily_history / apexon_city_snapshots（本機歷史快取）、apexon_bp_prefs（藍圖偏好）、apexon_sync_code / apexon_sync_at（可選雲端同步碼與時間）、apexon.redeem.v1（兌換狀態）、輸入草稿等未傳送內容。",
          "若你主動使用「雲端同步」功能，城市清單、設定、上次定位、牽掛對象與便箋、藍圖偏好會上傳到伺服器，以同步碼的 SHA-256 雜湊作為儲存鍵，伺服器不儲存同步碼原文；不使用該功能則不會上傳。"
        ]
      },
      {
        "h": "七、資訊用途",
        "p": [
          "天氣查詢與顯示：處理定位、城市搜尋、即時天氣、逐小時與多日預報、空氣品質、生活指數與天氣警報請求。",
          "好友與聊天：建立與維護牽手關係、收發訊息、按月封存、同步已讀狀態與活躍時間，以及顯示「剛來過」提示。",
          "防濫用與風控：執行每日 30 則與每分鐘 10 則的傳送限制、兌換碼防刷、異常行為識別，以及裝置封鎖與 IP 封鎖。",
          "服務統計與改進：統計請求量、訊息量、新增關係、兌換量、活躍裝置等彙總指標，用於容量規劃、故障排查與功能改進。",
          "安全與合規：管理操作稽核、爭議處理以及遵守法律要求。",
          "我們不會將上述資訊用於廣告投放，也不會出售你的個人資訊。"
        ]
      },
      {
        "h": "八、後台管理與權限",
        "p": [
          "管理員透過口令加上二次驗證（TOTP）登入後台管理介面。後台可查看使用者檔案（暱稱、裝置雜湊、平台、系統、版本、首次與最近造訪時間、請求與傳訊計數、用量、風險分數、管理員備註）、IP 位址與歷史、兌換狀態與尾碼、好友關係與雙方各自設定的備註，以及聊天封存內容。",
          "管理員權限僅用於營運、安全與合規：處理使用者問題、風控核查、回應你的請求或符合法律要求。所有管理操作（包括查看敏感的聊天封存）都會寫入稽核日誌，記錄操作類型、操作者、對象與時間，並按資料保留期自動清理。管理介面僅對後台開放，一般使用者端不提供管理入口，使用者無法繞過上述權限與稽核。"
        ]
      },
      {
        "h": "九、風控與封鎖",
        "p": [
          "為保障服務可用性，異常行為（例如高頻請求、批量建立關係、大量傳訊、暴力嘗試兌換碼、繞過限速等）可能觸發風控措施：暫時禁言、禁止建立新關係、裝置封鎖（更換 IP 後仍然生效）或 IP / IP 網段封鎖。",
          "風控事件與風險分數會記錄在使用者檔案中。若你認為被誤判，可透過 App 內「設定 → 隱私與回饋」或電子郵件 support@apexon.qzz.io 聯絡我們申訴。"
        ]
      },
      {
        "h": "十、資料保留期",
        "p": [
          "聊天封存：按月分片永久保留；不因關係解除、到期或封鎖而刪除，法律要求或你申請刪除者除外。",
          "使用者檔案與活躍紀錄（含最近 5 筆歷史 IP、最近 14 天活躍日期）、每日統計、稽核日誌、意見回饋等營運資料按資料保留期清理；預設保留期為 90 天（用於部分營運資料），該參數由站點策略設定，可在後台調整。",
          "活躍 IP 計數採 24 小時滾動過期。超過保留期的資料會被自動清理；聊天封存依本節第一段規則處理。"
        ]
      },
      {
        "h": "十一、第三方服務",
        "p": [
          "QWeather（和風天氣）：提供天氣、空氣品質與警報資料；請求經伺服器代理轉發，App 套件內不含金鑰。",
          "Supabase：在適用時提供 Edge Function 代理與請求配額管理，轉發天氣與地理編碼請求。",
          "Cloudflare：提供 Workers / KV 託管、請求轉發、IP 歸屬地識別與網路加速。",
          "Lemon Squeezy：僅在你自願打賞時作為收銀台使用；我們不接觸也不保存你的銀行卡號，付款資訊由 Lemon Squeezy 處理。",
          "上述第三方按其各自的隱私權政策處理資料；我們僅向其傳輸提供服務所必需的最小欄位（如查詢座標、城市關鍵字或請求識別），不會把你的聊天內容、暱稱或備註提供給這些第三方。"
        ]
      },
      {
        "h": "十二、資料安全",
        "p": [
          "傳輸安全：App 與伺服器之間的通訊全程使用 HTTPS 加密。",
          "識別與權限：原始裝置 ID 不上傳，伺服器僅保存其 SHA-256 雜湊；管理後台使用口令加 TOTP 雙因素登入；管理員依最小權限原則授予權限，所有管理操作寫入稽核日誌。",
          "我們會採取合理的技術與管理措施保護資料安全，但任何系統都無法保證絕對安全；如發生安全事件，我們會依法律要求及時告知並採取補救措施。"
        ]
      },
      {
        "h": "十三、未成年人保護",
        "p": [
          "打賞僅限成年人。未成年人應在法定代理人的同意和指導下使用本服務，不得進行打賞；若未成年人未經法定代理人同意進行了打賞，法定代理人可聯絡我們申請全額退回。",
          "若我們發現在未經法定代理人同意的情況下蒐集了未成年人的個人資訊，會在核實後儘快刪除。"
        ]
      },
      {
        "h": "十四、你的權利",
        "p": [
          "查詢與更正：可透過 App 內「設定 → 隱私與回饋」或電子郵件聯絡我們，查詢或更正暱稱、備註等資訊。",
          "匯出：可在 App 內將自己的聊天紀錄匯出為 TXT 檔案，也可匯出本機備份；聊天紀錄僅本人持有之工作階段憑證可匯出。",
          "刪除：可隨時解除牽手關係、刪除對話（僅清空雙方介面顯示），或申請刪除個人檔案。",
          "撤回同意：可停止使用並清除本機資料（包括清除快取或解除安裝應用程式）；撤回不影響撤回前基於你的同意已進行的處理。",
          "上述請求可透過 App 內「設定 → 隱私與回饋」或電子郵件 support@apexon.qzz.io 提出，我們收到後儘快處理，通常 15 個工作天內完成。"
        ]
      },
      {
        "h": "十五、聯絡我們與資料刪除申請",
        "p": [
          "如對本政策有疑問，或需要查詢、更正、匯出、刪除個人資料，可透過 App 內「設定 → 隱私與回饋」提交，或寄送電子郵件至 support@apexon.qzz.io。",
          "申請刪除個人檔案時，請註明與裝置識別相關的資訊以便核實；我們收到後儘快處理，通常 15 個工作天內完成。",
          "如對處理結果有異議，可透過同一管道再次聯絡我們。"
        ]
      },
      {
        "h": "十六、政策更新與生效日期",
        "p": [
          "本政策版本為 2.10.0，更新日期與生效日期為 2026-12-27。",
          "若政策發生重大變更，我們會在應用程式內公告或彈窗提示，並在你繼續使用前重新徵求同意；繼續使用即表示接受更新後的政策。"
        ]
      }
    ]
  },
  "en": {
    "title": "Privacy Policy",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Information We Collect",
        "p": [
          "When you use APEXON Weather, the following information is collected to provide the service: a device identifier, IP addresses and IP history, platform and system information, app version, usage counters, and the current city or location you provide after granting permission.",
          "Device identifier: on first launch the app randomly generates a device ID (stored locally in localStorage under apexon_device_id). The server hashes it with SHA-256 to produce a devHash, which is used as the key of the user profile. We do not use the raw device ID as the profile identifier.",
          "IP address: the source IP of every request is recorded. A user profile keeps up to five recent IPs together with the country, region, city and network operator derived from Cloudflare request data. Active IP counters expire on a rolling 24-hour basis.",
          "Device and version: platform (android / ios / windows / web), OS version, app version, User-Agent (truncated to 120 characters) and, optionally, device model.",
          "Usage behaviour: number of requests, counts per action, total messages sent, daily send counter, active dates over the last 14 days, risk events and a risk score, as well as admin notes recorded in the user profile by administrators.",
          "Location and city: latitude and longitude are obtained only after you grant location permission in the system or browser, and are used to query local weather. If you decline, you can search for a city manually. When positioning is unavailable, the IP-based region is used to estimate a city-level location. Your selected cities, last location and one-way care entries stay on this device; when you create a two-way bond, the city name and coordinates are submitted to the server so that the weather of your city can be shown to your friend."
        ]
      },
      {
        "h": "2. Account and Nicknames",
        "p": [
          "There is no traditional account system: no phone number, email address or password is required. You may set a nickname for yourself (up to 12 characters) so that a friend can recognise you within a bond.",
          "You may set a one-sided remark for a friend (up to 30 characters). The remark is stored in the server-side record of that bond and is visible only to you and to backend administrators. Your friend cannot see it and is not notified.",
          "A nickname that your friend sets for themselves is shown to you. If you have not set a remark for that friend, the interface displays their own nickname."
        ]
      },
      {
        "h": "3. Friends and Chat",
        "p": [
          "One-way care: the people you add on this device, their labels, private notes and alert preferences are stored only in local localStorage. They are not uploaded, and the other person receives no notification.",
          "Two-way bond: one side generates a 12-character invite code (valid for 48 hours); the relationship is created after the other side enters the code and approves. Either side can end the relationship or block the other at any time.",
          "Chat content: message text, sender, message type (normal message or weather-change care alert), send time, recall flag, read time (lastReadAt) and the activity time used for the “just visited” hint (peerActiveAt) are stored on the server.",
          "Sending limits: regular users can send 30 messages per day, up to 140 characters each; users who redeemed a code or are in a long-term relationship have no daily message cap. All users are limited to 10 messages per minute as anti-abuse rate limiting. A message can be recalled within 2 minutes of sending; after recall the text is erased and only the recall flag remains.",
          "Archive and deletion: chat history is archived permanently on the server in monthly gzip-compressed shards. Ending a relationship, expiry or blocking does not delete history. “Delete conversation” only clears what is displayed in both apps’ interfaces; the server archive is kept. This device caches only the latest 200 messages for fast opening and offline reading.",
          "Bond lifetime: a non-permanent bond expires by default after 90 days without interaction and is extended automatically when either side interacts; the number of days can be adjusted in the admin console.",
          "Export: you can export the chat history you participated in as a TXT file in the app at any time; only the party holding their own session credential can export it."
        ]
      },
      {
        "h": "4. Redemption Codes",
        "p": [
          "You can enter a redemption code in the app to unlock unlimited messaging. The server uses the SHA-256 hash of the code as the storage key; after successful redemption the plaintext code is erased immediately and only its last characters are kept, together with the plan type and redemption time. The redemption state is also stored on this device (localStorage key apexon.redeem.v1).",
          "To prevent abuse, failed redemption attempts are counted per IP on the server; 10 failures within one hour record one risk event on the user profile."
        ]
      },
      {
        "h": "5. Feedback",
        "p": [
          "You can submit text feedback (up to 1000 characters) through the feedback entry, with an optional contact detail (up to 120 characters, such as an email address or account). The submission includes the device hash, platform, system, app version, IP address and submission time, and is used only to reply to you and investigate issues."
        ]
      },
      {
        "h": "6. Local Storage",
        "p": [
          "The following data is stored only in localStorage on your device and is not actively uploaded. Clearing the cache or uninstalling the app deletes it:",
          "apexon_device_id (random device ID), apexon_cities / apexon_last_location / apexon_settings (cities, last location, theme, language, units and other settings), apexon_bonds (bond records and local cache), apexon_bond_msgs (cache of the latest 200 messages), apexon_bond_sent (daily send counter), apexon_bond_pull (last pull time), apexon_bond_limits (quota information), apexon_bond_dnd (quiet hours), apexon_my_nickname (my nickname), apexon_people / apexon_people_wx / apexon_person_notes (one-way care entries, labels and notes), apexon_promises (weather promises and anniversaries), apexon_letters / apexon_day_capsule / apexon_heirloom (keepsake content), apexon_diary_v1 (weather diary), apexon_daily_history / apexon_city_snapshots (local history cache), apexon_bp_prefs (blueprint preferences), apexon_sync_code / apexon_sync_at (optional cloud sync code and time), apexon.redeem.v1 (redemption state), and unsent content such as input drafts.",
          "If you actively use the “Cloud Sync” feature, your city list, settings, last location, care entries and notes, and blueprint preferences are uploaded to the server and stored under the SHA-256 hash of your sync code; the server does not keep the plaintext sync code. If you do not use this feature, nothing is uploaded."
        ]
      },
      {
        "h": "7. How We Use Information",
        "p": [
          "Weather queries and display: handling location, city search, real-time weather, hourly and multi-day forecasts, air quality, lifestyle indices and weather warning requests.",
          "Friends and chat: creating and maintaining bonds, sending and receiving messages, monthly archiving, syncing read status and activity time, and showing the “just visited” hint.",
          "Anti-abuse and risk control: enforcing the 30-per-day and 10-per-minute sending limits, redemption anti-brute-force, abnormal behaviour detection, device bans and IP bans.",
          "Service statistics and improvement: aggregated metrics such as request volume, message volume, new bonds, redemptions and active devices, used for capacity planning, troubleshooting and feature improvement.",
          "Security and compliance: admin audit, dispute handling and compliance with legal requirements.",
          "We do not use this information for advertising and we do not sell your personal information."
        ]
      },
      {
        "h": "8. Admin Access and Permissions",
        "p": [
          "Administrators sign in to the backend console with a passphrase plus a second factor (TOTP). The console can display user profiles (nickname, device hash, platform, system, version, first and last seen time, request and message counters, usage, risk score, admin notes), IP addresses and IP history, redemption status and tail, friend relationships and the remarks each side has set, and chat archive content.",
          "Administrator access is used only for operations, security and compliance: handling user issues, investigating abuse, responding to your requests or meeting legal requirements. Every administrative action, including viewing sensitive chat archives, is written to an audit log that records the action type, actor, target and time, and is deleted automatically according to the data retention period. Administrative interfaces are available only in the backend console; the user-facing app provides no admin entry point, so users cannot bypass these permissions and audit records."
        ]
      },
      {
        "h": "9. Risk Control and Bans",
        "p": [
          "To keep the service available, abnormal behaviour (such as high-frequency requests, mass bond creation, message flooding, brute-force redemption attempts or bypassing rate limits) may trigger risk measures: temporary mute, a ban on creating new bonds, a device ban (which remains in effect after changing IP) or an IP / IP-range ban.",
          "Risk events and the risk score are recorded in the user profile. If you believe you were flagged by mistake, contact us through “Settings → Privacy & Feedback” in the app or at support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Data Retention",
        "p": [
          "Chat archive: kept permanently in monthly shards; not deleted when a relationship ends, expires or is blocked, unless required by law or deleted at your request.",
          "Operational data such as user profiles and activity records (including up to five recent IPs and active dates over the last 14 days), daily statistics, audit logs and feedback is cleaned up according to the data retention period. The default retention period is 90 days for some operational data; this parameter is configured by site policy and can be adjusted in the admin console.",
          "Active IP counters expire on a rolling 24-hour basis. Data beyond the retention period is deleted automatically; the chat archive follows the rule in the first paragraph of this section."
        ]
      },
      {
        "h": "11. Third-Party Services",
        "p": [
          "QWeather: provides weather, air quality and warning data; requests are forwarded by our server-side proxy and the app package contains no API key.",
          "Supabase: provides the Edge Function proxy and request quota management that forward weather and geocoding requests, where applicable.",
          "Cloudflare: Workers / KV hosting, request forwarding, IP geolocation and network acceleration.",
          "Lemon Squeezy: used only as the checkout counter when you voluntarily tip; we do not access or store your card number, and payment information is handled by Lemon Squeezy.",
          "Each third party processes data under its own privacy policy. We transmit only the minimum fields necessary to provide the service (such as query coordinates, city keywords or request identifiers), and we do not provide your chat content, nickname or remarks to any of these third parties."
        ]
      },
      {
        "h": "12. Data Security",
        "p": [
          "Transport security: all communication between the app and the server is encrypted with HTTPS.",
          "Identifiers and permissions: the raw device ID is never uploaded; the server stores only its SHA-256 hash. The admin console uses a passphrase plus TOTP two-factor sign-in. Administrator permissions follow the principle of least privilege, and every administrative action is written to an audit log.",
          "We apply reasonable technical and organisational measures to protect data, but no system can guarantee absolute security. If a security incident occurs, we will notify affected users and take remedial measures as required by law."
        ]
      },
      {
        "h": "13. Minors",
        "p": [
          "Tipping is for adults only. Minors should use this service with the consent and guidance of a parent or guardian and must not tip. If a minor tips without guardian consent, the guardian may contact us to request a full refund.",
          "If we learn that personal information of a minor was collected without guardian consent, we will delete it as soon as possible after verification."
        ]
      },
      {
        "h": "14. Your Rights",
        "p": [
          "Access and correction: contact us through “Settings → Privacy & Feedback” in the app or by email to access or correct your nickname, remarks and similar information.",
          "Export: export your own chat history as a TXT file in the app, or export a local backup; chat history can be exported only by the party holding their own session credential.",
          "Deletion: end a bond at any time, delete a conversation (clears the display in both interfaces only), or request deletion of your personal profile.",
          "Withdraw consent: stop using the service and clear local data (including clearing the cache or uninstalling the app); withdrawal does not affect processing carried out before withdrawal on the basis of your consent.",
          "These requests can be made through “Settings → Privacy & Feedback” in the app or at support@apexon.qzz.io. We handle them as soon as possible after receipt, usually within 15 business days."
        ]
      },
      {
        "h": "15. Contact and Deletion Requests",
        "p": [
          "If you have questions about this policy or need to access, correct, export or delete personal data, submit a request through “Settings → Privacy & Feedback” in the app or email support@apexon.qzz.io.",
          "When requesting deletion of your personal profile, please include information related to your device identifier for verification. We handle requests as soon as possible after receipt, usually within 15 business days.",
          "If you disagree with the outcome, you may contact us again through the same channel."
        ]
      },
      {
        "h": "16. Policy Updates and Effective Date",
        "p": [
          "This policy is version 2.10.0, updated and effective on 2026-12-27.",
          "If the policy changes materially, we will announce it in the app or show a notice and ask for your consent again before you continue using the service. Continued use means you accept the updated policy."
        ]
      }
    ]
  },
  "ja": {
    "title": "プライバシーポリシー",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. 収集する情報",
        "p": [
          "APEXON 天気をご利用いただくと、サービスの提供のために次の情報を収集します。端末識別子、IP アドレスと履歴 IP、プラットフォームと OS の情報、アプリのバージョン、利用行動のカウント、および許可をいただいた場合に提供される現在の都市と位置情報です。",
          "端末識別子：アプリは初回起動時に端末 ID をランダムに生成します（端末の localStorage の apexon_device_id に保存）。サーバー側で SHA-256 ハッシュを計算して devHash とし、ユーザープロフィールのキーとして使用します。元の端末 ID をプロフィールの識別子として使用することはありません。",
          "IP アドレス：リクエストのたびに送信元 IP を記録し、ユーザープロフィールには直近 5 件の履歴 IP と、Cloudflare が提供する国・地域・都市・通信事業者の情報を保存します。また、24 時間で期限切れになるアクティブ IP のカウントがあります。",
          "端末とバージョン：プラットフォーム（android / ios / windows / web）、OS のバージョン、アプリのバージョン番号、User-Agent（120 文字まで切り詰め）、および任意で端末モデル。",
          "利用行動：リクエスト回数、操作ごとの回数、累計メッセージ送信数、1 日の送信数、直近 14 日間のアクティブ日、リスク管理イベントとリスクスコア、および管理者がユーザープロフィールに記録する管理者メモ。",
          "位置と都市：位置情報の許可をシステムまたはブラウザでいただいた場合にのみ緯度・経度を取得し、現地の天気の検索に使用します。許可しない場合は都市を手動で検索できます。位置情報を取得できない場合は、IP に基づく地域から都市レベルで推定します。選択した都市、前回の位置情報、片思いの気がかり対象は端末内に保存されます。双方向のつながりを作成すると、都市名と緯度・経度がサーバーに送信され、相手にあなたの都市の天気を表示するために使用されます。"
        ]
      },
      {
        "h": "2. アカウントとニックネーム",
        "p": [
          "本サービスには従来のアカウント制度がなく、電話番号、メールアドレス、パスワードは不要です。つながりの中で相手があなたを識別できるよう、ご自身のニックネーム（最大 12 文字）を設定できます。",
          "相手に一方的なメモ（最大 30 文字）を設定できます。このメモはサーバー側の該当するつながりの記録に保存され、ご本人と管理者だけが閲覧できます。相手には表示されず、通知も送られません。",
          "相手が自分で設定したニックネームはあなたに表示されます。相手にメモを設定していない場合、画面には相手自身のニックネームが表示されます。"
        ]
      },
      {
        "h": "3. つながりとチャット",
        "p": [
          "片思いの気がかり：端末に追加した気がかり対象、呼び方、個人的なメモ、通知の好みは端末の localStorage にのみ保存され、アップロードされません。相手に通知が届くこともありません。",
          "双方向のつながり：一方が 12 文字の招待コード（48 時間有効）を発行し、相手が入力して承認すると関係が成立します。どちらからでもいつでも関係を解除したり相手をブロックしたりできます。",
          "チャット内容：メッセージの本文、送信者、メッセージの種類（通常メッセージまたは天気急変のお知らせ）、送信時刻、撤回フラグ、既読時刻（lastReadAt）、および「さっき来た」表示に使うアクティブ時刻（peerActiveAt）がサーバーに保存されます。",
          "送信制限：通常ユーザーは 1 日 30 件、1 件あたり最大 140 文字です。交換コードを使用したユーザーまたは長期のつながりは 1 日の件数制限がありません。すべてのユーザーは 1 分間に最大 10 件までです（不正防止のレート制限）。メッセージは送信後 2 分以内に撤回でき、撤回後は本文が消去され撤回フラグのみが残ります。",
          "アーカイブと削除：チャット履歴はサーバー側で月ごとに gzip 圧縮され、永久にアーカイブされます。関係の解除、期限切れ、ブロックによって履歴が削除されることはありません。「会話を削除」は双方のアプリ画面の表示を消去するだけで、サーバーのアーカイブは保持されます。端末には最新 200 件のみをキャッシュし、素早い表示とオフライン閲覧に使用します。",
          "関係の期間：長期でないつながりは、デフォルトで 90 日間やり取りがないと期限切れになり、どちらかがやり取りすると自動的に延長されます。日数は管理画面で変更できます。",
          "エクスポート：自分が参加したチャット履歴は、アプリ内でいつでも TXT ファイルとしてエクスポートできます。エクスポートできるのは本人のセッション資格情報を持つ当事者のみです。"
        ]
      },
      {
        "h": "4. 交換コード",
        "p": [
          "アプリ内で交換コードを入力すると、チャットの件数制限を解除できます。サーバーは交換コードの SHA-256 ハッシュを保存キーとして使用し、引き換えが成功すると直ちに平文コードを消去して末尾の数文字のみを保持し、プランの種類と引き換え時刻を記録します。引き換え状態は端末内（localStorage キー apexon.redeem.v1）にも保存されます。",
          "不正利用を防ぐため、引き換えの失敗回数はサーバー側で IP ごとに記録されます。1 時間以内に 10 回失敗すると、ユーザープロフィールにリスク管理イベントが 1 件記録されます。"
        ]
      },
      {
        "h": "5. ご意見・フィードバック",
        "p": [
          "フィードバック入口から、テキストのご意見（最大 1000 文字）と任意の連絡先（最大 120 文字、メールアドレスやアカウントなど）を送信できます。送信時には端末識別子のハッシュ、プラットフォーム、OS、アプリのバージョン、IP アドレス、送信時刻が付加され、返信と問題の調査にのみ使用されます。"
        ]
      },
      {
        "h": "6. ローカルストレージ",
        "p": [
          "以下のデータはお使いの端末の localStorage にのみ保存され、自動的にアップロードされることはありません。キャッシュを消去するかアプリをアンインストールすると削除されます：",
          "apexon_device_id（ランダムな端末 ID）、apexon_cities / apexon_last_location / apexon_settings（都市、前回の位置情報、テーマ、言語、単位などの設定）、apexon_bonds（つながりの関係とローカルキャッシュ）、apexon_bond_msgs（最新 200 件のチャットキャッシュ）、apexon_bond_sent（1 日の送信数）、apexon_bond_pull（前回の取得時刻）、apexon_bond_limits（上限情報）、apexon_bond_dnd（おやすみ時間帯）、apexon_my_nickname（自分のニックネーム）、apexon_people / apexon_people_wx / apexon_person_notes（片思いの気がかり対象、呼び方、メモ）、apexon_promises（天気の約束と記念日）、apexon_letters / apexon_day_capsule / apexon_heirloom（記念コンテンツ）、apexon_diary_v1（天気ダイアリー）、apexon_daily_history / apexon_city_snapshots（ローカル履歴キャッシュ）、apexon_bp_prefs（ブループリント設定）、apexon_sync_code / apexon_sync_at（任意のクラウド同期コードと時刻）、apexon.redeem.v1（交換状態）、入力中の下書きなど未送信の内容。",
          "「クラウド同期」機能を自ら使用した場合、都市リスト、設定、前回の位置情報、気がかり対象とメモ、ブループリントの設定がサーバーにアップロードされ、同期コードの SHA-256 ハッシュを保存キーとして保存されます。サーバーは同期コードの原文を保存しません。この機能を使用しない場合、アップロードは行われません。"
        ]
      },
      {
        "h": "7. 情報の利用目的",
        "p": [
          "天気の検索と表示：位置情報、都市検索、現在の天気、時間ごと・複数日の予報、空気質、生活指数、天気警報のリクエストを処理します。",
          "つながりとチャット：つながりの作成と維持、メッセージの送受信、月ごとのアーカイブ、既読状態とアクティブ時刻の同期、「さっき来た」表示。",
          "不正防止とリスク管理：1 日 30 件・1 分 10 件の送信制限、交換コードの不正防止、異常行動の検出、端末のブロックと IP のブロック。",
          "サービス統計と改善：リクエスト数、メッセージ数、新規のつながり、引き換え数、アクティブ端末などの集計指標を、容量計画、障害調査、機能改善に使用します。",
          "安全とコンプライアンス：管理操作の監査、紛争処理、法令上の要求への対応。",
          "上記の情報を広告配信に使用することはなく、個人情報を販売することもありません。"
        ]
      },
      {
        "h": "8. 管理画面と権限",
        "p": [
          "管理者はパスフレーズと二要素認証（TOTP）で管理画面にログインします。管理画面では、ユーザープロフィール（ニックネーム、端末ハッシュ、プラットフォーム、OS、バージョン、初回・最終アクセス時刻、リクエスト数と送信数、利用量、リスクスコア、管理者メモ）、IP アドレスと履歴、交換状態と末尾、友だち関係と双方が設定したメモ、チャットアーカイブの内容を確認できます。",
          "管理者権限は運用、安全、コンプライアンスの目的にのみ使用します。具体的には、ユーザーの問題対応、不正の調査、あなたの依頼への対応、法令上の要求への対応です。すべての管理操作（機密性の高いチャットアーカイブの閲覧を含む）は監査ログに記録され、操作の種類、実行者、対象、時刻が保存され、データ保持期間に従って自動的に削除されます。管理用インターフェースは管理画面にのみ存在し、一般ユーザー向けアプリには管理用の入口がないため、ユーザーがこれらの権限や監査を回避することはできません。"
        ]
      },
      {
        "h": "9. リスク管理と利用制限",
        "p": [
          "サービスの可用性を守るため、異常な行動（高頻度のリクエスト、大量のつながり作成、メッセージの連投、交換コードの総当たり、レート制限の回避など）が確認された場合、一時的な発言制限、新しいつながりの作成禁止、端末のブロック（IP を変更しても有効）、IP または IP 範囲のブロックなどの措置が取られることがあります。",
          "リスク管理イベントとリスクスコアはユーザープロフィールに記録されます。誤って判定されたと思われる場合は、アプリ内の「設定 → プライバシーとフィードバック」またはメール support@apexon.qzz.io までご連絡ください。"
        ]
      },
      {
        "h": "10. データの保持期間",
        "p": [
          "チャットのアーカイブ：月ごとの分割で永久に保持され、関係の解除、期限切れ、ブロックによって削除されません（法令に別段の定めがある場合、またはあなたが削除を申請した場合を除く）。",
          "ユーザープロフィールとアクティブ記録（直近 5 件の履歴 IP、直近 14 日間のアクティブ日を含む）、日次統計、監査ログ、フィードバックなどの運用データは、データ保持期間に従って削除されます。デフォルトの保持期間は一部の運用データで 90 日で、この値はサイトポリシーで設定され、管理画面で変更できます。",
          "アクティブ IP のカウントは 24 時間のローリング方式で期限切れになります。保持期間を超えたデータは自動的に削除されます。チャットのアーカイブは本項第 1 段落の規則に従います。"
        ]
      },
      {
        "h": "11. 第三者サービス",
        "p": [
          "QWeather（和風天気）：天気、空気質、警報のデータを提供します。リクエストはサーバー側のプロキシを経由して転送され、アプリパッケージにキーは含まれません。",
          "Supabase：該当する場合、天気とジオコーディングのリクエストを転送する Edge Function プロキシとリクエスト配額管理を提供します。",
          "Cloudflare：Workers / KV のホスティング、リクエスト転送、IP 所在地の判定、ネットワークの高速化を提供します。",
          "Lemon Squeezy：任意の投げ銭を行う場合の決済窓口としてのみ使用されます。当社はあなたのカード番号にアクセスせず、保存しません。支払い情報は Lemon Squeezy が処理します。",
          "各第三者サービスはそれぞれのプライバシーポリシーに従ってデータを処理します。当社が送信するのは、サービスの提供に必要な最小限の項目（検索座標、都市キーワード、リクエスト識別子など）のみであり、チャット内容、ニックネーム、メモをこれらの第三者に提供することはありません。"
        ]
      },
      {
        "h": "12. データの安全管理",
        "p": [
          "通信の安全：アプリとサーバー間の通信はすべて HTTPS で暗号化されます。",
          "識別子と権限：元の端末 ID はアップロードされず、サーバーには SHA-256 ハッシュのみが保存されます。管理画面はパスフレーズと TOTP の二要素認証でログインします。管理者権限は最小権限の原則に従って付与され、すべての管理操作は監査ログに記録されます。",
          "当社はデータの安全を守るため合理的な技術的・組織的措置を講じますが、いかなるシステムも完全な安全を保証することはできません。セキュリティインシデントが発生した場合は、法令に従って速やかにお知らせし、必要な措置を講じます。"
        ]
      },
      {
        "h": "13. 未成年者の保護",
        "p": [
          "投げ銭は成人のみを対象とします。未成年者は保護者の同意と指導のもとで本サービスを利用し、投げ銭を行ってはなりません。未成年者が保護者の同意なく投げ銭を行った場合、保護者は当社に連絡して全額の返金を申請できます。",
          "保護者の同意なく未成年者の個人情報を収集したことが判明した場合、確認後すみやかに削除します。"
        ]
      },
      {
        "h": "14. あなたの権利",
        "p": [
          "閲覧と訂正：アプリ内の「設定 → プライバシーとフィードバック」またはメールで当社に連絡し、ニックネームやメモなどの情報の閲覧または訂正を求めることができます。",
          "エクスポート：アプリ内で自分のチャット履歴を TXT ファイルとしてエクスポートでき、端末のバックアップもエクスポートできます。チャット履歴をエクスポートできるのは、本人のセッション資格情報を持つ当事者のみです。",
          "削除：いつでもつながりを解除し、会話を削除し（双方の画面表示のみを消去）、または個人プロフィールの削除を申請できます。",
          "同意の撤回：利用を停止して端末のデータを消去する（キャッシュの消去やアプリのアンインストールを含む）ことができます。撤回は、撤回前に同意に基づいて行われた処理には影響しません。",
          "これらの請求は、アプリ内の「設定 → プライバシーとフィードバック」またはメール support@apexon.qzz.io から行えます。受領後すみやかに対応し、通常 15 営業日以内に完了します。"
        ]
      },
      {
        "h": "15. お問い合わせと削除の申請",
        "p": [
          "本ポリシーに関するご質問、または個人データの閲覧・訂正・エクスポート・削除をご希望の場合は、アプリ内の「設定 → プライバシーとフィードバック」から送信するか、support@apexon.qzz.io までメールでご連絡ください。",
          "個人プロフィールの削除を申請する場合は、本人確認のため端末識別子に関する情報を記載してください。受領後すみやかに対応し、通常 15 営業日以内に完了します。",
          "対応結果にご異議がある場合は、同じ窓口から再度ご連絡ください。"
        ]
      },
      {
        "h": "16. ポリシーの更新と施行日",
        "p": [
          "本ポリシーのバージョンは 2.10.0、更新日および施行日は 2026-12-27 です。",
          "ポリシーに重要な変更がある場合は、アプリ内のお知らせまたはポップアップで通知し、引き続きご利用いただく前に改めて同意を求めます。引き続きご利用いただくことで、更新後のポリシーに同意したものとみなされます。"
        ]
      }
    ]
  },
  "ko": {
    "title": "개인정보 처리방침",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. 수집하는 정보",
        "p": [
          "APEXON 날씨를 이용하면 서비스 제공을 위해 다음 정보가 수집됩니다. 기기 식별자, IP 주소 및 최근 IP 이력, 플랫폼과 시스템 정보, 앱 버전, 이용 행동 카운트, 그리고 권한을 허용한 경우 제공되는 현재 도시와 위치 정보입니다.",
          "기기 식별자: 앱은 처음 실행될 때 기기 ID를 무작위로 생성합니다(기기 localStorage의 apexon_device_id에 저장). 서버는 이를 SHA-256으로 해시하여 devHash를 만들고 사용자 프로필의 키로 사용합니다. 원본 기기 ID를 프로필 식별자로 사용하지 않습니다.",
          "IP 주소: 요청마다 출처 IP를 기록하고, 사용자 프로필에는 최근 5개의 IP 이력과 Cloudflare가 제공하는 국가·지역·도시·통신사 정보를 보관합니다. 또한 24시간 동안만 유지되는 활성 IP 카운트가 있습니다.",
          "기기와 버전: 플랫폼(android / ios / windows / web), 운영체제 버전, 앱 버전, User-Agent(120자로 잘라 저장), 선택적 기기 모델.",
          "이용 행동: 요청 횟수, 동작별 횟수, 누적 메시지 수, 일일 전송 횟수, 최근 14일의 활성 날짜, 위험 관리 이벤트와 위험 점수, 그리고 관리자가 사용자 프로필에 기록하는 관리자 메모.",
          "위치와 도시: 시스템이나 브라우저에서 위치 권한을 허용한 경우에만 위도·경도를 가져와 현지 날씨 조회에 사용합니다. 권한을 거부하면 도시를 직접 검색할 수 있습니다. 위치를 확인할 수 없을 때는 IP 기반 지역으로 도시 수준까지 추정합니다. 선택한 도시, 마지막 위치, 일방적 관심 대상은 기기에 저장됩니다. 양방향 연결을 만들면 도시 이름과 좌표가 서버로 전송되어 상대방에게 내 도시의 날씨를 보여주는 데 사용됩니다."
        ]
      },
      {
        "h": "2. 계정과 닉네임",
        "p": [
          "이 서비스에는 전통적인 계정 체계가 없으며 휴대폰 번호, 이메일, 비밀번호를 요구하지 않습니다. 연결 관계에서 상대가 나를 알아볼 수 있도록 자신의 닉네임(최대 12자)을 설정할 수 있습니다.",
          "상대방에게 일방적인 메모(최대 30자)를 설정할 수 있습니다. 이 메모는 서버의 해당 연결 기록에 저장되며 본인과 관리자만 볼 수 있습니다. 상대방에게는 보이지 않고 알림도 가지 않습니다.",
          "상대방이 직접 설정한 닉네임은 나에게 표시됩니다. 상대에게 메모를 설정하지 않았다면 화면에는 상대방의 닉네임이 표시됩니다."
        ]
      },
      {
        "h": "3. 친구와 채팅",
        "p": [
          "일방적 관심: 기기에 추가한 관심 대상, 호칭, 개인 메모, 알림 설정은 기기 localStorage에만 저장되며 업로드되지 않습니다. 상대방에게 어떤 알림도 전송되지 않습니다.",
          "양방향 연결: 한쪽이 12자리 초대 코드(48시간 유효)를 발급하고 상대가 입력해 승인하면 관계가 성립됩니다. 어느 쪽이든 언제든 관계를 해제하거나 상대를 차단할 수 있습니다.",
          "채팅 내용: 메시지 본문, 보낸 사람, 메시지 종류(일반 메시지 또는 날씨 급변 관심 알림), 전송 시각, 회수 표시, 읽은 시각(lastReadAt), 그리고 “방금 다녀감” 표시에 쓰이는 활성 시각(peerActiveAt)이 서버에 저장됩니다.",
          "전송 제한: 일반 사용자는 하루 30건, 1건당 최대 140자이며, 교환 코드를 사용한 사용자 또는 장기 연결은 하루 건수 제한이 없습니다. 모든 사용자는 분당 최대 10건으로 제한됩니다(어뷰징 방지 속도 제한). 메시지는 보낸 후 2분 이내에 회수할 수 있으며, 회수 후 본문은 지워지고 회수 표시만 남습니다.",
          "보관과 삭제: 채팅 기록은 서버에서 월별로 gzip 압축되어 영구 보관됩니다. 관계 해제, 만료, 차단으로 기록이 삭제되지는 않습니다. “대화 삭제”는 양쪽 앱 화면의 표시만 지우며 서버 보관본은 유지됩니다. 기기에는 빠른 열기와 오프라인 읽기를 위해 최근 200건만 캐시합니다.",
          "관계 기간: 영구 관계가 아닌 연결은 기본적으로 90일 동안 상호작용이 없으면 만료되며, 어느 한쪽이 상호작용하면 자동으로 연장됩니다. 기간 일수는 관리 콘솔에서 조정할 수 있습니다.",
          "내보내기: 자신이 참여한 채팅 기록은 앱에서 언제든 TXT 파일로 내보낼 수 있으며, 본인의 세션 자격 증명을 가진 당사자만 내보낼 수 있습니다."
        ]
      },
      {
        "h": "4. 교환 코드",
        "p": [
          "앱에서 교환 코드를 입력하면 채팅 무제한을 사용할 수 있습니다. 서버는 교환 코드의 SHA-256 해시를 저장 키로 사용하며, 등록이 성공하면 즉시 평문 코드를 지우고 끝자리만 남기며 요금제 유형과 등록 시각을 기록합니다. 교환 상태는 기기에도 저장됩니다(localStorage 키 apexon.redeem.v1).",
          "악용을 막기 위해 교환 실패 횟수를 서버에서 IP별로 기록합니다. 1시간 내 10회 실패하면 사용자 프로필에 위험 관리 이벤트가 1건 기록됩니다."
        ]
      },
      {
        "h": "5. 의견 보내기",
        "p": [
          "피드백 창구를 통해 텍스트 의견(최대 1000자)과 선택적 연락처(최대 120자, 이메일 또는 계정 등)를 제출할 수 있습니다. 제출 시 기기 해시, 플랫폼, 시스템, 앱 버전, IP 주소, 제출 시각이 함께 전송되며 답변과 문제 확인에만 사용됩니다."
        ]
      },
      {
        "h": "6. 로컬 저장소",
        "p": [
          "아래 데이터는 기기의 localStorage에만 저장되며 자동으로 업로드되지 않습니다. 캐시를 지우거나 앱을 삭제하면 삭제됩니다:",
          "apexon_device_id(무작위 기기 ID), apexon_cities / apexon_last_location / apexon_settings(도시, 마지막 위치, 테마, 언어, 단위 등 설정), apexon_bonds(연결 관계와 로컬 캐시), apexon_bond_msgs(최근 200건 채팅 캐시), apexon_bond_sent(일일 전송 횟수), apexon_bond_pull(마지막 가져온 시각), apexon_bond_limits(한도 정보), apexon_bond_dnd(방해 금지 시간대), apexon_my_nickname(내 닉네임), apexon_people / apexon_people_wx / apexon_person_notes(일방적 관심 대상, 호칭, 메모), apexon_promises(날씨 약속과 기념일), apexon_letters / apexon_day_capsule / apexon_heirloom(기념 콘텐츠), apexon_diary_v1(날씨 일기), apexon_daily_history / apexon_city_snapshots(로컬 기록 캐시), apexon_bp_prefs(블루프린트 설정), apexon_sync_code / apexon_sync_at(선택적 클라우드 동기화 코드와 시각), apexon.redeem.v1(교환 상태), 입력 중인 초안 등 전송되지 않은 내용.",
          "“클라우드 동기화” 기능을 직접 사용하면 도시 목록, 설정, 마지막 위치, 관심 대상과 메모, 블루프린트 설정이 서버로 업로드되어 동기화 코드의 SHA-256 해시를 저장 키로 보관됩니다. 서버는 동기화 코드 원문을 저장하지 않습니다. 이 기능을 사용하지 않으면 업로드되지 않습니다."
        ]
      },
      {
        "h": "7. 정보 이용 목적",
        "p": [
          "날씨 조회와 표시: 위치, 도시 검색, 실시간 날씨, 시간별·다중 일 예보, 대기질, 생활 지수, 날씨 경보 요청 처리.",
          "친구와 채팅: 연결 생성·유지, 메시지 송수신, 월별 보관, 읽음 상태와 활성 시각 동기화, “방금 다녀감” 표시.",
          "악용 방지와 위험 관리: 하루 30건·분당 10건 전송 제한, 교환 코드 어뷰징 방지, 비정상 행동 탐지, 기기 차단과 IP 차단.",
          "서비스 통계와 개선: 요청량, 메시지량, 신규 연결, 교환량, 활성 기기 등 집계 지표를 용량 계획, 장애 확인, 기능 개선에 사용.",
          "안전과 규정 준수: 관리 작업 감사, 분쟁 처리, 법적 요구 대응.",
          "위 정보를 광고에 사용하지 않으며 개인정보를 판매하지 않습니다."
        ]
      },
      {
        "h": "8. 관리자 권한",
        "p": [
          "관리자는 비밀번호와 2차 인증(TOTP)으로 관리 콘솔에 로그인합니다. 콘솔에서는 사용자 프로필(닉네임, 기기 해시, 플랫폼, 시스템, 버전, 최초·최근 접속 시각, 요청·메시지 횟수, 사용량, 위험 점수, 관리자 메모), IP 주소와 이력, 교환 상태와 끝자리, 친구 관계와 양쪽이 각각 설정한 메모, 채팅 보관 내용을 볼 수 있습니다.",
          "관리자 권한은 운영, 보안, 규정 준수 목적으로만 사용됩니다. 구체적으로 사용자 문제 처리, 어뷰징 조사, 사용자 요청 대응, 법적 요구 충족에 한합니다. 민감한 채팅 보관본 열람을 포함한 모든 관리 작업은 감사 로그에 기록되어 작업 유형, 수행자, 대상, 시각이 저장되며 데이터 보존 기간에 따라 자동으로 정리됩니다. 관리 인터페이스는 관리 콘솔에만 존재하고 일반 사용자 앱에는 관리자 진입점이 없으므로, 사용자가 이러한 권한과 감사를 우회할 수 없습니다."
        ]
      },
      {
        "h": "9. 위험 관리와 차단",
        "p": [
          "서비스 가용성을 지키기 위해 비정상 행동(고빈도 요청, 대량 연결 생성, 메시지 도배, 교환 코드 무작위 시도, 속도 제한 우회 등)이 감지되면 임시 발언 제한, 새 연결 생성 금지, 기기 차단(IP를 바꿔도 유지), IP 또는 IP 대역 차단 등의 조치가 적용될 수 있습니다.",
          "위험 관리 이벤트와 위험 점수는 사용자 프로필에 기록됩니다. 잘못 판단되었다고 생각되면 앱 내 “설정 → 개인정보 및 피드백” 또는 이메일 support@apexon.qzz.io로 연락해 주세요."
        ]
      },
      {
        "h": "10. 데이터 보존 기간",
        "p": [
          "채팅 보관본: 월별 분할로 영구 보존되며 관계 해제, 만료, 차단으로 삭제되지 않습니다(법령에 다른 규정이 있거나 사용자가 삭제를 요청한 경우는 제외).",
          "사용자 프로필과 활성 기록(최근 5개 IP 이력, 최근 14일 활성 날짜 포함), 일일 통계, 감사 로그, 의견 등 운영 데이터는 데이터 보존 기간에 따라 정리됩니다. 기본 보존 기간은 일부 운영 데이터에 대해 90일이며, 이 값은 사이트 정책으로 설정되고 관리 콘솔에서 조정할 수 있습니다.",
          "활성 IP 카운트는 24시간 동안만 유지됩니다. 보존 기간을 넘긴 데이터는 자동으로 삭제되며, 채팅 보관본은 이 항목 첫 번째 문단의 규칙을 따릅니다."
        ]
      },
      {
        "h": "11. 제3자 서비스",
        "p": [
          "QWeather: 날씨, 대기질, 경보 데이터를 제공합니다. 요청은 서버 프록시를 통해 전달되며 앱 패키지에는 키가 포함되지 않습니다.",
          "Supabase: 해당하는 경우 날씨와 지오코딩 요청을 전달하는 Edge Function 프록시와 요청 할당량 관리를 제공합니다.",
          "Cloudflare: Workers / KV 호스팅, 요청 전달, IP 지역 판별, 네트워크 가속을 제공합니다.",
          "Lemon Squeezy: 자발적 후원 시 결제 창구로만 사용됩니다. 당사는 카드 번호에 접근하거나 저장하지 않으며, 결제 정보는 Lemon Squeezy가 처리합니다.",
          "각 제3자는 자체 개인정보 처리방침에 따라 데이터를 처리합니다. 당사는 서비스 제공에 필요한 최소한의 항목(검색 좌표, 도시 키워드, 요청 식별자 등)만 전송하며, 채팅 내용, 닉네임, 메모를 위 제3자에게 제공하지 않습니다."
        ]
      },
      {
        "h": "12. 데이터 보안",
        "p": [
          "전송 보안: 앱과 서버 간의 모든 통신은 HTTPS로 암호화됩니다.",
          "식별자와 권한: 원본 기기 ID는 업로드되지 않으며 서버에는 SHA-256 해시만 저장됩니다. 관리 콘솔은 비밀번호와 TOTP 2차 인증으로 로그인합니다. 관리자 권한은 최소 권한 원칙에 따라 부여되며 모든 관리 작업은 감사 로그에 기록됩니다.",
          "당사는 데이터 보호를 위해 합리적인 기술적·관리적 조치를 취하지만, 어떤 시스템도 절대적인 보안을 보장할 수는 없습니다. 보안 사고가 발생하면 법적 요구에 따라 지체 없이 알리고 필요한 조치를 취합니다."
        ]
      },
      {
        "h": "13. 미성년자 보호",
        "p": [
          "후원은 성인만 이용할 수 있습니다. 미성년자는 보호자의 동의와 지도 아래 본 서비스를 이용해야 하며 후원해서는 안 됩니다. 미성년자가 보호자의 동의 없이 후원한 경우 보호자는 당사에 연락해 전액 환불을 요청할 수 있습니다.",
          "보호자의 동의 없이 미성년자의 개인정보가 수집된 사실을 확인하면 확인 후 최대한 빨리 삭제합니다."
        ]
      },
      {
        "h": "14. 사용자의 권리",
        "p": [
          "열람과 정정: 앱 내 “설정 → 개인정보 및 피드백” 또는 이메일로 연락해 닉네임, 메모 등의 열람 또는 정정을 요청할 수 있습니다.",
          "내보내기: 앱에서 자신의 채팅 기록을 TXT 파일로 내보내거나 기기 백업을 내보낼 수 있습니다. 채팅 기록은 본인의 세션 자격 증명을 가진 당사자만 내보낼 수 있습니다.",
          "삭제: 언제든 연결을 해제하고, 대화를 삭제하며(양쪽 화면 표시만 지움), 개인 프로필 삭제를 요청할 수 있습니다.",
          "동의 철회: 서비스 이용을 중단하고 기기 데이터를 지울 수 있습니다(캐시 삭제 또는 앱 삭제 포함). 철회는 철회 전 동의에 따라 이미 진행된 처리에는 영향을 주지 않습니다.",
          "위 요청은 앱 내 “설정 → 개인정보 및 피드백” 또는 이메일 support@apexon.qzz.io로 할 수 있으며, 접수 후 최대한 빨리 처리하고 보통 15영업일 이내에 완료합니다."
        ]
      },
      {
        "h": "15. 문의 및 삭제 요청",
        "p": [
          "본 방침에 대한 문의가 있거나 개인정보의 열람·정정·내보내기·삭제가 필요한 경우, 앱 내 “설정 → 개인정보 및 피드백”으로 제출하거나 support@apexon.qzz.io로 이메일을 보내 주세요.",
          "개인 프로필 삭제를 요청할 때는 본인 확인을 위해 기기 식별자 관련 정보를 함께 적어 주세요. 접수 후 최대한 빨리 처리하며 보통 15영업일 이내에 완료합니다.",
          "처리 결과에 이의가 있으면 같은 창구로 다시 연락해 주세요."
        ]
      },
      {
        "h": "16. 방침 변경과 시행일",
        "p": [
          "본 방침의 버전은 2.10.0이며, 업데이트 날짜와 시행일은 2026-12-27입니다.",
          "방침이 중요하게 변경되면 앱 내 공지 또는 팝업으로 알리고 계속 사용하기 전에 다시 동의를 받습니다. 계속 사용하면 변경된 방침에 동의한 것으로 봅니다."
        ]
      }
    ]
  },
  "fr": {
    "title": "Politique de confidentialité",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Informations collectées",
        "p": [
          "Lorsque vous utilisez APEXON Météo, les informations suivantes sont collectées pour fournir le service : un identifiant d’appareil, les adresses IP et l’historique des IP, des informations sur la plateforme et le système, la version de l’application, des compteurs d’utilisation, ainsi que la ville ou la position actuelle que vous fournissez après avoir accordé l’autorisation.",
          "Identifiant d’appareil : au premier lancement, l’application génère aléatoirement un identifiant d’appareil (stocké localement dans localStorage sous apexon_device_id). Le serveur le hache avec SHA-256 pour produire un devHash, utilisé comme clé du profil utilisateur. Nous n’utilisons pas l’identifiant brut comme identifiant de profil.",
          "Adresse IP : l’IP source de chaque requête est enregistrée. Un profil utilisateur conserve jusqu’à cinq IP récentes, avec le pays, la région, la ville et l’opérateur réseau issus des données de requête Cloudflare. Des compteurs d’IP actives expirent sur une fenêtre glissante de 24 heures.",
          "Appareil et version : plateforme (android / ios / windows / web), version du système d’exploitation, version de l’application, User-Agent (tronqué à 120 caractères) et, en option, modèle d’appareil.",
          "Comportement d’utilisation : nombre de requêtes, nombre d’actions par type, total de messages envoyés, compteur d’envoi quotidien, dates d’activité des 14 derniers jours, événements de contrôle des risques et score de risque, ainsi que les notes administrateur enregistrées dans le profil utilisateur.",
          "Position et ville : la latitude et la longitude ne sont obtenues qu’après votre autorisation de localisation dans le système ou le navigateur, et servent à consulter la météo locale. En cas de refus, vous pouvez rechercher une ville manuellement. Si la localisation est indisponible, la région déduite de l’IP est utilisée pour estimer une position au niveau de la ville. Vos villes sélectionnées, votre dernière position et vos personnes suivies unilatéralement restent sur cet appareil ; lorsque vous créez un lien bidirectionnel, le nom de la ville et les coordonnées sont envoyés au serveur afin d’afficher la météo de votre ville à votre ami."
        ]
      },
      {
        "h": "2. Compte et pseudonymes",
        "p": [
          "Le service ne repose pas sur un système de comptes classique : aucun numéro de téléphone, e-mail ou mot de passe n’est demandé. Vous pouvez définir un pseudonyme (12 caractères maximum) pour que votre ami puisse vous reconnaître dans un lien.",
          "Vous pouvez définir une remarque unilatérale pour un ami (30 caractères maximum). Cette remarque est enregistrée dans le dossier du lien côté serveur et n’est visible que par vous et les administrateurs. Votre ami ne la voit pas et n’en est pas informé.",
          "Le pseudonyme que votre ami choisit pour lui-même vous est affiché. Si vous n’avez pas défini de remarque pour cet ami, l’interface affiche son propre pseudonyme."
        ]
      },
      {
        "h": "3. Amis et messagerie",
        "p": [
          "Suivi unilatéral : les personnes ajoutées sur cet appareil, leurs libellés, leurs notes privées et leurs préférences d’alerte sont stockés uniquement dans le localStorage local. Ils ne sont pas envoyés, et la personne concernée ne reçoit aucune notification.",
          "Lien bidirectionnel : un côté génère un code d’invitation de 12 caractères (valable 48 heures) ; la relation est créée lorsque l’autre côté saisit le code et accepte. Chacun peut mettre fin à la relation ou bloquer l’autre à tout moment.",
          "Contenu des messages : le texte du message, l’expéditeur, le type de message (message normal ou alerte météo), la date d’envoi, l’indicateur de rappel, la date de lecture (lastReadAt) et l’heure d’activité utilisée pour l’indication « vient de passer » (peerActiveAt) sont enregistrés sur le serveur.",
          "Limites d’envoi : les utilisateurs ordinaires peuvent envoyer 30 messages par jour, de 140 caractères maximum chacun ; les utilisateurs ayant validé un code ou engagés dans un lien à long terme n’ont pas de plafond quotidien. Tous les utilisateurs sont limités à 10 messages par minute (limitation anti-abus). Un message peut être rappelé dans les 2 minutes suivant son envoi ; après rappel, le texte est effacé et seul l’indicateur de rappel subsiste.",
          "Archivage et suppression : l’historique des discussions est archivé définitivement sur le serveur, par mois, dans des fragments compressés en gzip. La fin de la relation, l’expiration ou le blocage ne suppriment pas l’historique. « Supprimer la conversation » efface seulement l’affichage dans les deux applications ; l’archive serveur est conservée. Cet appareil ne met en cache que les 200 derniers messages pour un affichage rapide et une lecture hors ligne.",
          "Durée du lien : un lien non permanent expire par défaut après 90 jours sans interaction et est prolongé automatiquement en cas d’interaction ; le nombre de jours peut être ajusté dans la console d’administration.",
          "Export : vous pouvez à tout moment exporter en TXT, dans l’application, l’historique des discussions auxquelles vous avez participé ; seul le titulaire de ses propres identifiants de session peut l’exporter."
        ]
      },
      {
        "h": "4. Codes d’échange",
        "p": [
          "Vous pouvez saisir un code d’échange dans l’application pour débloquer la messagerie illimitée. Le serveur utilise le hachage SHA-256 du code comme clé de stockage ; après validation, le code en clair est immédiatement effacé et seuls ses derniers caractères sont conservés, avec le type de formule et l’heure de validation. L’état d’échange est également stocké sur cet appareil (clé localStorage apexon.redeem.v1).",
          "Pour éviter les abus, les échecs de validation sont comptés par IP sur le serveur ; 10 échecs en une heure enregistrent un événement de contrôle des risques sur le profil utilisateur."
        ]
      },
      {
        "h": "5. Retour d’information",
        "p": [
          "Vous pouvez envoyer un retour écrit (1000 caractères maximum) via l’entrée de retour, avec un moyen de contact facultatif (120 caractères maximum, par exemple une adresse e-mail ou un compte). L’envoi comprend le hachage de l’identifiant d’appareil, la plateforme, le système, la version de l’application, l’adresse IP et l’heure d’envoi, et sert uniquement à vous répondre et à analyser les problèmes."
        ]
      },
      {
        "h": "6. Stockage local",
        "p": [
          "Les données suivantes sont stockées uniquement dans le localStorage de votre appareil et ne sont pas envoyées automatiquement. Effacer le cache ou désinstaller l’application les supprime :",
          "apexon_device_id (identifiant d’appareil aléatoire), apexon_cities / apexon_last_location / apexon_settings (villes, dernière position, thème, langue, unités et autres paramètres), apexon_bonds (relations et cache local), apexon_bond_msgs (cache des 200 derniers messages), apexon_bond_sent (compteur d’envoi quotidien), apexon_bond_pull (dernière récupération), apexon_bond_limits (informations de quota), apexon_bond_dnd (plages de ne pas déranger), apexon_my_nickname (mon pseudonyme), apexon_people / apexon_people_wx / apexon_person_notes (suivis unilatéraux, libellés et notes), apexon_promises (promesses météo et anniversaires), apexon_letters / apexon_day_capsule / apexon_heirloom (contenus commémoratifs), apexon_diary_v1 (journal météo), apexon_daily_history / apexon_city_snapshots (cache d’historique local), apexon_bp_prefs (préférences blueprint), apexon_sync_code / apexon_sync_at (code et heure de synchronisation cloud en option), apexon.redeem.v1 (état d’échange), ainsi que les brouillons et autres contenus non envoyés.",
          "Si vous utilisez activement la fonction « Synchronisation cloud », votre liste de villes, vos paramètres, votre dernière position, vos personnes suivies et notes, ainsi que vos préférences de blueprint sont envoyés au serveur et stockés sous le hachage SHA-256 de votre code de synchronisation ; le serveur ne conserve pas le code en clair. Si vous n’utilisez pas cette fonction, rien n’est envoyé."
        ]
      },
      {
        "h": "7. Utilisation des informations",
        "p": [
          "Requêtes et affichage météo : traitement de la localisation, de la recherche de ville, de la météo en temps réel, des prévisions horaires et multi-jours, de la qualité de l’air, des indices de vie et des alertes météo.",
          "Amis et messagerie : création et maintien des liens, envoi et réception de messages, archivage mensuel, synchronisation de l’état de lecture et de l’heure d’activité, affichage de l’indication « vient de passer ».",
          "Anti-abus et contrôle des risques : application des limites de 30 messages par jour et 10 par minute, protection contre les tentatives de codes d’échange, détection des comportements anormaux, blocage d’appareils et d’IP.",
          "Statistiques et amélioration du service : indicateurs agrégés tels que le volume de requêtes, le volume de messages, les nouveaux liens, les validations de codes et les appareils actifs, utilisés pour le dimensionnement, le diagnostic des pannes et l’amélioration des fonctionnalités.",
          "Sécurité et conformité : audit des opérations d’administration, traitement des litiges et respect des obligations légales.",
          "Nous n’utilisons pas ces informations à des fins publicitaires et ne vendons pas vos données personnelles."
        ]
      },
      {
        "h": "8. Accès administrateur et autorisations",
        "p": [
          "Les administrateurs se connectent à la console d’administration avec un mot de passe et une seconde vérification (TOTP). La console permet de consulter les profils utilisateurs (pseudonyme, hash de l’appareil, plateforme, système, version, première et dernière visite, compteurs de requêtes et de messages, utilisation, score de risque, notes administrateur), les adresses IP et leur historique, l’état et la fin du code d’échange, les relations d’amitié et les remarques définies de chaque côté, ainsi que le contenu des archives de discussion.",
          "Les droits d’administration sont utilisés uniquement pour l’exploitation, la sécurité et la conformité : traiter les problèmes des utilisateurs, enquêter sur les abus, répondre à vos demandes ou satisfaire aux obligations légales. Toute action d’administration (y compris la consultation d’archives de discussion sensibles) est inscrite dans un journal d’audit qui enregistre le type d’action, l’auteur, la cible et l’heure, puis est purgée selon la durée de conservation. Les interfaces d’administration n’existent que dans la console ; l’application grand public n’offre aucun point d’entrée administrateur, de sorte que les utilisateurs ne peuvent pas contourner ces permissions ni l’audit."
        ]
      },
      {
        "h": "9. Contrôle des risques et blocages",
        "p": [
          "Pour préserver la disponibilité du service, des comportements anormaux (requêtes à haute fréquence, création massive de liens, envoi massif de messages, tentatives répétées de codes d’échange, contournement des limites de débit, etc.) peuvent déclencher des mesures : silence temporaire, interdiction de créer de nouveaux liens, blocage de l’appareil (qui reste effectif après un changement d’IP) ou blocage d’IP / de plage d’IP.",
          "Les événements de contrôle des risques et le score de risque sont enregistrés dans le profil utilisateur. Si vous estimez avoir été signalé à tort, contactez-nous via « Paramètres → Confidentialité et retours » dans l’application ou à support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Durée de conservation",
        "p": [
          "Archives de discussion : conservées définitivement par mois ; elles ne sont pas supprimées lorsque la relation prend fin, expire ou est bloquée, sauf obligation légale ou demande de suppression de votre part.",
          "Les données opérationnelles telles que les profils et enregistrements d’activité (y compris jusqu’à cinq IP récentes et les dates d’activité des 14 derniers jours), les statistiques quotidiennes, les journaux d’audit et les retours sont purgés selon la durée de conservation. La durée par défaut est de 90 jours pour certaines données opérationnelles ; ce paramètre est défini par la politique du site et peut être ajusté dans la console d’administration.",
          "Les compteurs d’IP actives expirent selon une fenêtre glissante de 24 heures. Les données au-delà de la durée de conservation sont supprimées automatiquement ; les archives de discussion suivent la règle du premier paragraphe de cette section."
        ]
      },
      {
        "h": "11. Services tiers",
        "p": [
          "QWeather : fournit les données météo, de qualité de l’air et d’alerte ; les requêtes sont relayées par notre proxy côté serveur et l’application ne contient aucune clé d’API.",
          "Supabase : fournit le proxy Edge Function et la gestion des quotas de requêtes qui relaient les requêtes météo et de géocodage, le cas échéant.",
          "Cloudflare : hébergement Workers / KV, relais des requêtes, géolocalisation par IP et accélération réseau.",
          "Lemon Squeezy : utilisé uniquement comme caisse lorsque vous faites un don volontaire ; nous n’accédons pas à votre numéro de carte et ne le stockons pas, les informations de paiement étant traitées par Lemon Squeezy.",
          "Chaque tiers traite les données selon sa propre politique de confidentialité. Nous ne transmettons que les champs minimaux nécessaires au service (coordonnées de recherche, mots-clés de ville ou identifiants de requête), et nous ne fournissons pas votre contenu de discussion, votre pseudonyme ou vos remarques à ces tiers."
        ]
      },
      {
        "h": "12. Sécurité des données",
        "p": [
          "Sécurité du transport : toutes les communications entre l’application et le serveur sont chiffrées via HTTPS.",
          "Identifiants et permissions : l’identifiant brut de l’appareil n’est jamais envoyé ; le serveur ne conserve que son hash SHA-256. La console d’administration utilise un mot de passe et une authentification à deux facteurs (TOTP). Les droits d’administration suivent le principe du moindre privilège et chaque action est inscrite dans un journal d’audit.",
          "Nous appliquons des mesures techniques et organisationnelles raisonnables pour protéger les données, mais aucun système ne peut garantir une sécurité absolue. En cas d’incident de sécurité, nous informerons les utilisateurs concernés et prendrons les mesures correctives requises par la loi."
        ]
      },
      {
        "h": "13. Protection des mineurs",
        "p": [
          "Les dons sont réservés aux adultes. Les mineurs doivent utiliser ce service avec le consentement et sous la supervision d’un parent ou tuteur et ne doivent pas faire de don. Si un mineur fait un don sans le consentement de son tuteur, celui-ci peut nous contacter pour demander un remboursement intégral.",
          "Si nous apprenons que des informations personnelles d’un mineur ont été collectées sans le consentement de son tuteur, nous les supprimerons dès que possible après vérification."
        ]
      },
      {
        "h": "14. Vos droits",
        "p": [
          "Accès et rectification : contactez-nous via « Paramètres → Confidentialité et retours » dans l’application ou par e-mail pour consulter ou corriger votre pseudonyme, vos remarques et informations similaires.",
          "Export : exportez votre propre historique de discussion au format TXT dans l’application, ou exportez une sauvegarde locale ; l’historique ne peut être exporté que par le titulaire de ses propres identifiants de session.",
          "Suppression : mettez fin à un lien à tout moment, supprimez une conversation (efface uniquement l’affichage dans les deux interfaces) ou demandez la suppression de votre profil personnel.",
          "Retrait du consentement : cessez d’utiliser le service et effacez les données locales (y compris vider le cache ou désinstaller l’application) ; le retrait n’affecte pas les traitements effectués avant celui-ci sur la base de votre consentement.",
          "Ces demandes peuvent être adressées via « Paramètres → Confidentialité et retours » dans l’application ou à support@apexon.qzz.io. Nous les traitons dès que possible après réception, généralement sous 15 jours ouvrés."
        ]
      },
      {
        "h": "15. Contact et demandes de suppression",
        "p": [
          "Pour toute question sur cette politique ou pour consulter, corriger, exporter ou supprimer des données personnelles, soumettez une demande via « Paramètres → Confidentialité et retours » dans l’application ou écrivez à support@apexon.qzz.io.",
          "Pour demander la suppression de votre profil personnel, indiquez les informations liées à votre identifiant d’appareil afin de permettre la vérification. Nous traitons les demandes dès que possible après réception, généralement sous 15 jours ouvrés.",
          "Si vous contestez le résultat, vous pouvez nous recontacter par le même canal."
        ]
      },
      {
        "h": "16. Mise à jour de la politique et date d’entrée en vigueur",
        "p": [
          "Cette politique est la version 2.10.0, mise à jour et entrée en vigueur le 2026-12-27.",
          "En cas de modification importante, nous l’annoncerons dans l’application ou afficherons une notification et demanderons à nouveau votre consentement avant que vous ne poursuiviez l’utilisation. Continuer à utiliser le service vaut acceptation de la politique mise à jour."
        ]
      }
    ]
  },
  "de": {
    "title": "Datenschutzerklärung",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Erhobene Informationen",
        "p": [
          "Bei der Nutzung von APEXON Wetter werden die folgenden Informationen erhoben, um den Dienst bereitzustellen: eine Gerätekennung, IP-Adressen und IP-Verlauf, Angaben zu Plattform und System, die App-Version, Nutzungszähler sowie die aktuelle Stadt bzw. der Standort, den du nach Erteilung der Berechtigung angibst.",
          "Gerätekennung: Beim ersten Start erzeugt die App zufällig eine Geräte-ID (lokal in localStorage unter apexon_device_id gespeichert). Der Server hasht sie mit SHA-256 zu einem devHash, der als Schlüssel des Nutzerprofils dient. Die rohe Geräte-ID verwenden wir nicht als Profilkennung.",
          "IP-Adresse: Die Quell-IP jeder Anfrage wird protokolliert. Ein Nutzerprofil speichert bis zu fünf aktuelle IPs sowie Land, Region, Stadt und Netzbetreiber aus den Cloudflare-Anfragedaten. Zähler aktiver IPs laufen nach 24 Stunden rollierend ab.",
          "Gerät und Version: Plattform (android / ios / windows / web), Betriebssystemversion, App-Version, User-Agent (auf 120 Zeichen gekürzt) und optional das Gerätemodell.",
          "Nutzungsverhalten: Anzahl der Anfragen, Zähler je Aktion, insgesamt gesendete Nachrichten, täglicher Sendezähler, aktive Tage der letzten 14 Tage, Risikomanagement-Ereignisse und Risikowert sowie Admin-Notizen, die Administratoren im Nutzerprofil hinterlegen.",
          "Standort und Stadt: Breiten- und Längengrad werden erst nach deiner Standortfreigabe im System oder Browser abgerufen und zur Abfrage des lokalen Wetters verwendet. Bei Ablehnung kannst du eine Stadt manuell suchen. Ist keine Ortung möglich, wird die aus der IP abgeleitete Region zur Schätzung auf Stadtebene genutzt. Deine ausgewählten Städte, der letzte Standort und einseitige Sorge-Einträge bleiben auf diesem Gerät; wenn du eine zweiseitige Verbindung anlegst, werden Städtename und Koordinaten an den Server übermittelt, damit deinem Freund das Wetter deiner Stadt angezeigt werden kann."
        ]
      },
      {
        "h": "2. Konto und Spitznamen",
        "p": [
          "Es gibt kein klassisches Kontosystem: Telefonnummer, E-Mail-Adresse oder Passwort sind nicht erforderlich. Du kannst dir einen Spitznamen setzen (maximal 12 Zeichen), damit ein Freund dich innerhalb einer Verbindung erkennt.",
          "Du kannst für einen Freund eine einseitige Notiz setzen (maximal 30 Zeichen). Die Notiz wird im serverseitigen Datensatz der Verbindung gespeichert und ist nur für dich und Administratoren sichtbar. Dein Freund sieht sie nicht und wird nicht benachrichtigt.",
          "Einen Spitznamen, den dein Freund für sich selbst wählt, siehst du angezeigt. Hast du für ihn keine Notiz gesetzt, zeigt die Oberfläche seinen eigenen Spitznamen."
        ]
      },
      {
        "h": "3. Freunde und Chat",
        "p": [
          "Einseitige Sorge: Die auf diesem Gerät hinzugefügten Personen, ihre Bezeichnungen, privaten Notizen und Benachrichtigungseinstellungen werden nur im lokalen localStorage gespeichert. Sie werden nicht hochgeladen, und die andere Person erhält keine Benachrichtigung.",
          "Zweiseitige Verbindung: Eine Seite erzeugt einen 12-stelligen Einladungscode (48 Stunden gültig); die Beziehung entsteht, sobald die andere Seite den Code eingibt und zustimmt. Beide Seiten können die Beziehung jederzeit beenden oder die andere Person blockieren.",
          "Chat-Inhalt: Text der Nachricht, Absender, Nachrichtentyp (normale Nachricht oder Wetterwechsel-Hinweis), Sendezeit, Rückruf-Markierung, Lesezeit (lastReadAt) und die für den Hinweis „gerade vorbeigeschaut“ verwendete Aktivitätszeit (peerActiveAt) werden auf dem Server gespeichert.",
          "Sendegrenzen: Reguläre Nutzer können 30 Nachrichten pro Tag mit jeweils höchstens 140 Zeichen senden; Nutzer mit eingelöstem Code oder in einer langfristigen Verbindung haben kein Tageslimit. Für alle Nutzer gilt ein Limit von 10 Nachrichten pro Minute (Missbrauchsschutz). Eine Nachricht kann innerhalb von 2 Minuten nach dem Senden zurückgerufen werden; danach wird der Text gelöscht und nur die Rückruf-Markierung bleibt erhalten.",
          "Archivierung und Löschung: Der Chatverlauf wird auf dem Server monatlich in gzip-komprimierten Fragmenten dauerhaft archiviert. Beenden der Beziehung, Ablauf oder Blockieren löscht den Verlauf nicht. „Unterhaltung löschen“ leert nur die Anzeige in beiden Apps; das Serverarchiv bleibt erhalten. Dieses Gerät speichert nur die letzten 200 Nachrichten zwischen, für schnelles Öffnen und Offline-Lesen.",
          "Verbindungsdauer: Eine nicht dauerhafte Verbindung läuft standardmäßig nach 90 Tagen ohne Interaktion ab und wird bei Interaktion automatisch verlängert; die Anzahl der Tage kann in der Verwaltungskonsole angepasst werden.",
          "Export: Du kannst den Chatverlauf, an dem du beteiligt warst, jederzeit in der App als TXT-Datei exportieren; exportieren kann nur die Partei, die über ihre eigene Sitzungsberechtigung verfügt."
        ]
      },
      {
        "h": "4. Einlösecodes",
        "p": [
          "In der App kannst du einen Einlösecode eingeben, um unbegrenztes Chatten freizuschalten. Der Server verwendet den SHA-256-Hash des Codes als Speicherschlüssel; nach erfolgreicher Einlösung wird der Klartext-Code sofort gelöscht und nur seine letzten Zeichen werden zusammen mit Tariftyp und Einlösezeit gespeichert. Der Einlösestatus wird auch auf diesem Gerät gespeichert (localStorage-Schlüssel apexon.redeem.v1).",
          "Zur Missbrauchsprävention werden fehlgeschlagene Einlöseversuche auf dem Server pro IP gezählt; 10 Fehlversuche innerhalb einer Stunde lösen einen Risikomanagement-Eintrag im Nutzerprofil aus."
        ]
      },
      {
        "h": "5. Feedback",
        "p": [
          "Über den Feedback-Bereich kannst du Textfeedback (maximal 1000 Zeichen) und optional Kontaktdaten (maximal 120 Zeichen, z. B. E-Mail-Adresse oder Konto) einreichen. Die Übermittlung enthält Geräte-Hash, Plattform, System, App-Version, IP-Adresse und Einreichungszeit und wird nur zur Beantwortung und Fehleranalyse verwendet."
        ]
      },
      {
        "h": "6. Lokale Speicherung",
        "p": [
          "Die folgenden Daten werden nur im localStorage deines Geräts gespeichert und nicht automatisch hochgeladen. Beim Leeren des Caches oder Deinstallieren der App werden sie gelöscht:",
          "apexon_device_id (zufällige Geräte-ID), apexon_cities / apexon_last_location / apexon_settings (Städte, letzter Standort, Design, Sprache, Einheiten und weitere Einstellungen), apexon_bonds (Verbindungen und lokaler Cache), apexon_bond_msgs (Cache der letzten 200 Nachrichten), apexon_bond_sent (täglicher Sendezähler), apexon_bond_pull (letzter Abruf), apexon_bond_limits (Kontingentinformationen), apexon_bond_dnd (Ruhezeiten), apexon_my_nickname (mein Spitzname), apexon_people / apexon_people_wx / apexon_person_notes (einseitige Sorge-Einträge, Bezeichnungen und Notizen), apexon_promises (Wetterversprechen und Jahrestage), apexon_letters / apexon_day_capsule / apexon_heirloom (Erinnerungsinhalte), apexon_diary_v1 (Wettertagebuch), apexon_daily_history / apexon_city_snapshots (lokaler Verlaufscache), apexon_bp_prefs (Blueprint-Einstellungen), apexon_sync_code / apexon_sync_at (optionaler Cloud-Sync-Code und Zeitpunkt), apexon.redeem.v1 (Einlösestatus) sowie ungesendete Inhalte wie Entwürfe.",
          "Wenn du die Funktion „Cloud-Synchronisierung“ aktiv nutzt, werden Stadtliste, Einstellungen, letzter Standort, Sorge-Einträge und Notizen sowie Blueprint-Einstellungen an den Server hochgeladen und unter dem SHA-256-Hash deines Sync-Codes gespeichert; der Server speichert den Klartext-Code nicht. Nutzt du diese Funktion nicht, wird nichts hochgeladen."
        ]
      },
      {
        "h": "7. Verwendung der Informationen",
        "p": [
          "Wetterabfrage und -anzeige: Verarbeitung von Standort, Städtesuche, Echtzeitwetter, Stunden- und Mehrtagesvorhersagen, Luftqualität, Lebensindizes und Wetterwarnungen.",
          "Freunde und Chat: Anlegen und Pflegen von Verbindungen, Senden und Empfangen von Nachrichten, monatliche Archivierung, Abgleich von Lesestatus und Aktivitätszeit sowie Anzeige des Hinweises „gerade vorbeigeschaut“.",
          "Missbrauchsschutz und Risikomanagement: Durchsetzung der Grenzen von 30 Nachrichten pro Tag und 10 pro Minute, Schutz vor Einlösecode-Angriffen, Erkennung anomalen Verhaltens, Geräte- und IP-Sperren.",
          "Dienststatistiken und Verbesserung: aggregierte Kennzahlen wie Anfragevolumen, Nachrichtenvolumen, neue Verbindungen, Einlösungen und aktive Geräte, genutzt für Kapazitätsplanung, Fehleranalyse und Funktionsverbesserung.",
          "Sicherheit und Compliance: Audit von Verwaltungsaktionen, Streitfallbearbeitung und Erfüllung gesetzlicher Anforderungen.",
          "Wir verwenden diese Informationen nicht für Werbung und verkaufen keine personenbezogenen Daten."
        ]
      },
      {
        "h": "8. Administrativer Zugriff und Berechtigungen",
        "p": [
          "Administratoren melden sich mit einem Passwort und einer zweiten Verifikation (TOTP) in der Verwaltungskonsole an. Die Konsole kann Nutzerprofile (Spitzname, Geräte-Hash, Plattform, System, Version, Erst- und Letztzugriff, Anfrage- und Nachrichtenzähler, Nutzung, Risikowert, Admin-Notizen), IP-Adressen und deren Verlauf, Einlösestatus und Endzeichen, Freundschaftsbeziehungen und die von beiden Seiten gesetzten Notizen sowie archivierte Chat-Inhalte anzeigen.",
          "Administratorrechte werden ausschließlich für Betrieb, Sicherheit und Compliance genutzt: Bearbeitung von Nutzeranliegen, Untersuchung von Missbrauch, Beantwortung deiner Anfragen oder Erfüllung gesetzlicher Pflichten. Jede Verwaltungsaktion (einschließlich der Einsicht in sensible Chat-Archive) wird in einem Audit-Log mit Aktionstyp, Akteur, Ziel und Zeitpunkt protokolliert und gemäß der Aufbewahrungsfrist automatisch gelöscht. Verwaltungsoberflächen existieren nur in der Konsole; die Nutzer-App bietet keinen Admin-Zugang, sodass Nutzer diese Berechtigungen und die Protokollierung nicht umgehen können."
        ]
      },
      {
        "h": "9. Risikomanagement und Sperren",
        "p": [
          "Um die Verfügbarkeit des Dienstes zu sichern, können auffällige Verhaltensweisen (hochfrequente Anfragen, massenhaftes Anlegen von Verbindungen, Nachrichtenfluten, wiederholte Einlösecode-Versuche, Umgehen von Ratenlimits usw.) Maßnahmen auslösen: vorübergehende Schreibsperre, Verbot neuer Verbindungen, Gerätesperre (bleibt auch nach IP-Wechsel wirksam) oder IP- bzw. IP-Bereichssperre.",
          "Risikomanagement-Ereignisse und der Risikowert werden im Nutzerprofil gespeichert. Wenn du glaubst, fälschlich markiert worden zu sein, kontaktiere uns über „Einstellungen → Datenschutz & Feedback“ in der App oder per E-Mail an support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Aufbewahrungsfristen",
        "p": [
          "Chat-Archiv: dauerhaft in Monatsfragmenten aufbewahrt; wird nicht gelöscht, wenn eine Beziehung endet, abläuft oder blockiert wird – außer bei gesetzlicher Pflicht oder auf deinen Löschantrag.",
          "Betriebsdaten wie Nutzerprofile und Aktivitätsaufzeichnungen (einschließlich bis zu fünf aktueller IPs und aktiver Tage der letzten 14 Tage), Tagesstatistiken, Audit-Logs und Feedback werden gemäß der Aufbewahrungsfrist gelöscht. Die Standardfrist beträgt 90 Tage für einen Teil der Betriebsdaten; dieser Wert wird durch die Standortrichtlinie festgelegt und kann in der Verwaltungskonsole angepasst werden.",
          "Aktive IP-Zähler laufen rollierend nach 24 Stunden ab. Daten jenseits der Aufbewahrungsfrist werden automatisch gelöscht; für das Chat-Archiv gilt die Regel im ersten Absatz dieses Abschnitts."
        ]
      },
      {
        "h": "11. Dienste Dritter",
        "p": [
          "QWeather: liefert Wetter-, Luftqualitäts- und Warnungsdaten; Anfragen werden über unseren serverseitigen Proxy weitergeleitet und das App-Paket enthält keinen API-Schlüssel.",
          "Supabase: stellt gegebenenfalls den Edge-Function-Proxy und die Verwaltung von Anfragekontingenten bereit, die Wetter- und Geocoding-Anfragen weiterleiten.",
          "Cloudflare: Hosting von Workers / KV, Weiterleitung von Anfragen, IP-Geolokalisierung und Netzwerkbeschleunigung.",
          "Lemon Squeezy: wird nur als Kasse verwendet, wenn du freiwillig ein Trinkgeld gibst; wir greifen nicht auf deine Kartennummer zu und speichern sie nicht, Zahlungsdaten werden von Lemon Squeezy verarbeitet.",
          "Jeder Dritte verarbeitet Daten nach seiner eigenen Datenschutzerklärung. Wir übermitteln nur die für die Diensterbringung notwendigen Mindestfelder (z. B. Suchkoordinaten, Stichwörter für Städte oder Anfragekennungen) und stellen diesen Dritten keine Chat-Inhalte, Spitznamen oder Notizen zur Verfügung."
        ]
      },
      {
        "h": "12. Datensicherheit",
        "p": [
          "Übertragungssicherheit: Die gesamte Kommunikation zwischen App und Server ist per HTTPS verschlüsselt.",
          "Kennungen und Berechtigungen: Die rohe Geräte-ID wird nicht hochgeladen; der Server speichert nur ihren SHA-256-Hash. Die Verwaltungskonsole nutzt Passwort plus TOTP-Zwei-Faktor-Anmeldung. Administratorrechte folgen dem Prinzip der minimalen Rechte, und jede Verwaltungsaktion wird im Audit-Log protokolliert.",
          "Wir treffen angemessene technische und organisatorische Maßnahmen zum Schutz der Daten, doch kein System kann absolute Sicherheit garantieren. Bei einem Sicherheitsvorfall benachrichtigen wir die Betroffenen und ergreifen die gesetzlich vorgeschriebenen Gegenmaßnahmen."
        ]
      },
      {
        "h": "13. Schutz Minderjähriger",
        "p": [
          "Trinkgelder sind nur für Erwachsene bestimmt. Minderjährige sollten diesen Dienst mit Zustimmung und unter Anleitung ihrer Eltern oder Erziehungsberechtigten nutzen und dürfen keine Trinkgelder geben. Haben Minderjährige ohne Zustimmung der Erziehungsberechtigten ein Trinkgeld gegeben, können die Erziehungsberechtigten uns für eine vollständige Rückerstattung kontaktieren.",
          "Wenn wir erfahren, dass personenbezogene Daten einer minderjährigen Person ohne Zustimmung der Erziehungsberechtigten erhoben wurden, löschen wir sie nach Prüfung so schnell wie möglich."
        ]
      },
      {
        "h": "14. Deine Rechte",
        "p": [
          "Auskunft und Berichtigung: Kontaktiere uns über „Einstellungen → Datenschutz & Feedback“ in der App oder per E-Mail, um Spitznamen, Notizen und ähnliche Angaben einzusehen oder zu berichtigen.",
          "Export: Exportiere deinen eigenen Chatverlauf in der App als TXT-Datei oder exportiere eine lokale Sicherung; der Chatverlauf kann nur von der Partei mit ihrer eigenen Sitzungsberechtigung exportiert werden.",
          "Löschung: Beende eine Verbindung jederzeit, lösche eine Unterhaltung (löscht nur die Anzeige in beiden Oberflächen) oder beantrage die Löschung deines persönlichen Profils.",
          "Widerruf der Einwilligung: Stelle die Nutzung ein und lösche lokale Daten (einschließlich Cache leeren oder App deinstallieren); der Widerruf berührt nicht die vor dem Widerruf auf Grundlage deiner Einwilligung erfolgte Verarbeitung.",
          "Diese Anfragen kannst du über „Einstellungen → Datenschutz & Feedback“ in der App oder an support@apexon.qzz.io richten. Wir bearbeiten sie nach Eingang so schnell wie möglich, in der Regel innerhalb von 15 Werktagen."
        ]
      },
      {
        "h": "15. Kontakt und Löschanfragen",
        "p": [
          "Bei Fragen zu dieser Richtlinie oder wenn du personenbezogene Daten einsehen, berichtigen, exportieren oder löschen möchtest, reiche eine Anfrage über „Einstellungen → Datenschutz & Feedback“ in der App ein oder schreibe an support@apexon.qzz.io.",
          "Bei einem Antrag auf Löschung deines persönlichen Profils gib bitte Angaben zu deiner Gerätekennung an, damit wir ihn prüfen können. Wir bearbeiten Anträge nach Eingang so schnell wie möglich, in der Regel innerhalb von 15 Werktagen.",
          "Wenn du mit dem Ergebnis nicht einverstanden bist, kannst du uns über denselben Weg erneut kontaktieren."
        ]
      },
      {
        "h": "16. Aktualisierung der Richtlinie und Gültigkeitsdatum",
        "p": [
          "Diese Richtlinie hat die Version 2.10.0 und wurde am 2026-12-27 aktualisiert und in Kraft gesetzt.",
          "Bei wesentlichen Änderungen kündigen wir sie in der App an oder zeigen einen Hinweis und bitten vor der weiteren Nutzung erneut um Zustimmung. Die weitere Nutzung gilt als Zustimmung zur aktualisierten Richtlinie."
        ]
      }
    ]
  },
  "es": {
    "title": "Política de privacidad",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Información que recopilamos",
        "p": [
          "Al usar APEXON Tiempo, se recopila la siguiente información para prestar el servicio: un identificador de dispositivo, direcciones IP e historial de IP, información de plataforma y sistema, versión de la aplicación, contadores de uso y la ciudad o ubicación actual que proporcionas tras conceder el permiso.",
          "Identificador de dispositivo: en el primer inicio, la aplicación genera aleatoriamente un ID de dispositivo (se guarda localmente en localStorage con la clave apexon_device_id). El servidor lo cifra con SHA-256 para obtener un devHash, que se usa como clave del perfil de usuario. No usamos el ID original del dispositivo como identificador del perfil.",
          "Dirección IP: se registra la IP de origen de cada solicitud. El perfil de usuario conserva hasta cinco IP recientes junto con el país, la región, la ciudad y el operador de red obtenidos de los datos de solicitud de Cloudflare. Los contadores de IP activas caducan de forma móvil a las 24 horas.",
          "Dispositivo y versión: plataforma (android / ios / windows / web), versión del sistema operativo, versión de la aplicación, User-Agent (recortado a 120 caracteres) y, opcionalmente, modelo del dispositivo.",
          "Comportamiento de uso: número de solicitudes, recuento por acción, total de mensajes enviados, contador diario de envíos, fechas activas de los últimos 14 días, eventos de control de riesgos y puntuación de riesgo, así como las notas de administrador registradas en el perfil de usuario.",
          "Ubicación y ciudad: la latitud y la longitud solo se obtienen después de que autorices la ubicación en el sistema o el navegador, y se usan para consultar el tiempo local. Si lo rechazas, puedes buscar una ciudad manualmente. Cuando no hay ubicación disponible, se usa la región deducida de la IP para estimar una ubicación a nivel de ciudad. Tus ciudades seleccionadas, la última ubicación y las personas seguidas unilateralmente permanecen en este dispositivo; cuando creas un vínculo bidireccional, el nombre de la ciudad y las coordenadas se envían al servidor para mostrar el tiempo de tu ciudad a tu amigo."
        ]
      },
      {
        "h": "2. Cuenta y apodos",
        "p": [
          "El servicio no tiene un sistema de cuentas tradicional: no se pide número de teléfono, correo electrónico ni contraseña. Puedes establecer un apodo (máximo 12 caracteres) para que tu amigo te reconozca dentro de un vínculo.",
          "Puedes establecer una nota unilateral para un amigo (máximo 30 caracteres). La nota se guarda en el registro del vínculo en el servidor y solo es visible para ti y para los administradores. Tu amigo no puede verla y no recibe ninguna notificación.",
          "El apodo que tu amigo elige para sí mismo se te muestra. Si no has establecido una nota para él, la interfaz muestra su propio apodo."
        ]
      },
      {
        "h": "3. Amigos y chat",
        "p": [
          "Seguimiento unilateral: las personas que añades en este dispositivo, sus etiquetas, notas privadas y preferencias de alerta se guardan solo en el localStorage local. No se suben y la otra persona no recibe ninguna notificación.",
          "Vínculo bidireccional: un lado genera un código de invitación de 12 caracteres (válido 48 horas); la relación se crea cuando el otro lado introduce el código y acepta. Cualquiera de los dos puede terminar la relación o bloquear al otro en cualquier momento.",
          "Contenido del chat: el texto del mensaje, el remitente, el tipo de mensaje (mensaje normal o aviso de cambio meteorológico), la hora de envío, la marca de retirada, la hora de lectura (lastReadAt) y la hora de actividad usada para el aviso «acaba de pasar» (peerActiveAt) se guardan en el servidor.",
          "Límites de envío: los usuarios normales pueden enviar 30 mensajes al día, de 140 caracteres como máximo cada uno; los usuarios con código canjeado o en una relación de largo plazo no tienen límite diario. Todos los usuarios están limitados a 10 mensajes por minuto (límite antifraude). Un mensaje puede retirarse en los 2 minutos posteriores al envío; tras la retirada se borra el texto y solo queda la marca de retirada.",
          "Archivo y eliminación: el historial de chat se archiva de forma permanente en el servidor en fragmentos mensuales comprimidos con gzip. Terminar la relación, que caduque o bloquear no elimina el historial. «Eliminar conversación» solo borra lo que se muestra en las interfaces de ambas aplicaciones; el archivo del servidor se conserva. Este dispositivo solo almacena en caché los últimos 200 mensajes para apertura rápida y lectura sin conexión.",
          "Duración de la relación: una relación no permanente caduca por defecto tras 90 días sin interacción y se prorroga automáticamente cuando alguna de las partes interactúa; el número de días puede ajustarse en el panel de administración.",
          "Exportación: puedes exportar en cualquier momento, desde la app, el historial de chat en el que participaste como archivo TXT; solo puede exportarlo la parte que posee sus propias credenciales de sesión."
        ]
      },
      {
        "h": "4. Códigos de canje",
        "p": [
          "Puedes introducir un código de canje en la aplicación para desbloquear mensajes ilimitados. El servidor usa el hash SHA-256 del código como clave de almacenamiento; tras un canje correcto, el código en claro se borra de inmediato y solo se conservan sus últimos caracteres, junto con el tipo de plan y la hora de canje. El estado del canje también se guarda en este dispositivo (clave localStorage apexon.redeem.v1).",
          "Para evitar abusos, los intentos fallidos de canje se cuentan por IP en el servidor; 10 fallos en una hora registran un evento de control de riesgos en el perfil de usuario."
        ]
      },
      {
        "h": "5. Comentarios",
        "p": [
          "Puedes enviar comentarios de texto (máximo 1000 caracteres) a través de la entrada de comentarios, con un dato de contacto opcional (máximo 120 caracteres, como un correo electrónico o una cuenta). El envío incluye el hash del dispositivo, la plataforma, el sistema, la versión de la aplicación, la dirección IP y la hora de envío, y se usa solo para responderte e investigar problemas."
        ]
      },
      {
        "h": "6. Almacenamiento local",
        "p": [
          "Los siguientes datos se guardan solo en el localStorage de tu dispositivo y no se suben automáticamente. Borrar la caché o desinstalar la app los elimina:",
          "apexon_device_id (ID de dispositivo aleatorio), apexon_cities / apexon_last_location / apexon_settings (ciudades, última ubicación, tema, idioma, unidades y otros ajustes), apexon_bonds (relaciones y caché local), apexon_bond_msgs (caché de los últimos 200 mensajes), apexon_bond_sent (contador diario de envíos), apexon_bond_pull (última sincronización), apexon_bond_limits (información de cuota), apexon_bond_dnd (franjas de no molestar), apexon_my_nickname (mi apodo), apexon_people / apexon_people_wx / apexon_person_notes (personas a cargo unilaterales, etiquetas y notas), apexon_promises (promesas del tiempo y aniversarios), apexon_letters / apexon_day_capsule / apexon_heirloom (contenido conmemorativo), apexon_diary_v1 (diario del tiempo), apexon_daily_history / apexon_city_snapshots (caché de historial local), apexon_bp_prefs (preferencias de blueprint), apexon_sync_code / apexon_sync_at (código y hora de sincronización en la nube opcionales), apexon.redeem.v1 (estado de canje) y contenido sin enviar, como borradores.",
          "Si utilizas activamente la función «Sincronización en la nube», tu lista de ciudades, ajustes, última ubicación, personas seguidas y notas, y preferencias de blueprint se suben al servidor y se guardan bajo el hash SHA-256 de tu código de sincronización; el servidor no guarda el código en claro. Si no usas esta función, no se sube nada."
        ]
      },
      {
        "h": "7. Uso de la información",
        "p": [
          "Consulta y visualización del tiempo: procesar ubicación, búsqueda de ciudades, tiempo en tiempo real, pronósticos por horas y varios días, calidad del aire, índices de vida y alertas meteorológicas.",
          "Amigos y chat: crear y mantener vínculos, enviar y recibir mensajes, archivar por meses, sincronizar el estado de lectura y la hora de actividad, y mostrar el aviso «acaba de pasar».",
          "Antifraude y control de riesgos: aplicar los límites de 30 mensajes al día y 10 por minuto, prevenir intentos masivos de códigos de canje, detectar comportamientos anómalos y aplicar bloqueos de dispositivo e IP.",
          "Estadísticas y mejora del servicio: métricas agregadas como volumen de solicitudes, volumen de mensajes, nuevos vínculos, canjes y dispositivos activos, usadas para planificación de capacidad, diagnóstico de fallos y mejora de funciones.",
          "Seguridad y cumplimiento: auditoría de operaciones administrativas, gestión de disputas y cumplimiento de requisitos legales.",
          "No usamos esta información para publicidad ni vendemos tus datos personales."
        ]
      },
      {
        "h": "8. Acceso administrativo y permisos",
        "p": [
          "Los administradores inician sesión en el panel de administración con una contraseña y una segunda verificación (TOTP). El panel puede mostrar perfiles de usuario (apodo, hash del dispositivo, plataforma, sistema, versión, primera y última visita, contadores de solicitudes y mensajes, uso, puntuación de riesgo, notas de administrador), direcciones IP y su historial, estado y últimos caracteres del canje, relaciones de amistad y las observaciones definidas por cada lado, así como el contenido del archivo de chat.",
          "Los permisos de administrador se usan únicamente para operación, seguridad y cumplimiento: atender problemas de usuarios, investigar abusos, responder a tus solicitudes o cumplir requisitos legales. Toda acción administrativa (incluida la consulta de archivos de chat sensibles) se registra en un registro de auditoría con el tipo de acción, el actor, el objetivo y la hora, y se elimina según el plazo de conservación. Las interfaces administrativas solo existen en el panel; la app para usuarios no ofrece entrada de administración, por lo que los usuarios no pueden eludir estos permisos ni la auditoría."
        ]
      },
      {
        "h": "9. Control de riesgos y bloqueos",
        "p": [
          "Para mantener la disponibilidad del servicio, los comportamientos anómalos (solicitudes de alta frecuencia, creación masiva de vínculos, envío masivo de mensajes, intentos repetidos de códigos de canje, elusión de límites de velocidad, etc.) pueden activar medidas: silencio temporal, prohibición de crear nuevos vínculos, bloqueo del dispositivo (que sigue vigente aunque cambies de IP) o bloqueo de IP o de rangos de IP.",
          "Los eventos de control de riesgos y la puntuación de riesgo se guardan en el perfil de usuario. Si crees que se te marcó por error, contáctanos mediante «Ajustes → Privacidad y comentarios» en la app o en support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Conservación de datos",
        "p": [
          "Archivo de chat: se conserva de forma permanente en fragmentos mensuales; no se elimina cuando una relación termina, caduca o se bloquea, salvo obligación legal o solicitud de eliminación tuya.",
          "Los datos operativos, como perfiles y registros de actividad (incluidas hasta cinco IP recientes y las fechas activas de los últimos 14 días), estadísticas diarias, registros de auditoría y comentarios, se eliminan según el plazo de conservación. El plazo predeterminado es de 90 días para parte de los datos operativos; este parámetro se configura mediante la política del sitio y puede ajustarse en el panel de administración.",
          "Los contadores de IP activas caducan en una ventana móvil de 24 horas. Los datos que superan el plazo de conservación se eliminan automáticamente; el archivo de chat sigue la regla del primer párrafo de esta sección."
        ]
      },
      {
        "h": "11. Servicios de terceros",
        "p": [
          "QWeather: proporciona datos de tiempo, calidad del aire y alertas; las solicitudes se reenvían mediante nuestro proxy del servidor y el paquete de la aplicación no contiene claves de API.",
          "Supabase: proporciona el proxy de Edge Function y la gestión de cuotas de solicitudes que reenvían las solicitudes de clima y geocodificación, cuando corresponde.",
          "Cloudflare: alojamiento de Workers / KV, reenvío de solicitudes, geolocalización por IP y aceleración de red.",
          "Lemon Squeezy: se usa solo como caja de pago cuando haces una donación voluntaria; no accedemos ni almacenamos tu número de tarjeta, y la información de pago la procesa Lemon Squeezy.",
          "Cada tercero procesa los datos según su propia política de privacidad. Solo transmitimos los campos mínimos necesarios para prestar el servicio (como coordenadas de búsqueda, palabras clave de ciudad o identificadores de solicitud), y no proporcionamos tu contenido de chat, apodo ni observaciones a estos terceros."
        ]
      },
      {
        "h": "12. Seguridad de los datos",
        "p": [
          "Seguridad del transporte: toda la comunicación entre la app y el servidor se cifra mediante HTTPS.",
          "Identificadores y permisos: el ID original del dispositivo nunca se sube; el servidor solo guarda su hash SHA-256. El panel de administración usa contraseña y autenticación de dos factores (TOTP). Los permisos de administrador siguen el principio de mínimo privilegio y toda acción administrativa se registra en un registro de auditoría.",
          "Aplicamos medidas técnicas y organizativas razonables para proteger los datos, pero ningún sistema puede garantizar una seguridad absoluta. Si ocurre un incidente de seguridad, notificaremos a los afectados y tomaremos las medidas correctoras exigidas por la ley."
        ]
      },
      {
        "h": "13. Protección de menores",
        "p": [
          "Las donaciones son solo para adultos. Los menores deben usar este servicio con el consentimiento y la orientación de un padre, madre o tutor y no deben hacer donaciones. Si un menor dona sin el consentimiento de su tutor, este puede contactarnos para solicitar el reembolso íntegro.",
          "Si descubrimos que se han recopilado datos personales de un menor sin el consentimiento de su tutor, los eliminaremos lo antes posible tras verificarlo."
        ]
      },
      {
        "h": "14. Tus derechos",
        "p": [
          "Consulta y corrección: contáctanos mediante «Ajustes → Privacidad y comentarios» en la app o por correo electrónico para consultar o corregir tu apodo, observaciones y datos similares.",
          "Exportación: exporta tu propio historial de chat como archivo TXT en la app o exporta una copia de seguridad local; el historial de chat solo puede exportarlo la parte que posee sus propias credenciales de sesión.",
          "Eliminación: termina una relación en cualquier momento, elimina una conversación (solo borra la visualización en ambas interfaces) o solicita la eliminación de tu perfil personal.",
          "Retirada del consentimiento: deja de usar el servicio y borra los datos locales (incluida la limpieza de la caché o la desinstalación de la app); la retirada no afecta al tratamiento realizado antes de ella sobre la base de tu consentimiento.",
          "Estas solicitudes pueden enviarse mediante «Ajustes → Privacidad y comentarios» en la app o a support@apexon.qzz.io. Las atendemos lo antes posible tras su recepción, normalmente en un plazo de 15 días hábiles."
        ]
      },
      {
        "h": "15. Contacto y solicitudes de eliminación",
        "p": [
          "Si tienes dudas sobre esta política o necesitas consultar, corregir, exportar o eliminar datos personales, envía una solicitud mediante «Ajustes → Privacidad y comentarios» en la app o escribe a support@apexon.qzz.io.",
          "Al solicitar la eliminación de tu perfil personal, indica la información relacionada con tu identificador de dispositivo para poder verificarla. Atendemos las solicitudes lo antes posible tras su recepción, normalmente en un plazo de 15 días hábiles.",
          "Si no estás de acuerdo con el resultado, puedes contactarnos de nuevo por el mismo canal."
        ]
      },
      {
        "h": "16. Actualización de la política y fecha de entrada en vigor",
        "p": [
          "Esta política es la versión 2.10.0, actualizada y vigente desde el 2026-12-27.",
          "Si la política cambia de forma importante, lo anunciaremos en la aplicación o mostraremos un aviso y pediremos tu consentimiento de nuevo antes de que sigas usando el servicio. Seguir usando el servicio implica aceptar la política actualizada."
        ]
      }
    ]
  },
  "pt": {
    "title": "Política de Privacidade",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Informações que coletamos",
        "p": [
          "Ao usar o APEXON Tempo, as seguintes informações são coletadas para prestar o serviço: um identificador de dispositivo, endereços IP e histórico de IP, informações de plataforma e sistema, versão do aplicativo, contadores de uso e a cidade ou localização atual que você fornece após conceder a permissão.",
          "Identificador de dispositivo: na primeira execução, o aplicativo gera aleatoriamente um ID de dispositivo (salvo localmente no localStorage com a chave apexon_device_id). O servidor aplica SHA-256 para gerar um devHash, usado como chave do perfil de usuário. Não usamos o ID bruto do dispositivo como identificador do perfil.",
          "Endereço IP: o IP de origem de cada solicitação é registrado. O perfil de usuário mantém até cinco IPs recentes, com país, região, cidade e operadora obtidos dos dados de solicitação da Cloudflare. Contadores de IP ativos expiram em uma janela móvel de 24 horas.",
          "Dispositivo e versão: plataforma (android / ios / windows / web), versão do sistema operacional, versão do aplicativo, User-Agent (truncado em 120 caracteres) e, opcionalmente, modelo do dispositivo.",
          "Comportamento de uso: número de solicitações, contagem por ação, total de mensagens enviadas, contador diário de envios, datas ativas dos últimos 14 dias, eventos de controle de risco e pontuação de risco, bem como as notas de administrador registradas no perfil do usuário.",
          "Localização e cidade: latitude e longitude só são obtidas após você autorizar a localização no sistema ou navegador, e servem para consultar o tempo local. Se recusar, você pode buscar uma cidade manualmente. Quando não há localização disponível, a região deduzida do IP é usada para estimar uma localização em nível de cidade. Suas cidades selecionadas, a última localização e as pessoas acompanhadas unilateralmente ficam neste dispositivo; ao criar um vínculo bidirecional, o nome da cidade e as coordenadas são enviados ao servidor para mostrar o tempo da sua cidade ao seu amigo."
        ]
      },
      {
        "h": "2. Conta e apelidos",
        "p": [
          "O serviço não possui um sistema de contas tradicional: não exige número de telefone, e-mail ou senha. Você pode definir um apelido (máximo 12 caracteres) para que seu amigo o reconheça dentro de um vínculo.",
          "Você pode definir uma observação unilateral para um amigo (máximo 30 caracteres). A observação fica salva no registro do vínculo no servidor e é visível apenas para você e para os administradores. Seu amigo não pode vê-la e não recebe notificação.",
          "O apelido que seu amigo escolhe para si é mostrado a você. Se você não definiu uma observação para ele, a interface exibe o apelido dele."
        ]
      },
      {
        "h": "3. Amigos e chat",
        "p": [
          "Acompanhamento unilateral: as pessoas adicionadas neste dispositivo, seus rótulos, notas privadas e preferências de alerta ficam salvos apenas no localStorage local. Não são enviados e a outra pessoa não recebe nenhuma notificação.",
          "Vínculo bidirecional: um lado gera um código de convite de 12 caracteres (válido por 48 horas); a relação é criada quando o outro lado insere o código e aceita. Qualquer um dos lados pode encerrar a relação ou bloquear o outro a qualquer momento.",
          "Conteúdo do chat: o texto da mensagem, o remetente, o tipo de mensagem (mensagem normal ou aviso de mudança do tempo), o horário de envio, a marca de recolhimento, o horário de leitura (lastReadAt) e o horário de atividade usado para o aviso “acabou de passar” (peerActiveAt) ficam salvos no servidor.",
          "Limites de envio: usuários comuns podem enviar 30 mensagens por dia, com no máximo 140 caracteres cada; usuários com código resgatado ou em relacionamento de longo prazo não têm limite diário. Todos os usuários são limitados a 10 mensagens por minuto (limite antifraude). Uma mensagem pode ser recolhida em até 2 minutos após o envio; após o recolhimento, o texto é apagado e resta apenas a marca de recolhimento.",
          "Arquivo e exclusão: o histórico de chat é arquivado permanentemente no servidor em fragmentos mensais compactados com gzip. Encerrar a relação, expirar ou bloquear não exclui o histórico. “Excluir conversa” apenas limpa a exibição nas interfaces dos dois aplicativos; o arquivo do servidor é mantido. Este dispositivo armazena em cache apenas as últimas 200 mensagens para abertura rápida e leitura offline.",
          "Duração da relação: uma relação não permanente expira por padrão após 90 dias sem interação e é prorrogada automaticamente quando qualquer lado interage; o número de dias pode ser ajustado no painel administrativo.",
          "Exportação: você pode exportar a qualquer momento, no app, o histórico de chat do qual participou como arquivo TXT; somente a parte que possui suas próprias credenciais de sessão pode exportá-lo."
        ]
      },
      {
        "h": "4. Códigos de resgate",
        "p": [
          "Você pode inserir um código de resgate no aplicativo para desbloquear mensagens ilimitadas. O servidor usa o hash SHA-256 do código como chave de armazenamento; após o resgate bem-sucedido, o código em texto claro é apagado imediatamente e apenas seus últimos caracteres são mantidos, junto com o tipo de plano e o horário do resgate. O estado do resgate também é salvo neste dispositivo (chave localStorage apexon.redeem.v1).",
          "Para evitar abusos, as tentativas falhas de resgate são contadas por IP no servidor; 10 falhas em uma hora registram um evento de controle de risco no perfil do usuário."
        ]
      },
      {
        "h": "5. Comentários",
        "p": [
          "Você pode enviar comentários em texto (máximo 1000 caracteres) pela entrada de comentários, com um contato opcional (máximo 120 caracteres, como e-mail ou conta). O envio inclui o hash do dispositivo, plataforma, sistema, versão do aplicativo, endereço IP e horário do envio, e é usado apenas para responder a você e investigar problemas."
        ]
      },
      {
        "h": "6. Armazenamento local",
        "p": [
          "Os dados a seguir ficam salvos apenas no localStorage do seu dispositivo e não são enviados automaticamente. Limpar o cache ou desinstalar o app os exclui:",
          "apexon_device_id (ID de dispositivo aleatório), apexon_cities / apexon_last_location / apexon_settings (cidades, última localização, tema, idioma, unidades e outras configurações), apexon_bonds (relações e cache local), apexon_bond_msgs (cache das últimas 200 mensagens), apexon_bond_sent (contador diário de envios), apexon_bond_pull (última busca), apexon_bond_limits (informações de cota), apexon_bond_dnd (horários de não perturbe), apexon_my_nickname (meu apelido), apexon_people / apexon_people_wx / apexon_person_notes (pessoas sob cuidado unilateral, rótulos e notas), apexon_promises (promessas do tempo e aniversários), apexon_letters / apexon_day_capsule / apexon_heirloom (conteúdo comemorativo), apexon_diary_v1 (diário do tempo), apexon_daily_history / apexon_city_snapshots (cache de histórico local), apexon_bp_prefs (preferências do blueprint), apexon_sync_code / apexon_sync_at (código e horário de sincronização na nuvem opcionais), apexon.redeem.v1 (estado de resgate) e conteúdo não enviado, como rascunhos.",
          "Se você usar ativamente o recurso “Sincronização na nuvem”, sua lista de cidades, configurações, última localização, pessoas acompanhadas e notas, e preferências de blueprint são enviadas ao servidor e salvas sob o hash SHA-256 do seu código de sincronização; o servidor não guarda o código em texto claro. Se não usar esse recurso, nada é enviado."
        ]
      },
      {
        "h": "7. Uso das informações",
        "p": [
          "Consulta e exibição do tempo: processar localização, busca de cidades, tempo em tempo real, previsões por hora e de vários dias, qualidade do ar, índices de vida e alertas meteorológicos.",
          "Amigos e chat: criar e manter vínculos, enviar e receber mensagens, arquivar por mês, sincronizar status de leitura e horário de atividade, e mostrar o aviso “acabou de passar”.",
          "Antifraude e controle de risco: aplicar os limites de 30 mensagens por dia e 10 por minuto, prevenir tentativas em massa de códigos de resgate, detectar comportamentos anômalos e aplicar bloqueios de dispositivo e IP.",
          "Estatísticas e melhoria do serviço: métricas agregadas como volume de solicitações, volume de mensagens, novos vínculos, resgates e dispositivos ativos, usadas para planejamento de capacidade, diagnóstico de falhas e melhoria de recursos.",
          "Segurança e conformidade: auditoria de operações administrativas, tratamento de disputas e cumprimento de exigências legais.",
          "Não usamos essas informações para publicidade nem vendemos seus dados pessoais."
        ]
      },
      {
        "h": "8. Acesso administrativo e permissões",
        "p": [
          "Os administradores entram no painel administrativo com uma senha e uma segunda verificação (TOTP). O painel pode exibir perfis de usuário (apelido, hash do dispositivo, plataforma, sistema, versão, primeira e última visita, contadores de solicitações e mensagens, uso, pontuação de risco, notas de administrador), endereços IP e seu histórico, status e últimos caracteres do resgate, relações de amizade e as observações definidas por cada lado, além do conteúdo do arquivo de chat.",
          "As permissões de administrador são usadas apenas para operação, segurança e conformidade: atender problemas de usuários, investigar abusos, responder às suas solicitações ou cumprir exigências legais. Toda ação administrativa (incluindo a consulta de arquivos de chat sensíveis) é registrada em um log de auditoria com o tipo de ação, o autor, o alvo e o horário, e é excluída conforme o prazo de retenção. As interfaces administrativas existem apenas no painel; o app do usuário não oferece entrada administrativa, portanto os usuários não podem contornar essas permissões nem a auditoria."
        ]
      },
      {
        "h": "9. Controle de risco e bloqueios",
        "p": [
          "Para manter a disponibilidade do serviço, comportamentos anômalos (solicitações de alta frequência, criação em massa de vínculos, envio em massa de mensagens, tentativas repetidas de códigos de resgate, contorno de limites de taxa etc.) podem acionar medidas: silenciamento temporário, proibição de criar novos vínculos, bloqueio do dispositivo (que continua valendo após trocar de IP) ou bloqueio de IP / faixa de IP.",
          "Os eventos de controle de risco e a pontuação de risco ficam salvos no perfil do usuário. Se você acredita ter sido marcado por engano, fale conosco em “Configurações → Privacidade e comentários” no app ou pelo e-mail support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Retenção de dados",
        "p": [
          "Arquivo de chat: mantido permanentemente em fragmentos mensais; não é excluído quando a relação termina, expira ou é bloqueada, salvo exigência legal ou solicitação de exclusão sua.",
          "Dados operacionais, como perfis e registros de atividade (incluindo até cinco IPs recentes e as datas ativas dos últimos 14 dias), estatísticas diárias, logs de auditoria e comentários, são excluídos conforme o prazo de retenção. O prazo padrão é de 90 dias para parte dos dados operacionais; esse parâmetro é definido pela política do site e pode ser ajustado no painel administrativo.",
          "Os contadores de IP ativas expiram em uma janela móvel de 24 horas. Os dados além do prazo de retenção são excluídos automaticamente; o arquivo de chat segue a regra do primeiro parágrafo desta seção."
        ]
      },
      {
        "h": "11. Serviços de terceiros",
        "p": [
          "QWeather: fornece dados de tempo, qualidade do ar e alertas; as solicitações são encaminhadas pelo nosso proxy no servidor e o pacote do aplicativo não contém chaves de API.",
          "Supabase: fornece o proxy Edge Function e o gerenciamento de cotas de solicitações que encaminham as solicitações de clima e geocodificação, quando aplicável.",
          "Cloudflare: hospedagem de Workers / KV, encaminhamento de solicitações, geolocalização por IP e aceleração de rede.",
          "Lemon Squeezy: usado apenas como caixa de pagamento quando você faz uma doação voluntária; não acessamos nem armazenamos o número do seu cartão, e as informações de pagamento são tratadas pela Lemon Squeezy.",
          "Cada terceiro trata os dados conforme sua própria política de privacidade. Transmitimos apenas os campos mínimos necessários para prestar o serviço (como coordenadas de busca, palavras-chave de cidade ou identificadores de solicitação), e não fornecemos seu conteúdo de chat, apelido ou observações a esses terceiros."
        ]
      },
      {
        "h": "12. Segurança dos dados",
        "p": [
          "Segurança do transporte: toda a comunicação entre o app e o servidor é criptografada com HTTPS.",
          "Identificadores e permissões: o ID original do dispositivo nunca é enviado; o servidor guarda apenas seu hash SHA-256. O painel administrativo usa senha e autenticação de dois fatores (TOTP). As permissões de administrador seguem o princípio do menor privilégio e toda ação administrativa é registrada em um log de auditoria.",
          "Aplicamos medidas técnicas e organizacionais razoáveis para proteger os dados, mas nenhum sistema pode garantir segurança absoluta. Se ocorrer um incidente de segurança, notificaremos os afetados e tomaremos as medidas corretivas exigidas por lei."
        ]
      },
      {
        "h": "13. Proteção de menores",
        "p": [
          "As doações são destinadas apenas a adultos. Menores devem usar este serviço com o consentimento e a orientação de pais ou responsáveis e não devem fazer doações. Se um menor doar sem o consentimento do responsável, este pode nos contatar para solicitar o reembolso integral.",
          "Se descobrirmos que dados pessoais de um menor foram coletados sem o consentimento do responsável, os excluiremos o mais rápido possível após verificação."
        ]
      },
      {
        "h": "14. Seus direitos",
        "p": [
          "Consulta e correção: fale conosco em “Configurações → Privacidade e comentários” no app ou por e-mail para consultar ou corrigir seu apelido, observações e informações semelhantes.",
          "Exportação: exporte seu próprio histórico de chat como arquivo TXT no app ou exporte um backup local; o histórico de chat só pode ser exportado pela parte que possui suas próprias credenciais de sessão.",
          "Exclusão: encerre uma relação a qualquer momento, exclua uma conversa (apenas limpa a exibição nas duas interfaces) ou solicite a exclusão do seu perfil pessoal.",
          "Retirada do consentimento: pare de usar o serviço e limpe os dados locais (incluindo limpar o cache ou desinstalar o app); a retirada não afeta o tratamento realizado antes dela com base no seu consentimento.",
          "Essas solicitações podem ser feitas em “Configurações → Privacidade e comentários” no app ou pelo e-mail support@apexon.qzz.io. Atendemos o mais rápido possível após o recebimento, normalmente em até 15 dias úteis."
        ]
      },
      {
        "h": "15. Contato e solicitações de exclusão",
        "p": [
          "Se tiver dúvidas sobre esta política ou precisar consultar, corrigir, exportar ou excluir dados pessoais, envie uma solicitação em “Configurações → Privacidade e comentários” no app ou escreva para support@apexon.qzz.io.",
          "Ao solicitar a exclusão do seu perfil pessoal, informe os dados relacionados ao identificador do dispositivo para permitir a verificação. Atendemos as solicitações o mais rápido possível após o recebimento, normalmente em até 15 dias úteis.",
          "Se discordar do resultado, você pode falar conosco novamente pelo mesmo canal."
        ]
      },
      {
        "h": "16. Atualização da política e data de vigência",
        "p": [
          "Esta política é a versão 2.10.0, atualizada e vigente em 2026-12-27.",
          "Se a política mudar de forma relevante, anunciaremos no aplicativo ou mostraremos um aviso e pediremos seu consentimento novamente antes de você continuar usando o serviço. Continuar usando o serviço significa aceitar a política atualizada."
        ]
      }
    ]
  },
  "ru": {
    "title": "Политика конфиденциальности",
    "updated": "2026-12-27",
    "sections": [
      {
        "h": "1. Какие данные мы собираем",
        "p": [
          "При использовании APEXON Погода собираются следующие данные, необходимые для работы сервиса: идентификатор устройства, IP-адреса и история IP, сведения о платформе и системе, версия приложения, счётчики использования, а также текущий город или местоположение, которые вы передаёте после предоставления разрешения.",
          "Идентификатор устройства: при первом запуске приложение случайным образом создаёт ID устройства (хранится локально в localStorage под ключом apexon_device_id). Сервер вычисляет его хеш SHA-256 и получает devHash, который используется как ключ профиля пользователя. Мы не используем исходный ID устройства в качестве идентификатора профиля.",
          "IP-адрес: для каждого запроса записывается исходный IP. В профиле пользователя хранятся до пяти последних IP, а также страна, регион, город и оператор связи из данных запроса Cloudflare. Кроме того, ведётся счётчик активных IP, срок хранения которого скользяще истекает через 24 часа.",
          "Устройство и версия: платформа (android / ios / windows / web), версия операционной системы, версия приложения, User-Agent (обрезается до 120 символов) и, при наличии, модель устройства.",
          "Использование: число запросов, количество действий по типам, общее число отправленных сообщений, дневной счётчик отправки, даты активности за последние 14 дней, события контроля рисков и оценка риска, а также заметки администратора, которые администраторы вносят в профиль пользователя.",
          "Местоположение и город: широта и долгота запрашиваются только после разрешения геолокации в системе или браузере и используются для получения местной погоды. При отказе можно найти город вручную. Если определить местоположение невозможно, регион по IP используется для приблизительной оценки на уровне города. Выбранные города, последнее местоположение и односторонние записи «заботы» хранятся на этом устройстве; при создании двусторонней связи название города и координаты отправляются на сервер, чтобы показать вашему другу погоду в вашем городе."
        ]
      },
      {
        "h": "2. Аккаунт и псевдонимы",
        "p": [
          "В сервисе нет традиционной системы аккаунтов: номер телефона, электронная почта и пароль не требуются. Вы можете задать себе псевдоним (до 12 символов), чтобы друг узнавал вас в связи.",
          "Вы можете задать одностороннюю заметку для друга (до 30 символов). Заметка хранится в записи связи на сервере и видна только вам и администраторам. Друг её не видит и не получает уведомлений.",
          "Псевдоним, который друг задал для себя, показывается вам. Если вы не задали для него заметку, интерфейс отображает его собственный псевдоним."
        ]
      },
      {
        "h": "3. Друзья и чат",
        "p": [
          "Односторонняя забота: добавленные на этом устройстве люди, их подписи, личные заметки и настройки оповещений хранятся только в локальном localStorage. Они не отправляются, и другой человек не получает никаких уведомлений.",
          "Двусторонняя связь: одна сторона создаёт 12-значный код приглашения (действует 48 часов); связь возникает после того, как другая сторона введёт код и подтвердит. Любая из сторон может в любой момент разорвать связь или заблокировать другую.",
          "Содержимое чата: текст сообщения, отправитель, тип сообщения (обычное сообщение или уведомление о резкой смене погоды), время отправки, отметка об отзыве, время прочтения (lastReadAt) и время активности для подсказки «только что заходил» (peerActiveAt) сохраняются на сервере.",
          "Ограничения отправки: обычные пользователи могут отправлять 30 сообщений в день, до 140 символов каждое; пользователи с активированным кодом или в долгосрочных отношениях не имеют дневного лимита. Для всех пользователей действует ограничение 10 сообщений в минуту (защита от злоупотреблений). Сообщение можно отозвать в течение 2 минут после отправки; после отзыва текст стирается, остаётся только отметка об отзыве.",
          "Архивирование и удаление: история чата навсегда архивируется на сервере ежемесячными фрагментами, сжатыми gzip. Разрыв связи, истечение срока или блокировка не удаляют историю. «Удалить переписку» очищает только отображение в интерфейсах обоих приложений; архив на сервере сохраняется. На этом устройстве кешируются только последние 200 сообщений для быстрого открытия и чтения офлайн.",
          "Срок отношений: непостоянные отношения по умолчанию истекают через 90 дней без взаимодействия и автоматически продлеваются при взаимодействии любой из сторон; количество дней можно изменить в панели администратора.",
          "Экспорт: вы можете в любой момент экспортировать в приложении историю чата, в котором участвовали, в файл TXT; экспорт доступен только стороне, владеющей собственными учётными данными сессии."
        ]
      },
      {
        "h": "4. Коды активации",
        "p": [
          "Вы можете ввести код активации в приложении, чтобы открыть неограниченный чат. Сервер использует хеш SHA-256 кода в качестве ключа хранения; после успешной активации открытый код немедленно стирается, сохраняются только его последние символы, а также тип тарифа и время активации. Статус активации также хранится на этом устройстве (ключ localStorage apexon.redeem.v1).",
          "Для предотвращения злоупотреблений неудачные попытки активации подсчитываются на сервере по IP; 10 неудач в течение часа добавляют одно событие контроля рисков в профиль пользователя."
        ]
      },
      {
        "h": "5. Обратная связь",
        "p": [
          "Вы можете отправить текстовый отзыв (до 1000 символов) через форму обратной связи, при желании указав контакт (до 120 символов, например e-mail или аккаунт). Вместе с отзывом передаются хеш идентификатора устройства, платформа, система, версия приложения, IP-адрес и время отправки; они используются только для ответа вам и разбора проблем."
        ]
      },
      {
        "h": "6. Локальное хранилище",
        "p": [
          "Следующие данные хранятся только в localStorage на вашем устройстве и не загружаются автоматически. Очистка кэша или удаление приложения удаляет их:",
          "apexon_device_id (случайный ID устройства), apexon_cities / apexon_last_location / apexon_settings (города, последнее местоположение, тема, язык, единицы измерения и другие настройки), apexon_bonds (отношения и локальный кэш), apexon_bond_msgs (кэш последних 200 сообщений), apexon_bond_sent (дневной счётчик отправки), apexon_bond_pull (время последнего получения), apexon_bond_limits (информация о лимитах), apexon_bond_dnd (часы не беспокоить), apexon_my_nickname (мой псевдоним), apexon_people / apexon_people_wx / apexon_person_notes (односторонние подопечные, подписи и заметки), apexon_promises (погодные обещания и памятные даты), apexon_letters / apexon_day_capsule / apexon_heirloom (памятное содержимое), apexon_diary_v1 (погодный дневник), apexon_daily_history / apexon_city_snapshots (локальный кэш истории), apexon_bp_prefs (настройки blueprint), apexon_sync_code / apexon_sync_at (необязательный код и время облачной синхронизации), apexon.redeem.v1 (статус активации), а также неотправленное содержимое, например черновики.",
          "Если вы самостоятельно пользуетесь функцией «Облачная синхронизация», список городов, настройки, последнее местоположение, объекты заботы с заметками и настройки blueprint отправляются на сервер и хранятся под хешем SHA-256 вашего кода синхронизации; сервер не хранит сам код в открытом виде. Если вы не пользуетесь этой функцией, данные не отправляются."
        ]
      },
      {
        "h": "7. Как мы используем данные",
        "p": [
          "Запрос и отображение погоды: обработка геолокации, поиска городов, текущей погоды, почасовых и многодневных прогнозов, качества воздуха, индексов и предупреждений о погоде.",
          "Друзья и чат: создание и поддержание связей, отправка и получение сообщений, ежемесячное архивирование, синхронизация статуса прочтения и времени активности, показ подсказки «только что заходил».",
          "Защита от злоупотреблений и контроль рисков: применение лимитов 30 сообщений в день и 10 в минуту, защита от перебора кодов активации, выявление аномального поведения, блокировка устройств и IP.",
          "Статистика и улучшение сервиса: агрегированные показатели (объём запросов, сообщений, новые связи, активации, активные устройства), используемые для планирования мощностей, поиска неисправностей и улучшения функций.",
          "Безопасность и соответствие требованиям: аудит действий администраторов, разбор спорных ситуаций и выполнение требований законодательства.",
          "Мы не используем эти данные для рекламы и не продаём персональные данные."
        ]
      },
      {
        "h": "8. Доступ администраторов и права",
        "p": [
          "Администраторы входят в панель управления с помощью пароля и второго фактора (TOTP). Панель позволяет просматривать профили пользователей (псевдоним, хэш устройства, платформа, система, версия, время первого и последнего визита, счётчики запросов и сообщений, использование, оценка риска, заметки администратора), IP-адреса и их историю, статус активации и последние символы кода, дружеские связи и заметки, заданные каждой стороной, а также содержимое архива чатов.",
          "Права администратора используются только для эксплуатации, безопасности и соблюдения требований: обработки обращений пользователей, расследования злоупотреблений, ответа на ваши запросы или выполнения требований закона. Каждое административное действие (включая просмотр конфиденциальных архивов чатов) записывается в журнал аудита с указанием типа действия, исполнителя, объекта и времени и удаляется по истечении срока хранения. Административные интерфейсы существуют только в панели управления; в пользовательском приложении нет входа для администраторов, поэтому пользователи не могут обойти эти права и аудит."
        ]
      },
      {
        "h": "9. Контроль рисков и блокировки",
        "p": [
          "Для поддержания доступности сервиса аномальное поведение (частые запросы, массовое создание связей, флуд сообщениями, перебор кодов активации, обход ограничений частоты и т. п.) может привести к мерам: временный запрет на сообщения, запрет на создание новых связей, блокировка устройства (действует и после смены IP) или блокировка IP / диапазона IP.",
          "События контроля рисков и оценка риска хранятся в профиле пользователя. Если вы считаете, что вас отметили ошибочно, свяжитесь с нами через «Настройки → Конфиденциальность и отзывы» в приложении или по адресу support@apexon.qzz.io."
        ]
      },
      {
        "h": "10. Сроки хранения",
        "p": [
          "Архив чатов: хранится постоянно в месячных фрагментах; не удаляется при прекращении отношений, истечении срока или блокировке, кроме случаев, предусмотренных законом, или по вашему запросу на удаление.",
          "Операционные данные, такие как профили и записи активности (включая до пяти последних IP и даты активности за последние 14 дней), ежедневная статистика, журналы аудита и отзывы, удаляются в соответствии со сроком хранения. Срок по умолчанию составляет 90 дней для части операционных данных; этот параметр задаётся политикой сайта и может быть изменён в панели администратора.",
          "Счётчики активных IP истекают по скользящему окну 24 часа. Данные, превышающие срок хранения, удаляются автоматически; архив чатов подчиняется правилу первого абзаца этого раздела."
        ]
      },
      {
        "h": "11. Сторонние сервисы",
        "p": [
          "QWeather: предоставляет данные о погоде, качестве воздуха и предупреждениях; запросы передаются через прокси на стороне сервера, а пакет приложения не содержит API-ключей.",
          "Supabase: где применимо, предоставляет прокси Edge Function и управление квотами запросов для пересылки запросов погоды и геокодирования.",
          "Cloudflare: размещение Workers / KV, передача запросов, определение геолокации по IP и ускорение сети.",
          "Lemon Squeezy: используется только как касса при добровольной поддержке; мы не получаем доступ к номеру вашей карты и не храним его, платёжные данные обрабатывает Lemon Squeezy.",
          "Каждая третья сторона обрабатывает данные в соответствии со своей политикой конфиденциальности. Мы передаём только минимально необходимые для оказания услуги поля (например, координаты запроса, ключевые слова города или идентификаторы запросов) и не передаём этим сторонам содержимое чатов, псевдоним или заметки."
        ]
      },
      {
        "h": "12. Безопасность данных",
        "p": [
          "Безопасность передачи: вся связь между приложением и сервером шифруется по HTTPS.",
          "Идентификаторы и права: исходный ID устройства не загружается; сервер хранит только его хэш SHA-256. Панель управления использует пароль и двухфакторный вход TOTP. Права администраторов предоставляются по принципу минимальных привилегий, и каждое административное действие записывается в журнал аудита.",
          "Мы принимаем разумные технические и организационные меры для защиты данных, однако ни одна система не может гарантировать абсолютную безопасность. При инциденте безопасности мы уведомим затронутых пользователей и примем меры, предусмотренные законом."
        ]
      },
      {
        "h": "13. Защита несовершеннолетних",
        "p": [
          "Поддержка предназначена только для совершеннолетних. Несовершеннолетние должны пользоваться сервисом с согласия и под руководством родителей или опекунов и не должны делать пожертвования. Если несовершеннолетний сделал пожертвование без согласия опекуна, опекун может связаться с нами для полного возврата средств.",
          "Если нам станет известно, что персональные данные несовершеннолетнего были собраны без согласия опекуна, мы удалим их в кратчайшие сроки после проверки."
        ]
      },
      {
        "h": "14. Ваши права",
        "p": [
          "Доступ и исправление: свяжитесь с нами через «Настройки → Конфиденциальность и отзывы» в приложении или по электронной почте, чтобы запросить доступ или исправить псевдоним, заметки и аналогичные данные.",
          "Экспорт: экспортируйте собственную историю чата в файл TXT в приложении или экспортируйте локальную резервную копию; историю чата может экспортировать только сторона, владеющая собственными учётными данными сессии.",
          "Удаление: в любой момент прекратите отношения, удалите переписку (очищается только отображение в обоих интерфейсах) или запросите удаление личного профиля.",
          "Отзыв согласия: прекратите использование сервиса и очистите локальные данные (включая очистку кэша или удаление приложения); отзыв не влияет на обработку, выполненную до отзыва на основании вашего согласия.",
          "Такие запросы можно направить через «Настройки → Конфиденциальность и отзывы» в приложении или по адресу support@apexon.qzz.io. Мы обрабатываем их в кратчайшие сроки после получения, обычно в течение 15 рабочих дней."
        ]
      },
      {
        "h": "15. Контакты и запросы на удаление",
        "p": [
          "Если у вас есть вопросы по этой политике или вам нужно получить, исправить, экспортировать или удалить персональные данные, отправьте запрос через «Настройки → Конфиденциальность и отзывы» в приложении или напишите на support@apexon.qzz.io.",
          "При запросе на удаление личного профиля укажите сведения, связанные с идентификатором устройства, для проверки. Мы обрабатываем запросы в кратчайшие сроки после получения, обычно в течение 15 рабочих дней.",
          "Если вы не согласны с результатом, вы можете снова связаться с нами по тому же каналу."
        ]
      },
      {
        "h": "16. Обновление политики и дата вступления в силу",
        "p": [
          "Настоящая политика имеет версию 2.10.0; дата обновления и вступления в силу — 2026-12-27.",
          "В случае существенных изменений мы объявим о них в приложении или покажем уведомление и запросим согласие заново, прежде чем вы продолжите пользоваться сервисом. Продолжение использования означает согласие с обновлённой политикой."
        ]
      }
    ]
  }
};
