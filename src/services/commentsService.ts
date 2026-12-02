import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
  isAdminEmail,
} from '../firebase';
import {
  COMMENT_PAGE_PATH,
  CommentAuthorRole,
  CommentStatus,
  buildReactionId,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  validateCommentInput,
} from '../utils/commentValidation';

export interface CommentRecord {
  id: string;
  pagePath: string;
  sectionTag: string;
  userId: string;
  displayName: string;
  photoURL: string;
  authorRole: CommentAuthorRole;
  content: string;
  parentId: string;
  status: CommentStatus;
  edited: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface ReactionRecord {
  id: string;
  commentId: string;
  pagePath: string;
  userId: string;
  type: 'like';
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export interface AdminCapabilities {
  isAdmin: boolean;
  canListAll: boolean;
}

/**
 * Resolves unified admin capabilities matching `firestore.rules`:
 * - Bootstrapped admin email has full list & moderation access (0 DB reads).
 * - Users listed in `/admins/{uid}` have moderation access verified via owner get().
 */
export async function checkUserAdminCapabilities(
  user: User | null
): Promise<AdminCapabilities> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, canListAll: false };
  }
  if (isAdminEmail(user.email)) {
    return { isAdmin: true, canListAll: true };
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return { isAdmin: adminSnap.exists(), canListAll: false };
  } catch {
    return { isAdmin: false, canListAll: false };
  }
}

/**
 * Syncs minimal private user profile (no email stored) on Google Sign-In.
 */
export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = sanitizeDisplayName(user.displayName);
  const photoURL = sanitizePhotoUrl(user.photoURL);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

/**
 * Subscribes to comments in realtime.
 * - Unauthenticated & regular users query strictly `status == 'published'` (enforced by rules).
 * - Bootstrapped admin loads all statuses for inline moderation.
 */
export function subscribeGuideComments(
  isAdmin: boolean,
  onData: (comments: CommentRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'comments';
  const commentsCol = collection(db, path);
  const q = isAdmin
    ? query(commentsCol, limit(150))
    : query(commentsCol, where('status', '==', 'published'), limit(150));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CommentRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          pagePath: typeof d.pagePath === 'string' ? d.pagePath : COMMENT_PAGE_PATH,
          sectionTag: typeof d.sectionTag === 'string' ? d.sectionTag : '',
          userId: typeof d.userId === 'string' ? d.userId : '',
          displayName: typeof d.displayName === 'string' ? d.displayName : 'Người dùng Google',
          photoURL: typeof d.photoURL === 'string' ? d.photoURL : '',
          authorRole: d.authorRole === 'admin' ? 'admin' : 'member',
          content: typeof d.content === 'string' ? d.content : '',
          parentId: typeof d.parentId === 'string' ? d.parentId : '',
          status:
            d.status === 'pending' || d.status === 'hidden' ? d.status : 'published',
          edited: Boolean(d.edited),
          createdAt: toDateOrNull(d.createdAt),
          updatedAt: toDateOrNull(d.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

/**
 * Subscribes to like reactions for the guide page.
 */
export function subscribeGuideReactions(
  onData: (reactions: ReactionRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'reactions';
  const q = query(
    collection(db, path),
    where('pagePath', '==', COMMENT_PAGE_PATH),
    where('type', '==', 'like'),
    limit(500)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ReactionRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          commentId: typeof d.commentId === 'string' ? d.commentId : '',
          pagePath: typeof d.pagePath === 'string' ? d.pagePath : COMMENT_PAGE_PATH,
          userId: typeof d.userId === 'string' ? d.userId : '',
          type: 'like',
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createComment(params: {
  user: User;
  content: string;
  sectionTag?: string;
  parentId?: string;
  isAdminUser?: boolean;
}): Promise<string> {
  const {
    user,
    content,
    sectionTag = '',
    parentId = '',
    isAdminUser = false,
  } = params;
  const check = validateCommentInput(content, sectionTag);
  if (!check.valid) {
    throw new Error(check.error || 'Nội dung bình luận không hợp lệ.');
  }

  const authorRole: CommentAuthorRole =
    user.emailVerified && (isAdminUser || isAdminEmail(user.email))
      ? 'admin'
      : 'member';

  const path = 'comments';
  try {
    const commentRef = doc(collection(db, path));
    const rateLimitRef = doc(db, 'rateLimits', user.uid);
    const batch = writeBatch(db);

    batch.set(rateLimitRef, {
      uid: user.uid,
      lastCommentAt: serverTimestamp(),
    });

    batch.set(commentRef, {
      pagePath: COMMENT_PAGE_PATH,
      sectionTag: check.sanitizedSectionTag,
      userId: user.uid,
      displayName: sanitizeDisplayName(user.displayName),
      photoURL: sanitizePhotoUrl(user.photoURL),
      authorRole,
      content: check.sanitizedContent,
      parentId: parentId.trim(),
      status: 'published',
      edited: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return commentRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function editComment(params: {
  commentId: string;
  content: string;
  sectionTag: string;
}): Promise<void> {
  const { commentId, content, sectionTag } = params;
  const check = validateCommentInput(content, sectionTag);
  if (!check.valid) {
    throw new Error(check.error || 'Nội dung bình luận không hợp lệ.');
  }

  const path = `comments/${commentId}`;
  try {
    await updateDoc(doc(db, 'comments', commentId), {
      content: check.sanitizedContent,
      sectionTag: check.sanitizedSectionTag,
      edited: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderateCommentStatus(
  commentId: string,
  status: CommentStatus
): Promise<void> {
  const path = `comments/${commentId}`;
  try {
    await updateDoc(doc(db, 'comments', commentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCommentById(commentId: string): Promise<void> {
  const path = `comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleLikeReaction(params: {
  commentId: string;
  userId: string;
  currentlyLiked: boolean;
}): Promise<void> {
  const { commentId, userId, currentlyLiked } = params;
  const reactionId = buildReactionId(commentId, userId);
  const path = `reactions/${reactionId}`;
  const ref = doc(db, 'reactions', reactionId);

  try {
    if (currentlyLiked) {
      await deleteDoc(ref);
    } else {
      await setDoc(ref, {
        commentId,
        pagePath: COMMENT_PAGE_PATH,
        userId,
        type: 'like',
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      currentlyLiked ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}
