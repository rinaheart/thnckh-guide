import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Check,
  CornerDownRight,
  Eye,
  EyeOff,
  Filter,
  LogOut,
  MessageSquare,
  Pencil,
  Send,
  ShieldCheck,
  Tag,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleProvider, isAdminEmail } from '../firebase';
import {
  AdminCapabilities,
  CommentRecord,
  ReactionRecord,
  checkUserAdminCapabilities,
  createComment,
  deleteCommentById,
  editComment,
  moderateCommentStatus,
  subscribeGuideComments,
  subscribeGuideReactions,
  syncUserProfile,
  toggleLikeReaction,
} from '../services/commentsService';
import {
  COMMENT_COOLDOWN_SECONDS,
  COMMENT_MAX_LENGTH,
  COMMENT_MIN_LENGTH,
  formatRelativeTimeVi,
  isQuotaExceededError,
  sanitizeDisplayName,
  sanitizePhotoUrl,
} from '../utils/commentValidation';
import { getGuideTocEntries } from './GuideToc';

interface DiscussionSectionProps {
  onJumpToSection?: (sectionId: string) => void;
}

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

export const DiscussionSection: React.FC<DiscussionSectionProps> = ({
  onJumpToSection,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [reactions, setReactions] = useState<ReactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Composer state
  const [content, setContent] = useState('');
  const [sectionTag, setSectionTag] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reply state (1-level reply)
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editSectionTag, setEditSectionTag] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Delete inline confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyCommentId, setBusyCommentId] = useState<string | null>(null);

  // Filter & rate-limit state
  const [filterTag, setFilterTag] = useState<string>('all');
  const [adminViewMode, setAdminViewMode] = useState<'all' | 'published' | 'hidden'>('all');
  const [lastPostedAt, setLastPostedAt] = useState<number>(0);
  const [adminCaps, setAdminCaps] = useState<AdminCapabilities>(() => ({
    isAdmin: Boolean(auth.currentUser?.emailVerified && isAdminEmail(auth.currentUser.email)),
    canListAll: Boolean(auth.currentUser?.emailVerified && isAdminEmail(auth.currentUser.email)),
  }));

  const isAdmin = adminCaps.isAdmin;
  const canListAll = adminCaps.canListAll;

  const sectionOptions = useMemo(() => {
    return getGuideTocEntries().filter((e) => e.sectionId !== 'sec-thao-luan');
  }, []);

  const sectionLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of sectionOptions) {
      map.set(entry.sectionId, entry.label);
    }
    return map;
  }, [sectionOptions]);

  // Track browser online/offline state for graceful PWA UX
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Listen to Firebase Auth state and resolve unified admin capabilities
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      void checkUserAdminCapabilities(nextUser).then((caps) => {
        if (active) setAdminCaps(caps);
      });

      if (nextUser && nextUser.emailVerified) {
        void syncUserProfile(nextUser).catch(() => {
          // Non-blocking profile sync failure is already logged without PII
        });
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Subscribe to comments & reactions once authReady is settled
  useEffect(() => {
    if (!authReady) return;
    setLoading(true);
    setFatalError(null);

    const unsubComments = subscribeGuideComments(
      canListAll,
      (items) => {
        setComments(items);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        setFatalError(err);
      }
    );

    const unsubReactions = subscribeGuideReactions(
      (items) => {
        setReactions(items);
      },
      () => {
        // Non-blocking reaction listener error is logged without PII in service layer
      }
    );

    return () => {
      unsubComments();
      unsubReactions();
    };
  }, [authReady, canListAll]);

  // Propagate fatal Firestore errors to FirebaseErrorBoundary
  if (fatalError) {
    throw fatalError;
  }

  // Reaction count & current user liked set
  const likeInfo = useMemo(() => {
    const counts = new Map<string, number>();
    const likedByMe = new Set<string>();
    for (const r of reactions) {
      counts.set(r.commentId, (counts.get(r.commentId) || 0) + 1);
      if (user && r.userId === user.uid) {
        likedByMe.add(r.commentId);
      }
    }
    return { counts, likedByMe };
  }, [reactions, user]);

  const { threadedComments, totalAllCount, totalVisibleCount } = useMemo(() => {
    const visibleByStatus = comments.filter((c) => {
      if (isAdmin && adminViewMode !== 'all' && c.status !== adminViewMode) {
        return false;
      }
      if (!isAdmin && c.status !== 'published') {
        return false;
      }
      return true;
    });

    const topLevel: CommentRecord[] = [];
    const repliesByParent = new Map<string, CommentRecord[]>();

    for (const c of visibleByStatus) {
      if (!c.parentId) {
        topLevel.push(c);
      } else {
        const list = repliesByParent.get(c.parentId) || [];
        list.push(c);
        repliesByParent.set(c.parentId, list);
      }
    }

    topLevel.sort((a, b) => {
      const ta = a.createdAt ? a.createdAt.getTime() : Date.now();
      const tb = b.createdAt ? b.createdAt.getTime() : Date.now();
      return tb - ta;
    });

    for (const [, list] of repliesByParent) {
      list.sort((a, b) => {
        const ta = a.createdAt ? a.createdAt.getTime() : Date.now();
        const tb = b.createdAt ? b.createdAt.getTime() : Date.now();
        return ta - tb;
      });
    }

    const allTotal = topLevel.reduce(
      (sum, parent) => sum + 1 + (repliesByParent.get(parent.id)?.length || 0),
      0
    );

    const visibleParents =
      filterTag === 'all'
        ? topLevel
        : topLevel.filter((c) => c.sectionTag === filterTag);

    const groups = visibleParents.map((parent) => ({
      parent,
      replies: repliesByParent.get(parent.id) || [],
    }));

    const visibleTotal = groups.reduce((sum, g) => sum + 1 + g.replies.length, 0);

    return {
      threadedComments: groups,
      totalAllCount: allTotal,
      totalVisibleCount: visibleTotal,
    };
  }, [comments, isAdmin, adminViewMode, filterTag]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    setActionError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user && !cred.user.emailVerified) {
        setAuthNotice('Tài khoản Google của bạn chưa xác minh email nên chưa thể đăng bình luận.');
      }
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User intentionally dismissed popup — no error alert needed
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('Trình duyệt đang chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthNotice(
          'Tên miền hiện tại chưa có trong danh sách Authorized domains của Firebase Authentication.'
        );
      } else {
        setAuthNotice('Không thể đăng nhập Google lúc này. Vui lòng thử lại sau.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signOut(auth);
      setReplyingToId(null);
      setEditingId(null);
      setConfirmDeleteId(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const getCooldownRemainingSeconds = (): number => {
    if (isAdmin || lastPostedAt === 0) return 0;
    const elapsedSec = Math.floor((Date.now() - lastPostedAt) / 1000);
    return Math.max(0, COMMENT_COOLDOWN_SECONDS - elapsedSec);
  };

  const handleCreateTopComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.emailVerified || submitting) return;
    const waitSec = getCooldownRemainingSeconds();
    if (waitSec > 0) {
      setActionError(
        `Vui lòng đợi ${waitSec} giây trước khi gửi bình luận tiếp theo.`
      );
      return;
    }
    setSubmitting(true);
    setActionError(null);
    try {
      await createComment({
        user,
        content,
        sectionTag,
        isAdminUser: isAdmin,
      });
      setLastPostedAt(Date.now());
      if (filterTag !== 'all' && filterTag !== sectionTag) {
        setFilterTag('all');
      }
      setContent('');
      setSectionTag('');
    } catch (error) {
      if (isQuotaExceededError(error)) {
        setActionError('Hạn mức lưu trữ miễn phí trong ngày đã hết. Vui lòng thử lại vào ngày mai.');
      } else if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        setActionError(
          `Bạn gửi quá nhanh (giới hạn ${COMMENT_COOLDOWN_SECONDS} giây/lượt) hoặc phiên đăng nhập cần làm mới.`
        );
      } else if (error instanceof Error && !error.message.startsWith('{')) {
        setActionError(error.message);
      } else {
        setActionError('Không gửi được bình luận. Vui lòng thử lại sau.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateReply = async (e: React.FormEvent, parentId: string, parentTag: string) => {
    e.preventDefault();
    if (!user || !user.emailVerified || replySubmitting) return;
    const waitSec = getCooldownRemainingSeconds();
    if (waitSec > 0) {
      setActionError(
        `Vui lòng đợi ${waitSec} giây trước khi gửi phản hồi tiếp theo.`
      );
      return;
    }
    setReplySubmitting(true);
    setActionError(null);
    try {
      await createComment({
        user,
        content: replyContent,
        sectionTag: parentTag,
        parentId,
        isAdminUser: isAdmin,
      });
      setLastPostedAt(Date.now());
      setReplyContent('');
      setReplyingToId(null);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        setActionError(
          `Bạn gửi quá nhanh (giới hạn ${COMMENT_COOLDOWN_SECONDS} giây/lượt) hoặc phiên đăng nhập cần làm mới.`
        );
      } else if (error instanceof Error && !error.message.startsWith('{')) {
        setActionError(error.message);
      } else {
        setActionError('Không gửi được phản hồi. Vui lòng thử lại.');
      }
    } finally {
      setReplySubmitting(false);
    }
  };

  const startEditing = (item: CommentRecord) => {
    setEditingId(item.id);
    setEditContent(item.content);
    setEditSectionTag(item.sectionTag);
    setReplyingToId(null);
    setConfirmDeleteId(null);
    setActionError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent, commentId: string) => {
    e.preventDefault();
    if (editSubmitting) return;
    setEditSubmitting(true);
    setActionError(null);
    try {
      await editComment({
        commentId,
        content: editContent,
        sectionTag: editSectionTag,
      });
      setEditingId(null);
    } catch (error) {
      if (error instanceof Error && !error.message.startsWith('{')) {
        setActionError(error.message);
      } else {
        setActionError('Không lưu được chỉnh sửa. Vui lòng thử lại.');
      }
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    setBusyCommentId(commentId);
    setActionError(null);
    try {
      await deleteCommentById(commentId);
      setConfirmDeleteId(null);
    } catch {
      setActionError('Không thể xóa bình luận lúc này.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleToggleModeration = async (item: CommentRecord) => {
    if (!isAdmin) return;
    setBusyCommentId(item.id);
    setActionError(null);
    try {
      const nextStatus = item.status === 'hidden' ? 'published' : 'hidden';
      await moderateCommentStatus(item.id, nextStatus);
    } catch {
      setActionError('Không thể cập nhật trạng thái kiểm duyệt.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const handleToggleLike = async (commentId: string) => {
    if (!user || !user.emailVerified) {
      await handleGoogleSignIn();
      return;
    }
    setBusyCommentId(commentId);
    setActionError(null);
    try {
      const currentlyLiked = likeInfo.likedByMe.has(commentId);
      await toggleLikeReaction({
        commentId,
        userId: user.uid,
        currentlyLiked,
      });
    } catch {
      setActionError('Không thể cập nhật lượt thích lúc này.');
    } finally {
      setBusyCommentId(null);
    }
  };

  const renderAvatar = (displayName: string, photoURL: string, size: 'sm' | 'md' = 'md') => {
    const dim = size === 'sm' ? 'w-7 h-7 text-[11px]' : 'w-8 h-8 sm:w-9 sm:h-9 text-xs';
    const safePhotoUrl = sanitizePhotoUrl(photoURL);
    if (safePhotoUrl) {
      return (
        <img
          src={safePhotoUrl}
          alt=""
          referrerPolicy="no-referrer"
          className={`${dim} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
        />
      );
    }
    return (
      <div
        aria-hidden="true"
        className={`${dim} rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#1B365D] dark:text-blue-300 font-semibold inline-flex items-center justify-center shrink-0`}
      >
        {getInitials(displayName)}
      </div>
    );
  };

  const renderCommentCard = (item: CommentRecord, isReply: boolean) => {
    const isOwner = Boolean(user && user.uid === item.userId);
    const canEdit = isOwner && item.status === 'published';
    const canDelete = isOwner || isAdmin;
    const likeCount = likeInfo.counts.get(item.id) || 0;
    const isLiked = likeInfo.likedByMe.has(item.id);
    const isEditing = editingId === item.id;
    const isHidden = item.status === 'hidden';
    const tagLabel = item.sectionTag ? sectionLabelMap.get(item.sectionTag) : null;

    return (
      <div
        key={item.id}
        className={`rounded-xl border transition-colors ${
          isHidden
            ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80'
        } ${isReply ? 'p-3 sm:p-3.5' : 'p-3.5 sm:p-4'}`}
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          {renderAvatar(item.displayName, item.photoURL, isReply ? 'sm' : 'md')}

          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Author Row */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {item.displayName}
              </span>

              {item.authorRole === 'admin' && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1B365D]/10 dark:bg-blue-500/20 text-[#1B365D] dark:text-blue-300 text-[11px] font-semibold">
                  <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Giảng viên</span>
                </span>
              )}

              {isHidden && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px] font-medium">
                  Đã ẩn
                </span>
              )}

              <span className="text-slate-500 dark:text-slate-400">
                {formatRelativeTimeVi(item.createdAt)}
              </span>

              {item.edited && (
                <span className="text-slate-400 dark:text-slate-500 italic">
                  (đã sửa)
                </span>
              )}
            </div>

            {/* Optional Linked Guide Section Tag (top-level only) */}
            {!isReply && tagLabel && (
              <div>
                <button
                  type="button"
                  onClick={() => onJumpToSection?.(item.sectionTag)}
                  className="inline-flex items-center text-[11px] font-medium text-[#1B365D] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Mục liên quan: {tagLabel}
                </button>
              </div>
            )}

            {/* Body or Inline Editor */}
            {isEditing ? (
              <form
                onSubmit={(e) => handleSaveEdit(e, item.id)}
                className="space-y-2 pt-1"
              >
                <textarea
                  rows={3}
                  maxLength={COMMENT_MAX_LENGTH}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full resize-none rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] dark:focus:border-blue-500 dark:focus:ring-blue-500 transition-colors"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {editContent.trim().length}/{COMMENT_MAX_LENGTH}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 min-h-8 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hủy</span>
                    </button>
                    <button
                      type="submit"
                      disabled={
                        editSubmitting ||
                        editContent.trim().length < COMMENT_MIN_LENGTH
                      }
                      className="inline-flex items-center gap-1 min-h-8 px-3 py-1 rounded-lg bg-[#1B365D] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{editSubmitting ? 'Đang lưu...' : 'Lưu'}</span>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                {item.content}
              </p>
            )}

            {/* Action Row */}
            {!isEditing && (
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <button
                  type="button"
                  disabled={busyCommentId === item.id || isHidden}
                  onClick={() => handleToggleLike(item.id)}
                  aria-pressed={isLiked}
                  className={`inline-flex items-center gap-1 min-h-8 px-1.5 -ml-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-50 ${
                    isLiked
                      ? 'text-[#1B365D] dark:text-blue-400 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thích</span>
                  {likeCount > 0 && (
                    <span className="font-mono tabular-nums">{likeCount}</span>
                  )}
                </button>

                {!isReply && !isHidden && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        void handleGoogleSignIn();
                        return;
                      }
                      setReplyingToId((curr) => (curr === item.id ? null : item.id));
                      setReplyContent('');
                      setEditingId(null);
                    }}
                    className="inline-flex items-center gap-1 min-h-8 px-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    <CornerDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Trả lời</span>
                  </button>
                )}

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => startEditing(item)}
                    className="inline-flex items-center gap-1 min-h-8 px-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sửa</span>
                  </button>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    disabled={busyCommentId === item.id}
                    onClick={() => handleToggleModeration(item)}
                    className="inline-flex items-center gap-1 min-h-8 px-1.5 rounded-md text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isHidden ? (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hiện lại</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ẩn</span>
                      </>
                    )}
                  </button>
                )}

                {canDelete && confirmDeleteId !== item.id && (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    className="inline-flex items-center gap-1 min-h-8 px-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Xóa</span>
                  </button>
                )}

                {canDelete && confirmDeleteId === item.id && (
                  <span className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyCommentId === item.id}
                      onClick={() => handleDelete(item.id)}
                      className="min-h-7 px-2 py-0.5 rounded bg-red-700 text-white text-[11px] font-medium hover:bg-red-800 cursor-pointer disabled:opacity-50"
                    >
                      Xác nhận xóa
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-7 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Hủy
                    </button>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const showListToolbar = totalAllCount > 0 || filterTag !== 'all' || isAdmin;

  return (
    <section
      id="sec-thao-luan"
      aria-labelledby="heading-sec-thao-luan"
      className="no-print scroll-mt-24 space-y-4 sm:space-y-5"
    >
      {/* Section Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <MessageSquare
            className="w-5 h-5 text-[#1B365D] dark:text-blue-400 shrink-0"
            aria-hidden="true"
          />
          <h2
            id="heading-sec-thao-luan"
            className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50 leading-snug"
          >
            Thảo luận &amp; Góp ý
          </h2>
          {totalAllCount > 0 && (
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              ({totalAllCount})
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Đặt câu hỏi về đề cương hoặc góp ý cải thiện tài liệu.
        </p>
      </div>

      {/* Composer / Google Sign-in Card */}
      <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 sm:p-5 space-y-3">
        {!user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Đăng nhập bằng Google để tham gia thảo luận
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Chỉ hiển thị tên và ảnh đại diện Google của bạn; địa chỉ email được giữ kín hoàn toàn.
              </p>
            </div>
            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              data-testid="google-signin-button"
              className="inline-flex items-center justify-center gap-2 min-h-11 sm:min-h-10 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-sm font-medium shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
            >
              <GoogleIcon className="w-4 h-4 shrink-0" />
              <span>{authBusy ? 'Đang mở Google...' : 'Đăng nhập bằng Google'}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreateTopComment} className="space-y-3">
            {/* Signed-in Identity Bar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {renderAvatar(
                  sanitizeDisplayName(user.displayName),
                  user.photoURL || '',
                  'sm'
                )}
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {sanitizeDisplayName(user.displayName)}
                  </p>
                </div>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1B365D]/10 dark:bg-blue-500/20 text-[#1B365D] dark:text-blue-300 text-[11px] font-semibold shrink-0">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    <span>Quản trị viên</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={authBusy}
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 min-h-8 px-2 py-1 rounded-lg text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            </div>

            <textarea
              rows={3}
              maxLength={COMMENT_MAX_LENGTH}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Viết câu hỏi về đề cương hoặc góp ý của bạn..."
              aria-label="Nội dung bình luận"
              className="w-full resize-none rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] dark:focus:border-blue-500 dark:focus:ring-blue-500 transition-colors"
            />

            {/* Optional Section Tag + Submit Row */}
            <div className="space-y-2.5 sm:space-y-0 sm:flex sm:items-end sm:justify-between sm:gap-3">
              <div className="space-y-1 min-w-0 sm:flex-1 sm:max-w-xs">
                <label
                  htmlFor="comment-section-tag"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
                >
                  <Tag className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Gắn mục liên quan (tùy chọn)</span>
                </label>
                <select
                  id="comment-section-tag"
                  value={sectionTag}
                  onChange={(e) => setSectionTag(e.target.value)}
                  className="w-full min-h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] dark:focus:border-blue-500 dark:focus:ring-blue-500 transition-colors"
                >
                  <option value="">Góp ý chung (không gắn mục)</option>
                  {sectionOptions.map((sec) => (
                    <option key={sec.sectionId} value={sec.sectionId}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 pt-0.5 sm:pt-0">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                  {content.trim().length}/{COMMENT_MAX_LENGTH}
                </span>
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    !user.emailVerified ||
                    content.trim().length < COMMENT_MIN_LENGTH
                  }
                  className="inline-flex items-center justify-center gap-1.5 min-h-9 px-4 py-2 rounded-lg bg-[#1B365D] dark:bg-blue-600 text-white text-xs sm:text-sm font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{submitting ? 'Đang gửi...' : 'Gửi bình luận'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {authNotice && (
          <p
            role="status"
            className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed"
          >
            {authNotice}
          </p>
        )}

        {actionError && (
          <p
            role="alert"
            className="text-xs text-red-700 dark:text-red-400 leading-relaxed"
          >
            {actionError}
          </p>
        )}
      </div>

      {/* Comments List Toolbar (only when comments exist, filtered, or admin) */}
      {showListToolbar && (
        <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 pt-2 sm:pt-2.5">
            <span>Bình luận</span>
            <span className="font-mono font-normal text-slate-500 dark:text-slate-400 tabular-nums">
              ({filterTag === 'all' ? totalAllCount : `${totalVisibleCount}/${totalAllCount}`})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:pt-2.5">
            <div className="flex items-center gap-1.5 min-w-0 flex-1 sm:flex-initial">
              <label
                htmlFor="discussion-filter-section"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0"
              >
                <Filter className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Lọc:</span>
              </label>
              <select
                id="discussion-filter-section"
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="min-w-0 flex-1 sm:flex-initial sm:max-w-[240px] min-h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] dark:focus:border-blue-500 dark:focus:ring-blue-500 transition-colors"
              >
                <option value="all">Tất cả mục</option>
                {sectionOptions.map((sec) => (
                  <option key={sec.sectionId} value={sec.sectionId}>
                    {sec.label}
                  </option>
                ))}
              </select>
            </div>

            {canListAll && (
              <select
                aria-label="Lọc trạng thái kiểm duyệt"
                value={adminViewMode}
                onChange={(e) =>
                  setAdminViewMode(e.target.value as 'all' | 'published' | 'hidden')
                }
                className="min-h-8 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-2 py-1 text-xs font-medium text-amber-900 dark:text-amber-200 focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
              >
                <option value="all">Kiểm duyệt: Tất cả</option>
                <option value="published">Đang hiển thị</option>
                <option value="hidden">Đã ẩn</option>
              </select>
            )}
          </div>
        </div>
      )}

      {/* Comments List */}
      {loading && !isOnline ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 px-4 py-5 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Bạn đang ngoại tuyến. Kết nối Internet để xem và tham gia thảo luận.
        </div>
      ) : loading ? (
        <div className="py-5 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Đang tải danh sách thảo luận...
        </div>
      ) : threadedComments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 px-4 py-5 text-center space-y-1.5">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            {filterTag === 'all'
              ? 'Chưa có bình luận nào'
              : 'Chưa có bình luận cho mục này'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {filterTag === 'all'
              ? 'Hãy là người đầu tiên đặt câu hỏi hoặc gửi góp ý cho tài liệu.'
              : 'Thử chọn mục khác hoặc xem toàn bộ bình luận.'}
          </p>
          {filterTag !== 'all' && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setFilterTag('all')}
                className="inline-flex items-center justify-center min-h-8 px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-[#1B365D] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Xem tất cả bình luận
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {threadedComments.map(({ parent, replies }) => (
            <div key={parent.id} className="space-y-2">
              {renderCommentCard(parent, false)}

              {/* Inline 1-Level Reply Composer */}
              {replyingToId === parent.id && user && (
                <form
                  onSubmit={(e) =>
                    handleCreateReply(e, parent.id, parent.sectionTag)
                  }
                  className="ml-4 sm:ml-8 pl-3.5 sm:pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <textarea
                    rows={2}
                    maxLength={COMMENT_MAX_LENGTH}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder={`Trả lời ${parent.displayName}...`}
                    aria-label={`Trả lời ${parent.displayName}`}
                    className="w-full resize-none rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B365D] focus:ring-1 focus:ring-[#1B365D] dark:focus:border-blue-500 dark:focus:ring-blue-500 transition-colors"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                      {replyContent.trim().length}/{COMMENT_MAX_LENGTH}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setReplyingToId(null)}
                        className="min-h-8 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={
                          replySubmitting ||
                          replyContent.trim().length < COMMENT_MIN_LENGTH
                        }
                        className="inline-flex items-center gap-1 min-h-8 px-3 py-1 rounded-lg bg-[#1B365D] dark:bg-blue-600 text-white text-xs font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Send className="w-3 h-3" aria-hidden="true" />
                        <span>{replySubmitting ? 'Đang gửi...' : 'Gửi phản hồi'}</span>
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* 1-Level Replies */}
              {replies.length > 0 && (
                <div className="ml-4 sm:ml-8 pl-3.5 sm:pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-2">
                  {replies.map((reply) => renderCommentCard(reply, true))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
