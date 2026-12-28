import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/auth/AuthProvider';
import { AuthPage } from '../features/auth/AuthPage';
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage';
import { OverviewPage } from '../features/dashboard/OverviewPage';
import { ComingSoonPage } from '../features/dashboard/ComingSoonPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { navigation } from '../features/dashboard/navigation';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } },
});
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<Navigate to="/overview" replace />} />
                <Route path="/overview" element={<OverviewPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                {navigation
                  .filter((item) => !item.available)
                  .map((item) => (
                    <Route key={item.path} path={item.path} element={<ComingSoonPage />} />
                  ))}
                <Route path="*" element={<ComingSoonPage />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
