// 정식 운영 주소만 분기한다. 시안용 GitHub Pages 빌드는 next.config에서 제외한다.
export const BIZ_HOST = "(?:www\\.)?sol2mireyun\\.(?:com|co\\.kr)";
export const GROUP_HOST = "(?:www\\.)?mireyun\\.com";
export const BIZ_ORIGIN = "https://sol2mireyun.com";
const previewGroupOrigin = "https://mireyundesign.vercel.app";

// mireyun.com 연결 및 HTTPS 확인 후 GROUP_SITE_ORIGIN을 설정한다.
// DNS 전환 전에는 기존 mireyun.com으로 이용자를 보내지 않는다.
export function groupOrigin(value = process.env.GROUP_SITE_ORIGIN): string {
  if (value === "https://mireyun.com" || value === "https://www.mireyun.com") return value;
  return previewGroupOrigin;
}

const companyPages = ["", "/about", "/finance", "/technology", "/growth", "/results", "/contact"];
const groupPages = ["/v7", "/v7/en"];
const affiliatePages = [
  ...["", "/about", "/practice", "/results", "/contact"].map((page) => "/ip" + page),
  ...["", "/about", "/programs", "/news", "/support"].map((page) => "/dream" + page),
];
const oldPages = [
  "/v2", "/v3", "/v4",
  ...["/v5", "/v6"].flatMap((base) =>
    ["", "/en", "/ip", "/biz", "/dream", "/en/ip", "/en/biz", "/en/dream"].map((page) => base + page)
  ),
];

const host = (value: string) => [{ type: "host" as const, value }];

export function productionRedirects() {
  const origin = groupOrigin();
  return [
    // 구버전의 실제 페이지 경로만 제한한다. V7에서 사용하는 /v5/... 이미지 등은 보존.
    ...oldPages.map((source) => ({ source, destination: "/", permanent: false })),
    // 솔투미래연 주소에서 그룹 및 타 법인 링크를 누르면 그룹 사이트로 이동.
    ...[...groupPages, ...groupPages.flatMap((base) => affiliatePages.map((page) => base + page))].map(
      (source) => ({ source, destination: origin + source, has: host(BIZ_HOST), permanent: false })
    ),
    // 그룹 도메인 개통 이후에는 솔투미래연의 정식 주소로 연결.
    ...groupPages.flatMap((base) => companyPages.map((page) => base + "/biz" + page)).map(
      (source) => ({ source, destination: BIZ_ORIGIN + source, has: host(GROUP_HOST), permanent: false })
    ),
  ];
}

export function productionRewrites() {
  return {
    beforeFiles: [
      // 기존 / 시안 허브보다 먼저 적용한다. 한국어/영어 기존 페이지를 그대로 재사용한다.
      { source: "/", destination: "/v7/biz", has: host(BIZ_HOST) },
      { source: "/en", destination: "/v7/en/biz", has: host(BIZ_HOST) },
      // 운영 도메인, Vercel 미리보기 및 로컬의 기본 화면은 그룹 V7.
      { source: "/", destination: "/v7" },
      { source: "/en", destination: "/v7/en" },
    ],
    afterFiles: [],
    fallback: [],
  };
}
