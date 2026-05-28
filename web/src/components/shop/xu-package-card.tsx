'use client';

import { Button } from '@/components/ui/button';

interface XuPackageCardProps {
  label: string;
  gold: number;
  price: number;
  popular?: boolean;
  onBuy: () => void;
}

export function XuPackageCard({ label, gold, price, popular, onBuy }: XuPackageCardProps) {
  return (
    <div
      className={`bg-bg-card border rounded-radius-lg p-6 text-center relative transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] ${
        popular ? 'border-accent shadow-[0_0_20px_rgba(255,90,0,0.1)]' : 'border-border'
      }`}
    >
      {popular && (
        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-accent text-white text-[10px] font-semibold px-3 py-0.5 rounded-full whitespace-nowrap shadow-[0_0_12px_rgba(255,90,0,0.4)]">
          Phổ biến nhất
        </span>
      )}
      <div className="text-sm font-medium text-text">{label}</div>
      <div className="text-2xl font-bold text-accent my-3">
        {gold.toLocaleString()} <span className="text-sm font-normal text-text-secondary">Xu</span>
      </div>
      <div className="text-xs text-text-tertiary mb-4">
        {price.toLocaleString()}₫
      </div>
      <Button size="sm" className="w-full" variant={popular ? 'primary' : 'outline'} onClick={onBuy}>
        Mua ngay
      </Button>
    </div>
  );
}
