const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

async function verify(createOrder, keys) {
  const body = { items: [{ productId: 7, quantity: 1, price: 88 }] };
  await assert.rejects(createOrder(body));
  await createOrder(body);
  await createOrder(body);
  assert.equal(keys.length, 3);
  assert.ok(keys.every(key => /^[A-Za-z0-9_-]{16,80}$/.test(key)));
  assert.equal(keys[0], keys[1], "retries should reuse the pending key");
  assert.notEqual(keys[1], keys[2], "a confirmed order must not block the next one");
}

async function main() {
  const webKeys = [];
  const context = {
    window: {}, location: { protocol: "http:", hostname: "localhost" }, AbortSignal,
    fetch: async (_url, options) => {
      webKeys.push(options.headers["Idempotency-Key"]);
      if (webKeys.length === 1) throw new Error("offline");
      return { status: 200, ok: true, json: async () => ({ code: 0, data: { id: "order" } }) };
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../api.js"), "utf8"), context);
  await verify(context.window.TavernAPI.createOrder, webKeys);

  const miniKeys = [];
  global.wx = {
    getStorageSync: () => "",
    request(options) {
      miniKeys.push(options.header["Idempotency-Key"]);
      if (miniKeys.length === 1) return options.fail({ errMsg: "timeout" });
      options.success({ statusCode: 200, data: { code: 0, data: { id: "order" } } });
    }
  };
  await verify(require("../apps/miniprogram/services/api").createOrder, miniKeys);
  console.log("PASS: both clients reuse the key on retry and rotate it after confirmation.");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
