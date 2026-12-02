"use client";

import { LogoMark } from "@/components/logo";
import { categories } from "@/lib/documents";
import { useLibrary, scrollToLibrary } from "@/lib/library-context";
import { useToast } from "@/components/providers/toast-provider";

export function SiteFooter() {
  const { setActiveCategory } = useLibrary();
  const { toast } = useToast();

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.currentTarget.reset();
    toast("Đăng ký nhận bản tin tri thức TramTaiLieu247 thành công!", "success");
  };

  return (
    <footer className="mt-12 border-t border-slate-800 bg-slateink text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-slate-800 pb-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="mb-4 flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-xl font-extrabold text-white">
                TramTaiLieu<span className="text-solar-500">247</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Chỗ lưu và chia sẻ tài liệu học tập, biểu mẫu công việc cho sinh viên và
              dân văn phòng Việt Nam. Vẫn đang cập nhật thêm mỗi tuần.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">
              Danh Mục Chính
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {categories.slice(0, 4).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      setActiveCategory(cat);
                      scrollToLibrary();
                    }}
                    className="transition hover:text-solar-400"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-white">
              Quy Định &amp; Hỗ Trợ
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <button
                  onClick={() => toast("Chính sách bản quyền DMCA & Sở hữu trí tuệ", "info")}
                  className="transition hover:text-solar-400"
                >
                  Chính sách bản quyền
                </button>
              </li>
              <li>
                <button
                  onClick={() => toast("Liên hệ hỗ trợ: hotro@tramtailieu247.vn", "info")}
                  className="transition hover:text-solar-400"
                >
                  Báo cáo vi phạm
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h4 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Nhận Bản Tin Tri Thức Hàng Tuần
            </h4>
            <p className="mb-3 text-xs text-slate-400">
              Nhận thông báo khi có bộ đề thi mới, biểu mẫu pháp luật cập nhật và template
              miễn phí.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="Email của bạn..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-solar-500"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-solar-500 px-4 py-2.5 text-xs font-bold text-slateink transition hover:bg-solar-400 sm:text-sm"
              >
                Đăng ký
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-center justify-center pt-6 text-xs text-slate-500">
          <p>© 2026 TramTaiLieu247.vn — Trạm Dừng Tri Thức Không Ngủ.</p>
        </div>
      </div>
    </footer>
  );
}
