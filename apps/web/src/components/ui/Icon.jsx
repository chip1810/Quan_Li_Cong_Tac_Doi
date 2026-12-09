import { LayoutDashboard, ClipboardList, CircleUserRound, ShieldCheck, Bell, Settings, Menu, X, Plus, Search, LogOut, FileText, Building2, GraduationCap, Users, CheckSquare, CalendarDays, School, History, Flag, HeartHandshake, Trophy, Award, MessageSquareWarning, PanelLeftClose, PanelLeftOpen, ChevronDown, LayoutGrid, List, Columns3, Download, Upload, Pencil, Trash2, Inbox, CircleAlert, ArrowRight, UsersRound, CalendarCheck, FileBarChart } from "lucide-react";
import React from "react";

export const iconMap = {
  dashboard: LayoutDashboard,
  reports: FileBarChart,
  accounts: CircleUserRound,
  audit: ShieldCheck,
  notifications: Bell,
  settings: Settings,
  menu: Menu,
  close: X,
  plus: Plus,
  search: Search,
  logout: LogOut,
  download: Download, upload: Upload, edit: Pencil, delete: Trash2, empty: Inbox, alert: CircleAlert, arrow: ArrowRight, expand: PanelLeftOpen, collapse: PanelLeftClose, chevron: ChevronDown, grid: LayoutGrid, list: List, board: Columns3,
  years: CalendarDays,
  campuses: Building2,
  classes: School,
  teachers: GraduationCap,
  students: Users,
  members: UsersRound, enrollments: History,
  plans: CalendarCheck,
  tasks: CheckSquare,
  activities: Flag,
  social: HeartHandshake,
  competitions: Trophy,
  rewards: Award,
  violations: MessageSquareWarning,
  documents: FileText,
};

export function Icon({ name, size = 18 }) {
  const Symbol = iconMap[name] || FileText;
  return (
    <span className="icon" aria-hidden="true">
      <Symbol size={size} strokeWidth={2} />
    </span>
  );
}
