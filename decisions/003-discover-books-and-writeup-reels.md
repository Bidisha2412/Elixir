# 003 — Discover: Web Book Fetching with Gemini & Pop-Out Write-Up Reels

## Context
Two gaps existed in the Discover section:
1. It could not fetch real books from the web—previously all Discover content was static hardcoded arrays, and the configured `gemini-2.5-flash` model returned `404 NOT_FOUND` for new API keys while external Open Library / Google Books calls could time out or rate-limit.
2. Instead of video Reels popping out in Discover, the user wanted **suggested write-ups** to appear in a Reels-like pop-out stream.

## What Was Implemented
1. **Resilient Gemini Model Chain & Book Discovery (`server/gemini.ts`, `GET /api/discover/books`)**:
   - Updated the Gemini helper to automatically skip deprecated `2.x` model names and route through active models (`gemini-3.5-flash-lite`, `gemini-3.8-flash`), fixing both Discover and the existing Literary Mentor endpoints.
   - Implemented a multi-layered book discovery pipeline:
     1. Attempts a fast 2.5s fetch from Open Library (`openlibrary.org/search.json`) for live web cover art and metadata, enriching results with Gemini literary synopses and personalized `"whyItFits"` notes based on the reader's `preferences` and `hobbies`.
     2. When Open Library is unreachable or empty, uses Gemini (`askJson`) as the **Gemini Literary Index** to return 6 real, verifiable published books matching the user's query, preferences, and hobbies, complete with Open Library search links.
     3. Falls back cleanly to curated literary works (`INITIAL_DISCOVER_BOOKS`) if offline or API quota is exhausted.
   - Added **Save Book** directly from Discover cards into the user's `readingList` (visible in their Author Folio's Reading Shelf).

2. **Pop-Out Write-Up Reels (`src/components/WriteUpReelModal.tsx`, `POST /api/discover/writeups`, `src/components/CuratedDiscovery.tsx`)**:
   - Replaced static discovery with a **Suggested Write-Up Stream** of tall vertical Reels-style cards combining community write-up posts and Gemini-generated write-up suggestions tailored to the user's `preferences` and `hobbies`.
   - Clicking any card pops open `WriteUpReelModal`: a full-focus, vertically navigable stream (Up/Down arrow buttons, keyboard `ArrowUp`/`ArrowDown`/`Escape`, Like, Comment, Bookmark, Audio Recitation, and **Write Response** to launch a new Studio draft inspired by that write-up).
