'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useComments, useCreateComment, useDeleteComment } from '@/hooks/use-comments';
import { useVoteComment } from '@/hooks/use-comment-votes';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/ui/pagination';
import { useToast } from '@/components/ui/toast';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return 'Vài giây trước';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(date).toLocaleDateString('vi-VN');
}

function Avatar({ url, name }: { url?: string | null; name?: string }) {
  if (url) {
    return <Image src={url} alt="" width={32} height={32} unoptimized className="size-8 shrink-0 rounded-full object-cover" />;
  }
  return (
    <div className="size-8 shrink-0 rounded-full bg-accent-light flex items-center justify-center text-xs font-semibold text-accent">
      {name?.charAt(0)?.toUpperCase() || '?'}
    </div>
  );
}

interface CommentItem {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  is_spoiler: boolean;
  upvotes?: number;
  users: { display_name?: string; avatar_url?: string | null } | null;
  replies: CommentItem[];
}

interface CommentSectionProps {
  chapterId: string;
  currentUserId?: string;
}

export function CommentSection({ chapterId, currentUserId }: CommentSectionProps) {
  const [page, setPage] = useState(1);
  const [content, setContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const { toast } = useToast();

  const { data, isLoading, isError } = useComments(chapterId, page);
  const createComment = useCreateComment(chapterId);
  const deleteComment = useDeleteComment();
  const voteComment = useVoteComment(chapterId);

  const comments = ((data as { data?: CommentItem[] })?.data) || [];
  const total = (data as { total?: number })?.total || 0;
  const perPage = (data as { per_page?: number })?.per_page || 20;

  const handleSubmit = async () => {
    if (!content.trim()) return;
    await createComment.mutateAsync({ content: content.trim() });
    setContent('');
    setPage(1);
  };

  const handleReplySubmit = async (parentId: string) => {
    if (!replyContent.trim()) return;
    await createComment.mutateAsync({ content: replyContent.trim(), parent_id: parentId });
    setReplyContent('');
    setReplyingTo(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-3/4" />
      </div>
    );
  }

  if (isError) {
    return <p className="text-text-tertiary text-sm">Không thể tải bình luận.</p>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-text">Bình luận ({total})</h3>

      <div className="flex flex-col gap-2">
        <textarea
          className="w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none resize-none focus:border-accent placeholder:text-text-tertiary"
          rows={3}
          placeholder="Viết bình luận..."
          value={content}
          onChange={e => setContent(e.target.value)}
          aria-label="Nội dung bình luận"
        />
        <div className="flex justify-end">
          <Button size="sm" loading={createComment.isPending} disabled={!content.trim()} onClick={handleSubmit}>
            Gửi
          </Button>
        </div>
      </div>

      {comments.length === 0 && (
        <div className="text-center py-8">
          <p className="text-text-tertiary text-sm">Chưa có bình luận nào.</p>
          <p className="text-text-tertiary text-xs mt-1">Hãy là người đầu tiên bình luận!</p>
        </div>
      )}

      <div className="space-y-4">
        {comments.map(comment => (
          <div key={comment.id}>
            <div className="flex gap-2.5">
              <Avatar url={comment.users?.avatar_url} name={comment.users?.display_name} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-text">
                    {comment.users?.display_name || 'Ẩn danh'}
                  </span>
                  <span className="text-[11px] text-text-tertiary">{timeAgo(comment.created_at)}</span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{comment.content}</p>
                <div className="flex gap-3 mt-1">
                  <button
                    className="text-[11px] text-text-tertiary hover:text-accent transition-colors"
                    onClick={() => voteComment.mutate({ commentId: comment.id, vote: 1 })}
                  >
                    ↑ {comment.upvotes || 0}
                  </button>
                  <button
                    className="text-[11px] text-text-tertiary hover:text-accent transition-colors"
                    onClick={() => voteComment.mutate({ commentId: comment.id, vote: -1 })}
                  >
                    ↓
                  </button>
                  <button
                    className="text-[11px] text-text-tertiary hover:text-accent transition-colors"
                    onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                  >
                    Trả lời
                  </button>
                    {currentUserId === comment.user_id && (
                    <button
                      className="text-[11px] text-text-tertiary hover:text-red-500 transition-colors"
                      onClick={() => setDeleteTarget(comment.id)}
                      aria-label="Xóa bình luận"
                    >
                      Xóa
                    </button>
                  )}
                </div>

                {replyingTo === comment.id && (
                  <div className="mt-2 flex flex-col gap-2">
                    <textarea
                      className="w-full px-3 py-2 text-sm bg-bg text-text border border-border rounded-radius outline-none resize-none focus:border-accent placeholder:text-text-tertiary"
                      rows={2}
                      placeholder="Viết phản hồi..."
                      value={replyContent}
                      onChange={e => setReplyContent(e.target.value)}
                    />
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => { setReplyingTo(null); setReplyContent(''); }}>
                        Hủy
                      </Button>
                      <Button
                        size="sm"
                        loading={createComment.isPending}
                        disabled={!replyContent.trim()}
                        onClick={() => handleReplySubmit(comment.id)}
                      >
                        Gửi
                      </Button>
                    </div>
                  </div>
                )}

                {comment.replies?.length > 0 && (
                  <div className="mt-2 ml-2 pl-3 border-l-2 border-border space-y-3">
                    {comment.replies.map((reply: CommentItem) => (
                      <div key={reply.id} className="flex gap-2.5">
                        <Avatar url={reply.users?.avatar_url} name={reply.users?.display_name} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[11px] font-semibold text-text">
                              {reply.users?.display_name || 'Ẩn danh'}
                            </span>
                            <span className="text-[10px] text-text-tertiary">{timeAgo(reply.created_at)}</span>
                          </div>
                          <p className="text-sm text-text-secondary leading-relaxed">{reply.content}</p>
                          <div className="flex gap-2 mt-1">
                            <button
                              className="text-[10px] text-text-tertiary hover:text-accent transition-colors"
                              onClick={() => voteComment.mutate({ commentId: reply.id, vote: 1 })}
                            >
                              ↑ {reply.upvotes || 0}
                            </button>
                            <button
                              className="text-[10px] text-text-tertiary hover:text-accent transition-colors"
                              onClick={() => voteComment.mutate({ commentId: reply.id, vote: -1 })}
                            >
                              ↓
                            </button>
                          {currentUserId === reply.user_id && (
                            <button
                              className="text-[10px] text-text-tertiary hover:text-red-500 transition-colors"
                              onClick={() => setDeleteTarget(reply.id)}
                              aria-label="Xóa phản hồi"
                            >
                              Xóa
                            </button>
                          )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Pagination page={page} perPage={perPage} total={total} onPageChange={setPage} />

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteComment.mutate(deleteTarget, {
            onSuccess: () => { toast('Đã xóa bình luận', 'success'); setDeleteTarget(null); },
            onError: () => { toast('Xóa thất bại', 'error'); setDeleteTarget(null); },
          });
        }}
        title="Xóa bình luận"
        message="Bạn có chắc muốn xóa bình luận này? Hành động này không thể hoàn tác."
        confirmLabel="Xóa"
        variant="danger"
        loading={deleteComment.isPending}
      />
    </div>
  );
}
