# Security Troubleshooting Guide

## Common Security Issues and Solutions

This guide provides comprehensive troubleshooting steps for security-related issues in the ServiceNow Customer Service portal, including access problems, permission errors, and configuration issues.

## Quick Diagnostic Commands

### Essential ServiceNow Scripts for Security Troubleshooting

```javascript
// Run these in Scripts - Background

// 1. Check user roles for a specific user
function checkUserRoles(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        gs.print('User: ' + user.name);
        gs.print('Active: ' + user.active);
        
        var roles = new GlideRecord('sys_user_has_role');
        roles.addQuery('user', user.sys_id);
        roles.query();
        
        gs.print('Roles:');
        while (roles.next()) {
            var role = roles.role.getRefRecord();
            gs.print('- ' + role.name + ' (' + role.sys_id + ')');
        }
    } else {
        gs.print('User not found: ' + username);
    }
}

// Usage: checkUserRoles('john.doe');

// 2. Validate ACL configuration for a table
function checkTableACLs(tableName) {
    gs.print('ACLs for table: ' + tableName);
    
    var acl = new GlideRecord('sys_security_acl');
    acl.addQuery('name', tableName);
    acl.orderBy('operation');
    acl.query();
    
    while (acl.next()) {
        gs.print('Operation: ' + acl.operation + 
                ' | Active: ' + acl.active + 
                ' | Roles: ' + acl.roles +
                ' | Condition: ' + acl.condition);
    }
}

// Usage: checkTableACLs('sn_customerservice_case');

// 3. Test user access to a specific record
function testUserAccess(username, table, recordId) {
    var originalUser = gs.getUserName();
    
    try {
        gs.setUser(username);
        
        var record = new GlideRecord(table);
        if (record.get(recordId)) {
            gs.print('User ' + username + ' can access record: ' + record.getDisplayValue());
            
            // Test write access
            record.setValue('comments', 'Test write access');
            if (record.canWrite()) {
                gs.print('User has write access');
            } else {
                gs.print('User has read-only access');
            }
        } else {
            gs.print('User ' + username + ' cannot access record or record does not exist');
        }
        
    } finally {
        gs.setUser(originalUser);
    }
}

// Usage: testUserAccess('test.agent', 'sn_customerservice_case', 'case_sys_id');
```

## Issue Categories and Solutions

### 1. Access Denied Errors

#### **Problem**: "Access Denied" or "Insufficient Privileges"

**Common Symptoms**:
- User cannot access portal pages
- "You do not have permission to view this page" error
- API calls return 403 Forbidden
- Cannot create, read, update, or delete records

**Diagnostic Steps**:

```javascript
// Check user's current roles
function diagnoseAccessDenied(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        gs.print('=== USER DIAGNOSIS ===');
        gs.print('Username: ' + username);
        gs.print('Active: ' + user.active);
        gs.print('Locked: ' + user.locked_out);
        
        // Check roles
        var userRoles = [];
        var roles = new GlideRecord('sys_user_has_role');
        roles.addQuery('user', user.sys_id);
        roles.query();
        
        while (roles.next()) {
            userRoles.push(roles.role.getRefRecord().name.toString());
        }
        
        gs.print('Assigned Roles: ' + userRoles.join(', '));
        
        // Check required roles for CS portal
        var requiredRoles = [
            'sn_customerservice_agent',
            'sn_customerservice_manager', 
            'sn_customerservice_admin',
            'portal_user_cs',
            'portal_admin_cs'
        ];
        
        var hasCSRole = false;
        requiredRoles.forEach(function(role) {
            if (userRoles.indexOf(role) > -1) {
                hasCSRole = true;
                gs.print('✓ Has CS role: ' + role);
            }
        });
        
        if (!hasCSRole) {
            gs.print('✗ User lacks Customer Service roles');
            gs.print('SOLUTION: Assign appropriate CS role');
        }
    }
}
```

**Solutions**:

1. **Missing Roles**: Assign appropriate customer service roles
```javascript
// Assign CS Agent role
function assignCSAgentRole(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        var roleAssignment = new GlideRecord('sys_user_has_role');
        roleAssignment.initialize();
        roleAssignment.user = user.sys_id;
        roleAssignment.role = getRoleByName('sn_customerservice_agent');
        roleAssignment.insert();
        gs.print('Assigned CS Agent role to: ' + username);
    }
}

function getRoleByName(roleName) {
    var role = new GlideRecord('sys_user_role');
    if (role.get('name', roleName)) {
        return role.sys_id;
    }
    return null;
}
```

2. **Inactive User Account**: Activate the user account
```javascript
function activateUser(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        user.active = true;
        user.locked_out = false;
        user.update();
        gs.print('Activated user: ' + username);
    }
}
```

3. **Missing ACLs**: Create or fix ACL configuration
```javascript
// Re-run ACL creation script
// Navigate to: Scripts - Background
// Run: acl-configuration.js script
```

### 2. Portal Access Issues

#### **Problem**: Cannot access Customer Service portal

**Symptoms**:
- Portal page shows "Page not found" 
- Login redirects to wrong portal
- Blank page or loading issues
- CSS/styling problems

**Diagnostic Commands**:

```javascript
// Check portal configuration
function diagnosePortalAccess() {
    // Check portal record
    var portal = new GlideRecord('sp_portal');
    portal.addQuery('url_suffix', 'csm'); // Or your portal URL
    portal.query();
    
    if (portal.next()) {
        gs.print('Portal found: ' + portal.title);
        gs.print('Active: ' + portal.active);
        gs.print('Theme: ' + portal.theme.getDisplayValue());
        
        // Check homepage
        if (portal.homepage) {
            gs.print('Homepage: ' + portal.homepage.getDisplayValue());
        } else {
            gs.print('✗ No homepage configured');
        }
        
        // Check login page
        if (portal.login_page) {
            gs.print('Login page: ' + portal.login_page.getDisplayValue());
        }
    } else {
        gs.print('✗ Portal not found with URL suffix: csm');
    }
    
    // Check portal pages
    var pages = new GlideRecord('sp_page');
    pages.addQuery('id', 'STARTSWITH', 'cs_');
    pages.query();
    
    gs.print('\nCS Portal Pages:');
    while (pages.next()) {
        gs.print('- ' + pages.id + ': ' + pages.title + ' (Active: ' + pages.active + ')');
    }
}
```

**Solutions**:

1. **Portal Configuration Issues**:
```javascript
// Fix portal configuration
function fixPortalConfig() {
    var portal = new GlideRecord('sp_portal');
    portal.addQuery('url_suffix', 'csm');
    portal.query();
    
    if (portal.next()) {
        portal.active = true;
        
        // Set homepage if missing
        if (!portal.homepage) {
            var homepage = new GlideRecord('sp_page');
            if (homepage.get('id', 'cs_home')) {
                portal.homepage = homepage.sys_id;
            }
        }
        
        portal.update();
        gs.print('Portal configuration updated');
    }
}
```

2. **Missing Portal Pages**: Create essential pages
```javascript
// Run the page creation script
// Navigate to: Scripts - Background  
// Run: 04-pages/create-pages.js
```

3. **Theme Issues**: Reset portal theme
```javascript
function resetPortalTheme() {
    var portal = new GlideRecord('sp_portal');
    portal.addQuery('url_suffix', 'csm');
    portal.query();
    
    if (portal.next()) {
        // Set to default theme
        var defaultTheme = new GlideRecord('sp_theme');
        if (defaultTheme.get('name', 'Stock')) {
            portal.theme = defaultTheme.sys_id;
            portal.update();
            gs.print('Reset portal theme to default');
        }
    }
}
```

### 3. Case Access Problems

#### **Problem**: Users cannot see or modify cases

**Symptoms**:
- Case list is empty for agents
- "Case not found" errors
- Cannot update case fields
- Assignment issues

**Diagnostic Script**:

```javascript
function diagnoseCaseAccess(username, caseNumber) {
    var originalUser = gs.getUserName();
    
    try {
        // Switch to test user
        gs.setUser(username);
        
        // Find the case
        var caseRecord = new GlideRecord('sn_customerservice_case');
        if (caseRecord.get('number', caseNumber)) {
            gs.print('=== CASE ACCESS DIAGNOSIS ===');
            gs.print('Case: ' + caseNumber);
            gs.print('Assigned to: ' + caseRecord.assigned_to.getDisplayValue());
            gs.print('Assignment group: ' + caseRecord.assignment_group.getDisplayValue());
            gs.print('State: ' + caseRecord.state.getDisplayValue());
            
            // Check user's access
            gs.print('\n=== USER ACCESS CHECK ===');
            gs.print('Current user: ' + username);
            
            // Check if user can see the case
            var testCase = new GlideRecord('sn_customerservice_case');
            if (testCase.get('number', caseNumber)) {
                gs.print('✓ User can read case');
                
                // Check write access
                if (testCase.canWrite()) {
                    gs.print('✓ User has write access');
                } else {
                    gs.print('✗ User has read-only access');
                    
                    // Check why no write access
                    gs.print('Checking write access conditions...');
                    var userId = gs.getUserID();
                    var userGroups = gs.getUser().getMyGroups();
                    
                    if (testCase.assigned_to == userId) {
                        gs.print('- User IS assigned to case');
                    } else {
                        gs.print('- User NOT assigned to case');
                    }
                    
                    if (userGroups.indexOf(testCase.assignment_group.toString()) > -1) {
                        gs.print('- User IS in assignment group');
                    } else {
                        gs.print('- User NOT in assignment group');
                    }
                }
                
            } else {
                gs.print('✗ User cannot read case');
                gs.print('Possible causes:');
                gs.print('- User lacks required roles');
                gs.print('- ACL restrictions');
                gs.print('- Case assignment issues');
            }
            
        } else {
            gs.print('Case not found: ' + caseNumber);
        }
        
    } finally {
        gs.setUser(originalUser);
    }
}

// Usage: diagnoseCaseAccess('john.doe', 'CS0001001');
```

**Solutions**:

1. **Assignment Issues**: Fix case assignments
```javascript
function fixCaseAssignment(caseNumber, assignToUser, assignmentGroup) {
    var caseRecord = new GlideRecord('sn_customerservice_case');
    if (caseRecord.get('number', caseNumber)) {
        if (assignToUser) {
            var user = new GlideRecord('sys_user');
            if (user.get('user_name', assignToUser)) {
                caseRecord.assigned_to = user.sys_id;
            }
        }
        
        if (assignmentGroup) {
            var group = new GlideRecord('sys_user_group');
            if (group.get('name', assignmentGroup)) {
                caseRecord.assignment_group = group.sys_id;
            }
        }
        
        caseRecord.update();
        gs.print('Updated case assignment for: ' + caseNumber);
    }
}
```

2. **Group Membership**: Add user to appropriate groups
```javascript
function addUserToGroup(username, groupName) {
    var user = new GlideRecord('sys_user');
    var group = new GlideRecord('sys_user_group');
    
    if (user.get('user_name', username) && group.get('name', groupName)) {
        var membership = new GlideRecord('sys_user_grmember');
        membership.initialize();
        membership.user = user.sys_id;
        membership.group = group.sys_id;
        membership.insert();
        
        gs.print('Added ' + username + ' to group: ' + groupName);
    }
}
```

### 4. Knowledge Base Access Issues

#### **Problem**: Cannot access or create knowledge articles

**Symptoms**:
- Knowledge base search returns no results
- Cannot create new articles
- Draft articles not visible
- Publication workflow issues

**Diagnostic Commands**:

```javascript
function diagnoseKnowledgeAccess(username) {
    var originalUser = gs.getUserName();
    
    try {
        gs.setUser(username);
        
        gs.print('=== KNOWLEDGE BASE ACCESS DIAGNOSIS ===');
        gs.print('User: ' + username);
        
        // Test knowledge article access
        var knowledge = new GlideRecord('kb_knowledge');
        knowledge.setLimit(5);
        knowledge.query();
        
        var count = 0;
        while (knowledge.next()) {
            count++;
            gs.print('Article ' + count + ': ' + knowledge.short_description + 
                    ' (State: ' + knowledge.workflow_state + ')');
        }
        
        gs.print('Total accessible articles: ' + count);
        
        // Test article creation
        var testArticle = new GlideRecord('kb_knowledge');
        testArticle.initialize();
        
        if (testArticle.canCreate()) {
            gs.print('✓ User can create knowledge articles');
        } else {
            gs.print('✗ User cannot create knowledge articles');
        }
        
        // Check knowledge-specific roles
        var kbRoles = ['knowledge_manager_cs', 'sn_customerservice_manager'];
        var hasKBRole = false;
        
        kbRoles.forEach(function(role) {
            if (gs.hasRole(role)) {
                hasKBRole = true;
                gs.print('✓ Has knowledge role: ' + role);
            }
        });
        
        if (!hasKBRole && !gs.hasRole('sn_customerservice_admin')) {
            gs.print('✗ User lacks knowledge management roles');
        }
        
    } finally {
        gs.setUser(originalUser);
    }
}
```

**Solutions**:

1. **Missing Knowledge Roles**: Assign knowledge management role
```javascript
function assignKnowledgeRole(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        var roleAssignment = new GlideRecord('sys_user_has_role');
        roleAssignment.initialize();
        roleAssignment.user = user.sys_id;
        roleAssignment.role = getRoleByName('knowledge_manager_cs');
        roleAssignment.insert();
        gs.print('Assigned Knowledge Manager role to: ' + username);
    }
}
```

2. **Article State Issues**: Fix article workflow states
```javascript
function fixArticleStates() {
    // Find articles with invalid states
    var articles = new GlideRecord('kb_knowledge');
    articles.addNullQuery('workflow_state');
    articles.query();
    
    while (articles.next()) {
        articles.workflow_state = 'draft';
        articles.update();
        gs.print('Fixed workflow state for article: ' + articles.short_description);
    }
}
```

### 5. Portal User (Customer) Issues

#### **Problem**: External customers cannot access portal

**Symptoms**:
- Login failures for portal users
- Cannot see own cases
- Profile update issues
- Registration problems

**Diagnostic Script**:

```javascript
function diagnosePortalUserAccess(customerEmail) {
    // Find user by email
    var user = new GlideRecord('sys_user');
    user.addQuery('email', customerEmail);
    user.query();
    
    if (user.next()) {
        gs.print('=== PORTAL USER DIAGNOSIS ===');
        gs.print('Customer: ' + user.name + ' (' + user.email + ')');
        gs.print('Username: ' + user.user_name);
        gs.print('Active: ' + user.active);
        gs.print('Web service access only: ' + user.web_service_access_only);
        
        // Check portal role
        var hasPortalRole = false;
        var roles = new GlideRecord('sys_user_has_role');
        roles.addQuery('user', user.sys_id);
        roles.query();
        
        while (roles.next()) {
            var roleName = roles.role.getRefRecord().name.toString();
            gs.print('Role: ' + roleName);
            if (roleName === 'portal_user_cs') {
                hasPortalRole = true;
            }
        }
        
        if (!hasPortalRole) {
            gs.print('✗ Missing portal_user_cs role');
        } else {
            gs.print('✓ Has portal user role');
        }
        
        // Check cases
        var cases = new GlideRecord('sn_customerservice_case');
        cases.addQuery('caller', user.sys_id);
        cases.query();
        
        gs.print('Customer cases: ' + cases.getRowCount());
        
    } else {
        gs.print('Customer not found with email: ' + customerEmail);
    }
}
```

**Solutions**:

1. **Missing Portal Role**: Assign portal user role
```javascript
function setupPortalUser(customerEmail) {
    var user = new GlideRecord('sys_user');
    user.addQuery('email', customerEmail);
    user.query();
    
    if (user.next()) {
        // Assign portal role
        var roleAssignment = new GlideRecord('sys_user_has_role');
        roleAssignment.initialize();
        roleAssignment.user = user.sys_id;
        roleAssignment.role = getRoleByName('portal_user_cs');
        roleAssignment.insert();
        
        // Update user settings
        user.web_service_access_only = false;
        user.active = true;
        user.update();
        
        gs.print('Setup portal access for: ' + customerEmail);
    }
}
```

2. **Authentication Issues**: Reset user authentication
```javascript
function resetPortalUserAuth(username) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        user.locked_out = false;
        user.failed_attempts = 0;
        user.last_login_time = '';
        user.update();
        
        gs.print('Reset authentication for: ' + username);
        gs.print('User should try logging in again');
    }
}
```

### 6. Permission Escalation Issues

#### **Problem**: Users have inappropriate access levels

**Symptoms**:
- Users can access data they shouldn't
- Unauthorized system modifications
- Privilege escalation attempts
- Security audit failures

**Security Audit Script**:

```javascript
function auditUserPermissions() {
    gs.print('=== SECURITY PERMISSION AUDIT ===');
    
    // Check for users with admin roles in CS context
    var adminUsers = new GlideRecord('sys_user_has_role');
    adminUsers.addQuery('role.name', 'IN', 'admin,sn_customerservice_admin');
    adminUsers.query();
    
    gs.print('Users with admin roles:');
    while (adminUsers.next()) {
        var user = adminUsers.user.getRefRecord();
        var role = adminUsers.role.getRefRecord();
        gs.print('- ' + user.name + ' (' + user.user_name + ') has role: ' + role.name);
    }
    
    // Check for unusual role combinations
    var userRoles = {};
    var roleAssignments = new GlideRecord('sys_user_has_role');
    roleAssignments.addQuery('role.name', 'STARTSWITH', 'sn_customerservice');
    roleAssignments.query();
    
    while (roleAssignments.next()) {
        var userId = roleAssignments.user.toString();
        var roleName = roleAssignments.role.getRefRecord().name.toString();
        
        if (!userRoles[userId]) {
            userRoles[userId] = {
                name: roleAssignments.user.getRefRecord().name.toString(),
                roles: []
            };
        }
        userRoles[userId].roles.push(roleName);
    }
    
    // Check for suspicious role combinations
    gs.print('\nRole combination analysis:');
    for (var userId in userRoles) {
        var userData = userRoles[userId];
        
        // Check if user has multiple CS roles (potential over-privileging)
        if (userData.roles.length > 2) {
            gs.print('⚠ User with multiple CS roles: ' + userData.name + 
                    ' - Roles: ' + userData.roles.join(', '));
        }
        
        // Check for admin + regular user roles
        if (userData.roles.indexOf('sn_customerservice_admin') > -1 && 
            userData.roles.indexOf('sn_customerservice_agent') > -1) {
            gs.print('⚠ User has both admin and agent roles: ' + userData.name);
        }
    }
}
```

**Solutions**:

1. **Remove Excessive Permissions**: Clean up role assignments
```javascript
function removeExcessiveRoles(username, rolesToKeep) {
    var user = new GlideRecord('sys_user');
    if (user.get('user_name', username)) {
        // Remove all CS roles
        var roleAssignments = new GlideRecord('sys_user_has_role');
        roleAssignments.addQuery('user', user.sys_id);
        roleAssignments.addQuery('role.name', 'STARTSWITH', 'sn_customerservice');
        roleAssignments.query();
        
        while (roleAssignments.next()) {
            var roleName = roleAssignments.role.getRefRecord().name.toString();
            if (rolesToKeep.indexOf(roleName) === -1) {
                roleAssignments.deleteRecord();
                gs.print('Removed role ' + roleName + ' from ' + username);
            }
        }
        
        // Add back only approved roles
        rolesToKeep.forEach(function(roleName) {
            var existingAssignment = new GlideRecord('sys_user_has_role');
            existingAssignment.addQuery('user', user.sys_id);
            existingAssignment.addQuery('role.name', roleName);
            existingAssignment.query();
            
            if (!existingAssignment.hasNext()) {
                var newAssignment = new GlideRecord('sys_user_has_role');
                newAssignment.initialize();
                newAssignment.user = user.sys_id;
                newAssignment.role = getRoleByName(roleName);
                newAssignment.insert();
                gs.print('Added approved role ' + roleName + ' to ' + username);
            }
        });
    }
}

// Usage: removeExcessiveRoles('john.doe', ['sn_customerservice_agent']);
```

### 7. Performance Issues Due to Security

#### **Problem**: Slow performance due to security checks

**Symptoms**:
- Slow page loading
- Timeout errors
- Database query performance issues
- ACL evaluation delays

**Performance Analysis**:

```javascript
function analyzeSecurityPerformance() {
    gs.print('=== SECURITY PERFORMANCE ANALYSIS ===');
    
    // Count ACLs by table
    var aclCounts = {};
    var acls = new GlideRecord('sys_security_acl');
    acls.addQuery('active', true);
    acls.query();
    
    while (acls.next()) {
        var tableName = acls.name.toString();
        aclCounts[tableName] = (aclCounts[tableName] || 0) + 1;
    }
    
    gs.print('ACL counts by table:');
    for (var table in aclCounts) {
        if (aclCounts[table] > 10) {
            gs.print('⚠ High ACL count - ' + table + ': ' + aclCounts[table]);
        } else {
            gs.print('✓ Normal ACL count - ' + table + ': ' + aclCounts[table]);
        }
    }
    
    // Check for complex ACL conditions
    var complexACLs = new GlideRecord('sys_security_acl');
    complexACLs.addQuery('active', true);
    complexACLs.addQuery('script', '!=', '');
    complexACLs.orderBy('name');
    complexACLs.query();
    
    gs.print('\nComplex ACLs with scripts:');
    while (complexACLs.next()) {
        var scriptLength = complexACLs.script.toString().length;
        if (scriptLength > 1000) {
            gs.print('⚠ Long ACL script - ' + complexACLs.name + '.' + complexACLs.operation + 
                    ' (' + scriptLength + ' chars)');
        }
    }
}
```

**Optimization Solutions**:

1. **Optimize ACL Scripts**: Simplify complex conditions
```javascript
// Example of optimized ACL condition
function optimizedCaseAccess() {
    // Instead of complex role checking, use simple role validation
    if (gs.hasRole("sn_customerservice_admin")) return true;
    if (gs.hasRole("sn_customerservice_manager")) {
        // Use indexed fields for better performance
        return current.assignment_group.department == gs.getUser().department;
    }
    if (gs.hasRole("sn_customerservice_agent")) {
        // Direct field comparison is faster
        return (current.assigned_to == gs.getUserID());
    }
    return false;
}
```

2. **Cache Role Assignments**: Reduce repeated queries
```javascript
// Cache user roles for session
function cacheUserRoles() {
    var userRoles = [];
    var roles = new GlideRecord('sys_user_has_role');
    roles.addQuery('user', gs.getUserID());
    roles.query();
    
    while (roles.next()) {
        userRoles.push(roles.role.getRefRecord().name.toString());
    }
    
    // Store in user session
    gs.getSession().putProperty('cached_user_roles', userRoles.join(','));
}
```

## Monitoring and Alerting

### Security Event Monitoring

```javascript
// Set up security event monitoring
function setupSecurityMonitoring() {
    gs.print('Setting up security monitoring...');
    
    // Monitor failed login attempts
    var failedLoginRule = new GlideRecord('sysevent_email_action');
    failedLoginRule.initialize();
    failedLoginRule.name = 'CS Portal - Failed Login Alert';
    failedLoginRule.event_name = 'login.failed';
    failedLoginRule.active = true;
    failedLoginRule.recipients = 'security@company.com';
    failedLoginRule.subject = 'Failed login attempt - CS Portal';
    failedLoginRule.message_html = 'User ${user} failed to login to CS Portal from ${ip_address}';
    failedLoginRule.insert();
    
    gs.print('Security monitoring configured');
}
```

### Regular Security Checks

```javascript
// Daily security check script (schedule as daily job)
function dailySecurityCheck() {
    gs.print('=== DAILY SECURITY CHECK ===');
    
    var issues = [];
    
    // Check for inactive users with active roles
    var inactiveUsers = new GlideRecord('sys_user');
    inactiveUsers.addQuery('active', false);
    inactiveUsers.query();
    
    while (inactiveUsers.next()) {
        var roleCount = new GlideRecord('sys_user_has_role');
        roleCount.addQuery('user', inactiveUsers.sys_id);
        roleCount.query();
        
        if (roleCount.getRowCount() > 0) {
            issues.push('Inactive user with roles: ' + inactiveUsers.user_name);
        }
    }
    
    // Check for recently modified ACLs
    var recentACLs = new GlideRecord('sys_security_acl');
    var yesterday = new GlideDateTime();
    yesterday.addDaysUTC(-1);
    recentACLs.addQuery('sys_updated_on', '>', yesterday);
    recentACLs.query();
    
    if (recentACLs.getRowCount() > 0) {
        issues.push('ACLs modified in last 24 hours: ' + recentACLs.getRowCount());
    }
    
    // Report issues
    if (issues.length > 0) {
        gs.print('Security issues found:');
        issues.forEach(function(issue) {
            gs.print('- ' + issue);
        });
        
        // Send alert (implement notification logic)
        gs.eventQueue('security.daily.issues', null, issues.join('\n'));
    } else {
        gs.print('No security issues found');
    }
}
```

## Best Practices for Prevention

### 1. Regular Maintenance Tasks

```javascript
// Weekly security maintenance
function weeklySecurityMaintenance() {
    // Clean up test users
    var testUsers = new GlideRecord('sys_user');
    testUsers.addQuery('user_name', 'STARTSWITH', 'test.');
    testUsers.addQuery('sys_created_on', '<', gs.daysAgoStart(30));
    testUsers.query();
    
    while (testUsers.next()) {
        gs.print('Removing old test user: ' + testUsers.user_name);
        testUsers.deleteRecord();
    }
    
    // Audit role assignments
    auditUserPermissions();
    
    // Check ACL performance
    analyzeSecurityPerformance();
}
```

### 2. Security Documentation

Keep security documentation up to date:
- Role assignment justifications
- ACL modification logs
- Security incident records
- User access reviews

### 3. Training and Awareness

Regular security training should cover:
- Proper role assignment procedures
- Security incident reporting
- Data classification guidelines
- Access control best practices

## Emergency Procedures

### Security Breach Response

```javascript
// Emergency security lockdown
function emergencySecurityLockdown() {
    gs.print('=== EMERGENCY SECURITY LOCKDOWN ===');
    
    // Disable all portal users except admins
    var portalUsers = new GlideRecord('sys_user_has_role');
    portalUsers.addQuery('role.name', 'portal_user_cs');
    portalUsers.query();
    
    while (portalUsers.next()) {
        var user = portalUsers.user.getRefRecord();
        user.active = false;
        user.update();
        gs.print('Disabled portal user: ' + user.user_name);
    }
    
    // Log security event
    gs.eventQueue('security.emergency.lockdown', null, 'Emergency lockdown initiated');
    
    gs.print('Emergency lockdown completed');
}

// Restore access after security review
function restoreSecurityAccess() {
    // Only run after security review and approval
    var portalUsers = new GlideRecord('sys_user');
    portalUsers.addQuery('active', false);
    portalUsers.addQuery('comments', 'CONTAINS', 'Emergency lockdown');
    portalUsers.query();
    
    while (portalUsers.next()) {
        portalUsers.active = true;
        portalUsers.comments = portalUsers.comments + '\nAccess restored after security review';
        portalUsers.update();
        gs.print('Restored access for: ' + portalUsers.user_name);
    }
}
```

## Contact Information

### Security Team Contacts
- **Security Administrator**: security-admin@company.com
- **ServiceNow Administrator**: servicenow-admin@company.com  
- **IT Help Desk**: helpdesk@company.com

### Escalation Procedures
1. **Level 1**: Local IT support
2. **Level 2**: ServiceNow administrators
3. **Level 3**: Security team
4. **Level 4**: Vendor support

This troubleshooting guide should be regularly updated based on new security issues encountered and lessons learned from security incidents.