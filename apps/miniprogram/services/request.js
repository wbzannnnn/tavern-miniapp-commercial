const env = require("../config/env");

function request(options) {
  const token = wx.getStorageSync("accessToken");

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${env.apiBaseUrl}${options.url}`,
      method: options.method || "GET",
      timeout: 15000,
      data: options.data || {},
      header: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.header || {})
      },
      success(res) {
        const body = res.data || {};

        if (res.statusCode === 401) {
          getApp().doLogout();
          const error = new Error("请先到「我的」登录，再继续操作"); error.code = 401;
          reject(error); return;
        }
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }

        // 后端 ApiResponse.code=0 表示成功，code>=500 表示业务失败，401/403 表示权限问题
        if (body.code !== undefined && body.code !== 0) {
          reject(new Error(body.message || "接口请求失败"));
          return;
        }

        // 部分接口（如支付回调）直接返回不含 code 的原始数据
        resolve(body.data !== undefined ? body.data : body);
      },
      fail(error) {
        reject(new Error((error.errMsg || "").includes("timeout") ? "请求超时，请先查询订单确认结果" : "暂时无法连接门店，请稍后重试"));
      }
    });
  });
}

module.exports = {
  request,
  get(url, data) {
    return request({ url, data, method: "GET" });
  },
  post(url, data) {
    return request({ url, data, method: "POST" });
  },
  put(url, data) {
    return request({ url, data, method: "PUT" });
  }
};
