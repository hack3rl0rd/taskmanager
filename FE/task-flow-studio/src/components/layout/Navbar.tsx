import { LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useLogout } from '@/hooks/useAuth';
import { NotificationDropdown } from './NotificationDropdown';
import { Badge } from '@/components/ui/badge';

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 sticky top-0 z-10">
      <div>
        <h2 className="text-sm font-semibold text-foreground">
          Welcome back, {user?.name || 'User'}
        </h2>
        <p className="text-xs text-muted-foreground">
          {user?.role === 'ADMIN' ? 'Administrator' : user?.role === 'ADMIN_LEADER' ? 'Admin Leader' : 'Client'}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <NotificationDropdown />

        <div className="flex items-center gap-2 pl-3 border-l border-border">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <span className="text-xs font-bold text-primary-foreground">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-medium text-foreground">{user?.name}</p>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {user?.role}
            </Badge>
          </div>
        </div>

        <button
          onClick={logout}
          className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
