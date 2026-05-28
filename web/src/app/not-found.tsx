import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="max-w-[500px] mx-auto px-6 py-20 text-center">
      <span className="text-5xl block mb-4">🔍</span>
      <h1 className="text-xl font-bold text-text mb-2">Không tìm thấy trang</h1>
      <p className="text-sm text-text-tertiary mb-6">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
      </p>
      <Link href="/" className="text-accent text-sm hover:underline">Về trang chủ</Link>
    </div>
  );
}
