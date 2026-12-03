/**
 * Firestore Security Rules integration tests for Firebase Emulator.
 * Run locally or in CI with:
 *   firebase emulators:exec --only firestore --project demo-thnckh-guide "npx tsx --test tests/firestore.rules.test.ts"
 */
import { after, before, beforeEach, describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {
  RulesTestEnvironment,
  TokenOptions,
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

const PROJECT_ID = 'demo-thnckh-guide';
const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const TRUSTED_AVATAR = 'https://lh3.googleusercontent.com/a/ACg8ocTestAvatar=s96-c';

function googleTokenClaims(overrides: Partial<TokenOptions> = {}): TokenOptions {
  return {
    email: 'student@gmail.com',
    email_verified: true,
    name: 'Nguyễn Văn A',
    picture: TRUSTED_AVATAR,
    firebase: {
      sign_in_provider: 'google.com',
    },
    ...overrides,
  };
}

function buildValidCommentPayload(uid: string, overrides: Record<string, unknown> = {}) {
  return {
    pagePath: 'guide',
    sectionTag: 'sec-2-1',
    userId: uid,
    displayName: 'Nguyễn Văn A',
    photoURL: TRUSTED_AVATAR,
    authorRole: 'member',
    content: 'Mục này trình bày rất rõ ràng và dễ áp dụng.',
    parentId: '',
    status: 'published',
    edited: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...overrides,
  };
}

let testEnv: RulesTestEnvironment;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(RULES_PATH, 'utf8'),
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

after(async () => {
  await testEnv.cleanup();
});

describe('Firestore Security Rules — Auth & Identity Hardening', () => {
  it('denies anonymous comment creation', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      setDoc(doc(db, 'comments', 'cmt_anon'), buildValidCommentPayload('anon'))
    );
  });

  it('denies email-unverified Google user', async () => {
    const db = testEnv
      .authenticatedContext('uid_unverified', googleTokenClaims({ email_verified: false }))
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_unverified'), {
      uid: 'uid_unverified',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(
      doc(db, 'comments', 'cmt_unverified'),
      buildValidCommentPayload('uid_unverified')
    );
    await assertFails(batch.commit());
  });

  it('denies non-Google sign-in provider even with verified email (SEC-08)', async () => {
    const db = testEnv
      .authenticatedContext(
        'uid_pwd',
        googleTokenClaims({
          firebase: { sign_in_provider: 'password' },
        })
      )
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_pwd'), {
      uid: 'uid_pwd',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(doc(db, 'comments', 'cmt_pwd'), buildValidCommentPayload('uid_pwd'));
    await assertFails(batch.commit());
  });

  it('denies UID impersonation on comment create', async () => {
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims())
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(doc(db, 'comments', 'cmt_spoof_uid'), buildValidCommentPayload('uid_b'));
    await assertFails(batch.commit());
  });

  it('denies displayName spoofing not matching Google token name (SEC-04)', async () => {
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims({ name: 'Nguyễn Văn A' }))
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(
      doc(db, 'comments', 'cmt_spoof_name'),
      buildValidCommentPayload('uid_a', { displayName: 'Ban Giám Hiệu' })
    );
    await assertFails(batch.commit());
  });

  it('denies untrusted external avatar URL (SEC-07)', async () => {
    const evilUrl = 'https://evil-tracker.example.com/pixel.png';
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims({ picture: evilUrl }))
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(
      doc(db, 'comments', 'cmt_evil_img'),
      buildValidCommentPayload('uid_a', { photoURL: evilUrl })
    );
    await assertFails(batch.commit());
  });

  it('denies self-assigned admin authorRole', async () => {
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims())
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(
      doc(db, 'comments', 'cmt_fake_admin'),
      buildValidCommentPayload('uid_a', { authorRole: 'admin' })
    );
    await assertFails(batch.commit());
  });
});

describe('Firestore Security Rules — Atomic 15s Rate Limiting (SEC-01)', () => {
  it('denies creating a comment without atomic /rateLimits/{uid} batch', async () => {
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims())
      .firestore();

    await assertFails(
      setDoc(doc(db, 'comments', 'cmt_no_limit'), buildValidCommentPayload('uid_a'))
    );
  });

  it('allows first atomic comment and blocks immediate second comment within 15s', async () => {
    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims())
      .firestore();

    const batch1 = writeBatch(db);
    batch1.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch1.set(doc(db, 'comments', 'cmt_first'), buildValidCommentPayload('uid_a'));
    await assertSucceeds(batch1.commit());

    const batch2 = writeBatch(db);
    batch2.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch2.set(doc(db, 'comments', 'cmt_spam'), buildValidCommentPayload('uid_a'));
    await assertFails(batch2.commit());
  });

  it('allows next comment after 15 seconds have elapsed', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const adminDb = ctx.firestore();
      const twentySecondsAgo = Timestamp.fromMillis(Date.now() - 20_000);
      await setDoc(doc(adminDb, 'rateLimits', 'uid_a'), {
        uid: 'uid_a',
        lastCommentAt: twentySecondsAgo,
      });
    });

    const db = testEnv
      .authenticatedContext('uid_a', googleTokenClaims())
      .firestore();

    const batch = writeBatch(db);
    batch.set(doc(db, 'rateLimits', 'uid_a'), {
      uid: 'uid_a',
      lastCommentAt: serverTimestamp(),
    });
    batch.set(doc(db, 'comments', 'cmt_after_15s'), buildValidCommentPayload('uid_a'));
    await assertSucceeds(batch.commit());
  });
});

describe('Firestore Security Rules — Visibility, Replies, Reactions & Moderation', () => {
  it('blocks unfiltered comment list and allows published-only list for visitors', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'comments', 'cmt_pub'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      await setDoc(doc(db, 'comments', 'cmt_hid'), {
        ...buildValidCommentPayload('uid_a', { status: 'hidden' }),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const anonDb = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDocs(collection(anonDb, 'comments')));
    await assertSucceeds(
      getDocs(query(collection(anonDb, 'comments'), where('status', '==', 'published')))
    );
  });

  it('blocks cross-user private profile reads', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'users', 'uid_b'), {
        uid: 'uid_b',
        displayName: 'User B',
        photoURL: '',
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const dbA = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    await assertFails(getDoc(doc(dbA, 'users', 'uid_b')));
  });

  it('denies level-2 nested replies and spoofed reaction keys', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'comments', 'cmt_parent'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      await setDoc(doc(db, 'comments', 'cmt_reply_1'), {
        ...buildValidCommentPayload('uid_a', { parentId: 'cmt_parent' }),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const db = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    const replyBatch = writeBatch(db);
    replyBatch.set(doc(db, 'rateLimits', 'uid_b'), {
      uid: 'uid_b',
      lastCommentAt: serverTimestamp(),
    });
    replyBatch.set(
      doc(db, 'comments', 'cmt_reply_2'),
      buildValidCommentPayload('uid_b', { parentId: 'cmt_reply_1' })
    );
    await assertFails(replyBatch.commit());

    await assertFails(
      setDoc(doc(db, 'reactions', 'wrong_id_format'), {
        commentId: 'cmt_parent',
        pagePath: 'guide',
        userId: 'uid_b',
        type: 'like',
        createdAt: serverTimestamp(),
      })
    );
  });

  it('enforces moderation strictly for bootstrap admin and /admins/{uid} members', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'admins', 'uid_delegated_admin'), {
        uid: 'uid_delegated_admin',
      });
      await setDoc(doc(db, 'comments', 'cmt_mod'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const userDb = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    await assertFails(
      updateDoc(doc(userDb, 'comments', 'cmt_mod'), {
        status: 'hidden',
        updatedAt: serverTimestamp(),
      })
    );

    const delegatedAdminDb = testEnv
      .authenticatedContext(
        'uid_delegated_admin',
        googleTokenClaims({ email: 'lecturer@example.com' })
      )
      .firestore();
    await assertSucceeds(
      updateDoc(doc(delegatedAdminDb, 'comments', 'cmt_mod'), {
        status: 'hidden',
        updatedAt: serverTimestamp(),
      })
    );

    const bootstrapAdminDb = testEnv
      .authenticatedContext(
        'uid_bootstrap',
        googleTokenClaims({ email: 'rinaheart@gmail.com' })
      )
      .firestore();
    await assertSucceeds(
      updateDoc(doc(bootstrapAdminDb, 'comments', 'cmt_mod'), {
        status: 'published',
        updatedAt: serverTimestamp(),
      })
    );

    const ownerDb = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    await assertSucceeds(deleteDoc(doc(ownerDb, 'comments', 'cmt_mod')));
  });
});

describe('Firestore Security Rules — Owner Edits, Terminal Lock & Immutability (TEST-02)', () => {
  it('allows owner to edit their own published comment when edited=true and rejects edited=false', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'comments', 'cmt_edit'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const ownerDb = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();

    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_edit'), {
        content: 'Cố sửa nhưng giữ edited=false.',
        updatedAt: serverTimestamp(),
      })
    );

    await assertSucceeds(
      updateDoc(doc(ownerDb, 'comments', 'cmt_edit'), {
        content: 'Nội dung bình luận đã được cập nhật rõ ràng hơn.',
        sectionTag: 'sec-2-2',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('locks hidden comments against owner edits (terminal state locking)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'comments', 'cmt_hidden_lock'), {
        ...buildValidCommentPayload('uid_a', { status: 'hidden' }),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const ownerDb = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_hidden_lock'), {
        content: 'Cố chỉnh sửa bình luận đã bị ẩn.',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('blocks owner from mutating immutable fields (displayName, authorRole, userId, createdAt)', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'comments', 'cmt_immut'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const ownerDb = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();

    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_immut'), {
        displayName: 'Tên Khác',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_immut'), {
        authorRole: 'admin',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_immut'), {
        userId: 'uid_b',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(ownerDb, 'comments', 'cmt_immut'), {
        createdAt: serverTimestamp(),
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('blocks non-owner edit/delete and prevents admin from altering user comment content', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'comments', 'cmt_other'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const otherDb = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    await assertFails(
      updateDoc(doc(otherDb, 'comments', 'cmt_other'), {
        content: 'Sửa trái phép bình luận người khác.',
        edited: true,
        updatedAt: serverTimestamp(),
      })
    );
    await assertFails(deleteDoc(doc(otherDb, 'comments', 'cmt_other')));

    const bootstrapAdminDb = testEnv
      .authenticatedContext(
        'uid_bootstrap',
        googleTokenClaims({ email: 'rinaheart@gmail.com' })
      )
      .firestore();
    await assertFails(
      updateDoc(doc(bootstrapAdminDb, 'comments', 'cmt_other'), {
        content: 'Admin không được phép sửa nội dung gốc của tác giả.',
        status: 'hidden',
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows valid 1-level reply to published parent and denies orphaned replies', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'comments', 'cmt_root'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const dbB = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    const okReply = writeBatch(dbB);
    okReply.set(doc(dbB, 'rateLimits', 'uid_b'), {
      uid: 'uid_b',
      lastCommentAt: serverTimestamp(),
    });
    okReply.set(
      doc(dbB, 'comments', 'cmt_reply_ok'),
      buildValidCommentPayload('uid_b', { parentId: 'cmt_root' })
    );
    await assertSucceeds(okReply.commit());

    const dbC = testEnv.authenticatedContext('uid_c', googleTokenClaims()).firestore();
    const orphanReply = writeBatch(dbC);
    orphanReply.set(doc(dbC, 'rateLimits', 'uid_c'), {
      uid: 'uid_c',
      lastCommentAt: serverTimestamp(),
    });
    orphanReply.set(
      doc(dbC, 'comments', 'cmt_reply_orphan'),
      buildValidCommentPayload('uid_c', { parentId: 'cmt_does_not_exist' })
    );
    await assertFails(orphanReply.commit());
  });
});

describe('Firestore Security Rules — Reactions, Private Profiles, List Queries & Rate-Limit Guards (TEST-02)', () => {
  it('enforces reaction create on published comments, blocks hidden/update/non-owner delete, allows owner & admin delete', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'comments', 'cmt_like_pub'), {
        ...buildValidCommentPayload('uid_owner'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      await setDoc(doc(db, 'comments', 'cmt_like_hid'), {
        ...buildValidCommentPayload('uid_owner', { status: 'hidden' }),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const dbA = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    const dbB = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    const bootstrapAdminDb = testEnv
      .authenticatedContext(
        'uid_bootstrap',
        googleTokenClaims({ email: 'rinaheart@gmail.com' })
      )
      .firestore();

    await assertSucceeds(
      setDoc(doc(dbA, 'reactions', 'cmt_like_pub_uid_a'), {
        commentId: 'cmt_like_pub',
        pagePath: 'guide',
        userId: 'uid_a',
        type: 'like',
        createdAt: serverTimestamp(),
      })
    );

    await assertFails(
      setDoc(doc(dbA, 'reactions', 'cmt_like_hid_uid_a'), {
        commentId: 'cmt_like_hid',
        pagePath: 'guide',
        userId: 'uid_a',
        type: 'like',
        createdAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(dbA, 'reactions', 'cmt_like_pub_uid_a'), {
        type: 'like',
      })
    );

    await assertFails(deleteDoc(doc(dbB, 'reactions', 'cmt_like_pub_uid_a')));
    await assertSucceeds(deleteDoc(doc(dbA, 'reactions', 'cmt_like_pub_uid_a')));

    await assertSucceeds(
      setDoc(doc(dbB, 'reactions', 'cmt_like_pub_uid_b'), {
        commentId: 'cmt_like_pub',
        pagePath: 'guide',
        userId: 'uid_b',
        type: 'like',
        createdAt: serverTimestamp(),
      })
    );
    await assertSucceeds(deleteDoc(doc(bootstrapAdminDb, 'reactions', 'cmt_like_pub_uid_b')));
  });

  it('enforces /users/{uid} token-bound create, self-read, valid update, and blocks spoofing/immutable edits', async () => {
    const dbA = testEnv
      .authenticatedContext('uid_a', googleTokenClaims({ name: 'Nguyễn Văn A' }))
      .firestore();

    await assertSucceeds(
      setDoc(doc(dbA, 'users', 'uid_a'), {
        uid: 'uid_a',
        displayName: 'Nguyễn Văn A',
        photoURL: TRUSTED_AVATAR,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    await assertSucceeds(getDoc(doc(dbA, 'users', 'uid_a')));

    await assertSucceeds(
      updateDoc(doc(dbA, 'users', 'uid_a'), {
        photoURL: '',
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(dbA, 'users', 'uid_a'), {
        displayName: 'Giả Mạo Hồ Sơ',
        updatedAt: serverTimestamp(),
      })
    );

    await assertFails(
      updateDoc(doc(dbA, 'users', 'uid_a'), {
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    const dbB = testEnv
      .authenticatedContext('uid_b', googleTokenClaims({ name: 'Trần Thị B' }))
      .firestore();
    await assertFails(
      setDoc(doc(dbB, 'users', 'uid_b'), {
        uid: 'uid_b',
        displayName: 'Không Khớp Token',
        photoURL: TRUSTED_AVATAR,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  });

  it('allows bootstrap admin full comment list and owner own-comment list while blocking cross-user hidden list', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'comments', 'cmt_l_pub'), {
        ...buildValidCommentPayload('uid_a'),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      await setDoc(doc(db, 'comments', 'cmt_l_hid'), {
        ...buildValidCommentPayload('uid_a', { status: 'hidden' }),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });

    const bootstrapAdminDb = testEnv
      .authenticatedContext(
        'uid_bootstrap',
        googleTokenClaims({ email: 'rinaheart@gmail.com' })
      )
      .firestore();
    await assertSucceeds(getDocs(collection(bootstrapAdminDb, 'comments')));

    const ownerDb = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    await assertSucceeds(
      getDocs(query(collection(ownerDb, 'comments'), where('userId', '==', 'uid_a')))
    );

    const otherDb = testEnv.authenticatedContext('uid_b', googleTokenClaims()).firestore();
    await assertFails(
      getDocs(query(collection(otherDb, 'comments'), where('userId', '==', 'uid_a')))
    );
  });

  it('blocks deleting /rateLimits/{uid} and allows bootstrap admin back-to-back admin comments', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'rateLimits', 'uid_a'), {
        uid: 'uid_a',
        lastCommentAt: Timestamp.now(),
      });
    });

    const dbA = testEnv.authenticatedContext('uid_a', googleTokenClaims()).firestore();
    await assertFails(deleteDoc(doc(dbA, 'rateLimits', 'uid_a')));

    const adminDb = testEnv
      .authenticatedContext(
        'uid_bootstrap',
        googleTokenClaims({ email: 'rinaheart@gmail.com', name: 'Quản trị viên' })
      )
      .firestore();

    const adminBatch1 = writeBatch(adminDb);
    adminBatch1.set(doc(adminDb, 'rateLimits', 'uid_bootstrap'), {
      uid: 'uid_bootstrap',
      lastCommentAt: serverTimestamp(),
    });
    adminBatch1.set(
      doc(adminDb, 'comments', 'cmt_admin_1'),
      buildValidCommentPayload('uid_bootstrap', {
        displayName: 'Quản trị viên',
        authorRole: 'admin',
      })
    );
    await assertSucceeds(adminBatch1.commit());

    const adminBatch2 = writeBatch(adminDb);
    adminBatch2.set(doc(adminDb, 'rateLimits', 'uid_bootstrap'), {
      uid: 'uid_bootstrap',
      lastCommentAt: serverTimestamp(),
    });
    adminBatch2.set(
      doc(adminDb, 'comments', 'cmt_admin_2'),
      buildValidCommentPayload('uid_bootstrap', {
        displayName: 'Quản trị viên',
        authorRole: 'admin',
      })
    );
    await assertSucceeds(adminBatch2.commit());
  });
});
