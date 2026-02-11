/**
 * Admin Layout Example
 *
 * Dieses File zeigt ein vollständiges Beispiel für die Integration
 * aller Admin-Komponenten in ein Layout mit Navigation.
 *
 * HINWEIS: Dies ist eine BEISPIEL-Datei. Kopieren und anpassen für Ihre App.
 */

import React, { useState } from 'react';
import {
  AdminDashboard,
  MentorManagement,
  SessionOverview,
  AnalyticsDashboard,
  Settings
} from './index';

type AdminView = 'dashboard' | 'mentors' | 'sessions' | 'analytics' | 'settings';

const AdminLayout: React.FC = () => {
  const [currentView, setCurrentView] = useState<AdminView>('dashboard');

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'mentors', label: 'Mentoren', icon: '👥' },
    { id: 'sessions', label: 'Sessions', icon: '📝' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'settings', label: 'Einstellungen', icon: '⚙️' }
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white border-b-2 border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-black text-[#64162D]">
                2B Ahead Admin
              </h1>
              <span className="px-3 py-1 bg-[#64162D]/10 text-[#64162D] rounded-full text-xs font-bold uppercase">
                Live Feedback
              </span>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              <button className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                Hilfe
              </button>
              <button className="px-4 py-2 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors">
                Admin User
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-2">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as AdminView)}
                className={`px-6 py-3 rounded-2xl font-black text-sm transition-all whitespace-nowrap ${
                  currentView === item.id
                    ? 'bg-[#64162D] text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="min-h-[calc(100vh-200px)]">
        {currentView === 'dashboard' && <AdminDashboard />}
        {currentView === 'mentors' && <MentorManagement />}
        {currentView === 'sessions' && <SessionOverview />}
        {currentView === 'analytics' && <AnalyticsDashboard />}
        {currentView === 'settings' && <Settings />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <p className="font-bold">
              © 2026 2B Ahead GmbH · Live Feedback App v1.0.0
            </p>
            <p className="font-bold">
              Made with ❤️ by Agent 6
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AdminLayout;

/**
 * VERWENDUNG MIT REACT ROUTER
 *
 * Wenn Sie React Router verwenden, können Sie die Komponenten direkt routen:
 *
 * ```tsx
 * import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
 *
 * function App() {
 *   return (
 *     <BrowserRouter>
 *       <Routes>
 *         <Route path="/admin" element={<AdminDashboard />} />
 *         <Route path="/admin/mentors" element={<MentorManagement />} />
 *         <Route path="/admin/sessions" element={<SessionOverview />} />
 *         <Route path="/admin/analytics" element={<AnalyticsDashboard />} />
 *         <Route path="/admin/settings" element={<Settings />} />
 *       </Routes>
 *     </BrowserRouter>
 *   );
 * }
 * ```
 */

/**
 * VERWENDUNG MIT NEXT.JS
 *
 * In Next.js App Router:
 *
 * app/admin/layout.tsx:
 * ```tsx
 * export default function AdminLayout({ children }) {
 *   return (
 *     <div className="admin-layout">
 *       <nav>...</nav>
 *       {children}
 *     </div>
 *   );
 * }
 * ```
 *
 * app/admin/page.tsx:
 * ```tsx
 * import { AdminDashboard } from '@/components/admin';
 * export default function AdminPage() {
 *   return <AdminDashboard />;
 * }
 * ```
 */

/**
 * AUTHENTICATION GUARD
 *
 * Beispiel für einen Auth-Guard:
 *
 * ```tsx
 * function AdminGuard({ children }) {
 *   const { user, isAdmin } = useAuth();
 *
 *   if (!user || !isAdmin) {
 *     return <Navigate to="/login" />;
 *   }
 *
 *   return children;
 * }
 *
 * // Verwendung:
 * <Route path="/admin/*" element={
 *   <AdminGuard>
 *     <AdminLayout />
 *   </AdminGuard>
 * } />
 * ```
 */
