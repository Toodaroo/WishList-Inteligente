# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Current App

- **Wishlist Inteligente** (`artifacts/wishlist-inteligente`) is a standalone web wishlist app served at `/`.
- The app uses plain HTML, CSS, and JavaScript in `index.html`, `style.css`, and modular JavaScript files.
- Wishlist data now uses Firebase Authentication and Firestore instead of LocalStorage.
- Firebase config is read from Vite environment variables: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`.
- Firestore user item path: `users/{userId}/items/{itemId}`.
- Security rules are included in `artifacts/wishlist-inteligente/firestore.rules` and must be applied in the Firebase project.
- Core features: email/password signup and login, logout, add products with price/priority/category/link, responsive product cards, mark as purchased, remove items, financial summary, filter by priority, sort by price/priority/recent, and clear all.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend app**: Vite static web app with HTML5, CSS3, vanilla JavaScript, Firebase Auth, and Firestore

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/wishlist-inteligente run dev` — run the Wishlist Inteligente web app locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
