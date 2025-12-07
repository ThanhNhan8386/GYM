# Implementation Plan - Hệ Thống Điểm Danh QR Code

## Phase 1: Database & Backend Core (Tasks 1-3)

- [-] 1. Setup database schema and core models


  - Create `diem_danh` table with proper indexes
  - Create `qr_sessions` table for security tracking
  - Create `attendance_summary` view for statistics
  - Add foreign key constraints and validation
  - _Requirements: 1.1, 2.1, 7.1_

- [ ] 1.1 Create attendance model and basic CRUD operations
  - Write DiemDanhModel with create, read, update, delete methods
  - Implement getByStudent, getByDateRange, getCurrentInGym methods
  - Add validation for check-in/check-out logic
  - _Requirements: 2.4, 2.5, 2.6_

- [ ] 1.2 Create QR session model for security tracking
  - Write QRSessionModel for managing QR code lifecycle
  - Implement session creation, validation, and cleanup
  - Add expiration and usage tracking
  - _Requirements: 1.2, 7.1_

- [ ] 2. Implement QR code generation and validation backend
  - Create QR generation service with crypto signatures
  - Implement QR validation with expiration checks
  - Add security measures against replay attacks
  - Create API endpoints for QR generation and validation
  - _Requirements: 1.1, 1.2, 7.1, 7.2_

- [ ] 2.1 Create attendance controller with check-in/check-out logic
  - Write AttendanceController with scan processing
  - Implement package validation before allowing entry
  - Add duplicate check-in prevention logic
  - Handle check-out without prior check-in scenarios
  - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 7.1, 7.2, 7.3_

- [ ] 2.2 Add package validation service
  - Create service to verify active packages
  - Check package expiry dates and session limits
  - Implement access control for expired/suspended accounts
  - Log all validation attempts and results
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 3. Create API routes and middleware
  - Setup attendance routes with authentication
  - Add rate limiting for QR generation
  - Implement admin-only routes for management
  - Create error handling middleware
  - _Requirements: 2.1, 5.1, 5.2, 5.3_

## Phase 2: Frontend QR Components (Tasks 4-6)

- [ ] 4. Create QR code generator component for students
  - Build QRCodeGenerator component with auto-refresh
  - Display student info and package status
  - Show QR expiration countdown timer
  - Handle package warnings and notifications
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 4.1 Add student package status display
  - Show current package name and expiry date
  - Display remaining sessions if applicable
  - Add warning messages for near-expiry packages
  - Style with appropriate colors and icons
  - _Requirements: 1.3, 1.4, 1.5, 6.4_

- [ ] 4.2 Implement QR refresh mechanism
  - Auto-refresh QR code every 60 seconds
  - Show countdown timer for next refresh
  - Handle network errors gracefully
  - Add manual refresh button
  - _Requirements: 1.2_

- [ ] 5. Build QR scanner component for admin
  - Integrate html5-qrcode library for camera access
  - Create scanner interface with camera preview
  - Handle QR decode and validation
  - Display scan results and error messages
  - _Requirements: 2.1, 2.2, 2.7_

- [ ] 5.1 Add camera permission handling
  - Request camera permissions properly
  - Handle permission denied scenarios
  - Provide fallback for manual entry
  - Show helpful error messages
  - _Requirements: 2.1_

- [ ] 5.2 Implement scan result processing
  - Process successful scans with student info
  - Handle validation errors and display messages
  - Show check-in/check-out confirmation
  - Add sound/vibration feedback
  - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [ ] 6. Create student attendance history page
  - Build AttendanceHistory component
  - Display check-in/check-out records in timeline
  - Show workout duration calculations
  - Highlight incomplete sessions
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 6.1 Add attendance statistics for students
  - Show total visits this month
  - Calculate average workout duration
  - Display attendance streaks and patterns
  - Add progress charts and visualizations
  - _Requirements: 4.2, 4.3_

## Phase 3: Admin Management & Statistics (Tasks 7-9)

- [ ] 7. Build admin attendance management interface
  - Create AttendanceManager component for admin
  - List all attendance records with filters
  - Add search by student name/ID functionality
  - Implement date range filtering
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 7.1 Add manual attendance record management
  - Create forms for adding manual records
  - Implement edit functionality for existing records
  - Add delete with confirmation dialogs
  - Log all manual changes with admin info
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ] 7.2 Implement attendance record validation
  - Validate manual entry data
  - Check for conflicts with existing records
  - Prevent invalid time combinations
  - Add business rule validations
  - _Requirements: 5.1, 5.2, 5.3_

- [ ] 8. Create attendance statistics dashboard
  - Build AttendanceStats component
  - Display daily/monthly attendance counts
  - Show current members in gym
  - Create peak hours analysis charts
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.6_

- [ ] 8.1 Add real-time gym occupancy display
  - Show list of currently checked-in members
  - Display check-in times and duration
  - Add capacity warnings if needed
  - Update in real-time with WebSocket
  - _Requirements: 3.3_

- [ ] 8.2 Implement attendance trend analysis
  - Create monthly attendance trend charts
  - Show peak hours with bar charts
  - Add member retention analysis
  - Display usage patterns and insights
  - _Requirements: 3.2, 3.6_

- [ ] 9. Add export and reporting functionality
  - Implement CSV export for attendance data
  - Create PDF report generation
  - Add date range selection for exports
  - Include summary statistics in reports
  - _Requirements: 3.5, 8.1, 8.2, 8.3, 8.4, 8.5_

## Phase 4: Notifications & Real-time Features (Tasks 10-11)

- [ ] 10. Implement notification system
  - Create notification service for students
  - Add check-in success messages
  - Show workout duration on check-out
  - Send package expiry warnings
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 10.1 Add automated reminder system
  - Implement 4-hour check-out reminders
  - Send package expiry notifications
  - Alert for low session counts
  - Create notification preferences
  - _Requirements: 6.3, 6.4, 6.5_

- [ ] 10.2 Create in-app notification display
  - Build notification toast components
  - Add notification history page
  - Implement notification badges
  - Handle notification interactions
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [ ] 11. Add real-time updates with WebSocket
  - Setup WebSocket server for live updates
  - Implement real-time attendance updates
  - Add live statistics refresh
  - Handle connection management
  - _Requirements: 3.3, 8.1_

- [ ] 11.1 Implement live dashboard updates
  - Update gym occupancy in real-time
  - Refresh statistics automatically
  - Show live scan results to admin
  - Handle multiple admin connections
  - _Requirements: 3.3_

## Phase 5: Security & Performance (Tasks 12-13)

- [ ] 12. Enhance security measures
  - Implement QR code signature validation
  - Add rate limiting for API endpoints
  - Create audit logging for all actions
  - Add session management for QR codes
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [ ] 12.1 Add comprehensive audit logging
  - Log all attendance actions with details
  - Track manual changes by admin
  - Record failed validation attempts
  - Create audit trail reports
  - _Requirements: 5.5, 7.5_

- [ ] 12.2 Implement access control validation
  - Verify student permissions for QR generation
  - Validate admin permissions for scanning
  - Add role-based access controls
  - Implement session timeout handling
  - _Requirements: 7.1, 7.2_

- [ ] 13. Performance optimization and testing
  - Optimize database queries with proper indexes
  - Add caching for frequently accessed data
  - Implement lazy loading for large datasets
  - Add performance monitoring
  - _Requirements: All requirements for performance_

- [ ]* 13.1 Write comprehensive test suite
  - Create unit tests for QR generation/validation
  - Add integration tests for attendance flow
  - Write E2E tests for complete user journeys
  - Add performance and load testing
  - _Requirements: All requirements for reliability_

- [ ]* 13.2 Add error handling and recovery
  - Implement graceful error handling
  - Add retry mechanisms for failed operations
  - Create fallback modes for offline scenarios
  - Add comprehensive error logging
  - _Requirements: All requirements for reliability_

## Phase 6: Mobile Optimization & Polish (Tasks 14-15)

- [ ] 14. Mobile optimization
  - Optimize QR scanner for mobile cameras
  - Improve touch interactions for mobile
  - Add responsive design for all components
  - Test on various mobile devices
  - _Requirements: 1.1, 2.1_

- [ ] 14.1 Enhance mobile QR scanning experience
  - Optimize camera focus and zoom
  - Add flashlight toggle for dark environments
  - Improve QR detection accuracy
  - Add haptic feedback for successful scans
  - _Requirements: 2.1, 2.7_

- [ ] 15. UI/UX improvements and final polish
  - Refine visual design and animations
  - Add loading states and skeleton screens
  - Improve accessibility features
  - Conduct user testing and feedback integration
  - _Requirements: All requirements for usability_

- [ ] 15.1 Add accessibility features
  - Implement screen reader support
  - Add keyboard navigation
  - Ensure proper color contrast
  - Add alternative text for images
  - _Requirements: All requirements for accessibility_

- [ ]* 15.2 Create user documentation
  - Write user guides for students and admin
  - Create troubleshooting documentation
  - Add FAQ section
  - Record demo videos
  - _Requirements: All requirements for usability_