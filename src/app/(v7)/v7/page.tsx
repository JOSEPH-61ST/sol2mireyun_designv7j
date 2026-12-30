import type { Metadata } from "next";
import { IS_DRAFT } from "@/lib/env";
import GroupPage from "@/drafts/v7/components/GroupPage";

export const metadata: Metadata = {
  alternates: {
    canonical: IS_DRAFT ? "/v7" : "/",
    languages: {
      ko: IS_DRAFT ? "/v7" : "/",
      en: IS_DRAFT ? "/v7/en" : "/en",
    },
  },
  openGraph: {
    locale: "ko_KR",
    url: IS_DRAFT ? "/v7" : "/",
  },
};

export default function V7KoPage() {
  return <GroupPage locale="ko" />;
}
