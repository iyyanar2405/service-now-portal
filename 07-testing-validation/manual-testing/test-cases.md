# Manual Test Cases for ServiceNow Customer Service Portal

## Overview
This document contains comprehensive manual test cases for the ServiceNow Customer Service portal, covering all user roles, workflows, and scenarios.

## Test Environment Requirements

### Prerequisites
- ServiceNow instance with Customer Service Management (CSM) plugin activated
- Test users with appropriate roles configured:
  - `test.admin` - CS Admin role
  - `test.manager` - CS Manager role  
  - `test.agent` - CS Agent role
  - `test.customer` - Portal User role
- Sample data loaded (cases, knowledge articles, users)
- Portal accessible at `/csm` URL

### Browser Requirements
- **Primary**: Chrome 90+ (latest stable)
- **Secondary**: Firefox 85+, Safari 13+, Edge 90+
- **Mobile**: iOS Safari, Chrome Mobile
- JavaScript enabled
- Cookies enabled
- Screen resolution: 1366x768 minimum

---

## Test Case Categories

### 1. Authentication and Access Control

#### TC-001: Portal Login - Valid Credentials
**Priority**: Critical
**User Role**: Customer/Agent
**Prerequisites**: Valid user account exists

**Test Steps**:
1. Navigate to portal URL `/csm`
2. Enter valid username and password
3. Click "Login" button
4. Verify successful login

**Expected Results**:
- User is redirected to appropriate landing page
- User name displayed in header
- Role-appropriate navigation menu visible
- Session established successfully

**Test Data**:
- Username: `test.customer`
- Password: `[valid password]`

---

#### TC-002: Portal Login - Invalid Credentials
**Priority**: High
**User Role**: Any
**Prerequisites**: Portal login page accessible

**Test Steps**:
1. Navigate to portal login page
2. Enter invalid username/password combination
3. Click "Login" button
4. Verify error handling

**Expected Results**:
- Login attempt rejected
- Clear error message displayed
- User remains on login page
- No sensitive information exposed in error
- Failed attempt logged (if auditing enabled)

**Test Data**:
- Username: `invalid.user`
- Password: `wrongpassword`

---

#### TC-003: Role-Based Access Control
**Priority**: Critical
**User Role**: Various
**Prerequisites**: Users with different roles available

**Test Steps**:
1. Login as Customer (`test.customer`)
2. Verify accessible features match customer role
3. Logout and login as Agent (`test.agent`)
4. Verify accessible features match agent role
5. Logout and login as Manager (`test.manager`)
6. Verify accessible features match manager role

**Expected Results**:
- Customer: Can create/view own cases, browse KB, update profile
- Agent: Can manage assigned cases, create KB articles, view team dashboard
- Manager: Can view all team cases, access reports, manage team assignments
- Admin: Full system access including configuration

---

### 2. Case Management Workflow

#### TC-004: Create New Case - Customer Portal
**Priority**: Critical
**User Role**: Customer
**Prerequisites**: Customer logged into portal

**Test Steps**:
1. Navigate to "Create Case" page
2. Fill in required fields:
   - **Subject**: "Test case creation"
   - **Category**: "General Inquiry"
   - **Priority**: "Medium"
   - **Description**: "This is a test case for manual testing"
3. Click "Submit" button
4. Verify case creation confirmation

**Expected Results**:
- Case created successfully with unique case number
- Confirmation message displayed with case number
- Case appears in customer's case list
- Email notification sent to customer (if configured)
- Case status set to "New"

---

#### TC-005: View Case Details
**Priority**: High
**User Role**: Customer/Agent
**Prerequisites**: At least one case exists

**Test Steps**:
1. Navigate to case list
2. Click on a case number/title
3. Review case details page
4. Verify all information displays correctly

**Expected Results**:
- Case details page loads completely
- All case fields display correctly
- Case history/comments visible
- Attachments section present
- Appropriate action buttons available based on user role

---

#### TC-006: Update Case Status - Agent
**Priority**: Critical
**User Role**: Agent
**Prerequisites**: Agent has assigned cases

**Test Steps**:
1. Login as Agent
2. Navigate to assigned cases
3. Open a case in "New" status
4. Change status to "In Progress"
5. Add work notes: "Beginning investigation"
6. Click "Update" button

**Expected Results**:
- Case status updated successfully
- Work notes added to case history
- Status change timestamp recorded
- Customer notification sent (if configured)
- Case appears in "In Progress" filter

---

#### TC-007: Resolve Case - Agent
**Priority**: Critical
**User Role**: Agent
**Prerequisites**: Agent has case in "In Progress" status

**Test Steps**:
1. Open case in "In Progress" status
2. Change status to "Resolved"
3. Select resolution code: "Solved (Permanently)"
4. Enter resolution notes: "Issue resolved using KB article KB001"
5. Click "Resolve" button

**Expected Results**:
- Case status changed to "Resolved"
- Resolution information saved
- Resolved timestamp recorded
- Customer notification sent
- Case removed from active queue

---

#### TC-008: Case Escalation
**Priority**: High
**User Role**: Agent/Manager
**Prerequisites**: High priority case exists

**Test Steps**:
1. Agent opens high priority case
2. Click "Escalate" button
3. Select escalation reason: "Technical expertise required"
4. Choose escalation target: "Senior Support Team"
5. Add escalation notes
6. Submit escalation

**Expected Results**:
- Case escalated to specified team/individual
- Escalation flag set on case
- Escalation history recorded
- Notifications sent to escalation target
- Original agent maintains visibility

---

### 3. Knowledge Base Management

#### TC-009: Search Knowledge Base - Customer
**Priority**: High
**User Role**: Customer
**Prerequisites**: Published knowledge articles exist

**Test Steps**:
1. Navigate to Knowledge Base
2. Enter search term: "password reset"
3. Click "Search" button
4. Review search results
5. Click on relevant article

**Expected Results**:
- Search results display relevant articles
- Results ranked by relevance
- Article preview available
- Full article opens on click
- Search terms highlighted in results

---

#### TC-010: Create Knowledge Article - Agent
**Priority**: High
**User Role**: Agent/Knowledge Manager
**Prerequisites**: Agent has knowledge creation permissions

**Test Steps**:
1. Navigate to Knowledge Base management
2. Click "Create New Article"
3. Fill in article details:
   - **Title**: "How to Reset Password"
   - **Category**: "Account Management"
   - **Keywords**: "password, reset, login"
   - **Content**: [Detailed instructions]
4. Save as draft
5. Submit for approval

**Expected Results**:
- Article created in draft status
- All entered information saved correctly
- Article appears in author's draft list
- Approval workflow initiated
- Notifications sent to approvers

---

#### TC-011: Article Approval Workflow
**Priority**: Medium
**User Role**: Knowledge Manager
**Prerequisites**: Article submitted for approval

**Test Steps**:
1. Login as Knowledge Manager
2. Navigate to pending approvals
3. Open article for review
4. Review content and formatting
5. Either approve or reject with comments
6. Submit approval decision

**Expected Results**:
- Article status updated based on decision
- If approved: Article published and searchable
- If rejected: Article returned to author with comments
- Approval history recorded
- Author notified of decision

---

### 4. Dashboard and Reporting

#### TC-012: Agent Dashboard - Case Metrics
**Priority**: Medium
**User Role**: Agent
**Prerequisites**: Agent has assigned cases with various statuses

**Test Steps**:
1. Login as Agent
2. Navigate to dashboard/home page
3. Review case metrics widgets:
   - My Open Cases count
   - Cases by Priority chart
   - Recent Activity list
4. Verify data accuracy

**Expected Results**:
- All widgets load without errors
- Case counts match actual assigned cases
- Charts display correct data
- Recent activity shows latest case updates
- Data refreshes appropriately

---

#### TC-013: Manager Reporting - Team Performance
**Priority**: Medium
**User Role**: Manager
**Prerequisites**: Team has case activity data

**Test Steps**:
1. Login as Manager
2. Navigate to Reports section
3. Generate "Team Performance" report
4. Select date range: Last 30 days
5. Export report to Excel
6. Review report data

**Expected Results**:
- Report generates successfully
- Data accurate for selected period
- All team members included
- Export functionality works
- Report includes key metrics (resolution time, case volume, etc.)

---

### 5. Mobile Responsiveness

#### TC-014: Mobile Portal Access
**Priority**: Medium
**User Role**: Customer/Agent
**Prerequisites**: Mobile device or browser mobile emulation

**Test Steps**:
1. Access portal on mobile device
2. Login with valid credentials
3. Navigate through main sections:
   - Dashboard
   - Case list
   - Create case
   - Knowledge base
4. Test touch interactions and scrolling

**Expected Results**:
- Portal displays correctly on mobile
- All functionality accessible
- Touch targets appropriately sized
- Text readable without zooming
- Navigation intuitive for mobile

---

### 6. Accessibility Testing

#### TC-015: Keyboard Navigation
**Priority**: Medium
**User Role**: Any
**Prerequisites**: Portal accessible

**Test Steps**:
1. Access portal without using mouse
2. Tab through all interactive elements
3. Test keyboard shortcuts:
   - Tab (forward navigation)
   - Shift+Tab (backward navigation)
   - Enter (activate)
   - Space (select)
4. Verify focus indicators visible

**Expected Results**:
- All interactive elements reachable via keyboard
- Focus indicators clearly visible
- Logical tab order maintained
- No keyboard traps encountered
- Essential functions available via keyboard

---

#### TC-016: Screen Reader Compatibility
**Priority**: Medium
**User Role**: Visually impaired users
**Prerequisites**: Screen reader software (NVDA, JAWS, VoiceOver)

**Test Steps**:
1. Enable screen reader
2. Navigate portal with screen reader
3. Test form completion with audio feedback
4. Verify image alt text and labels
5. Test error message announcements

**Expected Results**:
- All content readable by screen reader
- Form labels properly associated
- Images have descriptive alt text
- Error messages clearly announced
- Navigation landmarks properly defined

---

### 7. Performance Testing

#### TC-017: Page Load Performance
**Priority**: Medium
**User Role**: Any
**Prerequisites**: Standard network connection

**Test Steps**:
1. Clear browser cache
2. Navigate to portal pages and measure load times:
   - Login page
   - Dashboard
   - Case list
   - Case details
   - Knowledge base
3. Record load times for each page

**Expected Results**:
- Login page: < 2 seconds
- Dashboard: < 3 seconds  
- Case list: < 3 seconds
- Case details: < 2 seconds
- Knowledge base: < 4 seconds
- No JavaScript errors in console

---

#### TC-018: Concurrent User Load
**Priority**: Low
**User Role**: Multiple users
**Prerequisites**: Multiple test accounts available

**Test Steps**:
1. Simulate 10 concurrent users logging in
2. Have users perform various actions simultaneously:
   - Create cases
   - Search knowledge base
   - Update case status
3. Monitor system responsiveness
4. Check for errors or timeouts

**Expected Results**:
- All users can login successfully
- No significant performance degradation
- All actions complete within acceptable time
- No data corruption or conflicts
- System remains stable

---

### 8. Integration Testing

#### TC-019: Email Notifications
**Priority**: Medium
**User Role**: Customer/Agent
**Prerequisites**: Email notifications configured

**Test Steps**:
1. Create new case as customer
2. Check for case creation email
3. Update case status as agent
4. Check for status update email to customer
5. Resolve case
6. Check for resolution email

**Expected Results**:
- All expected emails received
- Email content accurate and complete
- Proper recipients included
- Email formatting acceptable
- Links in emails functional

---

#### TC-020: Attachment Handling
**Priority**: High
**User Role**: Customer/Agent
**Prerequisites**: File upload functionality available

**Test Steps**:
1. Open case details page
2. Click "Add Attachment" button
3. Select test file (PDF, DOC, JPG)
4. Upload file
5. Verify file appears in attachments list
6. Download and verify file integrity

**Expected Results**:
- File uploads successfully
- File appears in attachments list with correct name and size
- File can be downloaded
- Downloaded file identical to original
- Appropriate file type restrictions enforced

---

## Test Execution Guidelines

### Pre-Test Checklist
- [ ] Test environment available and stable
- [ ] Test data prepared and loaded
- [ ] Test user accounts configured
- [ ] Browser/device requirements met
- [ ] Test case documentation reviewed

### During Test Execution
- Record actual results for each step
- Capture screenshots for failed tests
- Note any deviations from expected behavior
- Record error messages exactly as displayed
- Note browser console errors if applicable

### Post-Test Activities
- Complete test results documentation
- Report defects with detailed reproduction steps
- Update test cases if procedures changed
- Archive test evidence (screenshots, logs)
- Update test status in tracking system

---

## Test Result Categories

### Pass Criteria
- All test steps execute successfully
- Actual results match expected results
- No critical errors encountered
- Performance within acceptable limits

### Fail Criteria
- Any test step cannot be completed
- Actual results differ from expected
- Critical errors prevent functionality
- Performance below acceptable limits

### Blocked Criteria
- Test cannot be executed due to:
  - Environment issues
  - Missing test data
  - Prerequisite test failures
  - System unavailability

---

## Defect Reporting Template

### Defect Information
- **Defect ID**: [Unique identifier]
- **Test Case**: [Related test case ID]
- **Priority**: Critical/High/Medium/Low
- **Severity**: Blocker/Major/Minor/Trivial

### Environment Details
- **Browser**: [Version and type]
- **OS**: [Operating system]
- **User Role**: [Role being tested]
- **URL**: [Page where defect occurred]

### Reproduction Steps
1. [Detailed step-by-step instructions]
2. [Include test data used]
3. [Note any specific conditions]

### Expected vs Actual Results
- **Expected**: [What should happen]
- **Actual**: [What actually happened]

### Evidence
- Screenshots attached
- Console errors logged
- Network activity captured (if relevant)

### Impact Assessment
- **Business Impact**: [How this affects users/business]
- **Workaround Available**: Yes/No - [Description if yes]

---

## Test Metrics and Reporting

### Key Metrics to Track
- **Test Coverage**: % of requirements tested
- **Pass Rate**: % of tests passing
- **Defect Density**: Defects per test case
- **Test Execution Progress**: % of planned tests completed

### Daily Test Report Template
```
Date: [Test execution date]
Tester: [Name]
Environment: [Test environment details]

Tests Executed: X
Tests Passed: X
Tests Failed: X  
Tests Blocked: X

Critical Issues Found: X
High Priority Issues: X
Medium Priority Issues: X
Low Priority Issues: X

Overall Status: Green/Yellow/Red
Comments: [Any significant findings or blockers]
```

### Weekly Summary Report
- Test execution progress vs plan
- Defect trend analysis
- Risk assessment for go-live
- Resource utilization
- Recommendations for next week

---

## Sign-off Criteria

### Customer Service Portal Ready for Production When:
- [ ] 95% of critical test cases pass
- [ ] 90% of high priority test cases pass  
- [ ] All critical and high priority defects resolved
- [ ] Performance benchmarks met
- [ ] Security testing completed successfully
- [ ] Accessibility requirements verified
- [ ] User acceptance testing completed
- [ ] Training documentation finalized
- [ ] Support procedures established
- [ ] Rollback plan tested and approved

---

*This document should be reviewed and updated regularly to reflect changes in the portal functionality and testing requirements.*