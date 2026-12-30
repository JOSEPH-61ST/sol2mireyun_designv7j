// npm run build && npm run start -- --port 3100 실행 후: node scripts/test-production-routing.mjs
// DNS를 변경하지 않고 실제 Next.js 서버에 Host 헤더를 보내 검증한다.
import assert from "node:assert/strict";
import http from "node:http";

const port = Number(process.env.TEST_PORT || "3100");
const groupOrigin = process.env.GROUP_SITE_ORIGIN || "https://mireyundesign.vercel.app";
const bizHosts = ["sol2mireyun.com", "sol2mireyun.co.kr", "www.sol2mireyun.com", "www.sol2mireyun.co.kr"];
const groupHosts = ["mireyun.com", "www.mireyun.com", "mireyundesign.vercel.app"];
const bizPages = ["", "/about", "/finance", "/technology", "/growth", "/results", "/contact"];
const request = (host, path) => new Promise((resolve, reject) => {
  const req = http.get({ hostname: "127.0.0.1", port, path, headers: { Host: host } }, (res) => {
    let body = "";
    res.setEncoding("utf8");
    res.on("data", chunk => { body += chunk; });
    res.on("end", () => resolve({ status: res.statusCode, location: res.headers.location, body }));
  });
  req.setTimeout(30000, () => req.destroy(new Error("요청 시간 초과")));
  req.on("error", reject);
});
let count = 0;
async function page(host, path, marker) {
  const res = await request(host, path);
  assert.equal(res.status, 200, host + path);
  assert.ok(res.body.includes(marker), host + path + " 콘텐츠");
  assert.ok(!res.body.includes('class="dsw-root"'), host + path + " 시안 버튼 노출");
  count++;
}
async function redirect(host, path, destination) {
  const res = await request(host, path);
  assert.equal(res.status, 307, host + path);
  // 로컬 next 서버가 내부 리디렉션을 절대 URL로 반환할 수 있다.
  if (destination.startsWith("/")) {
    assert.equal(new URL(res.location, "https://" + host).pathname, destination, host + path);
  } else {
    assert.equal(res.location, destination, host + path);
  }
  count++;
}
for (const host of bizHosts) {
  await page(host, "/", "bz-progress");
  await page(host, "/en", "bz-progress");
  for (const base of ["/v7/biz", "/v7/en/biz"]) {
    for (const sub of bizPages) await page(host, base + sub, "bz-progress");
  }
  for (const path of ["/v7", "/v7/en", "/v7/ip", "/v7/en/ip/practice", "/v7/dream", "/v7/en/dream/news"]) {
    await redirect(host, path, groupOrigin + path);
  }
}
for (const host of groupHosts) {
  await page(host, "/", 'id="businesses"');
  await page(host, "/en", 'id="businesses"');
  await page(host, "/v7", 'id="businesses"');
  await page(host, "/v7/en", 'id="businesses"');
}
for (const host of groupHosts.slice(0, 2)) {
  await redirect(host, "/v7/biz", "https://sol2mireyun.com/v7/biz");
  await redirect(host, "/v7/en/biz/finance", "https://sol2mireyun.com/v7/en/biz/finance");
}
for (const base of ["/v2", "/v3", "/v4", "/v5", "/v6"]) {
  await redirect(groupHosts[0], base, "/");
  await redirect(bizHosts[0], base, "/");
}
for (const base of ["/v5", "/v6"]) {
  for (const sub of ["/en", "/ip", "/biz", "/dream", "/en/ip", "/en/biz", "/en/dream"]) {
    await redirect(groupHosts[0], base + sub, "/");
    await redirect(bizHosts[0], base + sub, "/");
  }
}
for (const host of [bizHosts[0], groupHosts[0]]) {
  for (const path of ["/v5/hero-sol.jpg", "/brand/logo.png", "/v7/biz-ip.jpg"]) {
    const res = await request(host, path);
    assert.equal(res.status, 200, host + path + " 리소스");
    count++;
  }
}
console.log(`운영 라우팅 ${count}건 통과 (실제 Next.js HTTP 요청)`);
