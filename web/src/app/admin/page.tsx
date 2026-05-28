'use client';

export default function AdminPage() {
  const stats = [
    { label: 'Tổng người dùng', value: '1,234', color: 'text-accent' },
    { label: 'Tổng truyện', value: '456', color: 'text-[#16a34a]' },
    { label: 'Tổng chương', value: '12,789', color: 'text-[#2563eb]' },
    { label: 'Giao dịch hôm nay', value: '89', color: 'text-[#9333ea]' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Tổng quan</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-bg-card border border-border rounded-radius-lg p-5">
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-[11px] text-text-tertiary uppercase tracking-wide mt-1">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
