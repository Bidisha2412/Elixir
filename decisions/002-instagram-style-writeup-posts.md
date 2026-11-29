# 002 — Instagram-Style Write-Up Posts & Feed

## Context
Users needed to publish their write-ups as social posts similar to Instagram—with cover photography or stylized typography cards, author handles, likes, comments, bookmarks, and profile galleries—while keeping EliXR's literary aesthetic intact.

## What Was Implemented
1. **Write-Up Post Data Model & Endpoints (`src/types.ts`, `server/store.ts`, `server.ts`)**:
   - Added `WriteUpPost` and `WriteUpComment` types supporting optional cover photography (`image`), selectable paper card themes (`warm`, `sepia`, `nocturne`, `sage`, `blush`), category tags, hashtags, likes, bookmarks, and nested comments.
   - Added `/api/posts`, `/api/posts/:id/like`, `/api/posts/:id/bookmark`, `/api/posts/:id/comments`, and `DELETE /api/posts/:id`.

2. **Post Card & Composer (`src/components/WriteUpPostCard.tsx`, `src/components/CreateWriteUpModal.tsx`)**:
   - Built an Instagram-inspired card layout featuring the author avatar, `@username`, timestamp, either an uploaded photo frame or a styled editorial paper card, expandable prose, `#tags`, and an interactive action bar (Like, Comment drawer, Bookmark, Share, Focus Reel view).
   - Built a modal composer supporting cover image upload (resized via `<canvas>` to 960px JPEG), live paper card theme preview, category selection, and tags.

3. **Cross-App Integration (`EditorialHome.tsx`, `CuratedDiscovery.tsx`, `AuthorFolio.tsx`, `AppShell.tsx`)**:
   - Added a **New Post** trigger in the header and across Home, Discover, and Folio.
   - Added the **Write-Up Posts Feed** to Home and Discover, and a **Write-Up Gallery** tab on each user's Author Folio.
