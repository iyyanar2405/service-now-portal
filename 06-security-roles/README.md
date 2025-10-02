# Security Roles and Permissions Documentation

## Overview
This folder contains security configuration scripts, role definitions, and access control documentation for the ServiceNow Engagement Center portal.

## File Structure
```
06-security-roles/
├── create-security-roles.js    # Automated role and ACL creation
├── role-definitions.md         # Detailed role descriptions
├── acl-configuration.js        # Access Control List setup
├── permission-matrix.md        # Permission reference matrix
├── security-testing.js        # Security validation scripts
├── README.md                  # This file
└── troubleshooting.md         # Security troubleshooting guide
```

## Role Structure

### Role Hierarchy
```
admin
├── sn_customerservice_admin
│   ├── sn_customerservice_manager
│   │   └── sn_customerservice_agent
│   └── knowledge_manager_cs
├── portal_admin_cs
└── portal_user_cs
```

## Role Definitions

### 1. Customer Service Agent (`sn_customerservice_agent`)
**Purpose**: Front-line customer service representatives

**Permissions**:
- ✅ Read/Write assigned cases
- ✅ Create new cases  
- ✅ Read knowledge base articles (published only)
- ✅ Access portal interface
- ✅ View customer information
- ✅ Add case comments and attachments
- ❌ Delete cases
- ❌ Access admin functions
- ❌ Modify system configuration

**Use Cases**:
- Handle customer inquiries
- Update case status and resolution
- Search knowledge base for solutions
- Escalate complex issues

### 2. Customer Service Manager (`sn_customerservice_manager`)
**Purpose**: Team leads and supervisors

**Permissions** (includes all Agent permissions plus):
- ✅ Read/Write all team cases
- ✅ Delete cases (with restrictions)
- ✅ Create/Edit knowledge articles
- ✅ Access analytics dashboard
- ✅ Generate reports
- ✅ Manage team assignments
- ✅ Approve knowledge articles
- ❌ System administration
- ❌ User management (except assignments)

**Use Cases**:
- Oversee team performance
- Handle escalated cases
- Approve knowledge content
- Generate performance reports
- Manage workload distribution

### 3. Customer Service Admin (`sn_customerservice_admin`)
**Purpose**: System administrators for customer service

**Permissions** (includes all Manager permissions plus):
- ✅ Full system configuration access
- ✅ User and role management
- ✅ Portal administration
- ✅ Workflow configuration
- ✅ Integration management
- ✅ Security configuration
- ✅ System properties modification
- ❌ Global admin functions (restricted to customer service scope)

**Use Cases**:
- Configure system settings
- Manage user accounts and permissions
- Customize portal appearance
- Set up integrations
- Monitor system performance

### 4. Knowledge Manager (`knowledge_manager_cs`)
**Purpose**: Content management for knowledge base

**Permissions**:
- ✅ Full knowledge article lifecycle management
- ✅ Category and taxonomy management
- ✅ Content workflow approval
- ✅ Knowledge analytics
- ✅ Article feedback management
- ✅ Content migration and import
- ❌ Case management
- ❌ User administration

**Use Cases**:
- Create and maintain knowledge articles
- Organize content categories
- Review and approve submissions
- Analyze content effectiveness
- Manage content lifecycle

### 5. Portal User (`portal_user_cs`)
**Purpose**: Basic portal access for customers

**Permissions**:
- ✅ View own cases
- ✅ Create new cases
- ✅ Read published knowledge articles
- ✅ Update own profile
- ✅ Upload attachments to own cases
- ❌ View other customers' cases
- ❌ Access administrative functions
- ❌ Modify system data

**Use Cases**:
- Submit support requests
- Track case progress
- Search knowledge base
- Update contact information

### 6. Portal Admin (`portal_admin_cs`)
**Purpose**: Portal configuration and customization

**Permissions**:
- ✅ Portal configuration
- ✅ Page and widget management
- ✅ Theme and styling
- ✅ Navigation setup
- ✅ Content management
- ✅ Integration configuration
- ❌ User data access
- ❌ Business logic modification

**Use Cases**:
- Customize portal appearance
- Create new pages and widgets
- Configure navigation
- Manage portal content
- Set up external integrations

## Access Control Lists (ACLs)

### Case Access Control
```javascript
// Agents can only access assigned cases or cases from their group
Table: sn_customerservice_case
Operation: read
Condition: gs.hasRole("sn_customerservice_manager") || 
          current.assigned_to == gs.getUserID() || 
          gs.getUser().isMemberOf(current.assignment_group)
```

### Knowledge Base Security
```javascript
// Agents can only read published articles
Table: kb_knowledge  
Operation: read
Condition: gs.hasRole("knowledge_manager_cs") || 
          (gs.hasRole("sn_customerservice_agent") && 
           current.workflow_state == "published")
```

### User Profile Access
```javascript
// Portal users can only access their own profile
Table: sys_user
Operation: read  
Condition: gs.hasRole("sn_customerservice_agent") || 
          (gs.hasRole("portal_user_cs") && 
           current.sys_id == gs.getUserID())
```

## Permission Matrix

| Permission | Agent | Manager | Admin | KB Mgr | Portal User | Portal Admin |
|------------|-------|---------|-------|--------|-------------|-------------|
| View Cases | Own/Group | All | All | ❌ | Own | ❌ |
| Create Cases | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Edit Cases | Own/Group | All | All | ❌ | Own | ❌ |
| Delete Cases | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| View Knowledge | Published | All | All | All | Published | ❌ |
| Create Knowledge | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Edit Knowledge | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Delete Knowledge | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Portal Access | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Portal Admin | ❌ | Limited | ✅ | ❌ | ❌ | ✅ |
| User Management | ❌ | Limited | ✅ | ❌ | ❌ | ❌ |
| System Config | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |

## Installation

### Automated Installation
Run the security setup script:
```javascript
// Navigate to: System Definition > Scripts - Background
// Paste and run: create-security-roles.js
```

### Manual Installation
1. **Create Roles**:
   - Navigate to **User Administration > Roles**
   - Create each role with specified permissions
   - Set up role hierarchy relationships

2. **Configure ACLs**:
   - Navigate to **System Security > Access Controls (ACL)**
   - Create table and field-level ACLs
   - Test access permissions

3. **Assign Users**:
   - Navigate to **User Administration > Users**
   - Assign appropriate roles to users
   - Test user access levels

## Security Best Practices

### Role Assignment
- **Principle of Least Privilege**: Grant minimum required permissions
- **Regular Review**: Audit role assignments quarterly
- **Temporary Access**: Use time-limited role assignments when possible
- **Documentation**: Maintain record of role justifications

### Access Control
- **Defense in Depth**: Use multiple security layers
- **Regular Testing**: Validate ACLs with test scenarios
- **Exception Monitoring**: Log and review security violations
- **Update Management**: Keep security rules current

### Data Protection
- **Field-Level Security**: Protect sensitive fields
- **Encryption**: Use encrypted fields for sensitive data
- **Audit Trail**: Enable change tracking
- **Data Classification**: Classify and protect based on sensitivity

## Testing Security

### Functional Testing
```javascript
// Test case access for different roles
function testCaseAccess() {
  // Test as agent
  gs.setUser('test.agent');
  var case1 = new GlideRecord('sn_customerservice_case');
  // Verify access to assigned cases only
  
  // Test as manager  
  gs.setUser('test.manager');
  var case2 = new GlideRecord('sn_customerservice_case');
  // Verify access to all team cases
}
```

### Permission Validation
```javascript
// Validate role permissions
function validatePermissions(userId, expectedRoles) {
  gs.setUser(userId);
  expectedRoles.forEach(function(role) {
    if (!gs.hasRole(role)) {
      gs.error("Missing expected role: " + role);
    }
  });
}
```

### ACL Testing
```javascript
// Test ACL effectiveness
function testACLs() {
  var tables = ['sn_customerservice_case', 'kb_knowledge', 'sys_user'];
  tables.forEach(function(table) {
    // Test read/write/create/delete permissions
    // for each role combination
  });
}
```

## Common Security Issues

### Permission Escalation
**Issue**: Users gaining unauthorized access
**Solution**: 
- Regular role audits
- Proper ACL configuration
- Monitoring access logs

### Data Leakage
**Issue**: Sensitive data visible to wrong users
**Solution**:
- Field-level ACLs
- Data classification
- Encryption of sensitive fields

### Weak Authentication
**Issue**: Inadequate user verification
**Solution**:
- Multi-factor authentication
- Strong password policies
- Session management

## Troubleshooting

### Access Denied Errors
1. Check user role assignments
2. Verify ACL configurations
3. Review table permissions
4. Test with elevated privileges

### Portal Access Issues
1. Confirm portal role assignment
2. Check portal configuration
3. Verify authentication settings
4. Test different browsers

### Performance Issues
1. Optimize ACL queries
2. Review role hierarchy depth
3. Cache permission checks
4. Monitor security logs

## Compliance and Auditing

### Audit Requirements
- **User Access Reviews**: Quarterly
- **Permission Changes**: Real-time logging
- **Security Incidents**: Immediate reporting
- **Compliance Reports**: As required

### Documentation
- **Role Definitions**: Keep current
- **Permission Changes**: Track all modifications
- **Access Justifications**: Document business need
- **Security Policies**: Regular updates

### Monitoring
- **Access Logs**: Monitor unusual patterns
- **Failed Logins**: Track and investigate
- **Permission Changes**: Alert on modifications
- **Data Access**: Log sensitive data access

## Integration Security

### API Security
- **Authentication**: Require valid credentials
- **Authorization**: Verify endpoint permissions  
- **Rate Limiting**: Prevent abuse
- **Encryption**: Use HTTPS/TLS

### External Systems
- **Service Accounts**: Use dedicated accounts
- **Least Privilege**: Grant minimum required access
- **Regular Rotation**: Change credentials regularly
- **Monitoring**: Log all external access

### Data Sharing
- **Classification**: Identify sensitive data
- **Encryption**: Protect data in transit
- **Access Controls**: Limit sharing scope
- **Audit Trail**: Track all data sharing

## Maintenance Tasks

### Daily
- ✅ Monitor security alerts
- ✅ Review failed access attempts
- ✅ Check system health

### Weekly  
- ✅ Review user access logs
- ✅ Validate critical ACLs
- ✅ Update security documentation

### Monthly
- ✅ Audit role assignments
- ✅ Review permission changes
- ✅ Test disaster recovery

### Quarterly
- ✅ Complete access review
- ✅ Update security policies
- ✅ Train users on security
- ✅ Penetration testing

## Support and Resources

### ServiceNow Documentation
- [Access Control Documentation](https://docs.servicenow.com/security)
- [Role Administration Guide](https://docs.servicenow.com/roles)
- [Security Best Practices](https://docs.servicenow.com/security-best-practices)

### Security Tools
- **Security Dashboard**: Monitor security metrics
- **Access Analyzer**: Review user permissions  
- **Audit Logs**: Track security events
- **Vulnerability Scanner**: Identify security gaps

### Training Resources
- ServiceNow Security Fundamentals
- Access Control Configuration
- Security Best Practices
- Incident Response Procedures