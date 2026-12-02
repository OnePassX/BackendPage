# 大屏前端（front）新增代码审查 · 待修改清单

> 审查日期：2026-12-02
> 审查对象：工作区未提交改动（HEAD `c09d5f3`，noVNC P1 提交）+ 新增未跟踪文件
> 审查方式：`git diff`（21 个文件，+632/−446）、新文件全文（`src/app/front/index.tsx` 1520 行、`src/app/front/login.tsx` 180 行）、管理端接口与后端实现核对
> 本文件仅为待修改清单，**未修改任何代码**，待确认后再开工。

---

## 1. 结论摘要

共 **34 项**：P0 **4 项**、P1 **16 项**、P2 **14 项**。

最需要优先决策的一件事：

> **大屏登录没有建立后台会话** —— `front/login.tsx` 调用 `/main/api/login`，而该接口（`mainControl/views.py:330`）没有写 `request.session['user_id']`；大屏里所有走管理端的操作（QuickForms 增删改、`loadAndEdit` 拉详情、内容上传、图标/字典/模式）都走 `/api/*`，由 `DrfCheckLogin` 校验 session，**未登录后台时一律 403**。目前只在「同一个浏览器已经登录过后台」的情况下才不会暴露。

另有三处在特定数据条件下**必然崩溃/白屏**，一处**必然失效**（VNC 整馆设备）。

---

## 2. 审查范围

### 2.1 本次改动分类

| 分类 | 文件 |
| --- | --- |
| 新增大屏模块 | `src/app/front/index.tsx`（新增，1520 行/91KB）、`src/app/front/login.tsx`（新增，180 行） |
| 路由/入口 | `src/main.tsx`、`src/routers/index.tsx` |
| 登录与会话相关 | `src/app/layout.tsx`、`src/app/login.tsx`、`src/api/quick.js` |
| 大屏功能小改 | `src/app/quick-create.tsx`、`src/components/quick-create/Control.tsx`、`src/components/quick-create/ContentControlPanel.tsx`、`src/components/quick-create/ExhibitLinkPanel.tsx`、`src/components/quick-create/forms/QuickForms.tsx`、`src/components/quick-create/vnc/VncPanel.tsx`、`src/api/exhibition.js`、`src/app/exhibition/pme.tsx`、`src/app/dashboard.tsx` |
| 通用/样式 | `src/components/tip-button.tsx`、`src/components/ui/resizable.tsx`、`src/index.css`、`index.html`、`package.json`、`package-lock.json`、`README.md` |

### 2.2 已核对为「正常」的部分（无需修改）

- `getExhibitTree`（`ServerDB/views.py:351`）返回 pavilion 行含 `default` 字段，pme 的默认展厅 Switch 初始值可正确回显 ✓
- 后端 `/api/pavilion/default`（`ServerDB/views.py:649`）存在，`PDefaultSerializer` 的 `default` 为 BooleanField，`P_InfoOpSerializer.set_default` 是「先全部置 False 再设目标」的单选语义 ✓
- 新路由 `/`（FrontendLogin）、`/index`（FrontendIndex）与 `src/api/session.ts` 的 `LOGIN_HASH='#/server/login'`、后台未登录跳转逻辑一致 ✓
- noVNC P1（只读切换、自动重连）本次仅被布局类改动影响（`VncPanel` 设备列表宽度）✓
- `main.tsx` Suspense 问题、lazy 问题见 P1-1（不是"改动正常"，是缺陷，列在 P1）

---

## 3. 问题总览

| 编号 | 优先级 | 模块 | 问题 | 影响 |
| --- | --- | --- | --- | --- |
| P0-1 | P0 | 大屏登录 / 后端 | 大屏登录不建立 Django session | 大屏所有管理端接口 403，编辑/添加/删除全不可用 |
| P0-2 | P0 | front/index | 无默认展厅时 `[0].id` 崩溃 | 整页白屏（TypeError） |
| P0-3 | P0 | front/index | 无 major 设备时 `[0].isOnline` 崩溃 | 整页白屏（TypeError） |
| P0-4 | P0 | VncPanel / quick.js | `get_Global_Device()` 无参 → NaN → 402 | 远程画面「整馆设备」分组永远为空 |
| P1-1 | P1 | 路由 | 全部后台路由 lazy 但无 Suspense 边界 | 页面切换白屏到 chunk 加载完，无 fallback |
| P1-2 | P1 | front/index | 展厅切换条只留注释、未实现 | 多展厅只能看默认展厅 |
| P1-3 | P1 | front/index | 折叠/展开按钮逻辑错误 | 多展厅时折叠不完整 |
| P1-4 | P1 | front/index | `changeIconColor` 第二次替换仍替换 width | 图标高度设置永远不生效 |
| P1-5 | P1 | front/login | Cookie 过期时间算错、无 path、密码存 cookie、user_id 硬编码 | 登录态不可控/不可清理、安全隐患 |
| P1-6 | P1 | front/index | 退出登录清 cookie 不彻底 | 退出后仍可能保留登录态 |
| P1-7 | P1 | front/login | 登录成功 toast 取错字段 `res.msg` | 提示内容缺失（undefined） |
| P1-8 | P1 | front/login | 登录页强依赖 `eh_message` 接口 | 接口失败整页只有背景，无法登录 |
| P1-9 | P1 | front/login | 无 loading / 无防重复提交 | 连点产生多次登录请求 |
| P1-10 | P1 | front/index | 60s `setInterval` 无清理 | 定时器泄漏、卸载后 setState |
| P1-11 | P1 | front/index | `Number(location.search.split('=')[1])` 得到 NaN | currentPavilion 被置为 NaN，展区列表异常 |
| P1-12 | P1 | front/index | 仅从 `location.state` 取 userInfo | 直接访问 `/index` 会跳走 |
| P1-13 | P1 | front/index | `showAdminEdit` 恒为 true，role_name 未参与权限 | 任意登录用户都能编辑 |
| P1-14 | P1 | front/index | 内容类型图标路径 `./src/assets/*.png` | 生产构建后 404 |
| P1-15 | P1 | front/index | `modelList.length > 1` 时软件模式块才显示 | 单模式环境看不到软件模式 |
| P1-16 | P1 | pme | 默认展厅 Switch 无 pending/失败反馈 | 连点/失败时状态与后端可能不一致 |
| P2-1 | P2 | Control.tsx | 音量按钮硬编码 `86%`、无交互 | 占位功能未接真实数据 |
| P2-2 | P2 | quick.js | 12 处非法 `Content-Type: application/form-data` | 隐患（当前靠浏览器覆盖） |
| P2-3 | P2 | quick.js | `quickClient` 硬编码 `http://192.168.4.43:8004` | 换 IP/域名/https 需改代码 |
| P2-4 | P2 | front/login | crypto-js 无类型声明、DES 固定密钥 | 无类型保障、加密强度弱 |
| P2-5 | P2 | index.css | body `width:100%; height:100vh` 全局生效 | 可能影响后台页面布局/滚动 |
| P2-6 | P2 | index.html | viewport `user-scalable=no` | 可访问性问题（Kiosk 场景可接受） |
| P2-7 | P2 | routers | FrontendIndex（91KB）/QuickCreate 仍同步导入 | 首包大、拆分不彻底 |
| P2-8 | P2 | front/index + quick-create | 大量逻辑重复（SelectableList/颜色/控制树/设备加载） | 后续维护成本 |
| P2-9 | P2 | 全局 | 无 ErrorBoundary | 任一渲染异常整页白屏 |
| P2-10 | P2 | front/index | 大屏数据不自动刷新（仅时间定时器） | 状态可能过期 |
| P2-11 | P2 | tip-button | onClick 类型 `(e?: any) => void` | 类型安全性差 |
| P2-12 | P2 | front/index 等 | 未使用导入/死代码（ButtonGroupText、baseButton、SkeletonView 等） | 体积与可读性 |
| P2-13 | P2 | quick.js | `get_Global_Device` 改签名后需确认全部调用点 | 遗漏调用会静默失败 |
| P2-14 | P2 | 后台展厅列表 | `P_InfoSerializer` 不含 `default` | 列表页无法展示「默认展厅」标识（如需要） |

---

## 4. P0：阻断级问题（先修）

### P0-1 大屏登录不建立后台会话，管理端接口全部 403

**现象**：大屏页面能登录（`/main/api/login` 返回 200），但页面内所有「添加/编辑/删除」在打开表单后提交失败；`loadAndEdit` 拉取完整详情也失败。控制台为 403 `未登录或登录已过期`。

**位置 / 证据**
- 前端登录：`src/app/front/login.tsx:32` `getLoginData` → `@/api/quick.js:37` `getLogin` → `POST /main/api/login`。
- 后端登录：`ServerControl_V4/serverControl/mainControl/views.py:280-338`，第 **330** 行 `##request.session["success_api"] = "200"` 被注释 —— **登录成功不写 session**。
- 管理端鉴权：`ServerControl_V4/utils/drf_auth.py` 的 `DrfCheckLogin.has_permission` 只检查 `request.session.get('user_id')`；无 session 抛 403。
- 大屏的管理端调用：`src/components/quick-create/forms/QuickForms.tsx:40-43` 导入 `@/api/exhibition`、`@/api/device`、`@/api/model`、`@/api/icon`；`front/index.tsx` 的 `loadAndEdit` 使用 `getMachineList / getExhibitList / getContentList / getDeviceList / getCodeList` 等管理端接口。
- 实测（无 Cookie）：`GET http://192.168.4.43:8004/pavilion/list` → **403**。

**影响**：大屏的编辑能力属于「看起来有、实际不可用」。仅当同一浏览器先登录过后台（有 `sessionid` Cookie）时才正常。

**修复方案（需决策）**

- **方案 A（推荐，改后端一行 + 部署同源）**：
  - 后端 `loginView` 登录成功后写 `request.session['user_id'] = obj.id`；
  - 管理请求必须同源携带 Cookie：生产由 nginx 同域反代 `/main/api`、`/api`，开发在 `vite.config.ts` 增加 `/main` 代理，并把 `quickClient` 的 `baseURL` 改为空（同源相对路径）。
  - 优点：一次修复全部接口；缺点：涉及部署（nginx/vite 代理）与 quick.js 改动。
- **方案 B（跨源 Cookie）**：后端开 `CORS_ALLOW_CREDENTIALS`，前端 axios/quickClient 加 `withCredentials: true`，Cookie 改 `SameSite=None; Secure`。当前现场是 **http**，`Secure` Cookie 不可用，**不推荐**。
- **方案 C（产品降级）**：大屏只读，所有编辑入口隐藏/跳回后台。改动最小，但会丢掉大屏编辑能力。
- **方案 D（接口下沉）**：为 `/main/api/*` 增加对应的编辑接口（无需 session），工作量大，不建议本期做。

**验收**：不登录后台、只用大屏登录 → 打开任意编辑弹窗、提交、上传、切换模式均 200；刷新后仍可编辑。

---

### P0-2 无默认展厅时整页白屏

**位置**：`src/app/front/index.tsx:375`

```ts
setCurrentPavilion(list.length > 0 ? list.filter((p: any) => p.default == true)[0].id : null)
```

**原因**：`list.length > 0` 但没有任何 `default == true` 的展厅时，`filter(...)[0]` 为 `undefined`，`.id` 抛 `TypeError`，`getExhibitList` 失败导致整页渲染崩溃。

**建议**

```ts
const def = list.find((p: any) => p.default == true) ?? list[0];
setCurrentPavilion(def ? def.id : null);
```

**验收**：把所有展厅 `default` 置 0（或新建一个未设默认的展厅环境），大屏仍能打开并默认展示第一个展厅。

---

### P0-3 无 major 设备时整页白屏

**位置**：`src/app/front/index.tsx:1226`

```tsx
deviceList.length > 0 && deviceList.filter(item=>item.major==true)[0].isOnline
```

**原因**：`deviceList` 非空但没有 `major == true` 的设备时，`[0]` 为 `undefined`，`.isOnline` 抛 `TypeError`。

**建议**：改为布尔判断，避免下标取值：

```tsx
deviceList.some((item: any) => item.major == true && item.isOnline)
```

**验收**：展项下只挂非 major 设备（或设备列表非空但无 major）时，大屏正常显示，横幅落到「离线/无设备」分支。

---

### P0-4 VncPanel 整馆设备接口传 NaN，整馆设备分组永远为空

**位置**
- `src/components/quick-create/vnc/VncPanel.tsx:11` 导入、**第 89 行** `get_Global_Device()` **无参**调用；
- `src/api/quick.js`：`get_Global_Device` 已从无参改为 `(id)`，内部 `formData.append('id', Number(id))`；
- 后端 `ServerControl_V4/serverControl/mainControl/views.py:675-707`：`POST /main/api/getGlobalDevice` 读 `request.POST.get('id')`，`int(id)` 解析，`int('NaN')` 抛异常 → 返回 `code:402`。

**影响**：请求参数为 `NaN` → 后端 402 → VncPanel 的「整馆设备」分组永远为空（`globalDevices` 置空），只能看到当前展项的设备。

**建议**
- 给 `VncPanel` 增加 `pavilionId`（当前展厅 id）prop，调用 `get_Global_Device(pavilionId)`；
- `front/index.tsx` 传 `currentPavilion`，`quick-create.tsx` 传其 `currentPavilion`；
- `quick.js` 内加防御：`const n = Number(id); if (!Number.isFinite(n)) return Promise.resolve({data:{code:-1,msg:'缺少展馆ID',data:[]}})`，避免把 `NaN` 发给后端。

**验收**：打开远程画面 → 「整馆设备」分组出现该展厅 `area=2` 的设备；Network 中 getGlobalDevice 的 `id` 为数字。

---

## 5. P1：功能缺失 / 明确缺陷

### P1-1 后台路由全部 lazy，但没有 Suspense 边界

- 位置：`src/main.tsx:27` `<Suspense fallback={<div>Loading...</div>}></Suspense>` 是**空标签**（无 children），对 `<Routes>` 完全无效；`src/routers/index.tsx:1` 导入了 `Suspense` 但全文未使用；第 8 行起所有后台页 `lazy()`。
- 影响：首次进入某个后台页面（chunk 未缓存）时整树挂起到加载完成，**无任何 loading 提示**；生产 chunk 体积大时白屏明显；React 还可能打印 "A component suspended while responding to synchronous input"。
- 建议：用 `<Suspense fallback={<页面骨架/>}>` 包住 `<Routes>`（或用 `<Route element={<Suspense .../>}>`）；删除 main.tsx 空标签；`QuickCreate`、`FrontendIndex`、`FrontendLogin` 建议一并 lazy 化（配合 P2-7）。

### P1-2 展厅切换条未实现

- 位置：`src/app/front/index.tsx:880` 只有注释 `{/* 展厅切换条：点击切换下方展区/展项列表 */}`，下方紧跟空行，无 UI；`currentPavilion` 只能由默认展厅/URL 参数决定。
- 影响：多展厅现场无法切换，只能看默认展厅。
- 建议：Header 下方加横向切换条（展厅名 + 当前高亮），点击 `onPavilionChange(id)` 并刷新展区/展项；需产品确认是否本期做。

### P1-3 「折叠/展开」逻辑错误

- 位置：`src/app/front/index.tsx:417` `openHalls.size == 0 ? setOpenHalls(new Set('1')) : setOpenHalls(new Set())`
- 原因：折叠时只把展厅 `1` 留在展开集合里 —— 其它展厅全部折叠，但 `1` 仍然展开；等于「折叠除 1 之外的展厅」，不是「全部折叠」。
- 建议：折叠时把所有展厅 id 放进 `openHalls`，或改为「全部折叠 = 空集合 + 单独判断」，并统一按钮图标语义（`FoldVertical`/`UnfoldVertical`）。

### P1-4 `changeIconColor` 的 height 替换不生效

- 位置：`src/app/front/index.tsx:389-394`
- 原因：连续两次 `replaceAll(/width=".*?"/g)`，第二次本意是替换 `height`，实际仍替换 `width`（把已替换的 width 再覆盖一次），`height` 永远保持原值。
- 建议：第二次改为 `replaceAll(/height=".*?"/g, \`height="${size}"\`)`，或一次性用正则同时处理 width/height。

### P1-5 登录 Cookie 处理问题（过期时间 / path / 明文密码 / 硬编码 user_id）

- 位置：`src/app/front/login.tsx:95-109`
- 问题清单：
  1. `let exdate = new Date(new Date().getTime() * 24 * 60 * 60 * 1000).toUTCString();` —— 把毫秒时间戳乘了 24h 毫秒数，得到非法日期，`expires` 实际无效（会话级 cookie 或直接失效）。
  2. 未设置 `path=/`，只对当前路径生效，其它页面读不到。
  3. `user_id` 硬编码为 `1`（超管），但后端权限按 `session.user_id` 判断，前端这个 cookie 无实际作用，属误导。
  4. 密码以 DES 密文写入 cookie（可被读出并重放），安全上不可接受。
- 建议：
  ```ts
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `username=${encodeURIComponent(v)}; expires=${expires}; path=/;`;
  ```
  不存密码与 user_id；改用 `sessionStorage`（关闭浏览器即清）或只存 `re_name/avatar/role_name` 用于展示；长期方案是后端下发短期 token（与 P0-1 一起决策）。

### P1-6 退出登录清 Cookie 不彻底

- 位置：`src/app/front/index.tsx:866-874`，只 `document.cookie = "username= ;"` 等，没有 `expires`（过去时间）与 `path=/`；不同 path 的 cookie 清不掉。
- 建议：写 `document.cookie = "username=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;"`（逐项），并在 `logout` 后 `navigate('/')`（现在按钮外层已做）。

### P1-7 登录成功 toast 取错字段

- 位置：`src/app/front/login.tsx:36` `toast.success('登录成功',{ description: res.msg })`；后端成功时 `msg` 在 `res.data.msg`（`ret.msg='登录成功'` 被 `data` 包装）。实际提示为空/undefined。
- 建议：`res.data?.msg ?? '登录成功'`。

### P1-8 登录页强依赖 `eh_message` 接口

- 位置：`src/app/front/login.tsx:141` `ehMessage.length > 0 && (...)`；接口失败/返回空时整页只有背景，无法登录，也没有错误提示。
- 建议：改为 loading / error / 表单三态；`ehMessage` 只用于展示名称/背景，不阻塞表单；增加重试按钮。

### P1-9 登录无 loading / 防重复提交

- 位置：`src/app/front/login.tsx:29` 附近 `onLoginSubmit`，多次点击会并发请求。
- 建议：`submitting` state + 按钮 `disabled={submitting}` + 表单 `onSubmit`（支持回车）。

### P1-10 时间定时器未清理

- 位置：`src/app/front/index.tsx:691` `setInterval(...)` 无 cleanup；组件卸载后仍 setState。
- 建议：effect 内 `return () => clearInterval(timer)`。

### P1-11 URL 参数解析出 NaN

- 位置：`src/app/front/index.tsx:687` `onPavilionChange(Number(location.search.split('=')[1]))`
- 原因：HashRouter 页面 URL 形如 `#/index`，`location.search` 为空 → `Number(undefined)` 或 `Number('')` = `NaN`/`0`，把 `currentPavilion` 污染为 NaN，后续 `currentPavilion == null` 判断失效（NaN == null 为 false），添加展区按钮可点、请求带 NaN。
- 建议：确认 `?id=` 深链接需求；实现时用 `new URLSearchParams(location.search).get('id')` + `Number.isFinite` 校验，无值就不调用（或回落到默认展厅后覆盖）。

### P1-12 直接访问 `/index` 会被跳走

- 位置：`src/app/front/index.tsx:673` `location.state !== null ? setUserInfo(location.state[0]) : navigate('/')`
- 影响：刷新通常有 history.state 可用，但新标签页直接打开 `/index`、或从收藏夹进入时会被踢回登录页；且没校验 Cookie 是否真的存在。
- 建议：无 state 时读 Cookie（P1-5 修复后）恢复展示信息；仍无则跳登录。长期由 P0-1 的会话方案统一处理。

### P1-13 权限控制缺失

- 位置：`src/app/front/index.tsx:226` `showAdminEdit` 恒为 true；`userInfo.role_name` 仅在 `:938` 展示，未参与任何判断；`showAdminEdit && showEditActions` 出现在 960/967/1018/1025/1058/1065 等多处。
- 影响：任何能进大屏的账号都能看到并尝试编辑（最终会被后端 403 拦住，但表现为"点了没反应/报错"）。
- 建议：按 `role_name` 或后端返回的权限码决定是否显示编辑入口；至少对非超管隐藏，避免误导。

### P1-14 内容类型图标生产环境 404

- 位置：`src/app/front/index.tsx:83-100` 硬编码 `'./src/assets/exe_icon.png'` 等 10 个路径。
- 影响：`npm run dev` 下可访问（Vite 直接服务 `src/`），但打包后 `dist` 中不存在 `src/assets`，内容列表图标全部裂图。
- 建议：改为 `import exeIcon from '@/assets/exe_icon.png'`（或放到 `public/` 用 `/icons/...`），与现有构建方式一致。

### P1-15 软件模式列表在单模式下整块隐藏

- 位置：`src/app/front/index.tsx:1036` `${modelList.length > 1 ? 'block' : 'hidden'}`
- 影响：只有 1 个软件模式（或 0 个）的现场，软件模式区域完全不显示，无法查看当前模式/切换。
- 建议：确认是否预期（若原意是「无模式时隐藏」，应改为 `modelList.length > 0`）。

### P1-16 默认展厅 Switch 无 pending / 失败反馈

- 位置：`src/app/exhibition/pme.tsx:223-227`（`handlePavDefaultChange`）、`:339`（Switch）
- 现状：后端语义已验证正确（切换后其它展厅自动取消默认）；但快速连点会产生并发请求，且没有失败回滚/禁用态，视觉上可能闪回。
- 建议：加 `pavilionDefaultPending` 集合，请求期间 `disabled`；catch 里 toast 并 `fetchData()` 回读。

---

## 6. P2：健壮性 / 可维护性

1. **P2-1** `src/components/quick-create/Control.tsx:286` 音量按钮写死 `<Volume2 />86%`，是占位展示；需接真实音量数据或移除。
2. **P2-2** `src/api/quick.js` 第 60/82/104/115/129/154/169/235/249/278/292/306 行手写非法 `'Content-Type':'application/form-data'`；axios 对 FormData 会覆盖该头所以暂时能跑，但属定时炸弹，统一删除（参照 `updateEhColor`/`getLogin` 的修复方式）。
3. **P2-3** `quickClient` 硬编码 `http://192.168.4.43:8004`（`quick.js:10-12`）；换 IP/域名或上 https 都要改代码。建议 `import.meta.env.VITE_MAIN_API_BASE`，并注意混合内容。（与 P0-1 的同源改造一起处理最佳）
4. **P2-4** `crypto-js` 无 `@types/crypto-js`（`noImplicitAny:false` 掩盖了类型缺失）；DES 固定 key/iv `12345678`（`login.tsx:82-93`）仅混淆，不是安全加密；建议后端评估改为 HTTPS + 常规口令校验。
5. **P2-5** `src/index.css:131-132` body 加 `width:100%; height:100vh` 全局生效，可能影响后台页面滚动/布局（后台原本依赖 `min-h-svh`）；建议只在 `.front-root` 上设 `h-dvh`。
6. **P2-6** `index.html:6` viewport 加 `user-scalable=no, maximum-scale=1` —— 大屏 Kiosk 可接受，若浏览器端有缩放需求需放开。
7. **P2-7** 路由拆分不彻底：`FrontendIndex`（91KB）与 `QuickCreate` 同步 import；建议 lazy 化（与 P1-1 一起）。
8. **P2-8** `front/index.tsx` 与 `quick-create.tsx` 大量重复（`SelectableList`/`colorVariants`/`colorLabels`/`handleColorChange`/控制节点增删保存/设备加载）；建议后续抽 `useExhibitData`、`useColorTheme`、`SelectableList` 公共组件。本期不做也行。
9. **P2-9** 全站无 ErrorBoundary；遇到 P0-2/P0-3 这类渲染异常直接白屏。建议在 `BackendLayout` 与大屏 root 各加一层错误边界 + 报错兜底。
10. **P2-10** 大屏数据不自动刷新（只有 60s 时间定时器；设备在线状态、内容列表不轮询）。需确认是否需要定时 `getMessage`/`get_Content_List`/`get_Device`。
11. **P2-11** `src/components/tip-button.tsx` `onClick?: (e?: any) => void` 且把事件透传给 Button，类型过宽，建议收窄为 `React.MouseEventHandler`。
12. **P2-12** 未使用导入/死代码建议清理：`front/index.tsx` 的 `ButtonGroupText`、`ButtonGroupSeparator` 等导入，`pme.tsx` 的 `Switch` 外多余导入，`quick-create.tsx` 的 `SkeletonView`/`baseButton`（如确认未用）。
13. **P2-13** `get_Global_Device` 签名从无参改为 `(id)`，需全仓 grep 确认调用点（目前已知：`VncPanel.tsx:89` 无参（P0-4）、`Control.tsx:627` 有参正确）。建议函数内加 `Number.isFinite` 防御。
14. **P2-14** `P_InfoSerializer` 不含 `default`，后台展厅列表（`/api/pavilion/list`）拿不到默认标识；如列表页需要展示「默认」列，需补序列化字段或单独接口。

---

## 7. 待确认问题（请先回复）

1. **大屏是否需要编辑能力？** 需要 → P0-1 建议走「方案 A：后端写 session + 同源代理」；不需要 → 方案 C（隐藏编辑入口），改动量最小。
2. **展厅切换条（P1-2）是否本期做？** 若现场只有一个展厅可暂缓。
3. **大屏数据是否需要定时自动刷新（P2-10）？** 例如设备在线状态/内容列表每 N 秒刷新。
4. **软件模式单模式下隐藏（P1-15）是否是预期行为？**
5. **权限策略**：大屏编辑入口是否按 role_name / 后端权限控制（P1-13），还是所有能登录大屏的人都可编辑？
6. **`?id=` 深链接（P1-11）是否有实际使用场景？** 无则直接删掉那段逻辑。
7. **P2 是否本期一起做？** 建议先修 P0+P1，P2 单独排期；其中 P2-2、P2-9、P2-13 成本低、收益高，可顺手做。

---

## 8. 建议实施顺序

| 步骤 | 内容 | 预估 |
| --- | --- | --- |
| 1 | 确认第 7 节问题 → 定 P0-1 方案 | 产品决策 |
| 2 | 修 P0-2 / P0-3 / P0-4（3 处必崩 + 1 处失效） | 0.5h |
| 3 | 修 P0-1（后端 session + 同源代理/或方案 C） | 1-2h（含部署验证） |
| 4 | P1-1 Suspense、P1-4 图标、P1-5/6/7/8/9 登录健壮性 | 2-3h |
| 5 | P1-2 展厅切换条（如做）、P1-3 折叠、P1-10~16 | 2-4h |
| 6 | P2 低风险项（P2-2/9/13） | 1h |
| 7 | 其余 P2（重构/样式）单独排期 | — |

---

## 9. 验证基线

- `node node_modules/typescript/bin/tsc -p tsconfig.app.json --noEmit --incremental false`：当前仅 6 个既有 TS6133（`device/index.tsx:563`、`exhibition/content.tsx:532`、`model/process.tsx:63`、`:70`、`app-sidebar.tsx:124`、`ContentControlFlow.tsx:295`），修复后不得新增。
- `npm run lint`：当前 0 errors / 163 warnings（含用户其它 WIP 的既有 warning），修复后 errors 仍为 0。
- 手工用例：
  1. 无默认展厅 → 大屏可打开（P0-2）；
  2. 无 major 设备 → 大屏可打开（P0-3）；
  3. 远程画面 → 整馆设备分组有数据（P0-4）；
  4. 仅大屏登录（后台未登录）→ 添加/编辑展项成功（P0-1，方案 A）；
  5. 后台首页直接访问 `/server/dashboard` → 有加载骨架、不长时间白屏（P1-1）；
  6. 多展厅 → 切换条可用、折叠全部生效（P1-2/3）；
  7. 退出登录 → 刷新后回到登录页（P1-6）。

---

## 10. 审查未覆盖 / 说明

- 未跑生产构建（`vite build` 在本机因 `@tailwindcss/oxide-win32-x64-msvc` 原生模块加载失败，属环境问题，历史已知）。
- `quick-create.tsx` 679 行 diff 只审阅了与本次前端改动相关的关键点（导入、`get_Global_Device` 调用、`HardwareControlPage` 传参、Tabs 结构、主题逻辑），未逐行复核全部历史逻辑。
- `dashboard.tsx`、`index.css` 非大屏部分仅做低风险确认。
