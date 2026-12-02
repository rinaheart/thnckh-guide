# Security Specification — Discussion & Feedback (Firestore)

## 1. Data Invariants
1. **Verified Google Identity Only**: Every write operation (`create`, `update`, `delete`) requires `request.auth != null && request.auth.token.email_verified == true`. Anonymous users are blocked.
2. **Zero Email Exposure / PII Isolation**: Email addresses are never stored in `comments`, `reactions`, or `users`. Private profiles in `/users/{userId}` are readable and writable only by the owner (`request.auth.uid == userId`) or an admin.
3. **Strict Public Visibility Gate**: Unauthenticated visitors can only `get` or `list` comments where `resource.data.status == 'published'`. `pending` and `hidden` comments are invisible to non-admins (except a comment's own author via `resource.data.userId == request.auth.uid`).
4. **1-Level Reply Referential Integrity**: If `parentId != ''` on comment creation, the parent document `/comments/{parentId}` MUST exist, have `status == 'published'`, and have `parentId == ''` (preventing nested replies deeper than 1 level and orphaned replies).
5. **No Self-Assigned Roles or Moderation Bypass**: Non-admins can only create comments with `authorRole == 'member'`, `status == 'published'`, `edited == false`. Only admins can set `authorRole == 'admin'` or change `status` (`published`, `pending`, `hidden`).
6. **Terminal State Locking**: Once a comment is `hidden` by an admin, non-admin owners can no longer update it.
7. **Immutable Ownership & Server Timestamps**: `userId`, `pagePath`, `parentId`, `authorRole`, and `createdAt` cannot be modified after creation. `createdAt` (on create) and `updatedAt` (on create/update) MUST strictly equal `request.time`.
8. **Deterministic Reaction Keys & Referential Integrity**: Every `/reactions/{reactionId}` document MUST have `reactionId == commentId + '_' + request.auth.uid`, `type == 'like'`, and reference an existing `published` comment via `get()`.
9. **Path ID & Payload Boundary Guards**: All single-document operations validate `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), strict key allowlists (`hasAll` + `hasOnly`), and explicit `.size()` bounds on every string.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **Unverified Email Spoof**: Admin email in token with `email_verified: false` attempting to moderate a comment.
2. **Identity Spoofing on Comment Create**: Authenticated user `uidA` creating a comment with `userId: "uidB"`.
3. **Self-Assigned Admin Role**: Regular user creating a comment with `authorRole: "admin"`.
4. **Shadow Field Injection**: Regular user creating a comment with extra field `isVerified: true`.
5. **Client Timestamp Forgery**: Creating a comment with a backdated `createdAt` not equal to `request.time`.
6. **Nested Reply (Level 2)**: Creating a reply whose `parentId` points to another reply (`parent.parentId != ''`).
7. **Orphaned Reply**: Creating a reply whose `parentId` does not exist in `/comments`.
8. **Content Resource Poisoning**: Creating a comment with `content` exceeding 1,500 characters or empty string (`< 2` chars).
9. **Unauthorized Status Escalation / Terminal State Edit**: Regular user updating `status` to `"hidden"` or editing a comment whose existing `status == "hidden"`.
10. **PII / Profile Cross-Read**: Authenticated user `uidA` reading `/users/uidB`.
11. **Duplicate / Spoofed Reaction Key**: User `uidA` creating `/reactions/arbitrary_id` not matching `{commentId}_{uidA}`, or liking a non-existent comment.
12. **Unfiltered Scraping of Hidden Comments**: Unauthenticated user listing `/comments` without `where('status', '==', 'published')`.
