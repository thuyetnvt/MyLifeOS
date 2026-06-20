import { Activity, BadgeDollarSign, BarChart3, BrainCircuit, CalendarCheck, CheckCircle2, Clock3, Dumbbell, FileText, Flame, GraduationCap, MessageSquare, PiggyBank, Rocket, WalletCards } from "lucide-react";

export const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Activity },
  { href: "/tasks", label: "Tasks", icon: CheckCircle2 },
  { href: "/finance", label: "Finance", icon: WalletCards },
  { href: "/habits", label: "Habits", icon: Flame },
  { href: "/notes", label: "AI Notes", icon: BrainCircuit },
  { href: "/assistant", label: "Assistant", icon: MessageSquare },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: Rocket }
];

export const dashboardStats = [
  { label: "Today's focus", value: "5 tasks", detail: "2 deadlines are close", icon: Clock3, color: "text-brand" },
  { label: "Monthly spend", value: "3.2M VND", detail: "72% of planned budget", icon: BadgeDollarSign, color: "text-coral" },
  { label: "Habit streak", value: "12 days", detail: "Code learning is strongest", icon: Flame, color: "text-amber" },
  { label: "Notes processed", value: "18 docs", detail: "4 summaries this week", icon: FileText, color: "text-mint" }
];

export const focusTasks = [
  { title: "Finish backend API review", deadline: "Today 21:00", priority: "High" },
  { title: "Study React Server Components", deadline: "Tomorrow", priority: "Medium" },
  { title: "Write portfolio case study", deadline: "This week", priority: "Medium" }
];

export const spendingCategories = [
  { name: "Food", amount: "1.2M", percent: 38 },
  { name: "Study", amount: "850K", percent: 27 },
  { name: "Transport", amount: "420K", percent: 13 },
  { name: "Other", amount: "730K", percent: 22 }
];

export const habits = [
  { name: "Code", streak: "12 days", icon: GraduationCap, done: true },
  { name: "Gym", streak: "4 days", icon: Dumbbell, done: true },
  { name: "Sleep early", streak: "2 days", icon: CalendarCheck, done: false },
  { name: "Save money", streak: "8 days", icon: PiggyBank, done: true }
];
