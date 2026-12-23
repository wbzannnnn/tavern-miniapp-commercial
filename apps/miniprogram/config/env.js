module.exports = {
  // 本地开发后端地址（匹配 server/application.yml 端口 48181 + context-path /api）
  apiBaseUrl: "http://127.0.0.1:48181/api",

  // true: 优先请求后端，失败时展示仅供浏览的本地酒单，订单必须由后端确认。
  // false: 只使用本地 mock，适合没有启动后端时调页面。
  useBackend: true
};
