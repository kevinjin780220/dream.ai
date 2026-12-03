# 追梦AI 企业官网

> 让 AI 长进业务里，让人才长在组织里

追梦AI 是**智汇东方（北京）科技有限公司**旗下的企业 AI 落地与人才认证服务品牌。本仓库是官网前端源码：纯静态单页站点 + 云端预约报名 + 管理员后台，无需构建、无框架依赖。

| 项目 | 地址 |
| --- | --- |
| 线上站点 | https://dream-ai.app.workbuddy.host/?sharecode=C5HXS3X7NH |
| 管理员后台 | https://dream-ai.app.workbuddy.host/admin.html?sharecode=C5HXS3X7NH |
| 云应用 ID | `wbapp_sAy1JaZpp4H1cm9EhFMiVI` |
| GitHub Pages 镜像 | https://kevinjin780220.github.io/dream.ai/ （push 到 main 自动更新） |
| 品牌域名标识 | `dream.ai`（页面内展示，平台发布链接暂不支持直接绑定该域名） |

---

## 目录结构

```
dream-ai-site/
├── index.html                  官网首页（单页滚动，10 个 section）
├── admin.html                  管理员后台：OTP 登录 / 预约管理 / 场次管理 / CSV 导出
├── assets/
│   ├── site.css                全站样式，含 1000 / 640px 等响应式断点
│   ├── app.js                  前台逻辑：活动渲染、预约提交、导航菜单、隐私弹窗
│   ├── cloud-config.js        云端公共配置（endpoint / publishableKey / 管理员邮箱）
│   ├── partners.js            合作伙伴列表数据源（静态 JSON 风格数组）
│   ├── workbuddy-cloud-sdk.global.js   云 SDK 本地副本，不依赖外部 CDN
│   ├── logo-transparent.png    站点主 LOGO（透明底，星轨 D 字标）
│   ├── logo.png                LOGO 原图（白底，AI 生成）
│   ├── logo-dark.png           深色底效果预览
│   ├── favicon.png             浏览器图标
│   ├── A_modern_minimalist_brand_logo_*.png   LOGO 原始生成图
│   └── partners/              合作伙伴 LOGO 资源
│       ├── qyai-logo.png      OpenSeer 官网 LOGO（qyai.org）
│       ├── bit-logo.png       北京理工大学校徽（透明底）
│       └── pku-logo.png       北京大学校徽（透明底）
├── .github/
│   └── workflows/
│       └── deploy-pages.yml    GitHub Actions：push 到 main 自动部署到 GitHub Pages
├── .gitignore                  排除 *.genie / .workbuddy/ / 本地验证产物
├── LICENSE                     MIT License，版权归智汇东方（北京）科技有限公司
└── README.md
```

> `.genie` 是 WorkBuddy 的本地应用标记，`.workbuddy/` 是本地应用配置，二者都不属于源码，已在 `.gitignore` 中排除。

### 页面结构（index.html）

| 区块 | id | 内容 |
| --- | --- | --- |
| 首屏 | `#hero` | 品牌 LOGO、slogan、三层/两翼/90 天数字亮点、双 CTA |
| 品牌背书条 | — | 公司主体、国标依据、dream.ai 品牌标识 |
| 服务体系 | `#services` | 四条产品线 |
| 落地方法 | `#concept` | 行动学习 × PBL，课前定题→课中实战→课后交付→陪跑 |
| 服务流程 | — | 五步时间轴 |
| 三层班次 | `#tiers` | 高管 / 骨干 / 员工三类班次卡片 |
| 两翼落地 | `#wings` | 陪跑服务清单 + 8 个场景共建 |
| 师资与标准 | `#standard` | 三角色导师、国标 4 岗位表、PBL 三维度、GeekInno 认证 |
| 近期活动 | `#events` | 从云端 `events` 表动态渲染，显示实时剩余名额 |
| 合作伙伴 | `#partners` | 从 `assets/partners.js` 渲染 LOGO + 名称卡片，整卡可点击跳转官网 |
| 预约报名 | `#booking` | 双 tab 表单（内训预约 / 活动报名），写入云端 |
| 常见问题 | `#faq` | 折叠式 FAQ |
| 页尾 CTA / 页脚 | `#cta` | 双 CTA、公司信息、隐私说明、备案号占位 |

---

## 本地预览

```bash
cd dream-ai-site
python -m http.server 8123
# 首页   http://127.0.0.1:8123/
# 后台   http://127.0.0.1:8123/admin.html
```

直接双击 `index.html`（`file://`）可以看到排版，但云端 SDK 在该协议下无法正常请求，活动场次和表单提交会失效，建议始终用本地 HTTP 服务预览。

---

## 云端数据结构与权限

云服务为 WorkBuddy 云数据库（PostgreSQL + RLS），共 4 个对象，均在 `public` schema。

**`events` 活动场次**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | bigint (identity) | 主键 |
| title | text | 场次名称 |
| event_date | date | 日期 |
| time_text | text | 时间文案，如 `14:00–16:00` |
| format | text | 线上直播 / 线下 |
| location | text | 地点或平台 |
| capacity | integer | 名额上限，默认 30 |
| status | text | `open` / `closed`，默认 `open` |
| summary | text | 简介 |
| created_at | timestamptz | 创建时间 |

**`bookings` 预约 / 报名记录**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | bigint (identity) | 主键 |
| kind | text | `training`（内训预约）/ `event`（活动报名） |
| name / company / title | text | 姓名 / 公司 / 职位 |
| phone / email / city | text | 联系方式与城市 |
| tier / headcount / preferred_time | text / integer / text | 意向班次、人数、期望时间 |
| event_id | bigint → events.id | 报名活动时关联的场次 |
| notes / consent | text / boolean | 留言、隐私授权 |
| status | text | `pending` / 已确认 / 已完成，默认 `pending` |
| created_at | timestamptz | 提交时间 |

**`event_seats` 视图**：`id, capacity, taken`，按 `kind='event'` 统计已报名数，前台据此计算剩余名额。

**`admin_emails` 管理员白名单**

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| email | text (主键) | 授权管理员邮箱，**必须全小写** |
| display_name | text | 备注姓名，如「老韩」 |
| created_at | timestamptz | 添加时间 |

当前授权：`82867845@qq.com`（主管理员）、`hanxiao6766580@163.com`（老韩）。新增 / 移除管理员只需 `INSERT` / `DELETE` 这张表，见「管理员后台 → 增删管理员」。

**RLS 权限**

- 游客 `anon`：可 `INSERT bookings`（必须 `consent=true` 且 `status='pending'`）、可 `SELECT events / event_seats`；**不能读取任何预约记录**
- 管理员 `authenticated`：可 `SELECT / UPDATE bookings`，可增删改 `events`
- 管理员判定：RLS 策略用 `EXISTS (SELECT 1 FROM admin_emails WHERE lower(email) = lower(auth.email()))`；前端登录后读取该表校验，**名单单点维护在数据库**
- `assets/cloud-config.js` 的 `ADMIN_EMAILS` 是云端查询失败时的静态兜底列表，新增管理员后建议同步

前台表单另含字段校验、隐私授权勾选、蜜罐反垃圾与提交频次限制。

---

## 合作伙伴数据源

合作伙伴为本地静态数据源 `assets/partners.js`（不依赖云端数据库），由 `assets/app.js` 读取并渲染到首页 `#partners` 区块。字段如下：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | string | 唯一标识 |
| name | string | 展示名称（必填） |
| logo | string | LOGO 相对路径，建议置于 `assets/partners/`；留空则显示文字首字标识 |
| url | string | 官网链接（必填，`http(s)` 协议，新窗口打开） |
| description | string | 卡片副标题，可留空 |
| sort | number | 排序权重，越小越靠前 |
| status | string | `active` 展示；`hidden` 隐藏 |

当前共 3 条：`OpenSeer` → `https://qyai.org`（LOGO 为该域名官网图标）、`北京理工大学` → `https://www.bit.edu.cn`（LOGO 为截图校徽抠成透明底）、`北京大学` → `https://www.pku.edu.cn`（LOGO 为截图校徽抠成透明底）。新增合作伙伴只需在数组中追加一条并放入对应 LOGO 文件；卡片在桌面端为三列网格，980px 以下两列，620px 以下单列。

---

## 重新部署步骤

### 方式 A：在原 WorkBuddy 应用上更新（推荐，链接不变）

适用于只改前端代码、继续复用现有云应用和数据库。

1. 修改 `dream-ai-site/` 下的文件。
2. 提交源码（SSH remote 已配置好）：
   ```bash
   git add -A
   git commit -m "feat: 更新官网文案"
   git push
   ```
3. 在 WorkBuddy 中用「发布为应用」重新发布，参数保持：
   - 目录：`dream-ai-site`
   - 类型：`static` / `web`
   - 入口：`index.html`
   - appId：`wbapp_sAy1JaZpp4H1cm9EhFMiVI`
   - 域名前缀：`dream-ai`
   - 勾选发布上线
4. 分享链接与 `sharecode` 保持不变，云端数据不受影响。

> 注意：`https://github.com` 在本机被代理拦截，git 远程必须使用 SSH 地址 `git@github.com:kevinjin780220/dream.ai.git`，不要用 HTTPS 地址。

### 方式 B：部署到自有静态托管（复用现有云端）

适用于把站点放到自己的服务器 / 域名下，但不动云数据库。

1. 把整个目录（含 `assets/`）上传到任意静态托管：Nginx、GitHub Pages、Vercel、EdgeOne Pages 等，入口为 `index.html`。
2. 保持 `assets/` 相对路径完整；两个页面都先按此顺序加载配置与 SDK，之后才是业务脚本：
   ```html
   <script src="assets/cloud-config.js"></script>
   <script src="assets/workbuddy-cloud-sdk.global.js"></script>
   ```
   `index.html` 随后加载 `assets/app.js`，`admin.html` 的业务逻辑为页面内联脚本。
3. `assets/cloud-config.js` 中的 `endpoint` 与 `publishableKey` 仍指向原云应用，匿名预约提交与活动读取通常可跨域名工作。
4. ⚠️ 管理员 OTP 登录涉及回调域名校验，换域名后若后台登录失败，需在云应用侧配置允许的回调来源，或改用方式 C。
5. 绑定自有域名 `dream.ai`：在托管平台配置自定义域名并设置 DNS（CNAME / A 记录），同时把页面里展示的域名文字同步更新。平台内置发布链接的前缀只支持字母、数字和连字符，无法直接变成 `dream.ai`。

### 方式 C：完整迁移到全新云应用

适用于换主体、换账号或需要独立数据库。

1. 新建云应用，取得新的 `appId`、`publishableKey`、`endpoint`。
2. 在云数据库执行以下 SQL 重建表、视图、权限与 RLS（把 `INSERT INTO public.admin_emails` 里的示例邮箱换成真实管理员邮箱，**必须全小写**，因为策略用 `lower()` 比较；以后加管理员只需再插一行）：

   ```sql
   CREATE TABLE public.admin_emails (
     email TEXT PRIMARY KEY,
     display_name TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   INSERT INTO public.admin_emails (email, display_name) VALUES
     ('your_admin_email@example.com', '管理员');

   GRANT SELECT ON TABLE public.admin_emails TO authenticated;
   REVOKE ALL ON TABLE public.admin_emails FROM anon;

   CREATE TABLE public.events (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     title TEXT NOT NULL,
     event_date DATE,
     time_text TEXT,
     format TEXT,
     location TEXT,
     capacity INTEGER NOT NULL DEFAULT 30,
     status TEXT NOT NULL DEFAULT 'open',
     summary TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   CREATE TABLE public.bookings (
     id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     kind TEXT NOT NULL CHECK (kind IN ('training','event')),
     name TEXT NOT NULL,
     company TEXT,
     title TEXT,
     phone TEXT NOT NULL,
     email TEXT,
     city TEXT,
     tier TEXT,
     headcount INTEGER,
     preferred_time TEXT,
     event_id BIGINT REFERENCES public.events(id),
     notes TEXT,
     consent BOOLEAN NOT NULL DEFAULT false,
     status TEXT NOT NULL DEFAULT 'pending',
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );

   ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
   ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

   GRANT INSERT ON TABLE public.bookings TO anon, authenticated;
   GRANT SELECT, UPDATE ON TABLE public.bookings TO authenticated;
   GRANT SELECT ON TABLE public.events TO anon, authenticated;
   GRANT INSERT, UPDATE, DELETE ON TABLE public.events TO authenticated;

   CREATE POLICY bookings_guest_insert ON public.bookings
     FOR INSERT TO anon, authenticated
     WITH CHECK (consent = true AND status = 'pending' AND kind IN ('training','event'));

   CREATE POLICY bookings_admin_select ON public.bookings
     FOR SELECT TO authenticated
     USING (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))));

   CREATE POLICY bookings_admin_update ON public.bookings
     FOR UPDATE TO authenticated
     USING (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))))
     WITH CHECK (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))));

   CREATE POLICY events_public_select ON public.events
     FOR SELECT TO anon, authenticated USING (true);

   CREATE POLICY events_admin_insert ON public.events
     FOR INSERT TO authenticated
     WITH CHECK (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))));

   CREATE POLICY events_admin_update ON public.events
     FOR UPDATE TO authenticated
     USING (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))))
     WITH CHECK (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))));

   CREATE POLICY events_admin_delete ON public.events
     FOR DELETE TO authenticated
     USING (EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(coalesce(auth.email(),''))));

   CREATE VIEW public.event_seats AS
     SELECT e.id, e.capacity, COUNT(b.id)::int AS taken
     FROM public.events e
     LEFT JOIN public.bookings b ON b.event_id = e.id AND b.kind = 'event'
     GROUP BY e.id, e.capacity;

   GRANT SELECT ON TABLE public.event_seats TO anon, authenticated;
   ```

3. 更新 `assets/cloud-config.js`：`endpoint`、`publishableKey`、`ADMIN_EMAILS`（`oauthRelayBaseUrl` 通常不变）。
4. 按方式 B 第 1 步静态部署。
5. 用新管理员邮箱在 `admin.html` 收验证码登录，添加几个活动场次，验证前台渲染与提交闭环。

### 部署后检查清单

- [ ] 桌面与手机（390px）各看一遍：LOGO、标题、汉堡菜单、CTA 均正常
- [ ] 活动卡片显示实时剩余名额
- [ ] 提交一条测试预约 → 后台可见 → 删除测试记录
- [ ] 用非管理员邮箱登录后台，确认被 RLS 拦截、读不到数据
- [ ] 确认 `admin_emails` 表内是当前有效的管理员名单，移除离职 / 测试账号
- [ ] 替换占位内容：3 个演示活动场次、页脚 ICP 备案号、联系方式
- [ ] favicon 与 OG 分享图正常
- [ ] push 后 GitHub Actions 运行成功，Pages 地址可访问

---

## GitHub Actions 自动部署

仓库内置 `.github/workflows/deploy-pages.yml`：每次 push 到 `main`（或手动 `workflow_dispatch`）时，先做静态校验，再把站点发布到 GitHub Pages。

**工作流步骤**

1. `Checkout` 拉取源码
2. `Prepare static site`：只把 `index.html`、`admin.html`、`assets/` 复制进 `_site/`，README、LICENSE、`.github/` 不会被发布出去
3. `Validate site`：检查关键文件存在、`node --check` 校验自写 JS、扫描 HTML 中的 `assets/` 引用是否都能解析
4. `Setup Pages` → `Upload Pages artifact` → `Deploy to GitHub Pages`

无需配置任何 Secrets；`pages: write` 与 `id-token: write` 权限由 workflow 自行声明。仅修改 README / LICENSE 不会触发部署（`paths-ignore`），需要时可手动触发。

**当前状态**

仓库已转为公开并启用 Pages（Source = GitHub Actions），首次部署已验证成功。之后每次 `git push origin main` 自动发布到 https://kevinjin780220.github.io/dream.ai/ 。

如需在别的账号或 fork 上重新配置：仓库 `Settings → Pages` → `Build and deployment` → Source 选择 **GitHub Actions**；若要绑定 `dream.ai`，在 Pages 设置里填自定义域名并按提示配置 DNS，仓库根目录会出现 `CNAME` 文件。

**注意事项**

- ⚠️ **本工作流不会更新 `dream-ai.app.workbuddy.host`**。WorkBuddy 平台的站点发布目前只能在 WorkBuddy 内操作，没有可供 Actions 调用的公开接口；该地址仍需按「方式 A」手动重新发布。两个地址彼此独立，但读写同一套云端表。
- GitHub Pages 是项目站点，路径带 `/dream.ai/`；页面内静态资源全部使用相对路径，可正常加载。
- 新域名下匿名预约提交与活动读取通常可用，但**管理员 OTP 登录涉及回调域名校验**，若在 Pages 域名下登录失败，请以 WorkBuddy 站点的后台为准。
- 免费版 GitHub 不允许**私有仓库**启用 Pages（API 返回 422），因此本仓库已设为公开；若需保留私有，需升级 GitHub Pro / Team，或改用 Cloudflare Pages / 自有服务器部署。

---

## 管理员后台

- 入口：`admin.html`
- 登录：输入**本人**授权邮箱 → 收取 6 位验证码 → 登录（会话邮箱字段可能为空，代码以已验证的 OTP 邮箱判定权限）
- 功能：预约列表、状态流转、CSV 导出、活动场次增删与开关
- 权限名单来自云端 `admin_emails` 表；`assets/cloud-config.js` 的 `ADMIN_EMAILS` 仅为静态兜底

### 增删管理员

在云数据库执行（邮箱**必须全小写**，策略用 `lower()` 比较）：

```sql
-- 新增（老韩即以此方式加入）
INSERT INTO public.admin_emails (email, display_name)
VALUES ('hanxiao6766580@163.com', '老韩')
ON CONFLICT (email) DO NOTHING;

-- 移除
DELETE FROM public.admin_emails WHERE email = 'someone@example.com';
```

即时生效，无需改 RLS 策略、无需重新发布站点；新管理员用本人邮箱在 `admin.html` 收验证码登录即可（首次登录自动创建账号）。建议同步更新 `ADMIN_EMAILS` 兜底列表。

## 安全与合规说明

- 本仓库采用 MIT License，授权范围**仅覆盖源码**；「追梦AI」品牌名称、商标、LOGO 图形与课程内容文案不在 MIT 授权范围内，未经书面许可不得用于商业宣传。
- `cloud-config.js` 中的 `publishableKey` 是**设计上公开的前端值**，不是密钥；数据安全由数据库 RLS 保证，任何访客都能在网页源码中看到它。
- 本仓库为**公开仓库**（MIT 授权生效）。`publishableKey` 与 `ADMIN_EMAILS` 本就随网页前端源码公开，转公开不新增泄露面；若希望进一步收敛，可把二者抽成 `cloud-config.example.js` 模板，将真实 `cloud-config.js` 加入 `.gitignore`，但这样 fork 出来的站点需要自行填配置才能提交预约。
- 客户案例、服务企业数、成果数字均未编造，页面留了占位，请用真实素材替换。
- LOGO 为 AI 生成的位图，正式商用（商标注册、印刷、名片）前需矢量化并做商标查重。
