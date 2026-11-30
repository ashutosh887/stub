import { AWS_ARTICLE_URL, GITHUB_URL, NPM_URL, REVIEW_POST_URL, VIDEO_URL } from "@/config/seo";

export type NavKey = "home" | "features" | "how" | "security" | "docs" | "proof" | "dashboard";

export interface NavLink {
  key: string;
  href: string;
  label: string;
}

export const NAV_LINKS: (NavLink & { key: NavKey })[] = [
  { key: "features", href: "/features", label: "Features" },
  { key: "how", href: "/how-it-works", label: "How it works" },
  { key: "security", href: "/security", label: "Security" },
  { key: "docs", href: "/docs", label: "Docs" },
];

const BLOB = `${GITHUB_URL}/blob/main`;

export const FOOTER_COLUMNS: { head: string; links: NavLink[] }[] = [
  {
    head: "Product",
    links: [
      { key: "features", href: "/features", label: "Features" },
      { key: "how", href: "/how-it-works", label: "How it works" },
      { key: "security", href: "/security", label: "Security review" },
      { key: "proof", href: "/proof", label: "Try to break it" },
      { key: "video", href: VIDEO_URL, label: "Video walkthrough" },
      { key: "review-post", href: REVIEW_POST_URL, label: "The review write-up" },
      { key: "aws-article", href: AWS_ARTICLE_URL, label: "Why Aurora DSQL and AWS" },
    ],
  },
  {
    head: "Developers",
    links: [
      { key: "docs", href: "/docs", label: "Docs" },
      { key: "npm", href: NPM_URL, label: "SDK on npm" },
      { key: "github", href: GITHUB_URL, label: "GitHub" },
      {
        key: "action",
        href: `${GITHUB_URL}/tree/main/.github/actions/db-guardrail`,
        label: "Guardrail GitHub Action",
      },
      { key: "changelog", href: `${BLOB}/sdk/CHANGELOG.md`, label: "Changelog" },
    ],
  },
  {
    head: "Operators",
    links: [
      { key: "console", href: "/dashboard", label: "Console" },
      { key: "results", href: `${BLOB}/measurements/wa-review/RESULTS.md`, label: "Measurements" },
      { key: "incident", href: `${BLOB}/docs/incident-response.md`, label: "Incident response" },
      {
        key: "classification",
        href: `${BLOB}/docs/data-classification.md`,
        label: "Data classification",
      },
    ],
  },
];
