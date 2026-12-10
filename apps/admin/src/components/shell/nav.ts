import {
  BanIcon,
  ClipboardCheckIcon,
  HandshakeIcon,
  LayoutDashboardIcon,
  ListIcon,
  type LucideIcon,
  PlusCircleIcon,
  RocketIcon,
  ScrollTextIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  TagsIcon,
  UsersIcon,
} from "lucide-react";

export type NavItem = {
  to:
    | "/"
    | "/review"
    | "/entries"
    | "/add"
    | "/taxonomy"
    | "/promotions"
    | "/users"
    | "/blacklist"
    | "/friend-links"
    | "/audit"
    | "/settings"
    | "/ai-summary"
    | "/search-analytics"
    | "/entry-reports"
    | "/home-featured";
  label: string;
  icon: LucideIcon;
  /** shown in the mobile bottom bar (the rest live under "更多") */
  primary: boolean;
};

export const navItems: NavItem[] = [
  { to: "/", label: "看板", icon: LayoutDashboardIcon, primary: true },
  { to: "/review", label: "审核", icon: ClipboardCheckIcon, primary: true },
  { to: "/entries", label: "条目", icon: ListIcon, primary: true },
  { to: "/add", label: "收录", icon: PlusCircleIcon, primary: true },
  { to: "/taxonomy", label: "分类标签", icon: TagsIcon, primary: false },
  { to: "/promotions", label: "推广", icon: RocketIcon, primary: false },
  { to: "/users", label: "用户", icon: UsersIcon, primary: false },
  { to: "/friend-links", label: "友情链接", icon: HandshakeIcon, primary: false },
  { to: "/blacklist", label: "黑名单", icon: BanIcon, primary: false },
  { to: "/audit", label: "操作日志", icon: ScrollTextIcon, primary: false },
  { to: "/settings", label: "设置", icon: SettingsIcon, primary: false },
  { to: "/ai-summary", label: "AI 摘要", icon: SparklesIcon, primary: false },
  { to: "/search-analytics", label: "搜索分析", icon: SearchIcon, primary: false },
  { to: "/home-featured", label: "首页精选", icon: SparklesIcon, primary: false },
  { to: "/entry-reports", label: "失效反馈", icon: ClipboardCheckIcon, primary: false },
];
