/* 追梦AI 官网 · 公共配置（仅含可公开的前端值） */
window.PUBLIC_CONFIG = {
  endpoint: "https://dream-ai.app.workbuddy.host",
  oauthRelayBaseUrl: "https://www.workbuddy.cn/v2/as/genie-baas/oauth",
  publishableKey: "wbpk_sAy1JaZpp4H1cm9EhFMiVI_E55EE2EzVCid73ibmzi1ieWZy8asFpBA"
};
/* 管理员邮箱兜底列表：权威来源是云端 admin_emails 表，此处仅在云端查询失败时使用（需全小写） */
window.ADMIN_EMAILS = ["82867845@qq.com", "hanxiao6766580@163.com"];
window.ADMIN_EMAIL = window.ADMIN_EMAILS[0]; /* 兼容旧引用 */
