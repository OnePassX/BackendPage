# PAD 控制端 与 QuickCreate 快捷创建页 合并重构方案

> 状态：✅ 关键参数已确认（2026-12-02），待批准后按阶段执行；本文档已按确认结果修订，**未改动任何代码**。
> 相关文件：`src/app/front/index.tsx`（1520 行）、`src/app/front/login.tsx`（180 行）、`src/app/quick-create.tsx`（1373 行）

---

## 0. 已确认决策（2026-12-02）

| # | 决策 |
| --- | --- |
| 1 | **PAD 端不显示展厅切换条**；PAD 的展厅切换保持由 **location 参数**（`?id=<pavilionId>`）驱动 |
| 2 | **quick-create 不使用 URL 参数**；展厅切换用页面内切换条（Tab 样式）完成 |
| 3 | 共享组件放在 `src/app/front/control-page.tsx` |
| 4 | **PAD 端允许**「主题切换 / 欢迎词编辑 / 讲解词保存」（这三者走 `/main/api/*`，无需后台 session） |
| 5 | **quick-create 保留「显示编辑」开关**（默认开） |

---

## 1. 背景与目标

### 1.1 页面定位

| 页面 | 路由 | 定位 | 登录方式 | 编辑能力 |
| --- | --- | --- | --- | --- |
| `src/app/front/login.tsx` | `/` | **PAD 端登录**（展厅管理员） | `/main/api/login`（无后台 session） | — |
| `src/app/front/index.tsx` | `/index` | **PAD 控制端**：查看/切换展区展项、下发内容与设备命令、远程画面、讲解词、主题/欢迎词 | PAD 登录 | **无**（不显示新增/编辑/删除） |
| `src/app/quick-create.tsx` | `/server/quickcreate` | **快捷创建/编辑**（后台管理员） | `/server/login`（Django session） | **有** |

### 1.2 当前问题

两页是"复制 + 局部改名"的关系：

| 项目 | front/index.tsx | quick-create.tsx | 结论 |
| --- | --- | --- | --- |
| 文件行数 | 1520 | 1373 | 约 85% 重复 |
| 局部组件 `SelectableList` | `:129` | `:128` | 重复实现 |
| 状态（`currentPavilion`/`currentHall`/`currentExhibit`/`color`/`deviceList`/控制节点等） | 基本一致 | 一致 | 重复维护 |
| 函数（`getExhibitList`/`loadAndEdit`/`saveControlNode`/`deleteControlNode`/`handleColorChange`/`getMessage`…） | 65 个 | 56 个，高度重叠 | 重复维护 |
| 展厅切换条 + 添加/编辑展厅 | 无 | 有（`:765-792`） | PAD 本就不需要切换条；quick-create 需要，但代码放错了地方 |
| 编辑权限 | `showAdminEdit` 恒 true | `showAdminEdit` 恒 true | 没有真正的模式区分 |

结果：

- 同一处逻辑改两遍（如 `Control.tsx` 删除二次确认需要两边同步 `deleteControlNode`）。
- PAD 端虽"本意不编辑"，但代码保留完整编辑入口；一旦打开"显示编辑"，会走 `/api/*`，而 PAD 登录**不建立后台 session**，必然 403。
- 两套 UI 已开始分叉（切换条只有 quick-create 有）。

### 1.3 目标

1. **单一实现**：把 `front/index.tsx` 的页面主体抽成 `src/app/front/control-page.tsx`，`quick-create.tsx` 只留薄壳，删除 1300 余行重复代码。
2. **模式控制编辑能力**：`mode: "pad" | "quick-create"`，PAD 模式**不渲染任何新增/编辑/删除 UI**（主题、欢迎词、讲解词除外），彻底避免 403；quick-create 模式才显示编辑能力。
3. **保留两个入口的既有切换方式**：PAD 用 location 参数切展厅；quick-create 用页面内切换条切展厅。
4. **顺带修复**共享的崩溃类问题（无默认展厅、无 major 设备、VNC 整馆设备 NaN 等）。

---

## 2. 目标结构

```text
src/app/front/
  control-page.tsx      # 新增：共享页面实现（由 front/index.tsx 迁移，约 1500 行）
  index.tsx             # 改为薄壳：PAD 控制端（mode="pad"，解析 location ?id= 后传 initialPavilionId）
  login.tsx             # 不变（PAD 登录）
src/app/
  quick-create.tsx      # 改为薄壳：快捷创建（mode="quick-create"，embedded）
```

- 放 `src/app/front/`：主体语义是"展项控制页"，PAD 是主入口，`git mv` 迁移成本最低、保留文件历史。
- 路由不变：`/` = FrontendLogin、`/index` = FrontendIndex、`/server/quickcreate` = QuickCreate；`routers/index.tsx`、`dashboard.tsx` 无需改动。

---

## 3. 组件接口（草案）

```ts
export type ControlMode = "pad" | "quick-create";

export interface ControlPageProps {
  /** pad：只控制不编辑；quick-create：可编辑（要求后台 session，由 BackendLayout 守卫） */
  mode: ControlMode;
  /** 展示信息：PAD 来自 PAD 登录（location.state / cookie）；quick-create 来自 useSession() */
  user?: { displayName?: string; roleName?: string; avatar?: string };
  /** 退出登录：由宿主决定跳转（PAD → "/"，quick-create → signOut + "/server/login"） */
  onLogout?: () => void;
  /** true = 位于 BackendLayout 内（隐藏 PAD 顶栏的时间/用户/退出，仅留操作工具条） */
  embedded?: boolean;
  /** 初始展厅：PAD 由薄壳从 location ?id= 解析后传入；quick-create 不传（默认展厅） */
  initialPavilionId?: number | null;
  /** 就绪回调（可由宿主收起 loading） */
  onReady?: () => void;
}
```

内部约定：

- `const canEdit = props.mode === "quick-create";` —— **不根据 session 推导**，避免 PAD 误开放。
- 所有 `showAdminEdit && showEditActions` 改为 `canEdit && showEditActions`；删除 `showAdminEdit`。
- **展厅切换条仅在 `quick-create` 渲染**（`mode === "quick-create"`）；PAD 不渲染，展厅由 `initialPavilionId` 决定。
- **PAD 仍可用的非内容编辑功能**（按确认 4）：主题切换（`updateEhColor`）、欢迎词编辑（`set_Welcome`）、讲解词保存（`update_Note`）；它们不依赖后台 session。
- "显示编辑"开关（`showEditActions`）：
  - PAD：整个开关不渲染；
  - quick-create：保留开关，默认 `true`。
- PAD 顶栏保留：时间、整馆设备浮层、主题、全屏、刷新、用户下拉/退出；PAD 不显示展厅切换条。
- `embedded` 模式：不渲染 PAD 顶栏（时间/用户/退出），内容区右上角保留紧凑工具条：`显示编辑 | 主题 | 刷新 | 全屏`。

---

## 4. 登录 / 权限矩阵（重构后）

| 场景 | 入口 | 后端 session | 内容编辑（增删改） | 主题/欢迎词/讲解词 | 控制下发 | 管理端接口 |
| --- | --- | --- | --- | --- | --- | --- |
| 展厅管理员 PAD | `/` → `/index` | 无（PAD 登录不建 session） | **全部隐藏** | 允许 | ✓ `/main/api/*` | 不调用 |
| 后台管理员快捷创建 | `/server/login` → `/server/quickcreate` | 有（BackendLayout 守卫） | 显示 | 允许 | ✓ | ✓ `/api/*` |

---

## 5. 展厅切换机制

### 5.1 PAD 端：location 参数驱动（保持现状）

- 不显示切换条；现有机制为 `?id=<pavilionId>`。
- `src/app/front/index.tsx` 薄壳负责解析：

```tsx
const [searchParams] = useSearchParams();
const raw = Number(searchParams.get("id"));
const initialPavilionId = Number.isFinite(raw) && raw > 0 ? raw : undefined;
return <ControlPage mode="pad" initialPavilionId={initialPavilionId} ... />;
```

- `control-page.tsx` 加载 tree 后：`initialPavilionId` 在 tree 中存在则用它，否则回落到 `default == 1` 的展厅，再回落到第一个；**不再使用 `Number(location.search.split('=')[1])`**（修复 review P1-11 的 NaN 问题，但保留 location 参数机制）。

### 5.2 quick-create：页面内切换条（从旧 quick-create 迁移）

- 迁移旧 `quick-create.tsx:765-792` 的展厅切换条与「添加/编辑展厅」按钮到共享组件；
- 渲染条件：`mode === "quick-create"`；切换条样式保持现状（Tab 风格）；
- 「添加展厅 / 编辑展厅」按钮再叠加 `canEdit` 控制（PAD 不渲染切换条，因此不受影响）；
- **不解析任何 URL 参数**。

---

## 6. quick-create 现有功能 → 共享组件落点

| quick-create 功能 | 现状位置 | 合并后 |
| --- | --- | --- |
| 展厅切换条 | `:765-792` | 迁入共享组件，**仅 quick-create 渲染** |
| 添加展厅 / 编辑展厅 | `:782/:788` | 迁入共享组件，`quick-create` 渲染、`canEdit` 控制 |
| 展区/展项 新增+编辑 | 已有（front/index 也有） | 保留在共享组件，`canEdit` 控制 |
| 内容 新增+编辑 | 已有 | 保留，`canEdit` 控制 |
| 设备/命令 新增+编辑 | 已有 | 保留，`canEdit` 控制 |
| 内容控制节点（增/改/删） | `saveControlNode`/`deleteControlNode` | 保留，`canEdit` 控制 |
| 快捷控制（e_link） | 已有 | 保留（控制下发，PAD 也可用） |
| 远程画面（VNC） | 已有 | 保留（并修 P0-4：传 `pavilionId`） |
| 讲解词 | 已有 | 保留（PAD 允许） |
| 主题下拉 | 已有 | 保留（PAD 允许） |
| 欢迎词编辑 | 已有 | 保留（PAD 允许） |
| 软件/硬件模式 新增+编辑 | 已有 | 保留，`canEdit` 控制 |
| 全屏 / 刷新 | 已有 | 保留 |
| 整馆设备浮层 | 已有 | 保留（依赖 `currentPavilion`） |

---

## 7. 分阶段实施计划

### 阶段 1：抽组件（不改行为，最大风险隔离）

1. `git mv src/app/front/index.tsx src/app/front/control-page.tsx`。
2. `control-page.tsx`：
   - 接收 `ControlPageProps`；
   - `useNavigate`/用户信息读取/退出登录上移到薄壳；
   - 导出 `ControlPage`；
   - 展厅选择逻辑改为「`initialPavilionId` 优先 → 默认展厅 → 第一个」。
3. `src/app/front/index.tsx` 重建为薄壳（解析 `?id=`，传 `mode="pad"`、user、onLogout）。
4. `src/app/quick-create.tsx` **本阶段暂不动**（继续使用旧实现），避免一次改两个入口。
5. 验证 PAD 行为与改前一致（展厅参数、主题、欢迎词、讲解词、VNC、控制下发）。

**验证**：tsc 6 基线错误、lint 0 errors；PAD 用 `?id=1`、无参数、非法参数三种情况都能正常打开。

### 阶段 2：编辑能力收口 + 迁移切换条 + 删除重复代码

1. 共享组件实现 `canEdit` 收口：PAD 隐藏内容编辑入口、显示编辑开关、添加/编辑展厅。
2. 把旧 quick-create 的切换条与添加/编辑展厅迁入共享组件（`mode === "quick-create"` 渲染）。
3. `src/app/quick-create.tsx` 改为薄壳（`mode="quick-create" embedded`），删除旧 1373 行实现。
4. 全量走查第 6 节功能清单。

**验证**：
- PAD 登录 → 无任何内容编辑按钮，无 `/api/*` 请求，无 403；
- PAD 主题/欢迎词/讲解词可用；
- quick-create → 展厅切换条、全部新增/编辑、显示编辑开关与重构前一致。

### 阶段 3：修复项（建议同轮做）

- 无默认展厅崩溃（`filter(...)[0].id`）
- 无 major 设备崩溃（`filter(...)[0].isOnline`）
- VNC 整馆设备 `get_Global_Device(pavilionId)`
- 折叠/展开逻辑错误
- `changeIconColor` height 不生效
- 其余 review 中 P1 小项按需

**验证**：见 `docs/reviews/front-review-20261202.md` 第 9 节用例。

---

## 8. 风险与回滚

| 风险 | 影响 | 应对 |
| --- | --- | --- |
| 1520 行组件迁移引入回归 | 高 | 阶段 1 纯迁移不改行为；阶段 2 才删重复代码；每阶段独立提交、可单独回滚 |
| `embedded` 布局高度/滚动问题 | 中 | 阶段 2 先在 BackendLayout 内实测滚动/全屏 |
| PAD 误渲染编辑入口 → 403 | 中 | `canEdit` 由 `mode` 硬编码；PAD 走查网络请求 |
| quick-create 迁移后切换条/参数行为变化 | 中 | 阶段 2 逐项对照第 6 节清单 |
| PAD 登录信息（location.state/cookie）迁移丢失 | 中 | 薄壳保持现有读取逻辑；刷新场景可用 cookie 兜底（review P1-12） |
| 主题/欢迎词/讲解词在 PAD 写操作 | 低 | 已确认允许；接口均 `/main/api/*`，无需 session |

回滚：各阶段独立 commit；阶段 2 出问题可 `git revert` 回到「已抽组件、未收口」的中间态。

---

## 9. 预期收益

- `quick-create.tsx`：1373 行 → 约 60~80 行薄壳；重复代码归零。
- 单一维护点：后续控制页/编辑逻辑只改 `control-page.tsx`。
- PAD 端彻底无内容编辑入口，不再触发 403；`showAdminEdit` 语义混乱消除。
- review 文档中的 P0-2/P0-3/P0-4、P1-3、P1-4、P1-11（NaN 解析）在重构中一并解决；P1-2（切换条）按确认改为「PAD 不需要，quick-create 保留」。

---

## 10. 待确认问题（剩余）

1. **PAD 是否需要「去后台编辑」入口**？例如 PAD 顶栏加"编辑"按钮 → `/server/quickcreate`（无后台 session 时由 BackendLayout 重定向到后台登录）。若不需要则不加。
2. **阶段 3 的修复项是否同轮做**？（建议做，成本低）
3. **提交节奏**：阶段 1、2 是否分开提交（推荐，便于回滚），阶段 3 再单独提交？

---

## 11. 审查文档联动

`docs/reviews/front-review-20261202.md` 中：

- **P0-1（登录无 session → 403）**：按页面定位改为「**设计如此**」——PAD 不编辑；重构通过 `canEdit` 硬关闭编辑入口，此项关闭。
- **P0-2 / P0-3 / P0-4**：阶段 3 修复。
- **P1-2（展厅切换条缺失）**：改判——PAD 本就不需要切换条（用 location 参数）；quick-create 保留切换条。
- **P1-11（`location.search` 解析 NaN）**：阶段 1 在薄壳用 `useSearchParams + Number.isFinite` 修复。
- **P1-13（`showAdminEdit` 恒 true）**：本方案用 `mode` 替代。

---

## 12. 执行记录

### 阶段 1（2026-12-02）✅ 已完成

**文件变化**

| 文件 | 变化 |
| --- | --- |
| `src/app/front/control-page.tsx` | 由原 `index.tsx` 迁移（1520 行 → 1535 行）；导出 `ControlPage` + `ControlPageUser` / `ControlPageProps`；不再读取路由状态 |
| `src/app/front/index.tsx` | 重建为 PAD 薄壳（约 80 行）：解析登录路由状态与 `?id=`，退出登录清 cookie 后回 `/` |

**行为变化（符合阶段 1 目标）**

1. 用户信息由 `ControlPageProps.user` 传入，组件内删除 `userInfo` state 与 `location.state` 读取/跳转逻辑；
2. 退出登录由 `onLogout` 回调执行，原来写在组件里的 6 个 cookie 清除逻辑上移到薄壳，并补上 `expires` + `path=/`（原逻辑清不干净）；
3. 展厅选择：`initialPavilionId`（来自 `?id=`）命中 → 默认展厅 → 第一个；`?id=` 非数字/非法值时薄壳传 `null`，不再产生 `NaN`（修复 P1-11，同时消除无默认展厅时 `[0].id` 崩溃路径，即 P0-2）；
4. 删除 `location.search` 解析 effect；`quick-create.tsx` 本阶段未动；
5. 加载 effect 中不再在未登录时拉取数据（薄壳先 `Navigate` 回登录页）。

**验证**

- `tsc -p tsconfig.app.json --noEmit`：仍为 6 个既有 TS6133，无新增；
- `npm run lint`：0 errors；`oxlint` 对两个新文件 24 warnings（均为原文件已有未使用导入/变量与 effect 依赖提示，无新增错误）；
- Vite dev 冒烟（3202）：`/`、`/src/app/front/index.tsx`、`/src/app/front/control-page.tsx`、`/src/app/front/login.tsx` 均 200；
- 待人工回归：PAD 分别用 `#/index?id=1`、无参数、`?id=999` 登录后打开，核对主题/欢迎词/讲解词/VNC/控制下发。

**提交说明（待定）**

当前工作区含大量用户未提交改动（routers、quick.js、Vite 面板等），`control-page.tsx` 依赖这些改动（如 `updateEhColor`）才能编译，因此「阶段 1 单独 commit」无法独立编译。建议二选一：

- A：等阶段 2 完成后，与相关 WIP 一起整理提交（推荐）；
- B：先用当前工作区全量提交一次，再单独做阶段 2 commit。

### 阶段 2（2026-12-02）✅ 已完成

**文件变化**

| 文件 | 变化 |
| --- | --- |
| `src/app/front/control-page.tsx` | props 增加 `embedded`（默认 false）并派生 `canEdit = mode === "quick-create"`；`showEditActions` 初值改为 `mode === "quick-create"`；删除 `showAdminEdit`；新增展厅切换条（仅 `mode === "quick-create"` 渲染）；用户下拉/退出登录仅 `!embedded` 渲染并新增「去后台编辑」；主题下拉对所有模式开放；「显示编辑」开关仅 `canEdit`；刷新按钮按模式分流 |
| `src/app/quick-create.tsx` | 1373 行 → 42 行薄壳：`useSession()` 取用户、`signOut()` 退出，渲染 `<ControlPage mode="quick-create" embedded />`，删除全部重复实现 |

**行为变化**

1. **PAD 模式**：不渲染任何新增/编辑/删除入口（`canEdit=false` 硬关闭，彻底避免 `/api/*` 403）；保留主题切换、欢迎词编辑、讲解词保存、查看/下发控制、远程画面；
2. **quick-create 模式**：嵌入式渲染（隐藏用户/退出下拉，保留时间与操作工具条）；「显示编辑」默认展开；展厅切换条与「添加/编辑展厅」按钮在显示编辑时出现在顶部；
3. **「去后台编辑」入口**：PAD 用户下拉菜单首项 → `/server/quickcreate`；无后台 session 时由 `BackendLayout` 重定向到 `/server/login`；
4. **刷新**：PAD 保持原逻辑；quick-create 回到 `/server/quickcreate`（等价刷新）；
5. 两页共用同一份状态/接口/表单/控制节点/主题/VNC 逻辑，后续只维护一处。

**已知差异 / 待回归**

- quick-create 的视觉采用 PAD 的响应式布局（断点、内容区无圆角），功能一致；如需保留旧 quick-create 的视觉细节，再单独调整；
- VncPanel 整馆设备 `get_Global_Device()` 无参（P0-4）、无 major 设备崩溃（P0-3）、图标路径、cookie 等仍按约定留到阶段 3。

**验证**

- `tsc -p tsconfig.app.json --noEmit`：仍为 6 个既有 TS6133，无新增；
- `npm run lint`：0 errors / 192 warnings（quick-create 旧实现的既有告警随文件删除而消失，control-page 保留原文件既有告警）；
- Vite dev 冒烟（3202）：`/`、`/src/app/quick-create.tsx`、`/src/app/front/control-page.tsx`、`/src/app/front/index.tsx` 均 200；
- 待人工回归：后台登录 → `/server/quickcreate`（切换展厅、显示/隐藏编辑、添加/编辑展厅与展区展项）；PAD 登录 → `/index`（无编辑入口、主题/欢迎词/讲解词、VNC、去后台编辑入口）。

### 阶段 3 第 1-4 项（2026-12-02）✅ 已完成

用户指定先做 4 项（其余阶段 3 项留后续）：

| # | 问题 | 处理 |
| --- | --- | --- |
| 1 | 主内容设备被删除后 `deviceList.filter(item=>item.major==true)[0].isOnline` 崩溃 | `control-page.tsx` 增加派生 `const majorDevice = deviceList.find((item: any) => item.major == true);`，横幅改为三分支：`majorDevice.isOnline` 为真 → 在线；为假 → 离线；`majorDevice` 不存在 → 中性「无内容设备状态」按钮 |
| 2 | VNC 组件混入「整馆设备」列表 | `VncPanel.tsx` 删除 `get_Global_Device` 导入、整馆设备 state/effect、与展项设备的合并去重逻辑及第二个 `DeviceGroup`；设备列表只保留当前展项设备（`vncDevices`） |
| 3 | 内容类型图标路径 `./src/assets/*` 生产 404 | 图标复制到 `public/icons/`（exe/mp4/jpg/ppt/html/other 共 6 个 png）；`fileTypeData` 改为 `/icons/*.png`；删除全仓无使用且对应文件不存在的 `icon_click` 字段 |
| 4 | `quick.js` 12 处手写 `Content-Type: application/form-data`（非法值，且浏览器无法自动补 multipart boundary） | 全部删除，FormData 请求交给 axios/浏览器自动设置；顺带删除 `uploadimg` 的手写 `multipart/form-data`（同类缺 boundary 问题，该函数当前未使用） |

**文件变化**

- `src/app/front/control-page.tsx`：`majorDevice` 派生值 + 横幅分支；`fileTypeData` 路径与字段调整。
- `src/components/quick-create/vnc/VncPanel.tsx`：移除整馆设备相关代码，`allDevices` → `vncDevices`。
- `src/api/quick.js`：删除 13 处手写 Content-Type（12 处 `application/form-data` + 1 处 `multipart/form-data`），文件由 309 行降至 265 行。
- `public/icons/`：新增 6 个图标文件。

**验证**

- `tsc -p tsconfig.app.json --noEmit`：仍为 6 个既有 TS6133，无新增；
- `npm run lint`：0 errors / 192 warnings（与阶段 2 后一致）；
- Vite dev 冒烟（3211）：`/` 200、`/icons/exe_icon.png` 200（image/png，3397 bytes）、`/src/components/quick-create/vnc/VncPanel.tsx` 200、`/src/app/front/control-page.tsx` 200、`/src/api/quick.js` 200，无编译错误。

**待人工回归**

- 删除某展项的主内容设备后，内容控制横幅应显示「无内容设备状态」而不是整页崩溃；
- 远程画面左侧只剩当前展项设备；无支持设备时显示空态；
- 内容列表的文件类型图标在 dev 与 build 后均能显示；
- 展厅控制/欢迎词/讲解词/控制下发（FormData 请求）功能正常。

### 阶段 3 第 5-12 项（2026-12-02）✅ 已完成

对应 review 文档 P1-5 ~ P1-12：

| 编号 | 问题 | 处理 |
| --- | --- | --- |
| P1-5 | 登录 cookie 过期时间算错、无 path、存明文密码、user_id 硬编码 | `login.tsx` 重写 cookie 逻辑：只存 `re_name/avatar/role_name`（`encodeURIComponent`），`expires = now + 7 天`，`path=/; SameSite=Lax`；不再写 `password` 与 `user_id`；不再用 cookie 自动登录（原 `getCookie()` 自动重登逻辑移除） |
| P1-6 | 退出登录清 cookie 不彻底 | 阶段 1 已把清理逻辑移到 `front/index.tsx` 薄壳并带 `expires + path=/`；本次同步 cookie 白名单为 `re_name/avatar/role_name` |
| P1-7 | 登录成功 toast 取错字段 `res.msg` | 改为 `res.data.msg ?? '登录成功'` |
| P1-8 | 登录页强依赖 `eh_message`，失败整页空白 | 登录表单**始终渲染**；背景图/展馆名称改为「加载骨架 → 内容 / 失败提示+重新加载按钮」三态，接口失败不再阻塞登录 |
| P1-9 | 无 loading、无防重复提交 | 新增 `submitting` state，按钮 `disabled` + 「登录中…」，表单改 `onSubmit`（支持回车提交），阻止空用户名/密码提交 |
| P1-10 | 60s `setInterval` 无清理 | `control-page.tsx` effect 内保存 timer 并在 cleanup 中 `clearInterval` |
| P1-11 | `location.search` 解析出 NaN | 阶段 1 已修复（薄壳 `useSearchParams + Number.isFinite`，`control-page` 已删除 `location.search` 解析）；本次复核无残留 |
| P1-12 | 直接访问 `/index` 因无 `location.state` 被踢回登录页 | `front/index.tsx` 新增 `readLoginCookies()`：无路由 state 时用 cookie 中的展示信息兜底；仍无则 `Navigate to="/"` |

**行为变化（需告知使用方）**

- PAD 端**不再支持 cookie 自动登录**（原实现需要把密码写进 cookie 才能重放，安全上不可接受）；浏览器关闭后重新打开需重新输入用户名密码。
- 刷新/直达 `/index` 仍可展示页面（cookie 仅用于展示用户名/头像/角色）；退出登录会清空这些 cookie 并回登录页。
- 登录成功提示现在能正确显示后端返回的文案。

**验证**

- `tsc -p tsconfig.app.json --noEmit`：仍为 6 个既有 TS6133，无新增；
- `npm run lint`：0 errors / 187 warnings（较上一轮 192 减少 5，来自登录页死代码/未使用导入清理）；
- Vite dev 冒烟（3212）：`/` 200、`src/app/front/login.tsx` 200、`front/index.tsx` 200、`front/control-page.tsx` 200、`quick-create.tsx` 200，无编译错误。

**待人工回归**

- 错误用户名/密码、空输入、连点登录、回车登录；
- 登录成功提示文案、刷新 `/index`、关闭浏览器后重开（需重新登录）、退出登录后刷新回到登录页；
- 断开 `eh_message` 接口（或改错主接口地址）时登录页仍显示表单并可登录。

### 阶段 3 剩余 P1 收尾（2026-12-02）✅ 已完成

对应 review 文档 P1-1 / P1-3 / P1-4 / P1-15 / P1-16：

| 编号 | 问题 | 处理 |
| --- | --- | --- |
| P1-1 | 后台路由全部 `lazy()` 但没有 Suspense 边界 | `src/main.tsx` 用 `<Suspense fallback={<div>页面加载中…</div>}>` 包住 `<Routes>`（替换原来的空 Suspense）；`src/routers/index.tsx` 删除未使用的 `React/Suspense` 导入 |
| P1-3 | 「折叠/展开」逻辑错误：折叠时只保留展区 id `'1'` | `onExpand` 折叠改为 `new Set(['-1'])` 哨兵（`openHalls` 空集=全部展开，非空且不命中任何展区 id=全部折叠），展开仍为 `new Set()` |
| P1-4 | `changeIconColor` 第二次替换仍是 `width`，height 永不生效 | 第二个正则改为 `/height=".*?"/g` |
| P1-15 | 软件模式列表 `modelList.length > 1` 时整块隐藏，只有 1 个模式看不到 | 改为 `modelList.length > 0`（无模式才隐藏） |
| P1-16 | 默认展厅 Switch 无 pending、连点并发、失败无回读 | `pme.tsx` 增加 `pavDefaultPending: number[]`：请求期间 Switch `disabled`、重复点击直接返回；失败也 `fetchData()` 回读 |

**验证**

- `tsc -p tsconfig.app.json --noEmit`：仍为 6 个既有 TS6133，无新增；
- `npm run lint`：0 errors / 186 warnings（较上一轮 187 减少 1，来自 routers 未使用导入清理）；
- Vite dev（3213）：`/`、`src/main.tsx`、`routers/index.tsx`、`front/control-page.tsx`、`pme.tsx`、`login.tsx` 均 200。

**待人工回归**

- 后台任意页面首次进入/刷新时能看到「页面加载中…」fallback，且切换菜单无空白期；
- PAD 展项树「折叠全部/展开全部」按钮行为正确（多展厅时折叠后全部收起）；
- SVG 图标宽高都随容器缩放；
- 后台仅一个软件模式时列表仍显示；默认展厅 Switch 连点只发一次请求、失败后状态回读。
