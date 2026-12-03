# Security Specification — Discussion & Feedback (Firestore)

## 1. Data Invariants
1. **Verified Google Identity Only**: Every write operation (`create`, `update`, `delete`) requires `request.auth != null && request.auth.token.email_verified == true && request.auth.token.firebase.sign_in_provider == 'google.com'`. Anonymous users and non-Google auth providers are blocked.
2. **Zero Email Exposure & PII-Free Logging**: Email addresses are never stored in `comments`, `reactions`, `users`, or `rateLimits`, never permitted inside `displayName`, and never written to browser console logs. Private profiles in `/users/{userId}` are readable and writable only by the owner (`request.auth.uid == userId`) or an admin.
3. **Token-Bound Display Name & Trusted Avatar Host**: On creation, `displayName` MUST match the verified Google ID token `name` claim (trimmed, `<= 80` chars, no `@`) or the safe fallback `'Người dùng Google'`; `photoURL` MUST be empty or match `request.auth.token.picture` on Google's official avatar CDN (`lh*.googleusercontent.com`).
4. **Atomic 15-Second Per-UID Anti-Spam Rate Limit**: Creating a comment requires an atomic batch update to `/rateLimits/{uid}` with `lastCommentAt == request.time`, verified via `existsAfter()` / `getAfter()`. Non-admin users must wait at least `15s` between submissions (`request.time >= existing().lastCommentAt + duration.value(15, 's')`).
5. **Strict Public Visibility Gate**: Unauthenticated visitors can only `get` or `list` comments where `resource.data.status == 'published'`. `pending` and `hidden` comments are invisible to non-admins (except a comment's own author via `resource.data.userId == request.auth.uid`).
6. **1-Level Reply Referential Integrity**: If `parentId != ''` on comment creation, the parent document `/comments/{parentId}` MUST exist, have `status == 'published'`, and have `parentId == ''` (preventing nested replies deeper than 1 level and orphaned replies).
7. **No Self-Assigned Roles or Moderation Bypass**: Non-admins can only create comments with `authorRole == 'member'`, `status == 'published'`, `edited == false`. Only admins can set `authorRole == 'admin'` or change `status` (`published`, `pending`, `hidden`).
8. **Terminal State Locking**: Once a comment is `hidden` by an admin, non-admin owners can no longer update it.
9. **Immutable Ownership & Server Timestamps**: `userId`, `displayName`, `photoURL`, `pagePath`, `parentId`, `authorRole`, and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create/update) MUST strictly equal `request.time`.
10. **Deterministic Reaction Keys & Referential Integrity**: Every `/reactions/{reactionId}` document MUST have `reactionId == commentId + '_' + request.auth.uid`, `type == 'like'`, and reference an existing `published` comment via `get()`.
11. **Path ID & Payload Boundary Guards**: All single-document operations validate `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), strict key allowlists (`hasAll` + `hasOnly`), and explicit `.size()` bounds on every string. Static validators perform zero DB reads.

## 2. Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **Unverified Email Spoof**: Admin email in token with `email_verified: false` attempting to moderate a comment.
2. **Non-Google Sign-In Provider**: Verified email account authenticated via `password` or another non-`google.com` provider attempting any write.
3. **Identity Spoofing on Comment Create**: Authenticated user `uidA` creating a comment with `userId: "uidB"`, or spoofing `displayName` / untrusted `photoURL`.
4. **Self-Assigned Admin Role**: Regular user creating a comment with `authorRole: "admin"`.
5. **Shadow Field Injection**: Regular user creating a comment with extra field `isVerified: true`.
6. **Client Timestamp Forgery**: Creating a comment with a backdated `createdAt` not equal to `request.time`.
7. **Nested Reply (Level 2)**: Creating a reply whose `parentId` points to another reply (`parent.parentId != ''`).
8. **Orphaned Reply**: Creating a reply whose `parentId` does not exist in `/comments`.
9. **Content Resource Poisoning**: Creating a comment with `content` exceeding 1,500 characters or empty string (`< 2` chars).
10. **Unauthorized Status Escalation / Terminal State Edit**: Regular user updating `status` to `"hidden"` or editing a comment whose existing `status == "hidden"`.
11. **PII / Profile Cross-Read**: Authenticated user `uidA` reading `/users/uidB`.
12. **Duplicate / Spoofed Reaction Key**: User `uidA` creating `/reactions/arbitrary_id` not matching `{commentId}_{uidA}`, liking a non-existent/hidden comment, or updating an existing reaction.
13. **Unfiltered Scraping of Hidden Comments**: Unauthenticated user listing `/comments` without `where('status', '==', 'published')`.
14. **Rate-Limit Bypass**: Creating a comment without an atomic `/rateLimits/{uid}` batch write, posting a second comment within 15 seconds, or deleting `/rateLimits/{uid}`.
