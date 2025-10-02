# Permission Matrix - ServiceNow Engagement Center

## Role-Based Access Control Matrix

This document provides a comprehensive permission matrix for all roles in the ServiceNow Customer Service portal, detailing specific access levels for tables, fields, and operations.

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Full Access |
| 🔍 | Read Only |
| ⚠️ | Conditional Access |
| ❌ | No Access |
| 🔒 | Restricted Access |

## Table-Level Permissions

### Customer Service Case Management

| Table | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-------|-------|---------|-------|--------|-------------|-------------|
| **sn_customerservice_case** | ⚠️ | ⚠️ | ✅ | ❌ | ⚠️ | ❌ |
| Operations: | | | | | | |
| - Create | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| - Read | ⚠️¹ | ⚠️² | ✅ | ❌ | ⚠️³ | ❌ |
| - Update | ⚠️¹ | ⚠️² | ✅ | ❌ | ⚠️³ | ❌ |
| - Delete | ❌ | ⚠️⁴ | ✅ | ❌ | ❌ | ❌ |

**Conditions:**
- ¹ Agent: Assigned cases or cases in their group only
- ² Manager: All cases in their department/team
- ³ Portal User: Own cases only (caller/opened_by)
- ⁴ Manager: Non-closed cases only

### Knowledge Base Management

| Table | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-------|-------|---------|-------|--------|-------------|-------------|
| **kb_knowledge** | 🔍 | ⚠️ | ✅ | ✅ | 🔍 | ❌ |
| Operations: | | | | | | |
| - Create | ❌ | ⚠️⁵ | ✅ | ✅ | ❌ | ❌ |
| - Read | 🔍⁶ | 🔍⁶/⚠️⁷ | ✅ | ✅ | 🔍⁸ | ❌ |
| - Update | ❌ | ⚠️⁷ | ✅ | ✅ | ❌ | ❌ |
| - Delete | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |

**Conditions:**
- ⁵ Manager: Can create draft articles
- ⁶ Agent/Manager: Published articles only
- ⁷ Manager: Own draft articles only
- ⁸ Portal User: Published public articles only

### User Management

| Table | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-------|-------|---------|-------|--------|-------------|-------------|
| **sys_user** | ⚠️ | ⚠️ | ✅ | ❌ | ⚠️ | ❌ |
| Operations: | | | | | | |
| - Create | ❌ | ❌ | ⚠️⁹ | ❌ | ❌ | ❌ |
| - Read | ⚠️¹⁰ | ⚠️¹¹ | ✅ | ❌ | ⚠️¹² | ❌ |
| - Update | ❌ | ⚠️¹³ | ✅ | ❌ | ⚠️¹² | ❌ |
| - Delete | ❌ | ❌ | ⚠️⁹ | ❌ | ❌ | ❌ |

**Conditions:**
- ⁹ Admin: CS-related users only
- ¹⁰ Agent: Case-related contacts only
- ¹¹ Manager: Team members and case contacts
- ¹² Portal User: Own profile only
- ¹³ Manager: Team member assignments only

### Portal Configuration

| Table | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-------|-------|---------|-------|--------|-------------|-------------|
| **sp_page** | 🔍 | 🔍 | ✅ | ❌ | 🔍 | ✅ |
| **sp_widget** | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **sp_theme** | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **sp_portal** | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |

## Field-Level Permissions

### Case Fields

| Field Name | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|------------|-------|---------|-------|--------|-------------|-------------|
| **Basic Information** | | | | | | |
| number | 🔍 | 🔍 | ✅ | ❌ | 🔍 | ❌ |
| short_description | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| description | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| category | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| subcategory | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Priority and Impact** | | | | | | |
| priority | ⚠️¹⁴ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| urgency | ⚠️¹⁴ | ✅ | ✅ | ❌ | ✅ | ❌ |
| impact | ⚠️¹⁴ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| **Assignment** | | | | | | |
| assignment_group | ⚠️¹⁵ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| assigned_to | ⚠️¹⁶ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| **Status and Workflow** | | | | | | |
| state | ⚠️¹⁷ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| active | 🔍 | ✅ | ✅ | ❌ | 🔍 | ❌ |
| **Customer Information** | | | | | | |
| caller | ✅ | ✅ | ✅ | ❌ | 🔍¹⁸ | ❌ |
| customer_account | ✅ | ✅ | ✅ | ❌ | 🔍¹⁸ | ❌ |
| contact_type | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Resolution and Notes** | | | | | | |
| resolution_notes | ✅ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| close_notes | ✅ | ✅ | ✅ | ❌ | 🔍 | ❌ |
| work_notes | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Management Fields** | | | | | | |
| escalation_level | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| escalation_reason | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| manager_notes | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **System Fields** | | | | | | |
| sys_created_by | 🔍 | 🔍 | 🔍 | ❌ | 🔍 | ❌ |
| sys_created_on | 🔍 | 🔍 | 🔍 | ❌ | 🔍 | ❌ |
| sys_updated_by | 🔍 | 🔍 | 🔍 | ❌ | 🔍 | ❌ |
| sys_updated_on | 🔍 | 🔍 | 🔍 | ❌ | 🔍 | ❌ |

**Field Conditions:**
- ¹⁴ Agent: Can modify within business rules (limited escalation)
- ¹⁵ Agent: Cannot change assignment group
- ¹⁶ Agent: Can assign to self or unassign only
- ¹⁷ Agent: State changes follow workflow rules
- ¹⁸ Portal User: Must be themselves or their account

### Knowledge Article Fields

| Field Name | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|------------|-------|---------|-------|--------|-------------|-------------|
| **Content Fields** | | | | | | |
| short_description | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| text | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| article_body | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| **Categorization** | | | | | | |
| category | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| kb_category | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| keywords | 🔍 | ⚠️¹⁹ | ✅ | ✅ | 🔍 | ❌ |
| **Workflow Fields** | | | | | | |
| workflow_state | 🔍 | 🔍 | ✅ | ✅ | 🔍²⁰ | ❌ |
| author | 🔍 | 🔍 | ✅ | ✅ | 🔍 | ❌ |
| **Metrics** | | | | | | |
| rating | 🔍 | 🔍 | 🔍 | ✅ | 🔍 | ❌ |
| helpful_count | 🔍 | 🔍 | 🔍 | ✅ | 🔍 | ❌ |
| view_count | 🔍 | 🔍 | 🔍 | ✅ | 🔍 | ❌ |
| **Access Control** | | | | | | |
| can_read_user_criteria | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| roles | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |

**Knowledge Field Conditions:**
- ¹⁹ Manager: Own draft articles only
- ²⁰ Portal User: Published state only visible

### User Profile Fields

| Field Name | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|------------|-------|---------|-------|--------|-------------|-------------|
| **Basic Information** | | | | | | |
| name | 🔍²¹ | ✅²² | ✅ | ❌ | ✅²³ | ❌ |
| first_name | 🔍²¹ | ✅²² | ✅ | ❌ | ✅²³ | ❌ |
| last_name | 🔍²¹ | ✅²² | ✅ | ❌ | ✅²³ | ❌ |
| email | 🔍²¹ | ✅²² | ✅ | ❌ | ✅²³ | ❌ |
| phone | 🔍²¹ | ✅²² | ✅ | ❌ | ✅²³ | ❌ |
| **Company Information** | | | | | | |
| company | 🔍²¹ | ✅²² | ✅ | ❌ | 🔍²³ | ❌ |
| department | 🔍²¹ | ✅²² | ✅ | ❌ | 🔍²³ | ❌ |
| location | 🔍²¹ | ✅²² | ✅ | ❌ | 🔍²³ | ❌ |
| **System Fields** | | | | | | |
| user_name | 🔍²¹ | 🔍²² | ✅ | ❌ | 🔍²³ | ❌ |
| user_password | ❌ | ❌ | 🔒²⁴ | ❌ | ⚠️²⁵ | ❌ |
| roles | ❌ | 🔍²² | ✅ | ❌ | ❌ | ❌ |
| **Security Fields** | | | | | | |
| locked_out | ❌ | 🔍²² | ✅ | ❌ | ❌ | ❌ |
| active | ❌ | ⚠️²⁶ | ✅ | ❌ | ❌ | ❌ |
| **Notes and Comments** | | | | | | |
| internal_notes | ❌ | 🔍²² | ✅ | ❌ | ❌ | ❌ |
| comments | 🔍²¹ | ✅²² | ✅ | ❌ | ❌ | ❌ |

**User Field Conditions:**
- ²¹ Agent: Case-related contacts only
- ²² Manager: Team members and contacts
- ²³ Portal User: Own profile only
- ²⁴ Admin: Password reset only
- ²⁵ Portal User: Can change own password
- ²⁶ Manager: Team members only

## Operation-Specific Permissions

### Case Operations

| Operation | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-----------|-------|---------|-------|--------|-------------|-------------|
| **Assignment Operations** | | | | | | |
| Assign to Self | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Assign to Others | ❌ | ✅²⁷ | ✅ | ❌ | ❌ | ❌ |
| Change Assignment Group | ❌ | ✅²⁷ | ✅ | ❌ | ❌ | ❌ |
| **State Transitions** | | | | | | |
| New → In Progress | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| In Progress → Resolved | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Resolved → Closed | ⚠️²⁸ | ✅ | ✅ | ❌ | ✅²⁹ | ❌ |
| Reopen Case | ⚠️³⁰ | ✅ | ✅ | ❌ | ✅²⁹ | ❌ |
| **Escalation Operations** | | | | | | |
| Escalate to Manager | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Set Escalation Level | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Communication** | | | | | | |
| Add Comments | ✅ | ✅ | ✅ | ❌ | ✅³¹ | ❌ |
| Add Work Notes | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Send Notifications | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |

**Operation Conditions:**
- ²⁷ Manager: Within team/department only
- ²⁸ Agent: Assigned cases only
- ²⁹ Portal User: Own cases only
- ³⁰ Agent: With manager approval
- ³¹ Portal User: External comments only

### Knowledge Operations

| Operation | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-----------|-------|---------|-------|--------|-------------|-------------|
| **Content Creation** | | | | | | |
| Create Article | ❌ | ⚠️³² | ✅ | ✅ | ❌ | ❌ |
| Import Content | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| **Workflow Management** | | | | | | |
| Submit for Review | ❌ | ✅³³ | ✅ | ✅ | ❌ | ❌ |
| Approve Article | ❌ | ⚠️³⁴ | ✅ | ✅ | ❌ | ❌ |
| Publish Article | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Retire Article | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| **Feedback and Rating** | | | | | | |
| Rate Article | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Add Feedback | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Moderate Feedback | ❌ | ⚠️³⁵ | ✅ | ✅ | ❌ | ❌ |

**Knowledge Operation Conditions:**
- ³² Manager: Draft articles only
- ³³ Manager: Own articles only
- ³⁴ Manager: Team-submitted articles
- ³⁵ Manager: Articles in their domain

### Portal Operations

| Operation | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-----------|-------|---------|-------|--------|-------------|-------------|
| **Page Management** | | | | | | |
| View Pages | ✅³⁶ | ✅³⁶ | ✅ | ❌ | ✅³⁷ | ✅ |
| Create Pages | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Edit Pages | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **Widget Management** | | | | | | |
| View Widgets | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Create Widgets | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Edit Widgets | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| **Theme Management** | | | | | | |
| Apply Themes | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Create Themes | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| Edit Themes | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |

**Portal Operation Conditions:**
- ³⁶ Agent/Manager: CS portal pages only
- ³⁷ Portal User: Public pages only

## Integration Permissions

### API Access

| API Endpoint | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|--------------|-------|---------|-------|--------|-------------|-------------|
| **Case APIs** | | | | | | |
| /api/sn_customerservice/case | ⚠️³⁸ | ⚠️³⁹ | ✅ | ❌ | ⚠️⁴⁰ | ❌ |
| **Knowledge APIs** | | | | | | |
| /api/now/kb | 🔍⁴¹ | 🔍⁴¹ | ✅ | ✅ | 🔍⁴² | ❌ |
| **User APIs** | | | | | | |
| /api/now/user | ⚠️⁴³ | ⚠️⁴⁴ | ✅ | ❌ | ⚠️⁴⁵ | ❌ |
| **Portal APIs** | | | | | | |
| /api/sn_portal | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |

**API Access Conditions:**
- ³⁸ Agent: Assigned cases only
- ³⁹ Manager: Team cases only
- ⁴⁰ Portal User: Own cases only
- ⁴¹ Agent/Manager: Published articles only
- ⁴² Portal User: Public published articles only
- ⁴³ Agent: Case contacts only
- ⁴⁴ Manager: Team members only
- ⁴⁵ Portal User: Own profile only

## Reporting and Analytics

### Dashboard Access

| Dashboard Type | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|----------------|-------|---------|-------|--------|-------------|-------------|
| **Performance Dashboards** | | | | | | |
| Personal Performance | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Team Performance | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Department Performance | ❌ | ⚠️⁴⁶ | ✅ | ❌ | ❌ | ❌ |
| **Knowledge Analytics** | | | | | | |
| Article Performance | 🔍⁴⁷ | 🔍⁴⁷ | ✅ | ✅ | ❌ | ❌ |
| Content Gaps | ❌ | 🔍 | ✅ | ✅ | ❌ | ❌ |
| User Feedback Analytics | ❌ | 🔍 | ✅ | ✅ | ❌ | ❌ |
| **System Analytics** | | | | | | |
| System Performance | ❌ | ❌ | ✅ | ❌ | ❌ | ✅ |
| User Activity | ❌ | ⚠️⁴⁸ | ✅ | ❌ | ❌ | ❌ |
| Security Analytics | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |

**Reporting Conditions:**
- ⁴⁶ Manager: Own department only
- ⁴⁷ Agent/Manager: Basic metrics only
- ⁴⁸ Manager: Team members only

### Report Generation

| Report Type | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|-------------|-------|---------|-------|--------|-------------|-------------|
| **Case Reports** | | | | | | |
| My Cases Report | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Team Cases Report | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| SLA Compliance Report | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Knowledge Reports** | | | | | | |
| Content Usage Report | ❌ | 🔍 | ✅ | ✅ | ❌ | ❌ |
| Content Quality Report | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| **Administrative Reports** | | | | | | |
| User Access Report | ❌ | ⚠️⁴⁹ | ✅ | ❌ | ❌ | ❌ |
| Security Audit Report | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |

**Report Generation Conditions:**
- ⁴⁹ Manager: Team scope only

## Security Context Rules

### Data Isolation Rules

1. **Horizontal Isolation**
   - Agents see only assigned/group cases
   - Portal users see only own cases
   - Managers see department cases

2. **Vertical Isolation** 
   - Field-level restrictions apply
   - Sensitive fields require higher roles
   - System fields are read-only

3. **Temporal Isolation**
   - Access to historical data limited by role
   - Audit trail protection
   - Time-based access restrictions

### Business Rules Integration

| Business Rule | Enforced For | Description |
|---------------|-------------|-------------|
| Assignment Validation | All Roles | Validates assignment changes follow business logic |
| State Transition Control | Agent, Manager | Enforces proper case workflow |
| Escalation Logic | Agent, Manager | Manages case escalation process |
| Knowledge Approval | Manager, KB Mgr | Controls knowledge publication workflow |
| SLA Calculation | All Roles | Applies SLA rules based on case priority |

## Compliance Considerations

### Regulatory Requirements

| Requirement | Applicable Roles | Implementation |
|-------------|------------------|----------------|
| **Data Privacy (GDPR)** | All | Field encryption, access logging, consent management |
| **SOX Compliance** | Admin, Manager | Financial data protection, audit trails |
| **HIPAA** | All (if applicable) | Healthcare data encryption, access controls |
| **Industry Standards** | All | Role-based access, least privilege principle |

### Audit Requirements

| Audit Type | Frequency | Responsible Role | Scope |
|------------|-----------|------------------|--------|
| Access Review | Quarterly | Admin | All role assignments |
| Permission Audit | Monthly | Manager/Admin | Team permissions |
| Security Scan | Weekly | Admin | System vulnerabilities |
| Compliance Check | Annual | Admin | Regulatory requirements |

## Implementation Guidelines

### Role Assignment Process

1. **New User Onboarding**
   - Complete security training
   - Pass role-specific assessment
   - Obtain manager approval
   - Document business justification

2. **Role Changes**
   - Submit formal request
   - Complete additional training
   - Update access permissions
   - Validate new access levels

3. **Role Removal**
   - Immediate access revocation
   - Data transfer completion
   - Exit interview documentation
   - Account deactivation

### Access Validation

1. **Regular Reviews**
   - Monthly spot checks
   - Quarterly full reviews
   - Annual compliance audits
   - Incident-driven reviews

2. **Automated Monitoring**
   - Real-time access alerts
   - Unusual activity detection
   - Failed access logging
   - Permission escalation alerts

3. **Manual Verification**
   - Random access tests
   - Cross-role validation
   - Business process verification
   - User feedback collection

This permission matrix serves as the authoritative reference for all access control decisions in the ServiceNow Customer Service portal. Regular updates and reviews ensure ongoing security and compliance.