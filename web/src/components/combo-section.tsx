"use client";

import { useToast } from "@/components/providers/toast-provider";

interface Combo {
  badge: string;
  badgeClass: string;
  size: string;
  title: string;
  desc: string;
  file: string;
}

const combos: Combo[] = [
  {
    badge: "18 FILES • ZIP",
    badgeClass: "bg-solar-500 text-slateink",
    size: "42.5 MB",
    title: "Trọn Bộ Hành Chính Nhân Sự Doanh Nghiệp",
    desc: "Hợp đồng lao động, quy chế lương thưởng, mẫu đánh giá KPI, biên bản bàn giao — cập nhật theo Luật Lao động mới.",
    file: "Combo-Hanh-Chinh-Nhan-Su-247.zip",
  },
  {
    badge: "24 FILES • PDF",
    badgeClass: "bg-teal-400 text-slateink",
    size: "118 MB",
    title: "Ôn Thi Đại Cương & Kinh Tế Lượng Bách Khoa - KTQD",
    desc: "Đề thi giữa kỳ, cuối kỳ của 5 năm gần nhất, có lời giải từng bước và vài mẹo bấm máy tính hay dùng.",
    file: "Combo-De-Thi-Kinh-Te-Luong-247.zip",
  },
  {
    badge: "12 FILES • PPTX",
    badgeClass: "bg-amber-300 text-slateink",
    size: "86.0 MB",
    title: "Bộ Slide Báo Cáo Luận Văn & Startup Pitch Deck",
    desc: "300 layout biểu đồ, infographic, đổi màu tùy ý — dùng trên PowerPoint hay Google Slides đều được.",
    file: "Combo-Slide-PitchDeck-247.zip",
  },
];

export function ComboSection() {
  const { toast } = useToast();

  return (
    <section className="mt-4 rounded-3xl bg-gradient-to-r from-cobalt-900 via-cobalt-600 to-mint-600 p-6 text-white shadow-xl sm:p-10">
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-semibold text-solar-400">
            Gói tải nhanh
          </div>
          <h3 className="font-display text-2xl font-extrabold sm:text-3xl">
            Combo Tài Liệu Chuyên Đề Tải Trọn Gói
          </h3>
          <p className="mt-1 text-sm text-blue-100 sm:text-base">
            Gom sẵn theo từng nhu cầu hay gặp, đỡ phải lục từng file một.
          </p>
        </div>
        <button
          onClick={() => toast("Đã chuẩn bị gói tải nhanh Trạm Tốc Hành 24/7!", "success")}
          className="shrink-0 self-start rounded-xl bg-solar-500 px-5 py-3 font-display text-sm font-bold text-slateink shadow-lg transition hover:bg-solar-400 lg:self-center"
        >
          Khám phá tất cả Combo →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {combos.map((combo) => (
          <div
            key={combo.file}
            className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md transition hover:bg-white/15"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${combo.badgeClass}`}>
                  {combo.badge}
                </span>
                <span className="text-xs text-blue-100">{combo.size}</span>
              </div>
              <h4 className="font-display text-lg font-bold">{combo.title}</h4>
              <p className="mt-2 text-xs leading-relaxed text-blue-100">{combo.desc}</p>
            </div>
            <button
              onClick={() => toast(`Đang tải xuống: ${combo.file}`, "success")}
              className="mt-5 w-full rounded-xl bg-white py-2.5 text-xs font-semibold text-cobalt-900 transition hover:bg-solar-400 hover:text-slateink"
            >
              Tải Trọn Bộ (Miễn phí)
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
