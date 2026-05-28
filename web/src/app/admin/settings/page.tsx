'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const initialSettings = {
  exchange_rate: { label: 'Tỷ giá Silver → Gold', key: 'exchange_rate.silver_to_gold', value: '100' },
  max_daily: { label: 'Giới hạn đổi/ngày', key: 'exchange_rate.max_daily', value: '10' },
  author_percent: { label: 'Phần trăm tác giả', key: 'revenue_split.author_percent', value: '70' },
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState(initialSettings);
  const { toast } = useToast();

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: { ...prev[key as keyof typeof prev], value } }));
  };

  const handleSave = () => {
    toast('Đã lưu cấu hình hệ thống!', 'success');
  };

  return (
    <div className="px-6 py-8 max-w-[600px]">
      <h1 className="text-2xl font-bold mb-6">Cấu hình</h1>

      <div className="bg-bg-card border border-border rounded-radius-lg p-6 space-y-5">
        {Object.entries(settings).map(([key, field]) => (
          <div key={key}>
            <Input
              label={field.label}
              value={field.value}
              onChange={e => handleChange(key, e.target.value)}
            />
            <p className="text-[11px] text-text-tertiary mt-1 font-mono">{field.key}</p>
          </div>
        ))}

        <div className="pt-2">
          <Button onClick={handleSave}>Lưu cấu hình</Button>
        </div>
      </div>
    </div>
  );
}
