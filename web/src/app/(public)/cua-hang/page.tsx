'use client';

import { Suspense } from 'react';
import { useBorders, useBuyItem, useMyBorders } from '@/hooks/use-shop';
import { usePackages } from '@/hooks/use-packages';
import { useCreateTopup } from '@/hooks/use-payment';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api-client';
import { XuPackageCard } from '@/components/shop/xu-package-card';
import { PaymentModal } from '@/components/shop/payment-modal';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type BorderData = Record<string, unknown>;

interface XuPackage {
  id: string;
  gold: number;
  price: number;
  label: string;
  popular: boolean;
}

const BORDER_ICONS: Record<string, string> = {
  'border-neon': '✦',
  'border-silver': '✦',
  'border-gold': '✦',
};

const BORDER_COLORS: Record<string, string> = {
  'border-neon': 'var(--accent)',
  'border-silver': '#9ca3af',
  'border-gold': '#f0b429',
};

export default function ShopPageWrapper() {
  return (
    <Suspense fallback={
      <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-radius-lg" />)}
        </div>
      </div>
    }>
      <ShopPage />
    </Suspense>
  );
}

function ShopPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const { data: packagesData, isLoading: packagesLoading } = usePackages();
  const { data: borders, isLoading: bordersLoading } = useBorders();
  const { data: myBorders } = useMyBorders();
  const buyItem = useBuyItem();

  const [selectedPkg, setSelectedPkg] = useState<XuPackage | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const vnpCode = searchParams.get('vnp_ResponseCode');
    if (vnpCode) {
      if (vnpCode === '00') {
        toast('Nạp xu thành công!', 'success');
      } else {
        toast('Nạp xu thất bại. Vui lòng thử lại.', 'error');
      }
      const params = new URLSearchParams(searchParams.toString());
      for (const key of [...params.keys()]) {
        if (key.startsWith('vnp_')) params.delete(key);
      }
      router.replace(`/cua-hang${params.toString() ? '?' + params.toString() : ''}`);
    }
  }, [searchParams, toast, router]);

  const handleBuyPackage = (pkg: XuPackage) => {
    setSelectedPkg(pkg);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedPkg(null);
  };

  const packages = (packagesData || []) as XuPackage[];
  const borderList = (borders || []) as BorderData[];
  const ownedIds = new Set((myBorders || []).map((b: BorderData) => b.border_id as string));

  const handleBuy = async (borderId: string) => {
    try {
      await buyItem.mutateAsync({ item_id: borderId, item_type: 'border' });
      toast('Mua thành công!', 'success');
    } catch (err: unknown) {
      toast(err instanceof ApiError ? err.message : 'Mua thất bại', 'error');
    }
  };

  const isLoading = packagesLoading || bordersLoading;

  if (isLoading) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-radius-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Cửa hàng <span className="text-accent">Xu</span></h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 max-w-[700px]">
        {packages.length > 0 ? packages.map((pkg) => (
          <XuPackageCard
            key={pkg.id}
            label={pkg.label}
            gold={pkg.gold}
            price={pkg.price}
            popular={pkg.popular}
            onBuy={() => handleBuyPackage(pkg)}
          />
        )) : (
          <p className="text-sm text-text-tertiary col-span-3">Không có gói xu nào.</p>
        )}
      </div>

      <h2 className="text-lg font-semibold mb-5">Avatar <span className="text-accent">Borders</span></h2>
      {borderList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-w-[700px]">
          {borderList.map((border: BorderData) => {
            const cssClass = String(border.css_class || '');
            const owned = ownedIds.has(String(border.id || ''));
            const icon = BORDER_ICONS[cssClass] || '✦';
            const color = BORDER_COLORS[cssClass] || 'var(--accent)';

            return (
              <div key={String(border.id || '')} className="bg-bg-card border border-border rounded-radius-lg p-5 text-center hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-shadow">
                <div
                  className="size-16 rounded-full mx-auto mb-3 flex items-center justify-center text-xl"
                  style={{ border: `2px solid ${color}`, color, background: `${color}15` }}
                >
                  {icon}
                </div>
                <div className="text-sm font-medium mb-2">{String(border.name || '')}</div>
                <div className="text-xs text-text-tertiary mb-3">
                  {Number(border.price || 0).toLocaleString()} {String(border.currency || 'silver') === 'gold' ? 'Gold' : 'Silver'}
                </div>
                {owned ? (
                  <span className="text-xs text-[#16a34a] font-medium">✓ Đã sở hữu</span>
                ) : (
                  <Button size="sm" onClick={() => handleBuy(String(border.id || ''))} loading={buyItem.isPending}>
                    Mua
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-text-tertiary">Chưa có border nào.</p>
      )}
      {selectedPkg && (
        <PaymentModal
          open={modalOpen}
          onClose={handleCloseModal}
          packageId={selectedPkg.id}
          label={selectedPkg.label}
          gold={selectedPkg.gold}
          price={selectedPkg.price}
        />
      )}
    </div>
  );
}
