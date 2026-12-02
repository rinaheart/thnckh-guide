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
