import { useAuthStore } from '@/store/authStore';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
import { UserDashboard } from '@/components/dashboard/UserDashboard';
import { LeaderDashboard } from '@/components/dashboard/LeaderDashboard';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  if (user?.role === 'ADMIN_LEADER') return <LeaderDashboard />;
  if (user?.role === 'ADMIN') return <AdminDashboard />;
  return <UserDashboard />;
}
