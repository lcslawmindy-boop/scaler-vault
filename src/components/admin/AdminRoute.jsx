import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';

const LINKS = [
  { to: '/admin-vault', label: 'Master vault' },
  { to: '/admin/content', label: 'Content approval' },
  { to: '/admin/marketing', label: 'Marketing' },
];

export default function AdminRoute() {
  const { user, logout } = useAuth();

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 p-6 text-center">
        <ShieldAlert className="w-10 h-10 text-primary" />
        <h1 className="text-2xl font-bold">{user ? 'This account is not an admin' : 'Sign in to open the admin area'}</h1>
        <p className="text-muted-foreground max-w-md">
          {user ? `You are signed in as ${user.email}. Switch to your admin account to continue.` : 'Use the admin account for this app.'}
        </p>
        <Button onClick={() => (user ? logout() : base44.auth.redirectToLogin(window.location.href))}>
          {user ? 'Switch account' : 'Sign in'}
        </Button>
      </div>
    );
  }

  return (
    <>
      <nav aria-label="Admin" className="border-b border-border/50 bg-card/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `px-3 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${isActive ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <Outlet />
    </>
  );
}