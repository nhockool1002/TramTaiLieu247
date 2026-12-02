export type DocumentFormat = "PDF" | "DOCX" | "XLSX" | "PPTX";

export type DocumentCategory =
  | "Giáo trình & Đề thi"
  | "Biểu mẫu Hành chính"
  | "Mẫu Slide & Excel"
  | "Sách & Ebook"
  | "Tài nguyên Thiết kế";

export interface TramDocument {
  id: string;
  slug: string;
  title: string;
  category: DocumentCategory;
  format: DocumentFormat;
  size: string;
  pages: string;
  downloads: number;
  rating: number;
  desc: string;
  toc: string[];
}

export const categories: DocumentCategory[] = [
  "Giáo trình & Đề thi",
  "Biểu mẫu Hành chính",
  "Mẫu Slide & Excel",
  "Sách & Ebook",
  "Tài nguyên Thiết kế",
];

export const formats: DocumentFormat[] = ["PDF", "DOCX", "XLSX", "PPTX"];

function slugify(title: string, id: string) {
  const base = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base}-${id.toLowerCase()}`;
}

const seedDocuments: Omit<TramDocument, "slug">[] = [
  {
    id: "TTL-24701",
    title: "Giáo Trình Kinh Tế Vi Mô & Bài Tập Có Lời Giải Chi Tiết",
    category: "Giáo trình & Đề thi",
    format: "PDF",
    size: "8.4 MB",
    pages: "142 trang",
    downloads: 4820,
    rating: 4.9,
    desc: "Gồm lý thuyết cung cầu, độ co giãn, hành vi người tiêu dùng, cấu trúc thị trường... kèm 120 bài tập (cả trắc nghiệm lẫn tự luận) có lời giải sẵn.",
    toc: [
      "Chương 1: Mười nguyên lý của Kinh tế học",
      "Chương 2: Cung, Cầu và Chính sách Chính phủ",
      "Chương 3: Lý thuyết hành vi người tiêu dùng",
      "Phụ lục: 5 Đề thi cuối kỳ có đáp án chi tiết",
    ],
  },
  {
    id: "TTL-24702",
    title: "Bộ 15 Mẫu Hợp Đồng Lao Động & Phụ Lục Chuẩn Luật Mới",
    category: "Biểu mẫu Hành chính",
    format: "DOCX",
    size: "1.9 MB",
    pages: "36 trang",
    downloads: 6150,
    rating: 5.0,
    desc: "15 mẫu dạng Word, sửa trực tiếp được: hợp đồng thử việc, HĐLĐ xác định thời hạn, NDA, cam kết đào tạo. Có cả biên bản thanh lý hợp đồng.",
    toc: [
      "01. Mẫu Hợp đồng thử việc chuẩn 2026",
      "02. Hợp đồng lao động xác định thời hạn",
      "03. Thỏa thuận bảo mật thông tin (NDA)",
      "04. Biên bản thanh lý hợp đồng lao động",
    ],
  },
  {
    id: "TTL-24703",
    title: "Hệ Thống Bảng Tính Quản Lý KPI & Chấm Công Tự Động",
    category: "Mẫu Slide & Excel",
    format: "XLSX",
    size: "3.2 MB",
    pages: "8 sheets",
    downloads: 3940,
    rating: 4.8,
    desc: "File Excel có sẵn công thức tính lương, tăng ca, thưởng KPI theo từng phòng ban, kèm vài sheet dashboard để nhìn số liệu cho nhanh.",
    toc: [
      "Sheet 1: Dashboard Tổng quan nhân sự",
      "Sheet 2: Bảng chấm công tự động theo ca",
      "Sheet 3: Ma trận đánh giá KPI quý",
      "Sheet 4: Bảng tính lương & Bảo hiểm xã hội",
    ],
  },
  {
    id: "TTL-24704",
    title: "Template Slide Bảo Vệ Khóa Luận Tốt Nghiệp & Nghiên Cứu",
    category: "Mẫu Slide & Excel",
    format: "PPTX",
    size: "24.6 MB",
    pages: "45 slides",
    downloads: 5290,
    rating: 4.9,
    desc: "45 slide theo phong cách học thuật, có sẵn biểu đồ số liệu, sơ đồ quy trình nghiên cứu và bảng so sánh — đổi nội dung là dùng được luôn.",
    toc: [
      "Slide 01-05: Mở đầu & Lý do chọn đề tài",
      "Slide 06-18: Cơ sở lý thuyết & Mô hình nghiên cứu",
      "Slide 19-35: Phân tích dữ liệu & Biểu đồ động",
      "Slide 36-45: Kết luận & Kiến nghị giải pháp",
    ],
  },
  {
    id: "TTL-24705",
    title: "Tổng Hợp 500 Từ Vựng & Cấu Trúc IELTS Writing Task 1 & 2",
    category: "Sách & Ebook",
    format: "PDF",
    size: "12.1 MB",
    pages: "96 trang",
    downloads: 7410,
    rating: 4.9,
    desc: "Từ vựng chia theo 12 chủ đề hay gặp trong đề thi, kèm bài mẫu band 8.0 phân tích từng đoạn. Hợp để luyện lên band 7.5 trở lên.",
    toc: [
      "Phần 1: Ngôn ngữ mô tả biểu đồ Task 1",
      "Phần 2: Cấu trúc câu phức nâng điểm Grammar",
      "Phần 3: 12 Topic từ vựng học thuật Task 2",
      "Phần 4: 20 Bài mẫu Band 8.0+ có giải thích",
    ],
  },
  {
    id: "TTL-24706",
    title: "Đề Cương Ôn Thi Pháp Luật Đại Cương (Trắc Nghiệm Có Đáp Án)",
    category: "Giáo trình & Đề thi",
    format: "PDF",
    size: "4.7 MB",
    pages: "64 trang",
    downloads: 8320,
    rating: 4.8,
    desc: "450 câu trắc nghiệm bám sát giáo trình, đáp án tô đậm sẵn nên ôn khá nhanh. Hợp kiểu học dồn trước ngày thi.",
    toc: [
      "Chủ đề 1: Nguồn gốc Nhà nước và Pháp luật",
      "Chủ đề 2: Quy phạm pháp luật & Quan hệ pháp luật",
      "Chủ đề 3: Luật Dân sự & Luật Lao động cơ bản",
      "Chủ đề 4: Bộ 5 đề thi thử tổng hợp",
    ],
  },
  {
    id: "TTL-24707",
    title: "Bộ 200+ Icon Vector & Infographic Cho Thiết Kế Thương Hiệu",
    category: "Tài nguyên Thiết kế",
    format: "PPTX",
    size: "18.5 MB",
    pages: "30 slides",
    downloads: 2890,
    rating: 4.7,
    desc: "Hơn 200 icon vector, đổi màu tùy ý và phóng to không vỡ nét. Dùng được luôn trong PowerPoint, Illustrator hay Figma.",
    toc: [
      "Nhóm 1: Icon Công nghệ & Dữ liệu số",
      "Nhóm 2: Icon Kinh doanh & Tài chính",
      "Nhóm 3: Sơ đồ Timeline & Roadmap",
      "Nhóm 4: Huy hiệu & Nhãn dán khuyến mãi",
    ],
  },
  {
    id: "TTL-24708",
    title: "Mẫu Kế Hoạch Kinh Doanh & Dự Toán Tài Chính Startup 3 Năm",
    category: "Mẫu Slide & Excel",
    format: "XLSX",
    size: "5.8 MB",
    pages: "12 sheets",
    downloads: 3120,
    rating: 4.9,
    desc: "Tính sẵn điểm hòa vốn, dòng tiền, chi phí CAC/LTV cho 3 năm. Dùng làm pitch deck gọi vốn cũng ổn.",
    toc: [
      "Sheet 1: Giả định tăng trưởng & Doanh thu",
      "Sheet 2: Dự toán chi phí vận hành & Marketing",
      "Sheet 3: Báo cáo lãi lỗ (P&L) 36 tháng",
      "Sheet 4: Phân tích điểm hòa vốn & Định giá",
    ],
  },
];

export const initialDocuments: TramDocument[] = seedDocuments.map((doc) => ({
  ...doc,
  slug: slugify(doc.title, doc.id),
}));

export function formatBadgeClass(format: DocumentFormat) {
  switch (format) {
    case "PDF":
      return "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900";
    case "DOCX":
      return "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-900";
    case "XLSX":
      return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900";
    case "PPTX":
      return "bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-900";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
