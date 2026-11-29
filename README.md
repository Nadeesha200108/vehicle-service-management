# Vehicle Service Management System

A standalone educational backend for a vehicle workshop, using Node.js 22+ (24 LTS also suitable), Express 5, MySQL 8.0.16+ and Postman. The sample database uses three InnoDB tables: vehicles, service_bays, service_bookings. No frontend or authentication is included; bind to localhost and use fictional data only.

## Windows setup

1. Extract this ZIP and open the folder containing `package.json` in VS Code. Check `node -v` (22 or newer) and `npm -v`.
2. In MySQL Workbench, connect as an administrator and run `database/vehicle_service_full.sql` **once on a new empty database**. Alternatively run `schema.sql`, then `sample_data.sql`, not both approaches. Existing sample IDs can cause duplicate-key errors. Do not drop an existing database just to resolve an error.
3. Open `database/create_app_user.sql`. Replace the password placeholder with a unique strong password and execute as root. If the account exists, use its current password (or `ALTER USER` deliberately). The account only needs SELECT, INSERT, UPDATE and DELETE on this database.
4. In PowerShell, run `npm install`, then `Copy-Item .env.example .env` (only if `.env` does not already exist). Edit `.env` with the actual password. Do not share the password. Use `npm.cmd` instead of `npm` if PowerShell blocks npm.ps1.
5. Run `npm start`. Open `http://127.0.0.1:3000/api/health`. Expected: `{"status":"ok","database":"connected"}`. If the port is occupied, change PORT in .env and base_url in Postman. If using watch mode, use `npm run dev` on Node 22+.
6. Import `docs/Vehicle_Service.postman_collection.json` in Postman and run the collection in order. It creates unique vehicles and bays and retains cancelled booking history. Take your own screenshots of actual results. The collection expects local service-centre dates and the same MySQL local clock.
7. `npm test` runs validation unit tests. With the API server running, `npm run test:api` sends concurrent requests for the same bay and the same vehicle; each pair should return 201 and 409. For a different port, set `$env:API_URL="http://127.0.0.1:3001/api"` first.

## Design notes

- Booking intervals are half-open: `[start_time, end_time)`. Adjacent appointments are allowed. A scheduled appointment cannot overlap another scheduled appointment for either the same vehicle or bay.
- Booking creation, rescheduling, cancellation and completion use transactions and resource row locks (vehicle first, then bay) under READ COMMITTED. All booking writers must follow the same locking protocol; direct SQL inserts bypass it. Foreign keys restrict deletion of records with service history.
- Booking cancellation is a soft delete; completion is only allowed after the end time. Changing vehicle or bay requires cancelling and rebooking. A maintenance bay cannot accept a new booking, and a bay with scheduled bookings cannot be changed to maintenance.
- Estimated cost is calculated using the current hourly rate, not a historical invoice. Timestamps are local wall-clock values without timezone conversion. No payment, authentication or production deployment support.
- The schema has a branch attribute for a proposed distributed architecture. A real distributed deployment is not implemented. For theory, consider horizontal fragmentation of bays by branch and derived fragmentation of bookings; global vehicle scheduling would require coordinated ownership or cross-branch locking. Temporal interval queries model service appointments, not full system-versioned history.
- `database/test_queries.sql` contains JOIN, availability, fragmentation and rollback examples. Use your own explanations and demonstrate your implementation, as required by the individual assignment.

## Verification

JavaScript syntax and six validation unit tests were checked locally. A live MySQL server was not available in the build environment; API, database integration and concurrent HTTP tests remain to be run on your machine. Expected HTTP status assertions in Postman are not actual test results.
