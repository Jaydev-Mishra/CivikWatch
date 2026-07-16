import dynamic from "next/dynamic";
import type { ReportListItem } from "@/lib/api";

export type ReportsMapProps = {
  items: ReportListItem[];
  selectedId?: string;
  onSelect?: (id: string) => void;
};

export const ReportsMap = dynamic<ReportsMapProps>(
  () => import("./reports-map.client").then((m) => m.ReportsMapClient),
  { ssr: false },
);

