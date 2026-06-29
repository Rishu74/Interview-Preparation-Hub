# Admin Panel Testing Guide

## Test Credentials Created

### Admin User
- **Email:** `admin@test.com`
- **Password:** `Admin123!`
- **Role:** `admin`
- **Features:** Full access to all admin panel features

### Regular User  
- **Email:** `user@test.com`
- **Password:** `Admin123!`
- **Role:** `user`
- **Features:** Limited access - no admin panel visibility

---

## Test Scenario 1: Admin Panel Access (Admin User)

### Step 1: Login as Admin
1. Open http://localhost:5174/
2. Login with admin credentials:
   - Email: `admin@test.com`
   - Password: `Admin123!`
3. **Expected:** Redirected to `/dashboard`

### Step 2: Verify Admin Navigation
1. Look at the Navbar
2. **Expected:** 
   - "🛡️ Admin Panel" link should be visible
   - "Admin" badge should appear next to user email
   - All user info displays correctly

### Step 3: Access Admin Dashboard
1. Click "🛡️ Admin Panel" link in navbar
2. Navigate to http://localhost:5174/admin
3. **Expected:**
   - Page loads without errors
   - 4 stat cards visible: Users, MCQ Tests, Resume Analyses, Interview Sessions
   - Stats show numbers (may be 0 if no data)
   - Category-wise Performance section visible
   - All buttons are clickable

### Step 4: Test Admin Dashboard Stats Cards (Clickable)
1. Click on each stat card:
   - "👥 Total Users" → Should navigate to `/admin/users`
   - "📝 MCQ Tests" → Should navigate to `/admin/results`
   - "📄 Resume Analyses" → Should navigate to `/admin/resumes`
   - "🎤 Interview Sessions" → Should navigate to `/admin/interviews`
2. **Expected:** Smooth navigation with no console errors

### Step 5: Test Admin Users Page
1. Navigate to `/admin/users`
2. **Expected:**
   - Table displays with columns: Name, Email, Role, MCQ Attempts, Interviews, Resume Analyses, Joined Date
   - Search bar functional (search by name or email)
   - "👤 User" and "👑 Admin" role badges visible
   - Pagination controls at bottom
   - Back button to return to dashboard

### Step 6: Test Admin Results Page
1. Navigate to `/admin/results`
2. **Expected:**
   - Table displays with columns: User Name, Email, Category, Score, Percentage, Questions, Date
   - Category filter dropdown (JavaScript, React, Node.js, Database, DSA, General)
   - Search bar functional
   - Percentage badges with color coding:
     - Green: 80%+ (Excellent)
     - Blue: 60-79% (Good)
     - Yellow: 40-59% (Average)
     - Red: <40% (Poor)
   - Pagination controls

### Step 7: Test Admin Resumes Page
1. Navigate to `/admin/resumes`
2. **Expected:**
   - Table displays with columns: User Name, Email, File Name, File Size, Score, Strengths, Weaknesses, Missing Skills, Date
   - File size properly formatted (Bytes/KB/MB)
   - Score badges with color coding
   - Stat badges showing counts for strengths/weaknesses/missing skills
   - Search and pagination functional

### Step 8: Test Admin Interviews Page
1. Navigate to `/admin/interviews`
2. **Expected:**
   - Table displays with columns: User Name, Email, Category, Score, Status, Duration, Date
   - Category filter (Java, DBMS, OOP, Data Structures, MERN Stack)
   - Status filter (in-progress, completed)
   - Status badges: ✓ Completed (green), ⟳ In Progress (blue)
   - Duration formatting (e.g., "5m 30s")
   - Score badges with color coding
   - Pagination support

---

## Test Scenario 2: Access Control (Regular User)

### Step 1: Login as Regular User
1. Open http://localhost:5174/
2. Login with regular user credentials:
   - Email: `user@test.com`
   - Password: `Admin123!`
3. **Expected:** Redirected to `/dashboard`

### Step 2: Verify No Admin Links
1. Look at the Navbar
2. **Expected:**
   - "🛡️ Admin Panel" link should NOT be visible
   - "Admin" badge should NOT appear
   - Only logout button and user info visible

### Step 3: Try Direct URL Access
1. Try accessing `/admin` directly
2. Try accessing `/admin/users` directly
3. Try accessing `/admin/results` directly
4. **Expected (for each):** 
   - Route should be accessible (component renders)
   - BUT admin API calls should return 403 Forbidden error
   - Loading state appears, then error message displayed
   - User is not admin error shown

---

## Test Scenario 3: API Authentication & Authorization

### Backend Testing (Using curl or Postman)

#### Test 1: Admin Stats Endpoint - With Admin Token
```bash
# Get admin token
POST http://localhost:5000/api/auth/login
Body: {"email": "admin@test.com", "password": "Admin123!"}

# Use the token from response
GET http://localhost:5000/api/admin/stats
Header: Authorization: Bearer <token>

# Expected: 200 OK with stats data
```

#### Test 2: Admin Stats Endpoint - With Regular User Token
```bash
# Get regular user token
POST http://localhost:5000/api/auth/login
Body: {"email": "user@test.com", "password": "Admin123!"}

# Use the token from response
GET http://localhost:5000/api/admin/stats
Header: Authorization: Bearer <token>

# Expected: 403 Forbidden (Admin access required)
```

#### Test 3: Admin Stats Endpoint - No Token
```bash
GET http://localhost:5000/api/admin/stats

# Expected: 401 Unauthorized (Authentication required)
```

---

## Test Scenario 4: Responsive Design

### Mobile View (480px breakpoint)
1. Open developer tools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select Mobile device (e.g., iPhone 12)
4. Test each admin page:
   - `/admin` - Dashboard should stack vertically
   - `/admin/users` - Table should scroll horizontally with proper spacing
   - `/admin/results` - Columns should be readable
   - `/admin/resumes` - File size and badges should display correctly
   - `/admin/interviews` - Duration and status should be visible

### Tablet View (768px breakpoint)
1. Select tablet device (e.g., iPad)
2. Verify all pages display correctly with 2-column layouts
3. Check pagination and filters are accessible

### Desktop View (1024px+)
1. Full grid layouts should display
2. 4-column stats dashboard
3. All tables fully expanded

---

## Test Scenario 5: Error Handling

### Test 1: Network Error Simulation
1. Open DevTools Network tab
2. Set throttling to "Offline"
3. Try accessing admin pages
4. **Expected:** Error message displayed: "Failed to fetch data"

### Test 2: Invalid Token
1. Open browser console
2. Run: `localStorage.removeItem('token')`
3. Try accessing `/admin`
4. **Expected:** Redirected to login page

### Test 3: Expired Token
1. Wait for token to expire (set short expiry in testing)
2. Try accessing admin pages
3. **Expected:** 401 error or redirect to login

---

## Test Scenario 6: Pagination & Filtering

### Users Page - Pagination
1. Navigate to `/admin/users`
2. Scroll to pagination controls
3. Click "Next" button
4. **Expected:** New page of users loads, data changes
5. Click "Previous" button
6. **Expected:** Returns to previous page

### Results Page - Category Filter
1. Navigate to `/admin/results`
2. Click category dropdown
3. Select "JavaScript"
4. **Expected:** Table updates to show only JavaScript results
5. Try other categories
6. **Expected:** Each filters correctly

### Results Page - Search
1. Navigate to `/admin/results`
2. Type a user name in search box
3. **Expected:** Table filters in real-time
4. Clear search box
5. **Expected:** All results show again

### Interviews Page - Multiple Filters
1. Navigate to `/admin/interviews`
2. Set Category filter to "MERN Stack"
3. Set Status filter to "completed"
4. **Expected:** Only completed MERN Stack interviews show
5. Change filters
6. **Expected:** Results update accordingly

---

## Test Scenario 7: Performance & Console Checks

### Browser Console
1. Open DevTools (F12)
2. Go to Console tab
3. Login as admin and navigate all pages
4. **Expected:**
   - No red error messages
   - No undefined variable warnings
   - JWT token should be present in localStorage
   - API calls visible in Network tab (200 OK for admin)

### Network Tab
1. Open DevTools Network tab
2. Navigate through admin pages
3. **Expected:**
   - Admin API calls should be to `/api/admin/*` routes
   - All responses should be 200 OK or 403 (for unauthorized)
   - Response headers should include JWT validation
   - Request headers should include Bearer token

### Performance
1. Open DevTools Performance tab
2. Record while navigating admin pages
3. **Expected:**
   - Page loads in <2 seconds
   - No janky animations
   - Smooth transitions between pages

---

## Common Issues & Troubleshooting

| Issue | Solution |
|-------|----------|
| Admin link not visible in navbar | Check localStorage has userData with role field set |
| 403 error on admin pages | Verify user role is "admin" in MongoDB |
| API returns 404 | Check adminRoutes.js is imported in server.js |
| Tables show no data | Expected if no MCQ/Resume/Interview data exists yet |
| Search not working | Check search implementation in component state |
| Pagination broken | Verify limit and page query params in API calls |
| Styling looks off | Clear browser cache and restart dev server |
| Token not recognized | Check JWT_SECRET in .env matches authController |

---

## Sign-Off Checklist

- [ ] Admin user can login successfully
- [ ] Admin navbar shows "🛡️ Admin Panel" link and badge
- [ ] Admin dashboard loads with 4 stat cards
- [ ] All admin pages accessible (/admin/users, /admin/results, etc.)
- [ ] Regular user cannot see admin panel link
- [ ] API returns 403 for non-admin users
- [ ] Pagination works on all table pages
- [ ] Filtering works (category, status, search)
- [ ] Mobile view is responsive
- [ ] No console errors
- [ ] All API calls authenticated with JWT
- [ ] Loading and error states display correctly

---

## Next Steps After Testing

1. **Load Test Data:** Run MCQ tests, submit resumes, conduct interviews as regular user
2. **Verify Stats Update:** Login as admin and check if stats increase
3. **Test Data Display:** Verify all user activity appears in admin tables
4. **Performance Testing:** Test with larger datasets (100+ users, 1000+ MCQ results)
5. **Production Build:** Run `npm run build` and test built version
6. **Deployment:** Deploy to production environment

---

## Support & Debugging

**Enable Debug Logging:**
1. Edit `client/src/services/adminAPI.js`
2. Uncomment console.log statements
3. Monitor Network tab for API requests

**Check Backend Logs:**
1. Watch server terminal for API access logs
2. Look for authentication/authorization errors
3. Verify MongoDB aggregation queries execute correctly

**Database Inspection:**
1. Use MongoDB Compass or CLI
2. Query Users collection to verify role field
3. Check Result, InterviewSession collections have required data
