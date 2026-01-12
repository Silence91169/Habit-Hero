"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { LayoutGrid, CheckCircle2, BarChart2, Settings, User } from 'lucide-react';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full gradient-bg animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <div className="hidden md:block">
        <Sidebar />
      </div>
      
      <main className="flex-1 relative md:pl-64">
        {children}
      </main>

      {/* Mobile Navigation */}
        <nav className="md:hidden fixed bottom-8 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-xl border border-border/40 shadow-2xl rounded-full px-4 py-3 flex items-center gap-2 z-50 w-[95%] max-w-md justify-around">
          <Link 
            href="/dashboard" 
            className={`p-3 rounded-full transition-all ${
              pathname === '/dashboard' 
                ? 'text-primary bg-primary/10' 
                : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
            }`}
          >
            <LayoutGrid className="w-6 h-6" />
          </Link>
          <Link 
            href="/habits" 
            className={`p-3 rounded-full transition-all ${
              pathname === '/habits' 
                ? 'text-primary bg-primary/10' 
                : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
            }`}
          >
            <CheckCircle2 className="w-6 h-6" />
          </Link>
          <Link 
            href="/analytics" 
            className={`p-3 rounded-full transition-all ${
              pathname === '/analytics' 
                ? 'text-primary bg-primary/10' 
                : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
            }`}
          >
            <BarChart2 className="w-6 h-6" />
          </Link>
          <Link 
            href="/profile" 
            className={`p-3 rounded-full transition-all ${
              pathname === '/profile' 
                ? 'text-primary bg-primary/10' 
                : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
            }`}
          >
            <User className="w-6 h-6" />
          </Link>
          <Link 
            href="/settings" 
            className={`p-3 rounded-full transition-all ${
              pathname === '/settings' 
                ? 'text-primary bg-primary/10' 
                : 'text-muted-foreground hover:text-primary hover:bg-muted/50'
            }`}
          >
            <Settings className="w-6 h-6" />
          </Link>
        </nav>
    </div>
  );
}
