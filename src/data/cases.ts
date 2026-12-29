import type { Link } from "../types";
import { attendanceArticle } from "./articles";

type Metric = { value: string; unit: string; label: string };

export type CaseStudy = {
  lead: string;
  action: string;
  // How it spread afterward, which has no number; shown after the numbers
  followUp: string;
  metrics: Metric[];
  article: Link;
};

export const cases: CaseStudy[] = [
  {
    lead: "人件費6割の根拠を、確かめる手段がなかった",
    action: "マンション管理会社で会計を見ると、人件費が6割で、その根拠の勤務時間は自己申告だった。勤務の流れは変えずに、出退勤をカードをかざすだけにして、申告を記録に替えた。",
    followUp: "契約書の作成や法人化の相談にも応じた",
    metrics: [
      {
        value: "−5",
        unit: "時間/月",
        label: "管理者が勤怠の集計にかけていた時間",
      },
      {
        value: "−3〜4",
        unit: "万円/月",
        label: "打刻の偽装と記入漏れで出ていた給与の差異",
      },
      {
        value: "初日",
        unit: "から",
        label: "説明なしでスタッフ全員が使い始めた",
      },
    ],
    article: attendanceArticle,
  },
];
