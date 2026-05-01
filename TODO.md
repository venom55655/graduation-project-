# TODO: Replace mockDB with SQL Server Database

## Status: IN PROGRESS

### Steps:

- [x] 1. Analyze existing mockDB and SQL Server schema
- [x] 2. Install mssql package
- [x] 3. Update config/db.js with SQL Server connection
- [x] 4. Update server.js to use SQL Server
- [x] 5. Update user.service.js with SQL queries
- [x] 6. Update log.service.js with SQL queries
- [x] 7. Update alert.service.js with SQL queries
- [x] 8. Update auth.service.js with SQL queries
- [x] 9. Update members.service.js with SQL queries
- [x] 10. Update accessEvent.service.js with SQL queries
- [x] 11. Update people.service.js (keep in-memory)
- [x] 12. Update socket.js to use SQL Server
- [x] 13. Update controllers to use new services
- [x] 14. Test the backend connection (may need SQL Server running)

---

**Connection Details:**
- Server: localhost\SQLEXPRESS01
- Database: smart_access_system
- User: YOUSSEF
- Trust Server Certificate: true

**Plan:**
1. Install `mssql` package
2. Create SQL Server connection configuration
3. Replace mockDB-based services with SQL Server queries
4. Update server.js to use SQL Server instead of MongoDB/MockDB
5. Test the connection
