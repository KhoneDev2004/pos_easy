import { 
  ShoppingCart, 
  Package, 
  History, 
  BarChart3, 
  Users, 
  LogOut,
  User
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { User as UserType } from '@/types';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  user: UserType | null;
  onLogout: () => void;
  hasPermission: (module: string, action: 'view' | 'create' | 'edit' | 'delete') => boolean;
}

const menuItems = [
  { id: 'sale', label: 'ขายสินค้า', icon: ShoppingCart, module: 'sale' },
  { id: 'products', label: 'จัดการสินค้า', icon: Package, module: 'products' },
  { id: 'history', label: 'ประวัติการขาย', icon: History, module: 'history' },
  { id: 'reports', label: 'รายงาน', icon: BarChart3, module: 'reports' },
  { id: 'users', label: 'จัดการผู้ใช้', icon: Users, module: 'users' },
];

export function Sidebar({ currentPage, onPageChange, user, onLogout, hasPermission }: SidebarProps) {
  const visibleMenuItems = menuItems.filter(item => hasPermission(item.module, 'view'));

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900">POS System</h1>
            <p className="text-xs text-gray-500">ระบบขายหน้าร้าน</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {visibleMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-blue-50 text-blue-600 font-medium' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm text-gray-900 truncate">{user?.name}</p>
            <p className="text-xs text-gray-500">
              {user?.role === 'admin' ? 'ผู้ดูแลระบบ' : 'พนักงานขาย'}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full flex items-center gap-2"
          onClick={onLogout}
        >
          <LogOut className="w-4 h-4" />
          ออกจากระบบ
        </Button>
      </div>
    </div>
  );
}
