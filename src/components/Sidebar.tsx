"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Flame, LayoutDashboard, Target, BarChart3, Settings, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/habits', icon: Target, label: 'Habits' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/profile', icon: UserIcon, label: 'Profile' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { logout, userData, user } = useAuth();

  const displayName = userData?.username || user?.user_metadata?.username || user?.email?.split('@')[0] || 'Hero';
  const userEmail = userData?.email || user?.email || '';

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-sidebar border-r border-sidebar-border p-6 flex flex-col z-50 pointer-events-auto">
      <Link href="/dashboard" className="flex items-center gap-3 mb-10">
        <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
          <Flame className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold text-gradient">HabitHero</span>
      </Link>

      <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group ${
                  isActive
                    ? 'bg-primary/10 text-primary font-bold'
                    : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-active"
                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-primary' : ''}`} />
                {item.label}
              </Link>
            );
          })}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="px-4 py-4 rounded-2xl bg-sidebar-accent/30 border border-sidebar-border/50">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={userData?.avatar_url || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {displayName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold truncate">{displayName}</span>
              <span className="text-[10px] text-muted-foreground truncate">{userEmail}</span>
            </div>
          </div>
            <Link 
              href="/profile"
              className="text-[11px] font-bold uppercase tracking-wider text-primary hover:text-primary/80 transition-colors"
            >
            View Profile
          </Link>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}
