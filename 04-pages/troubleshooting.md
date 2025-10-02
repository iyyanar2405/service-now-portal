# Portal Pages Troubleshooting Guide

## Common Issues and Solutions

This document provides solutions to common issues encountered when working with ServiceNow Engagement Center portal pages.

## Table of Contents

1. [Page Loading Issues](#page-loading-issues)
2. [Navigation Problems](#navigation-problems)
3. [Widget Display Issues](#widget-display-issues)
4. [Permission and Access Problems](#permission-and-access-problems)
5. [Performance Issues](#performance-issues)
6. [Configuration Problems](#configuration-problems)
7. [Mobile Responsiveness Issues](#mobile-responsiveness-issues)
8. [Debug and Diagnostic Tools](#debug-and-diagnostic-tools)

## Page Loading Issues

### Issue: Pages Not Loading or Showing Blank

**Symptoms:**
- Portal page displays blank content
- Page loads but shows "Page not found" error
- Infinite loading spinner

**Common Causes:**
- Incorrect page ID or URL
- Missing or inactive page record
- Portal configuration issues
- Theme or CSS conflicts

**Solutions:**

#### 1. Verify Page Configuration
```javascript
// Check if page exists and is active
var page = new GlideRecord('sp_page');
page.addQuery('id', 'your_page_id');
page.query();

if (page.next()) {
    gs.info('Page found: ' + page.title + ' (Active: ' + page.active + ')');
    if (!page.active) {
        page.active = true;
        page.update();
        gs.info('Page activated');
    }
} else {
    gs.error('Page not found: your_page_id');
}
```

#### 2. Check Portal Configuration
```javascript
// Verify portal is active and configured
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();

if (portal.next()) {
    gs.info('Portal: ' + portal.title + ' (Active: ' + portal.active + ')');
    gs.info('Home Page: ' + portal.home_page);
    gs.info('Theme: ' + portal.theme);
} else {
    gs.error('Portal not found');
}
```

#### 3. Clear Browser Cache
- Clear browser cache and cookies
- Try incognito/private browsing mode
- Disable browser extensions
- Hard refresh (Ctrl+F5 or Cmd+Shift+R)

### Issue: Page Loads but Content is Missing

**Symptoms:**
- Page header loads but main content is empty
- Some widgets display, others don't
- Intermittent content loading

**Solutions:**

#### 1. Check Widget Configurations
```javascript
// Verify widget instances on the page
var instances = new GlideRecord('sp_instance');
instances.addQuery('page', 'page_sys_id_here');
instances.query();

while (instances.next()) {
    var widget = instances.widget.getRefRecord();
    gs.info('Widget: ' + widget.name + ' (Active: ' + widget.active + ')');
    
    if (!widget.active) {
        widget.active = true;
        widget.update();
        gs.info('Widget activated: ' + widget.name);
    }
}
```

#### 2. Validate Widget Dependencies
- Ensure all required widgets are installed
- Check widget HTML, CSS, and client scripts for errors
- Verify server script functionality

## Navigation Problems

### Issue: Navigation Menu Not Displaying

**Symptoms:**
- Menu items missing from navigation
- Dropdown menus not working
- Mobile hamburger menu not functioning

**Solutions:**

#### 1. Check Menu Configuration
```javascript
// Verify header menu exists and has items
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();

if (portal.next() && portal.header_menu) {
    var menu = portal.header_menu.getRefRecord();
    gs.info('Header Menu: ' + menu.name);
    
    // Check menu items
    var items = new GlideRecord('sp_header_menu_item');
    items.addQuery('sp_header_menu', menu.sys_id);
    items.addQuery('active', true);
    items.query();
    
    gs.info('Active Menu Items: ' + items.getRowCount());
}
```

#### 2. Re-run Navigation Setup
```javascript
// Execute navigation setup script
// (Copy content from navigation-setup.js and run in background scripts)
```

### Issue: Menu Items Not Visible for Certain Users

**Symptoms:**
- Some users see different menu items
- Role-based menu items not displaying correctly
- Inconsistent menu visibility

**Solutions:**

#### 1. Check Role Assignments
```javascript
// Verify user roles
function checkUserRoles(userId) {
    var userRoles = new GlideRecord('sys_user_has_role');
    userRoles.addQuery('user', userId);
    userRoles.query();
    
    var roles = [];
    while (userRoles.next()) {
        roles.push(userRoles.role.name.toString());
    }
    
    gs.info('User roles: ' + roles.join(', '));
    return roles;
}

// Check for specific user
checkUserRoles('user_sys_id_here');
```

#### 2. Update Menu Item Roles
```javascript
// Update menu item role requirements
var menuItem = new GlideRecord('sp_header_menu_item');
menuItem.addQuery('title', 'Menu Item Title');
menuItem.query();

if (menuItem.next()) {
    menuItem.roles = 'sn_customerservice_agent,sn_customerservice_manager';
    menuItem.update();
    gs.info('Menu item roles updated');
}
```

## Widget Display Issues

### Issue: Widgets Not Loading or Displaying Errors

**Symptoms:**
- Widget shows error message
- Widget container is empty
- JavaScript console errors

**Solutions:**

#### 1. Check Widget Server Script
```javascript
// Test widget server script functionality
var widget = new GlideRecord('sp_widget');
widget.addQuery('id', 'widget_id_here');
widget.query();

if (widget.next()) {
    gs.info('Widget: ' + widget.name);
    gs.info('Has Server Script: ' + (widget.script ? 'Yes' : 'No'));
    
    // Check for script errors
    if (widget.script) {
        try {
            eval(widget.script);
            gs.info('Server script syntax OK');
        } catch (e) {
            gs.error('Server script error: ' + e.message);
        }
    }
}
```

#### 2. Validate Widget HTML Template
- Check for syntax errors in HTML
- Ensure proper AngularJS directive usage
- Validate Bootstrap classes and structure

#### 3. Review Client Controller
- Check browser console for JavaScript errors
- Validate AngularJS controller syntax
- Ensure proper scope variable binding

### Issue: Widget Data Not Loading

**Symptoms:**
- Widget displays but shows no data
- Loading indicators persist
- Empty tables or lists

**Solutions:**

#### 1. Check Data Access Permissions
```javascript
// Test table access for widget data
function testTableAccess(tableName) {
    var gr = new GlideRecord(tableName);
    gr.setLimit(1);
    gr.query();
    
    if (gr.next()) {
        gs.info('Table access OK: ' + tableName);
        return true;
    } else {
        gs.error('No access or no data: ' + tableName);
        return false;
    }
}

// Test for common tables
testTableAccess('sn_customerservice_case');
testTableAccess('kb_knowledge');
```

#### 2. Verify ACL Permissions
```javascript
// Check ACLs for table access
function checkACLs(tableName) {
    var acl = new GlideRecord('sys_security_acl');
    acl.addQuery('name', tableName);
    acl.addQuery('operation', 'read');
    acl.query();
    
    while (acl.next()) {
        gs.info('ACL: ' + acl.name + ' - ' + acl.operation);
        gs.info('Roles: ' + acl.roles);
        gs.info('Condition: ' + acl.condition);
    }
}

checkACLs('sn_customerservice_case');
```

## Permission and Access Problems

### Issue: Access Denied Errors

**Symptoms:**
- "Access Denied" messages
- Pages redirect to login
- Features not available to certain users

**Solutions:**

#### 1. Verify User Roles
```javascript
// Add required roles to user
function addRoleToUser(userId, roleName) {
    var userRole = new GlideRecord('sys_user_has_role');
    userRole.addQuery('user', userId);
    userRole.addQuery('role.name', roleName);
    userRole.query();
    
    if (!userRole.next()) {
        userRole.initialize();
        userRole.user = userId;
        
        // Find role
        var role = new GlideRecord('sys_user_role');
        role.addQuery('name', roleName);
        role.query();
        
        if (role.next()) {
            userRole.role = role.sys_id;
            userRole.insert();
            gs.info('Role added: ' + roleName + ' to user: ' + userId);
        }
    }
}

// Example usage
addRoleToUser('user_sys_id', 'sn_customerservice_agent');
```

#### 2. Check Page Access Settings
```javascript
// Update page roles
var page = new GlideRecord('sp_page');
page.addQuery('id', 'page_id_here');
page.query();

if (page.next()) {
    page.roles = 'sn_customerservice_agent,sn_customerservice_manager';
    page.update();
    gs.info('Page roles updated');
}
```

### Issue: Role-Based Content Not Working

**Solutions:**

#### 1. Update Widget Role Checking
```javascript
// Example server script for role-based content
(function() {
    // Check if user has required role
    data.hasAgentRole = gs.hasRole('sn_customerservice_agent');
    data.hasManagerRole = gs.hasRole('sn_customerservice_manager');
    
    // Load different data based on role
    if (data.hasManagerRole) {
        // Load manager-specific data
        data.showManagerFeatures = true;
    } else if (data.hasAgentRole) {
        // Load agent-specific data
        data.showAgentFeatures = true;
    }
})();
```

## Performance Issues

### Issue: Slow Page Loading

**Symptoms:**
- Pages take long time to load
- Widgets load slowly
- Browser becomes unresponsive

**Solutions:**

#### 1. Optimize Database Queries
```javascript
// Optimize widget server script queries
(function() {
    // Instead of this (slow):
    // var gr = new GlideRecord('sn_customerservice_case');
    // gr.query();
    
    // Use this (fast):
    var gr = new GlideRecord('sn_customerservice_case');
    gr.addQuery('state', '!=', 'Closed');
    gr.orderByDesc('sys_created_on');
    gr.setLimit(25);
    gr.query();
})();
```

#### 2. Implement Pagination
```javascript
// Add pagination to widget
(function() {
    var limit = options.page_size || 25;
    var offset = (input.page || 0) * limit;
    
    var gr = new GlideRecord('sn_customerservice_case');
    gr.setLimit(limit);
    gr.setOffset(offset);
    gr.query();
    
    data.cases = [];
    while (gr.next()) {
        data.cases.push({
            sys_id: gr.sys_id.toString(),
            number: gr.number.toString(),
            short_description: gr.short_description.toString()
        });
    }
    
    data.hasMore = gr.hasNext();
})();
```

#### 3. Enable Caching
```javascript
// Add caching to expensive operations
(function() {
    var cacheKey = 'case_stats_' + gs.getUserID();
    var cached = gs.getCache().get(cacheKey);
    
    if (cached) {
        data.stats = JSON.parse(cached);
    } else {
        // Expensive calculation
        data.stats = calculateStats();
        
        // Cache for 5 minutes
        gs.getCache().put(cacheKey, JSON.stringify(data.stats), 300);
    }
})();
```

### Issue: High Memory Usage

**Solutions:**

#### 1. Optimize Widget Memory Usage
- Avoid loading large datasets in single queries
- Implement lazy loading for images and content
- Clear unused variables and objects

#### 2. Client-Side Optimization
```javascript
// Optimize AngularJS controller
function($scope, spUtil, $timeout) {
    var c = this;
    
    // Use track by for ng-repeat performance
    c.trackByFn = function(index, item) {
        return item.sys_id;
    };
    
    // Debounce search input
    c.searchDebounced = function() {
        if (c.searchTimeout) {
            $timeout.cancel(c.searchTimeout);
        }
        
        c.searchTimeout = $timeout(function() {
            c.performSearch();
        }, 300);
    };
    
    // Clean up on destroy
    $scope.$on('$destroy', function() {
        if (c.searchTimeout) {
            $timeout.cancel(c.searchTimeout);
        }
    });
}
```

## Configuration Problems

### Issue: Pages Not Following Theme

**Solutions:**

#### 1. Check Theme Assignment
```javascript
// Verify portal theme
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();

if (portal.next()) {
    var theme = portal.theme.getRefRecord();
    gs.info('Portal Theme: ' + theme.name);
    gs.info('Theme Active: ' + theme.active);
}
```

#### 2. Update Theme CSS
```javascript
// Add missing CSS to theme
var theme = new GlideRecord('sp_theme');
theme.addQuery('name', 'Customer Service Theme');
theme.query();

if (theme.next()) {
    // Add custom CSS
    var additionalCSS = '\n/* Portal Pages Fixes */\n.page-container { padding: 20px; }';
    theme.css += additionalCSS;
    theme.update();
}
```

### Issue: URL Routing Problems

**Solutions:**

#### 1. Check URL Suffix Configuration
```javascript
// Verify portal URL configuration
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();

if (portal.next()) {
    gs.info('Portal URL Suffix: ' + portal.url_suffix);
    gs.info('Home Page: ' + portal.home_page);
    
    // Check if home page exists
    var homePage = portal.home_page.getRefRecord();
    if (homePage.isValidRecord()) {
        gs.info('Home page exists: ' + homePage.id);
    } else {
        gs.error('Home page not found');
    }
}
```

## Mobile Responsiveness Issues

### Issue: Pages Not Mobile Friendly

**Solutions:**

#### 1. Add Responsive CSS
```css
/* Add to theme or portal CSS */
@media (max-width: 768px) {
    .container-fluid {
        padding-left: 15px;
        padding-right: 15px;
    }
    
    .col-md-6,
    .col-md-4,
    .col-md-8 {
        margin-bottom: 20px;
    }
    
    .table-responsive {
        font-size: 14px;
    }
    
    .btn {
        min-width: 44px;
        min-height: 44px;
    }
}
```

#### 2. Update Widget Templates for Mobile
```html
<!-- Use responsive Bootstrap classes -->
<div class="container-fluid">
    <div class="row">
        <div class="col-12 col-md-8">
            <!-- Main content -->
        </div>
        <div class="col-12 col-md-4">
            <!-- Sidebar -->
        </div>
    </div>
</div>
```

### Issue: Touch Navigation Not Working

**Solutions:**

#### 1. Enable Touch-Friendly Navigation
```javascript
// Update portal for touch support
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();

if (portal.next()) {
    portal.touch_friendly = true;
    portal.update();
}
```

#### 2. Add Touch CSS
```css
/* Touch-friendly styles */
.nav-link,
.btn,
.dropdown-toggle {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
}

@media (pointer: coarse) {
    .table td,
    .table th {
        padding: 12px 8px;
    }
}
```

## Debug and Diagnostic Tools

### Page Debug Information

```javascript
// Get comprehensive page debug info
function getPageDebugInfo(pageId) {
    var info = {
        page: null,
        widgets: [],
        containers: [],
        issues: []
    };
    
    // Get page record
    var page = new GlideRecord('sp_page');
    page.addQuery('id', pageId);
    page.query();
    
    if (page.next()) {
        info.page = {
            sys_id: page.sys_id.toString(),
            title: page.title.toString(),
            active: page.active.toString(),
            roles: page.roles.toString()
        };
        
        // Get containers and widgets
        var containers = new GlideRecord('sp_container');
        containers.addQuery('sp_page', page.sys_id);
        containers.query();
        
        while (containers.next()) {
            var containerInfo = {
                name: containers.name.toString(),
                bootstrap_alt: containers.bootstrap_alt.toString(),
                widgets: []
            };
            
            // Get widgets in container
            var instances = new GlideRecord('sp_instance');
            instances.addQuery('sp_container', containers.sys_id);
            instances.orderBy('order');
            instances.query();
            
            while (instances.next()) {
                var widget = instances.sp_widget.getRefRecord();
                containerInfo.widgets.push({
                    name: widget.name.toString(),
                    id: widget.id.toString(),
                    active: widget.active.toString(),
                    order: instances.order.toString()
                });
            }
            
            info.containers.push(containerInfo);
        }
        
        // Check for common issues
        if (!page.active) {
            info.issues.push('Page is not active');
        }
        
        if (info.containers.length === 0) {
            info.issues.push('Page has no containers');
        }
        
    } else {
        info.issues.push('Page not found: ' + pageId);
    }
    
    return info;
}

// Usage
var debugInfo = getPageDebugInfo('home');
gs.info('Debug Info: ' + JSON.stringify(debugInfo, null, 2));
```

### Performance Monitoring

```javascript
// Monitor page performance
function monitorPagePerformance(pageId) {
    var startTime = new GlideDateTime();
    
    // Simulate page load operations
    var page = new GlideRecord('sp_page');
    page.get('id', pageId);
    
    var containers = new GlideRecord('sp_container');
    containers.addQuery('sp_page', page.sys_id);
    containers.query();
    
    var endTime = new GlideDateTime();
    var duration = endTime.getNumericValue() - startTime.getNumericValue();
    
    gs.info('Page load time for ' + pageId + ': ' + duration + 'ms');
    
    if (duration > 3000) {
        gs.warn('Slow page load detected: ' + pageId);
    }
}
```

### Quick Fix Script

```javascript
// Run this script to fix common page issues
function quickFixPortalPages() {
    gs.info('=== Portal Pages Quick Fix ===');
    
    // 1. Activate all portal pages
    var pages = new GlideRecord('sp_page');
    pages.addQuery('id', 'STARTSWITH', 'cs_');
    pages.addQuery('active', false);
    pages.query();
    
    while (pages.next()) {
        pages.active = true;
        pages.update();
        gs.info('Activated page: ' + pages.id);
    }
    
    // 2. Activate all widgets
    var widgets = new GlideRecord('sp_widget');
    widgets.addQuery('id', 'CONTAINS', '_cs');
    widgets.addQuery('active', false);
    widgets.query();
    
    while (widgets.next()) {
        widgets.active = true;
        widgets.update();
        gs.info('Activated widget: ' + widgets.id);
    }
    
    // 3. Ensure portal is active
    var portal = new GlideRecord('sp_portal');
    portal.addQuery('url_suffix', 'customer_engagement_portal');
    portal.query();
    
    if (portal.next()) {
        portal.active = true;
        portal.update();
        gs.info('Portal activated');
    }
    
    gs.info('=== Quick Fix Complete ===');
}

// Run the fix
quickFixPortalPages();
```

## Emergency Recovery

### Complete Page Reset

```javascript
// CAUTION: This will reset all portal pages
function emergencyPageReset() {
    gs.warn('=== EMERGENCY PAGE RESET ===');
    gs.warn('This will delete and recreate all portal pages');
    
    // Delete existing pages (uncomment if needed)
    /*
    var pages = new GlideRecord('sp_page');
    pages.addQuery('id', 'STARTSWITH', 'cs_');
    pages.query();
    pages.deleteMultiple();
    */
    
    // Re-run page creation script
    // (Copy and execute create-pages.js content here)
    
    gs.info('Emergency reset complete - please test thoroughly');
}
```

### Backup and Restore

```javascript
// Backup page configurations
function backupPageConfigs() {
    var backup = {
        timestamp: new GlideDateTime().toString(),
        pages: [],
        widgets: [],
        containers: []
    };
    
    // Backup pages
    var pages = new GlideRecord('sp_page');
    pages.query();
    
    while (pages.next()) {
        backup.pages.push({
            sys_id: pages.sys_id.toString(),
            id: pages.id.toString(),
            title: pages.title.toString(),
            roles: pages.roles.toString(),
            active: pages.active.toString()
        });
    }
    
    // Save backup to system property
    gs.setProperty('portal.backup.config', JSON.stringify(backup));
    gs.info('Backup saved with ' + backup.pages.length + ' pages');
}
```

## Getting Help

### When to Contact Support

Contact ServiceNow support or your system administrator when:

- Issues persist after trying all troubleshooting steps
- System-wide performance problems occur
- Database corruption is suspected
- Security-related access issues cannot be resolved
- Platform upgrades cause widespread problems

### Information to Provide

When reporting issues, include:

1. **Error Details**: Exact error messages and screenshots
2. **User Information**: Affected users and their roles
3. **Browser Information**: Browser type and version
4. **Steps to Reproduce**: Detailed steps that cause the issue
5. **Environment**: Instance type (dev/test/prod) and ServiceNow version
6. **Recent Changes**: Any recent modifications or updates

### Self-Service Resources

- **ServiceNow Documentation**: [docs.servicenow.com](https://docs.servicenow.com)
- **Community Forums**: [community.servicenow.com](https://community.servicenow.com)
- **Developer Portal**: [developer.servicenow.com](https://developer.servicenow.com)
- **Knowledge Base**: Search your instance's knowledge base

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Review Schedule**: Monthly  
**Contact**: ServiceNow Development Team