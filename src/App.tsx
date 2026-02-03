import { useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { Login } from '@/components/pos/Login';
import { Sidebar } from '@/components/pos/Sidebar';
import { SalePage } from '@/components/pos/SalePage';
import { ProductsPage } from '@/components/pos/ProductsPage';
import { HistoryPage } from '@/components/pos/HistoryPage';
import { ReportsPage } from '@/components/pos/ReportsPage';
import { UsersPage } from '@/components/pos/UsersPage';
import { useAuth } from '@/hooks/useAuth';
import { initializeData } from '@/data/sampleData';
import { Loader2 } from 'lucide-react';

function App() {
  const { user, isLoading, isAuthenticated, login, logout, hasPermission } = useAuth();
  const [currentPage, setCurrentPage] = useState('sale');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize sample data
    initializeData();
    setIsInitialized(true);
  }, []);

  const handleLogin = (username: string, password: string): boolean => {
    const success = login(username, password);
    if (success) {
      // Set default page based on permissions
      if (!hasPermission('sale', 'view')) {
        // Find first available page
        const pages = ['products', 'history', 'reports', 'users'];
        for (const page of pages) {
          if (hasPermission(page, 'view')) {
            setCurrentPage(page);
            break;
          }
        }
      }
    }
    return success;
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('sale');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'sale':
        return user ? <SalePage user={user} /> : null;
      case 'products':
        return <ProductsPage hasPermission={hasPermission} />;
      case 'history':
        return <HistoryPage />;
      case 'reports':
        return <ReportsPage />;
      case 'users':
        return <UsersPage />;
      default:
        return user ? <SalePage user={user} /> : null;
    }
  };

  if (isLoading || !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="text-gray-600">กำลังโหลด...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Login onLogin={handleLogin} />
        <Toaster position="top-right" richColors />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        currentPage={currentPage} 
        onPageChange={setCurrentPage}
        user={user}
        onLogout={handleLogout}
        hasPermission={hasPermission}
      />
      <main className="flex-1 p-6 overflow-hidden">
        {renderPage()}
      </main>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
