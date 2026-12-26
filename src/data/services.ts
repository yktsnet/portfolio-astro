import type { MultilingualText } from "../lib/i18n";

export type Repo = { name: string; href: string };

export type Offering = {
  icon: string;
  title: MultilingualText;
  // One line shown under the name on the top card
  short: MultilingualText;
  repos: Repo[];
};

export type Service = {
  slug: string;
  no: string;
  icon: string;
  kicker: string;
  title: MultilingualText;
  summary: MultilingualText;
  offerings: Offering[];
  // One line on client and result shown on the top card
  proof?: MultilingualText;
};

const gh = (name: string): Repo => ({ name, href: `https://github.com/yktsnet/${name}` });

export const services: Service[] = [
  {
    slug: "operations",
    no: "01",
    icon: "table",
    kicker: "OPERATIONS",
    title: { ja: "事務作業の自動化", en: "Office Work Automation" },
    summary: {
      ja: "現場のExcelや紙は変えずに、転記と集計だけを裏側で自動にする。どこを自動にすれば経費が減り、売上につながるかを、会計の数字を見ながら話すところから始める。",
      en: "The Excel and paper on the floor stay as they are; only the copying and tallying behind them are automated. It starts with looking at the accounts together to see where automation would cut costs or help sales.",
    },
    proof: {
      ja: "マンション管理会社に導入。勤怠の集計 −5時間/月、説明なしで初日から定着",
      en: "Introduced at a property management company: −5 h/mo of attendance tallying, adopted on day one with no instructions",
    },
    offerings: [
      {
        icon: "id-card",
        title: { ja: "勤怠システム", en: "Attendance System" },
        short: { ja: "カードをかざすだけで打刻と給与の集計が済む", en: "A card tap handles clock-ins and the payroll tally" },
        repos: [gh("nfc-attendance-kit")],
      },
      {
        icon: "file-text",
        title: { ja: "Excel帳票の書類管理", en: "Excel Document Management" },
        short: { ja: "Excelを保存すればPDFになり、一覧から検索できる", en: "Saving the Excel file makes the PDF, searchable from one list" },
        repos: [gh("excel-kanri")],
      },
    ],
  },
  {
    slug: "ai-development",
    no: "02",
    icon: "sparkles",
    kicker: "AI DEVELOPMENT",
    title: { ja: "AI開発の標準化と、採用・育成・評価", en: "Standardized AI Development, and Hiring, Growth & Evaluation" },
    summary: {
      ja: "AIを使う開発の手順をそろえて配り（標準化）、そろった成果物と利用状況から一人ひとりの現在地を出す（可視化）。その同じ基準で、採用・育成・評価を決められる。",
      en: "I align and distribute the AI development process (standardization), then read where each person stands from the aligned output and usage (visibility). Hiring, growth and evaluation can then be decided on those same criteria.",
    },
    offerings: [
      {
        icon: "package",
        title: { ja: "AI駆動開発の標準化", en: "Standardizing AI-Driven Development" },
        short: { ja: "手順をそろえ、誰が担当しても同じ形の成果物が出る", en: "One process, so output keeps its shape whoever does the work" },
        repos: [gh("sdlc-kit"), gh("dotfiles-public")],
      },
      {
        icon: "user-check",
        title: { ja: "エンジニア評価制度づくり", en: "Engineer Evaluation System" },
        short: { ja: "評価・現在地・採用を1つの画面で回す。現場はシートに書くだけ", en: "Reviews, standing and hiring on one screen; reviewers just fill in a sheet" },
        repos: [gh("mgmt-kit")],
      },
      {
        icon: "notebook-pen",
        title: { ja: "客先常駐の社員向けAI勉強会", en: "AI Study Group for Client-Site Staff" },
        short: { ja: "客先がAIを認めていなくても、社員どうしで作って教え合える", en: "Staff build and teach each other with AI, even if their client bans it" },
        repos: [gh("mgmt-kit")],
      },
    ],
    proof: {
      ja: "勤務先の開発会社で運用中。14のSkillで手順をそろえ、16の指標を毎日集計",
      en: "In use at the development company I work for: 14 skills align the process, 16 metrics tallied daily",
    },
  },
];
