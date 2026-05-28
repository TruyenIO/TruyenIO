'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const allUsers = [
  { id: 1, email: 'admin@truyen.io', username: 'admin', role: 'Admin', created: '2025-01-01', blocked: false },
  { id: 2, email: 'mod1@truyen.io', username: 'mod1', role: 'Mod', created: '2025-02-15', blocked: false },
  { id: 3, email: 'user1@example.com', username: 'nguyenvan_a', role: 'User', created: '2025-03-10', blocked: false },
  { id: 4, email: 'user2@example.com', username: 'tranthib', role: 'User', created: '2025-04-20', blocked: false },
  { id: 5, email: 'user3@example.com', username: 'lehoangc', role: 'User', created: '2025-05-05', blocked: true },
  { id: 6, email: 'mod2@truyen.io', username: 'mod2', role: 'Mod', created: '2025-06-01', blocked: false },
];

const roles = ['Tất cả', 'User', 'Mod', 'Admin'] as const;

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('Tất cả');
  const [users, setUsers] = useState(allUsers);
  const { toast } = useToast();

  const filtered = users.filter(u => {
    const matchSearch = !search || u.username.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'Tất cả' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleBlock = (id: number) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, blocked: !u.blocked } : u));
    const u = users.find(x => x.id === id);
    toast(u?.blocked ? `Đã bỏ chặn ${u.username}` : `Đã chặn ${u?.username}`, 'success');
  };

  return (
    <div className="px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Người dùng</h1>

      <div className="flex flex-wrap items-center gap-4 mb-5">
        <div className="w-64">
          <Input placeholder="Tìm email hoặc username..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1 bg-bg-card border border-border rounded-radius p-1">
          {roles.map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-radius transition-colors border-none cursor-pointer ${
                roleFilter === r ? 'bg-accent text-white' : 'bg-none text-text-secondary hover:text-accent'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-bg">
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Email</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Username</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Vai trò</th>
              <th className="text-left px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Ngày tạo</th>
              <th className="text-right px-4 py-3 font-semibold text-text-secondary uppercase tracking-wide">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="border-t border-border hover:bg-accent-light">
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 font-medium">{u.username}</td>
                <td className="px-4 py-3">
                  <span className={`inline-block px-2 py-0.5 rounded-radius text-[11px] font-medium ${
                    u.role === 'Admin' ? 'bg-accent-light text-accent' :
                    u.role === 'Mod' ? 'bg-[#2563eb]/10 text-[#2563eb]' :
                    'bg-[#16a34a]/10 text-[#16a34a]'
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-tertiary">{u.created}</td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant={u.blocked ? 'success' : 'danger'}
                    size="sm"
                    onClick={() => toggleBlock(u.id)}
                  >
                    {u.blocked ? 'Bỏ chặn' : 'Chặn'}
                  </Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-text-tertiary">Không tìm thấy người dùng.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
