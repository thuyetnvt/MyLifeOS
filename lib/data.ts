import { Activity, BadgeDollarSign, BarChart3, BrainCircuit, CalendarCheck, CheckCircle2, Clock3, Dumbbell, FileText, Flame, GraduationCap, MessageSquare, PiggyBank, Rocket, WalletCards } from "lucide-react";

export const navItems = [
  { href: "/dashboard", label: "Tổng quan", icon: Activity },
  { href: "/tasks", label: "Công việc", icon: CheckCircle2 },
  { href: "/finance", label: "Tài chính", icon: WalletCards },
  { href: "/habits", label: "Thói quen", icon: Flame },
  { href: "/notes", label: "Ghi chú AI", icon: BrainCircuit },
  { href: "/assistant", label: "Trợ lý", icon: MessageSquare },
  { href: "/analytics", label: "Thống kê", icon: BarChart3 },
  { href: "/profile", label: "Hồ sơ", icon: Rocket }
];

export const dashboardStats = [
  { label: "Việc hôm nay", value: "5 việc", detail: "2 deadline đang gần", icon: Clock3, color: "text-brand" },
  { label: "Chi tiêu tháng", value: "3.2M VND", detail: "72% ngân sách dự kiến", icon: BadgeDollarSign, color: "text-coral" },
  { label: "Chuỗi thói quen", value: "12 ngày", detail: "Học code đang ổn nhất", icon: Flame, color: "text-amber" },
  { label: "Ghi chú đã xử lý", value: "18 tài liệu", detail: "4 bản tóm tắt tuần này", icon: FileText, color: "text-mint" }
];

export const focusTasks = [
  { title: "Hoàn tất review API backend", deadline: "Hôm nay 21:00", priority: "Cao" },
  { title: "Học React Server Components", deadline: "Ngày mai", priority: "Vừa" },
  { title: "Viết case study portfolio", deadline: "Tuần này", priority: "Vừa" }
];

export const spendingCategories = [
  { name: "Ăn uống", amount: "1.2M", percent: 38 },
  { name: "Học tập", amount: "850K", percent: 27 },
  { name: "Di chuyển", amount: "420K", percent: 13 },
  { name: "Khác", amount: "730K", percent: 22 }
];

export const habits = [
  { name: "Code", streak: "12 ngày", icon: GraduationCap, done: true },
  { name: "Gym", streak: "4 ngày", icon: Dumbbell, done: true },
  { name: "Ngủ sớm", streak: "2 ngày", icon: CalendarCheck, done: false },
  { name: "Tiết kiệm tiền", streak: "8 ngày", icon: PiggyBank, done: true }
];
