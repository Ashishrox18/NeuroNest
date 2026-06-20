'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Dumbbell,
  HeartHandshake,
  Bot,
  CalendarDays,
  LineChart,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/journal',   icon: BookOpen,         label: 'Journal' },
  { href: '/move',      icon: Dumbbell,         label: 'Move' },
  { href: '/recover',   icon: HeartHandshake,   label: 'Recover' },
  { href: '/chat',      icon: Bot,              label: 'NeuroBot' },
  { href: '/calendar',  icon: CalendarDays,     label: 'Calendar' },
  { href: '/insights',  icon: LineChart,        label: 'Insights' },
  { href: '/settings',  icon: Settings,         label: 'Settings' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#1F1F30]"
      style={{ background: 'rgba(10,10,20,0.92)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
      aria-label="Main navigation"
    >
      <div className="max-w-screen-xl mx-auto px-2 py-2">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-2.5 py-2 rounded-xl transition-all duration-200 group relative ${
                  isActive
                    ? 'text-white'
                    : 'text-[#64748B] hover:text-[#94A3B8]'
                }`}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {/* Active indicator pill */}
                {isActive && (
                  <span
                    className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-br from-[#7C3AED]/20 to-[#06B6D4]/20 text-[#A78BFA]'
                      : 'group-hover:bg-[#1A1A28]'
                  }`}
                >
                  <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                </span>
                <span className={`text-[9px] font-semibold tracking-wide transition-colors ${
                  isActive ? 'text-[#A78BFA]' : 'text-[#64748B] group-hover:text-[#94A3B8]'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
