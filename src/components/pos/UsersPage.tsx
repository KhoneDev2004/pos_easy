import { useState } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Users, 
  User as UserIcon,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { User, UserRole, Permission } from '@/types';
import { useUserManagement } from '@/hooks/useAuth';

const MODULES = [
  { id: 'sale', name: 'ขายสินค้า' },
  { id: 'products', name: 'จัดการสินค้า' },
  { id: 'history', name: 'ประวัติการขาย' },
  { id: 'reports', name: 'รายงาน' },
  { id: 'users', name: 'จัดการผู้ใช้' },
];

const ACTIONS = [
  { id: 'view', name: 'ดู' },
  { id: 'create', name: 'สร้าง' },
  { id: 'edit', name: 'แก้ไข' },
  { id: 'delete', name: 'ลบ' },
];

export function UsersPage() {
  const { users, addUser, updateUser, deleteUser } = useUserManagement();
  const [showDialog, setShowDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    role: 'staff' as UserRole,
    permissions: [] as Permission[],
  });

  const resetForm = () => {
    setFormData({
      username: '',
      name: '',
      role: 'staff',
      permissions: [
        { module: 'sale', actions: ['view', 'create'] },
        { module: 'products', actions: ['view'] },
        { module: 'history', actions: ['view'] },
      ],
    });
    setEditingUser(null);
  };

  const openDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        name: user.name,
        role: user.role,
        permissions: [...user.permissions],
      });
    } else {
      resetForm();
    }
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.username || !formData.name) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    // Check for duplicate username
    const existingUser = users.find(u => u.username === formData.username && u.id !== editingUser?.id);
    if (existingUser) {
      toast.error('ชื่อผู้ใช้นี้มีอยู่แล้ว');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, formData);
      toast.success('แก้ไขผู้ใช้สำเร็จ');
    } else {
      addUser(formData);
      toast.success('เพิ่มผู้ใช้สำเร็จ');
    }

    setShowDialog(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะลบผู้ใช้นี้?')) {
      deleteUser(id);
      toast.success('ลบผู้ใช้สำเร็จ');
    }
  };

  const togglePermission = (module: string, action: 'view' | 'create' | 'edit' | 'delete') => {
    setFormData(prev => {
      const existingPermission = prev.permissions.find(p => p.module === module);
      
      if (existingPermission) {
        const hasAction = existingPermission.actions.includes(action);
        let newActions: ('view' | 'create' | 'edit' | 'delete')[];
        
        if (hasAction) {
          newActions = existingPermission.actions.filter(a => a !== action);
        } else {
          newActions = [...existingPermission.actions, action];
        }
        
        if (newActions.length === 0) {
          return {
            ...prev,
            permissions: prev.permissions.filter(p => p.module !== module)
          };
        }
        
        return {
          ...prev,
          permissions: prev.permissions.map(p => 
            p.module === module ? { ...p, actions: newActions } : p
          )
        };
      } else {
        return {
          ...prev,
          permissions: [...prev.permissions, { module, actions: [action] }]
        };
      }
    });
  };

  const hasPermission = (module: string, action: string) => {
    const permission = formData.permissions.find(p => p.module === module);
    return permission ? permission.actions.includes(action as any) : false;
  };

  const getRoleBadge = (role: UserRole) => {
    if (role === 'admin') {
      return <Badge className="bg-purple-600"><Shield className="w-3 h-3 mr-1" />แอดมิน</Badge>;
    }
    return <Badge variant="outline"><UserIcon className="w-3 h-3 mr-1" />พนักงาน</Badge>;
  };

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5" />
              จัดการผู้ใช้ ({users.length})
            </CardTitle>
            <Button onClick={() => openDialog()} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              เพิ่มผู้ใช้
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-240px)]">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ผู้ใช้</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ชื่อผู้ใช้</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">บทบาท</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">สิทธิ์การใช้งาน</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <UserIcon className="w-5 h-5 text-gray-500" />
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.username}</td>
                    <td className="px-4 py-3">{getRoleBadge(user.role)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {user.permissions.map(p => (
                          <Badge key={p.module} variant="secondary" className="text-xs">
                            {MODULES.find(m => m.id === p.module)?.name}: {p.actions.length}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openDialog(user)}
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* User Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? 'แก้ไขผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="username">ชื่อผู้ใช้ *</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="ชื่อผู้ใช้สำหรับเข้าสู่ระบบ"
                  disabled={!!editingUser}
                />
              </div>
              <div>
                <Label htmlFor="name">ชื่อ-นามสกุล *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ชื่อที่แสดงในระบบ"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <Label>บทบาท</Label>
              <div className="flex gap-4 mt-2">
                <button
                  onClick={() => setFormData({ ...formData, role: 'admin' })}
                  className={`flex-1 p-4 border-2 rounded-lg flex items-center gap-3 transition-all ${
                    formData.role === 'admin' 
                      ? 'border-purple-600 bg-purple-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Shield className={`w-6 h-6 ${formData.role === 'admin' ? 'text-purple-600' : 'text-gray-400'}`} />
                  <div className="text-left">
                    <p className={`font-medium ${formData.role === 'admin' ? 'text-purple-900' : ''}`}>แอดมิน</p>
                    <p className="text-sm text-gray-500">มีสิทธิ์ทั้งหมดในระบบ</p>
                  </div>
                </button>
                <button
                  onClick={() => setFormData({ ...formData, role: 'staff' })}
                  className={`flex-1 p-4 border-2 rounded-lg flex items-center gap-3 transition-all ${
                    formData.role === 'staff' 
                      ? 'border-blue-600 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <UserIcon className={`w-6 h-6 ${formData.role === 'staff' ? 'text-blue-600' : 'text-gray-400'}`} />
                  <div className="text-left">
                    <p className={`font-medium ${formData.role === 'staff' ? 'text-blue-900' : ''}`}>พนักงาน</p>
                    <p className="text-sm text-gray-500">กำหนดสิทธิ์ได้เอง</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Permissions */}
            {formData.role === 'staff' && (
              <div>
                <Label className="mb-3 block">สิทธิ์การใช้งาน</Label>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-600">โมดูล</th>
                        {ACTIONS.map(action => (
                          <th key={action.id} className="px-4 py-2 text-center text-sm font-medium text-gray-600">
                            {action.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {MODULES.map(module => (
                        <tr key={module.id}>
                          <td className="px-4 py-3 text-sm">{module.name}</td>
                          {ACTIONS.map(action => (
                            <td key={action.id} className="px-4 py-3 text-center">
                              <Checkbox
                                checked={hasPermission(module.id, action.id)}
                                onCheckedChange={() => togglePermission(module.id, action.id as any)}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {!editingUser && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>หมายเหตุ:</strong> รหัสผ่านเริ่มต้นจะเหมือนกับชื่อผู้ใช้
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
              {editingUser ? 'บันทึกการแก้ไข' : 'เพิ่มผู้ใช้'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
