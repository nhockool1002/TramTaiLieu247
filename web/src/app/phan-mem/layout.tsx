import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Phần mềm miễn phí & thay thế Office",
  description:
    "So sánh phần mềm văn phòng miễn phí và các lựa chọn thay thế Microsoft Office: tính năng, giá, đánh giá thực tế.",
  alternates: { canonical: "/phan-mem" },
  openGraph: {
    url: "/phan-mem",
    title: "Phần mềm miễn phí & thay thế Office | TramTaiLieu247",
    description:
      "So sánh phần mềm văn phòng miễn phí và các lựa chọn thay thế Microsoft Office: tính năng, giá, đánh giá thực tế.",
  },
};

export default function PhanMemLayout({ children }: { children: React.ReactNode }) {
  return children;
}
