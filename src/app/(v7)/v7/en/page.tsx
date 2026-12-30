import type { Metadata } from "next";
import { IS_DRAFT } from "@/lib/env";
import GroupPage from "@/drafts/v7/components/GroupPage";

const title = "Mireyun Group | SOL2 MIREYUN GROUP";
const description =
  "Mireyun Group: Mireyun International Patent & Law Firm, Sol2 Mireyun Co., Ltd. and Growing Dreams Association.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: IS_DRAFT ? "/v7/en" : "/en",
    languages: {
      ko: IS_DRAFT ? "/v7" : "/",
      en: IS_DRAFT ? "/v7/en" : "/en",
    },
  },
  openGraph: {
    locale: "en_US",
    url: IS_DRAFT ? "/v7/en" : "/en",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function V7EnPage() {
  return <GroupPage locale="en" />;
}
