# Smart Secure Campus - Backend/Frontend Integration TODO

## Current Task: Link Backend with Frontend for Face Recognition Access Control Dashboard

### Steps:
- [x] 1. Fix backend syntax error in accessEvent.service.js (malformed quotes) - no error on startup
- [x] 2. Test backend startup: cd smart-access-backend && npm install && npm run dev - SUCCESS on port 3000
- [ ] 3. Create/update .env files (backend PORT=5000, MONGODB_URI if needed)
- [ ] 4. Update frontend src/lib/api.ts: baseURL='http://localhost:5000/api'
- [ ] 5. Fix SocketProvider: direct io('http://localhost:5000')
- [ ] 6. Integrate auth: backend JWT login, update src/lib/auth.ts & login/page.tsx
- [ ] 7. Remove mock API routes (/app/api/alerts etc.), hooks now hit backend directly
- [ ] 8. Add auth guard to dashboard/layout.tsx
- [ ] 9. Update backend TODO.md, seed DB
- [ ] 10. Test full: backend+AI worker+frontend, live data/real-time
- [ ] 11. Polish types, error handling

**Backend Port Assumption: 5000 (confirm .env)** 
**Frontend Port: 3000**
