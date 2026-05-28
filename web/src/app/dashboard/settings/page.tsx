'use client';

import { useState, useEffect } from 'react';
import { useProfile, useUpdateProfile, useChangePassword } from '@/hooks/use-users';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api-client';

export default function SettingsPage() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(String((profile as Record<string, unknown>).display_name || ''));
      setAvatarUrl(String((profile as Record<string, unknown>).avatar_url || ''));
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({ display_name: displayName, avatar_url: avatarUrl });
      toast('Cập nhật thông tin thành công', 'success');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Cập nhật thất bại', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast('Mật khẩu xác nhận không khớp', 'error');
      return;
    }
    try {
      await changePassword.mutateAsync({ current_password: currentPassword, new_password: newPassword });
      toast('Đổi mật khẩu thành công', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Đổi mật khẩu thất bại', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[600px] mx-auto px-6 py-8 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-10 rounded-radius" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-8">Cài đặt</h1>

      <div className="bg-bg-card border border-border rounded-radius-lg p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Thông tin cá nhân</h2>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <Input label="Tên hiển thị" value={displayName} onChange={e => setDisplayName(e.target.value)} />
          <Input label="Ảnh đại diện (URL)" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://..." />
          <Button type="submit" variant="primary" loading={updateProfile.isPending}>
            Lưu thay đổi
          </Button>
        </form>
      </div>

      <div className="bg-bg-card border border-border rounded-radius-lg p-6">
        <h2 className="text-lg font-semibold mb-4">Đổi mật khẩu</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input label="Mật khẩu hiện tại" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
          <Input label="Mật khẩu mới" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
          <Input label="Xác nhận mật khẩu mới" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} />
          <Button type="submit" variant="primary" loading={changePassword.isPending}>
            Đổi mật khẩu
          </Button>
        </form>
      </div>
    </div>
  );
}
