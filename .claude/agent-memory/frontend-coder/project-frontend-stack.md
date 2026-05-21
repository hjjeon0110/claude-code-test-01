---
name: project-frontend-stack
description: Frontend stack and conventions for Wiseaccess IM project
metadata:
  type: project
---

Vite 5 + React 18 + React Router v6 app at `frontend/` inside the Java/Spring Boot monorepo root.

**Stack:**
- Vite 5.1.4, React 18.2, react-router-dom 6.22
- CSS Modules (`*.module.css`) for all component styles; `global.css` for CSS variables and reset only
- Font Awesome 6.5.0 Free (CDN, `<i className="fa-solid fa-...">`)
- Noto Sans KR (Google Fonts CDN), base font-size 13px
- No external chart libraries — CSS flex/grid for data visualization

**Design tokens** defined in `src/styles/global.css` as CSS variables (`--orange: #f7941d`, etc.)

**Layout:** `AppLayout` manages sidebar collapsed state; passes it to `Sidebar`. Content area = `<Outlet>` wrapped by `Topbar` + scrollable div.

**Sidebar:** independent toggle per menu (Set-based openMenus), useLocation for active path highlighting, collapse to 60px icon-only mode.

**Dev server:** port 3000, proxies `/api` → `http://localhost:8080`

**Why:** Project requires IM (Identity Management) admin dashboard with extensive sidebar nav and multiple data views.

**How to apply:** When adding new pages, follow the `pages/FeatureName/index.jsx` + `FeatureName.module.css` pattern. Add path meta to `AppLayout.jsx`'s `PAGE_META` map. Register routes in `App.jsx`.
