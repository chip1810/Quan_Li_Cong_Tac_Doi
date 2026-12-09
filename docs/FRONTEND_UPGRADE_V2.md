# Frontend Upgrade V2

## Audit summary

The application is a React/Vite client with a same-origin REST API and cookie-based authentication. Its existing resource schema, access policy and backend API contracts are retained. No database migrations or API contract changes are part of this upgrade.

## Delivery tracker

| Phase                                  | Status      | Delivered / note                                                                                                                      |
| -------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| FE-01 Audit source code                | Completed   | Reviewed frontend, API client, authentication, authorization, PWA and API routes.                                                     |
| FE-02 Dependencies & design system     | Completed   | Added Lucide, Motion and Sonner; established shared theme tokens.                                                                     |
| FE-03 App shell & responsive layout    | Completed   | Existing role-aware navigation, drawer, bottom navigation, filters and mobile table layout retained; theme switcher added.            |
| FE-04 Shared feedback components       | Completed   | Reusable modal and confirmation dialog; Sonner toast host; browser confirmation prompts removed.                                      |
| FE-05 Authentication UI                | In Progress | Login transition and password visibility state added; existing secure cookie flow retained.                                           |
| FE-06 Dashboard & charts               | In Progress | Real-data statistics and progress visualization retained. Recharts is blocked because no time-series/dashboard-chart endpoint exists. |
| FE-07 Tables & forms                   | In Progress | Existing server-backed search, pagination, responsive card tables, validation and imports retained.                                   |
| FE-08 Business modules                 | In Progress | Shared page shell applies to all configured modules, preserving role scope.                                                           |
| FE-09 Task & calendar                  | Blocked     | Task lifecycle is supported. Calendar and drag/drop need a dedicated API/data contract; no mock data was added.                       |
| FE-10 Files & notifications            | Completed   | Existing protected upload/download, notifications and confirmation flow retained.                                                     |
| FE-11 Theme, animation & accessibility | Completed   | Light/dark preference persistence, icon labels, reduced-motion and small Motion transitions added.                                    |
| FE-12 Performance, PWA & errors        | In Progress | Existing PWA excludes API caching and supplies offline state. Route splitting needs a route-based architecture migration.             |
| FE-13 Testing & responsive fixes       | In Progress | Production build verification required after source changes. End-to-end browser tests are not yet configured.                         |
| FE-14 Final review & documentation     | In Progress | This document records implemented scope and explicit backend blockers.                                                                |

## New runtime dependencies

- `lucide-react` — accessible, consistent SVG icons.
- `motion` — restrained UI transition support.
- `sonner` — non-blocking toast notifications.

## Intentional exclusions

- TanStack Query, TanStack Table, React Hook Form/Zod and Recharts were not introduced because the current app has a compact schema-driven data layer and no API contracts requiring those libraries. Adding them without using their facilities would increase bundle size without benefit.
- No calendar, offline mutation queue, optimistic drag-and-drop or synthetic dashboard history was created: the API does not expose safe semantics for these features.
- Theme preference stores only the visual mode in `localStorage`; authentication and student data are never stored there.
