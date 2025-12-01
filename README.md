# ECG Billing System - Professional React App

A scalable, role-based electricity billing system for Ghana. Refactored for production with component modularization, custom hooks, Zustand state management, error boundaries, and comprehensive backend integration guide.

## Features

✅ **Multi-role system** (Field Collector, Municipal Office, Regional, HQ)
✅ **Meter reading capture** with camera photo upload (mobile-optimized)
✅ **Automatic bill calculation** with validation
✅ **Mobile money payments** (MTN, Vodafone) + cash
✅ **Reports & analytics** (revenue, collection rate by town, top customers)
✅ **Data persistence** with localStorage (survives refresh)
✅ **Error boundaries** for graceful error handling
✅ **Responsive design** (mobile, tablet, desktop)
✅ **Zustand state management** with devtools support
✅ **Backend-ready** with API integration guide

## Tech Stack

- **React 18.2** - UI framework
- **Vite 5** - Build tool (fast HMR)
- **Zustand** - State management
- **Lucide React** - Icons
- **Plain CSS** - No build overhead

## Project Structure

```
src/
├── components/           # Presentational components
│   ├── Sidebar.jsx
│   ├── Dashboard.jsx
│   ├── CaptureReading.jsx
│   ├── ReadingsList.jsx
│   ├── Reports.jsx
│   ├── CameraModal.jsx
│   ├── PaymentModal.jsx
│   ├── ErrorBoundary.jsx
│   └── ...
├── hooks/                # Custom React hooks
│   ├── useCamera.js      # Camera capture logic
│   ├── useBilling.js     # Billing calculations
│   └── usePayments.js    # Payment processing
├── store/                # Zustand state
│   └── useAppStore.js    # Global app state
├── App.jsx               # App composition
├── main.jsx              # Entry point
├── styles.css            # Global styles
└── types.d.ts            # TypeScript hints (future migration)
```

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
cd "C:/Users/Admin/Desktop/GHANA B-D/ECG APP"
npm install
npm run dev
```

The app will be available at `http://127.0.0.1:5175/` (port may vary if 5175 is in use).

## Usage

1. **Select a role** in the sidebar dropdown (Field Collector, Municipal Office, etc.)
2. **Dashboard** — view key metrics (total readings, paid bills, revenue)
3. **Capture Reading** — snap meter photo, enter customer data, upload
4. **All Readings** — view readings, calculate bills, process payments
5. **Reports** — view analytics by town, top customers, daily revenue (export as CSV)

### Camera Usage

- Click **Capture Meter Photo** or **Capture Customer Photo**
- Browser will request camera permission (allow for mobile)
- Snap the photo, it will be stored as base64 in the reading
- Camera works on `localhost` and `https://` URLs

### Payment Flow

1. Click **Pay** button on a pending bill
2. Select payment method (Cash, MTN Mobile Money, Vodafone Cash)
3. For mobile money, enter phone number (e.g., 024 123 4567)
4. Click **Complete Payment**
5. Payment updates bill status to **PAID** and shows confirmation

## Scripts

```bash
npm run dev           # Start dev server (Vite)
npm run build         # Build for production
npm run preview       # Preview production build locally
```

## Architecture

### Components

- **Presentational** (Sidebar, Dashboard, CaptureReading, ReadingsList, Reports, Modals)
- **Container** (App.jsx with state orchestration)
- **Error Boundary** (catches and displays errors gracefully)

### State Management (Zustand)

Global store (`useAppStore`) manages:
- User role, sidebar state, active tab
- Readings array, actions (add, update, replace)
- Persisted to localStorage automatically

### Hooks

- **useCamera** — Camera lifecycle, photo capture, cleanup
- **useBilling** — Bill calculations with validation
- **usePayments** — Simulated payment processing (mock)

### Validation

- Form validation in `CaptureReading` with error display
- Billing validation (readings must be ascending)
- Payment validation (method + phone required for mobile money)

## Testing

### Unit Tests (Recommended)

Test the billing and payment logic:

```bash
npm install --save-dev vitest @testing-library/react
```

Then create `src/hooks/useBilling.test.js`:

```javascript
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useBilling } from './useBilling';

describe('useBilling', () => {
  it('calculates bill correctly', () => {
    const { result } = renderHook(() => useBilling(0.5));
    const { units, amount } = result.current.calculateBill(100, 150);
    expect(units).toBe(50);
    expect(amount).toBe(25);
  });

  it('throws error for invalid readings', () => {
    const { result } = renderHook(() => useBilling());
    expect(() => result.current.calculateBill(150, 100)).toThrow();
  });
});
```

### Integration Testing

Test the full flow:
1. Capture a reading
2. Calculate bill
3. Process payment
4. Verify UI updates

## Backend Integration

See **`BACKEND_INTEGRATION.md`** for:
- Database schema (PostgreSQL/MySQL)
- REST API endpoints with examples
- Security best practices
- Payment gateway integration
- Deployment recommendations

### Quick Backend Setup (Node.js)

```bash
git clone <backend-repo>
cd backend
npm install
cp .env.example .env
npm run dev  # Starts on http://localhost:3000
```

Then update frontend `.env`:
```
REACT_APP_API_URL=http://localhost:3000/api
```

## Performance Optimizations

- **Code splitting** — Vite lazy loads components automatically
- **Memoization** — `useBilling` uses `useCallback` to prevent re-renders
- **State locality** — Component state for UI (modals), global for data
- **Responsive CSS** — Mobile-first media queries

## Security Considerations

⚠️ **Before Production:**

1. **Enable HTTPS** — Camera API requires secure context
2. **Validate server-side** — Never trust client inputs
3. **Never store PAN data** — Use payment gateway SDKs
4. **Implement authentication** — JWT or session tokens
5. **Rate limiting** — Prevent brute force, spam
6. **Photo encryption** — Store in cloud (S3/GCS), not DB
7. **Audit logging** — Track all sensitive actions

See `BACKEND_INTEGRATION.md` for detailed security guidelines.

## Known Limitations

- **Simulated payments** — `usePayments` hook mocks payment flow (no real integration)
- **No authentication** — Add auth service (Firebase, Auth0, custom JWT)
- **Base64 photos** — Store to cloud in production (not in DB)
- **In-memory state** — Data cleared on refresh (use localStorage or backend)
- **No offline mode** — Requires internet for all operations

## Future Enhancements

- [ ] TypeScript migration (`.ts` / `.tsx`)
- [ ] Unit tests with Vitest
- [ ] Integration with real payment gateways (Paystack, Flutterwave)
- [ ] SMS/email notifications
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Progressive Web App (PWA) features
- [ ] Advanced analytics (charts, export to PDF/Excel)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 5174/5175 in use | Change `vite` script in `package.json` to use `--port 5176` |
| Camera not working | Check browser permissions, ensure HTTPS or localhost |
| State not persisting | Verify localStorage is enabled in browser |
| Build fails | Run `npm install` and clear `node_modules` cache |

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Commit changes: `git commit -m "Add my feature"`
3. Push and create PR: `git push origin feature/my-feature`

## License

MIT

## Contact & Support

For questions or issues, reach out to the ECG Billing System team.

---

**Last Updated:** November 24, 2025
**Version:** 0.2.0 (Refactored & Production-Ready)
#   E C G - - b i l l i n g - A p p - G H A N A  
 #   E C G - - b i l l i n g - A p p - G H A N A  
 