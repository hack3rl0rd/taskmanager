import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Providers } from "./providers";
import { AuthHydrator } from "@/components/auth/AuthHydrator";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import TasksPage from "@/pages/TasksPage";
import TaskDetailPage from "@/pages/TaskDetailPage";
import CreateTaskPage from "@/pages/CreateTaskPage";
import NameCardRequestPage from "@/pages/NameCardRequestPage";
import UsersPage from "@/pages/UsersPage";
import NotFound from "@/pages/NotFound";

function App() {
  return (
    <Providers>
      <AuthHydrator />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/tasks/:id" element={<TaskDetailPage />} />
            <Route path="/create-task" element={<CreateTaskPage />} />
            <Route path="/name-card-request" element={<NameCardRequestPage />} />
            <Route path="/admin/users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}

export default App;
