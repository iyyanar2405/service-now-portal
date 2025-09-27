/**
 * ServiceNow Scripting Reference Guide
 * Comprehensive examples for common ServiceNow scripting locations and APIs
 * 
 * @author ServiceNow Developer
 * @date 2025-09-22
 * @version 1.0
 */

// ============================================================================
// SCRIPTING LOCATIONS OVERVIEW
// ============================================================================

/**
 * 1. BUSINESS RULES
 * - Server-side scripts that run when database operations occur
 * - Timing: before, after, async, display
 */

// Business Rule Example - Before Insert/Update
(function executeRule(current, previous /*null when async*/) {
    
    // Auto-populate fields
    if (current.state == '1' && current.assigned_to.nil()) {
        current.assigned_to = gs.getUserID();
        current.assignment_group = gs.getUser().getRecord().department;
    }
    
    // Validation
    if (current.priority == '1' && current.assignment_group.nil()) {
        gs.addErrorMessage('Critical incidents must have an assignment group');
        current.setAbortAction(true);
    }
    
    // Calculate SLA
    if (current.isNewRecord() || current.priority.changes()) {
        current.calculateSLA();
    }
    
})(current, previous);

/**
 * 2. CLIENT SCRIPTS
 * - Run in the browser on form load, field changes, etc.
 * - Types: onLoad, onChange, onSubmit, onCellEdit
 */

// Client Script Example - onLoad
function onLoad() {
    // Hide fields based on user role
    if (!g_user.hasRole('admin')) {
        g_form.setVisible('approval_history', false);
        g_form.setMandatory('justification', true);
    }
    
    // Set default values
    if (g_form.isNewRecord()) {
        g_form.setValue('requested_for', g_user.userID);
        g_form.setValue('request_date', gs.nowDateTime());
    }
}

// Client Script Example - onChange
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || newValue === '') return;
    
    // Dynamic field updates based on category
    if (control === 'category') {
        switch (newValue) {
            case 'hardware':
                g_form.setVisible('computer_name', true);
                g_form.setMandatory('computer_name', true);
                break;
            case 'software':
                g_form.setVisible('software_license', true);
                g_form.clearValue('computer_name');
                break;
            default:
                g_form.setVisible('computer_name', false);
                g_form.setVisible('software_license', false);
        }
    }
    
    // Auto-populate related fields
    if (control === 'assigned_to') {
        var ga = new GlideAjax('UserUtilsAjax');
        ga.addParam('sysparm_name', 'getUserDetails');
        ga.addParam('sysparm_user_id', newValue);
        ga.getXMLAnswer(function(answer) {
            var userDetails = JSON.parse(answer);
            g_form.setValue('assignment_group', userDetails.department);
            g_form.setValue('location', userDetails.location);
        });
    }
}

/**
 * 3. SCRIPT INCLUDES
 * - Reusable server-side JavaScript classes and functions
 */

// Script Include Example
var IncidentUtils = Class.create();
IncidentUtils.prototype = {
    initialize: function() {
        this.tableName = 'incident';
    },
    
    // Get incidents by priority
    getIncidentsByPriority: function(priority) {
        var gr = new GlideRecord(this.tableName);
        gr.addQuery('priority', priority);
        gr.addQuery('state', 'NOT IN', '6,7'); // Not resolved/closed
        gr.orderBy('sys_created_on');
        gr.query();
        
        var incidents = [];
        while (gr.next()) {
            incidents.push({
                number: gr.getValue('number'),
                short_description: gr.getValue('short_description'),
                assigned_to: gr.getDisplayValue('assigned_to'),
                created: gr.getValue('sys_created_on')
            });
        }
        return incidents;
    },
    
    // Calculate incident metrics
    calculateMetrics: function(assignmentGroup) {
        var gr = new GlideAggregate('incident');
        gr.addQuery('assignment_group', assignmentGroup);
        gr.addQuery('sys_created_on', '>=', gs.daysAgoStart(30));
        gr.addAggregate('COUNT');
        gr.groupBy('state');
        gr.query();
        
        var metrics = {};
        while (gr.next()) {
            var state = gr.getValue('state');
            var count = gr.getAggregate('COUNT');
            metrics[state] = parseInt(count);
        }
        return metrics;
    },
    
    // Auto-assign incident
    autoAssignIncident: function(incidentSysId) {
        var incident = new GlideRecord('incident');
        if (incident.get(incidentSysId)) {
            // Find least loaded user in assignment group
            var assignee = this._findLeastLoadedUser(incident.assignment_group);
            if (assignee) {
                incident.assigned_to = assignee;
                incident.state = '2'; // In Progress
                incident.update();
                return true;
            }
        }
        return false;
    },
    
    _findLeastLoadedUser: function(groupSysId) {
        // Implementation to find user with least active incidents
        var userLoads = {};
        
        // Get group members
        var grMembers = new GlideRecord('sys_user_grmember');
        grMembers.addQuery('group', groupSysId);
        grMembers.query();
        
        while (grMembers.next()) {
            var userId = grMembers.getValue('user');
            
            // Count active incidents
            var grIncidents = new GlideRecord('incident');
            grIncidents.addQuery('assigned_to', userId);
            grIncidents.addQuery('state', 'NOT IN', '6,7');
            grIncidents.query();
            
            userLoads[userId] = grIncidents.getRowCount();
        }
        
        // Find user with minimum load
        var minLoad = Number.MAX_VALUE;
        var selectedUser = null;
        
        for (var userId in userLoads) {
            if (userLoads[userId] < minLoad) {
                minLoad = userLoads[userId];
                selectedUser = userId;
            }
        }
        
        return selectedUser;
    },
    
    type: 'IncidentUtils'
};

// ============================================================================
// GLIDERECORD EXAMPLES
// ============================================================================

/**
 * GlideRecord - Database Operations
 */

// Basic Query Examples
function glideRecordExamples() {
    
    // 1. Simple Query
    var gr = new GlideRecord('incident');
    gr.addQuery('state', '1'); // New incidents
    gr.addQuery('priority', '1'); // Critical priority
    gr.orderByDesc('sys_created_on');
    gr.setLimit(10);
    gr.query();
    
    while (gr.next()) {
        gs.info('Incident: ' + gr.getValue('number') + ' - ' + gr.getValue('short_description'));
    }
    
    // 2. Complex Queries with OR conditions
    var gr2 = new GlideRecord('task');
    var qc = gr2.addQuery('priority', '1');
    qc.addOrCondition('priority', '2');
    gr2.addQuery('state', 'NOT IN', '3,7'); // Not resolved/closed
    gr2.query();
    
    // 3. Encoded Query (useful for complex conditions)
    var gr3 = new GlideRecord('incident');
    gr3.addEncodedQuery('priority=1^ORpriority=2^state!=6^state!=7');
    gr3.query();
    
    // 4. Date Queries
    var gr4 = new GlideRecord('incident');
    gr4.addQuery('sys_created_on', '>=', gs.daysAgoStart(7)); // Last 7 days
    gr4.addQuery('sys_created_on', '<', gs.daysAgoEnd(0)); // Before today
    gr4.query();
    
    // 5. NULL and NOT NULL queries
    var gr5 = new GlideRecord('incident');
    gr5.addNullQuery('assigned_to'); // Unassigned
    // gr5.addNotNullQuery('assigned_to'); // Assigned
    gr5.query();
    
    // 6. Insert Record
    var newIncident = new GlideRecord('incident');
    newIncident.initialize();
    newIncident.setValue('short_description', 'System Issue');
    newIncident.setValue('description', 'Detailed description of the issue');
    newIncident.setValue('caller_id', gs.getUserID());
    newIncident.setValue('category', 'software');
    newIncident.setValue('subcategory', 'email');
    newIncident.setValue('priority', '3');
    newIncident.setValue('urgency', '3');
    newIncident.setValue('impact', '3');
    var incidentSysId = newIncident.insert();
    
    // 7. Update Record
    var updateGr = new GlideRecord('incident');
    if (updateGr.get(incidentSysId)) {
        updateGr.setValue('state', '2'); // In Progress
        updateGr.setValue('assigned_to', gs.getUserID());
        updateGr.setValue('assignment_group', 'IT Support');
        updateGr.update();
    }
    
    // 8. Delete Record (use with caution)
    var deleteGr = new GlideRecord('incident');
    if (deleteGr.get('some_sys_id')) {
        deleteGr.deleteRecord();
    }
    
    // 9. GlideAggregate for Reporting
    var ga = new GlideAggregate('incident');
    ga.addQuery('sys_created_on', '>=', gs.daysAgoStart(30));
    ga.addAggregate('COUNT');
    ga.addAggregate('AVG', 'priority');
    ga.groupBy('assignment_group');
    ga.orderByAggregate('COUNT');
    ga.query();
    
    while (ga.next()) {
        var group = ga.getDisplayValue('assignment_group');
        var count = ga.getAggregate('COUNT');
        var avgPriority = ga.getAggregate('AVG', 'priority');
        gs.info('Group: ' + group + ', Count: ' + count + ', Avg Priority: ' + avgPriority);
    }
}

// ============================================================================
// GLIDESYSTEM EXAMPLES
// ============================================================================

/**
 * GlideSystem (gs) - System Utilities
 */

function glideSystemExamples() {
    
    // 1. User Information
    var currentUser = gs.getUserID();
    var userName = gs.getUserName();
    var userDisplayName = gs.getUserDisplayName();
    
    gs.info('Current User: ' + userDisplayName + ' (' + userName + ')');
    
    // 2. Date/Time Functions
    var now = gs.now(); // Current date/time
    var nowDateTime = gs.nowDateTime(); // Current date/time with time
    var yesterday = gs.daysAgo(1);
    var weekStart = gs.daysAgoStart(7);
    var monthEnd = gs.daysAgoEnd(-30);
    
    // Date formatting
    var formattedDate = gs.dateGenerate('2025-01-15', '10:30:00');
    var dateFormat = gs.getDisplayValueFor('incident', 'sys_created_on', now);
    
    // 3. Logging
    gs.info('Information message');
    gs.warn('Warning message');
    gs.error('Error message');
    gs.debug('Debug message');
    
    // 4. Properties and Configuration
    var instanceName = gs.getProperty('instance_name');
    var maxAttachmentSize = gs.getProperty('com.glideapp.attachment.max_size');
    
    // Custom properties
    gs.setProperty('custom.property.name', 'value');
    var customValue = gs.getProperty('custom.property.name', 'default_value');
    
    // 5. Messages and Notifications
    gs.addInfoMessage('Operation completed successfully');
    gs.addErrorMessage('An error occurred during processing');
    
    // 6. Session Information
    var sessionId = gs.getSessionID();
    var sessionToken = gs.getSessionToken();
    
    // 7. System Information
    var buildDate = gs.getBuildDate();
    var buildName = gs.getBuildName();
    var nodeName = gs.getNodeName();
    
    // 8. URL Generation
    var baseUrl = gs.getProperty('glide.servlet.uri');
    var recordUrl = gs.getProperty('glide.servlet.uri') + 'incident.do?sys_id=' + incidentSysId;
    
    // 9. Utilities
    var guid = gs.generateGUID();
    var encodedString = gs.base64Encode('text to encode');
    var decodedString = gs.base64Decode(encodedString);
    
    // URL encoding
    var encoded = gs.urlEncode('string with spaces & special chars');
    var decoded = gs.urlDecode(encoded);
    
    // 10. Table Utilities
    var tableExists = gs.tableExists('custom_table');
    var fieldExists = gs.fieldExists('incident', 'custom_field');
}

// ============================================================================
// GLIDEFORM EXAMPLES (CLIENT-SIDE)
// ============================================================================

/**
 * GlideForm (g_form) - Form Manipulation
 * Note: These examples are for client-side scripts only
 */

// Form Control Examples (Client Scripts)
function glideFormExamples() {
    
    // 1. Field Visibility
    g_form.setVisible('approval_history', false);
    g_form.setDisplay('comments', false); // Also hides label
    
    var isVisible = g_form.isVisible('assigned_to');
    
    // 2. Field Values
    g_form.setValue('priority', '1');
    g_form.setValue('assigned_to', g_user.userID);
    
    var currentValue = g_form.getValue('state');
    var displayValue = g_form.getDisplayValue('assigned_to');
    
    // Clear field
    g_form.clearValue('assignment_group');
    
    // 3. Field Properties
    g_form.setMandatory('justification', true);
    g_form.setReadOnly('number', true);
    g_form.setDisabled('submit_button', false);
    
    var isMandatory = g_form.isMandatory('description');
    var isReadOnly = g_form.isReadOnly('number');
    
    // 4. Field Styling
    g_form.setFieldStyle('priority', 'color: red; font-weight: bold;');
    g_form.clearFieldStyle('priority');
    
    // 5. Choice Lists (Select Boxes)
    g_form.addOption('category', 'new_option', 'New Option Label');
    g_form.removeOption('category', 'old_option');
    g_form.clearOptions('subcategory');
    
    // 6. Messages
    g_form.addInfoMessage('Record saved successfully');
    g_form.addErrorMessage('Please fill required fields');
    g_form.clearMessages();
    
    // 7. Sections
    g_form.setSectionDisplay('approval_section', false);
    g_form.setLabelOf('custom_field', 'New Label');
    
    // 8. Form State
    var isNewRecord = g_form.isNewRecord();
    var hasChanged = g_form.hasChanged();
    var isDirty = g_form.isActionAborted();
    
    // 9. Navigation
    g_form.save(); // Save and remain on form
    g_form.submit(); // Save and close
    g_form.setRedirectURL('incident_list.do');
    
    // 10. Advanced Operations
    g_form.serialize(); // Get form data as query string
    g_form.getTableName(); // Get current table name
    g_form.getSysId(); // Get current record sys_id
}

// ============================================================================
// GLIDEUSER EXAMPLES
// ============================================================================

/**
 * GlideUser - User Information and Roles
 */

function glideUserExamples() {
    
    // Server-side GlideUser
    var user = gs.getUser();
    
    // 1. Basic User Info
    var userId = user.getID();
    var userName = user.getName();
    var displayName = user.getDisplayName();
    var email = user.getEmail();
    var firstName = user.getFirstName();
    var lastName = user.getLastName();
    
    // 2. Role Checking
    var isAdmin = user.hasRole('admin');
    var isItil = user.hasRole('itil');
    var hasAnyRole = user.hasRole('admin,itil'); // OR condition
    var hasAllRoles = user.hasRoles('itil,incident_manager'); // AND condition
    
    // Get all user roles
    var roles = user.getRoles();
    gs.info('User roles: ' + roles.toString());
    
    // 3. Group Membership
    var groups = user.getMyGroups();
    var isInGroup = user.isMemberOf('IT Support');
    
    // 4. User Preferences
    var timeZone = user.getPreference('glide.user.timezone');
    var dateFormat = user.getPreference('glide.user.date_format');
    
    // 5. Department and Location
    var department = user.getDepartmentID();
    var location = user.getLocation();
    var company = user.getCompanyID();
    
    // 6. Manager Information
    var manager = user.getManager();
    var managerName = user.getManagerName();
    
    // Client-side g_user (available in client scripts)
    /*
    var clientUserId = g_user.userID;
    var clientUserName = g_user.userName;
    var clientUserDisplayName = g_user.firstName + ' ' + g_user.lastName;
    var clientHasRole = g_user.hasRole('admin');
    */
}

// ============================================================================
// GLIDEAJAX EXAMPLES
// ============================================================================

/**
 * GlideAjax - Client-Server Communication
 */

// Client-side GlideAjax call
function clientSideAjaxExample() {
    
    // 1. Basic Ajax Call
    var ga = new GlideAjax('MyScriptInclude');
    ga.addParam('sysparm_name', 'getIncidentCount');
    ga.addParam('sysparm_assignment_group', g_form.getValue('assignment_group'));
    ga.getXMLAnswer(function(answer) {
        if (answer) {
            g_form.addInfoMessage('Active incidents: ' + answer);
        }
    });
    
    // 2. Ajax with JSON Response
    var ga2 = new GlideAjax('UserUtilsAjax');
    ga2.addParam('sysparm_name', 'getUserDetails');
    ga2.addParam('sysparm_user_id', g_form.getValue('assigned_to'));
    ga2.getXMLAnswer(function(answer) {
        try {
            var userDetails = JSON.parse(answer);
            g_form.setValue('assignment_group', userDetails.department);
            g_form.setValue('location', userDetails.location);
            g_form.setValue('manager', userDetails.manager);
        } catch (e) {
            g_form.addErrorMessage('Error parsing user details');
        }
    });
    
    // 3. Ajax with Error Handling
    var ga3 = new GlideAjax('ValidationAjax');
    ga3.addParam('sysparm_name', 'validateConfiguration');
    ga3.addParam('sysparm_config_data', JSON.stringify(configData));
    ga3.getXMLAnswer(function(answer) {
        var result = JSON.parse(answer || '{}');
        if (result.success) {
            g_form.addInfoMessage('Configuration is valid');
        } else {
            g_form.addErrorMessage('Validation failed: ' + result.message);
        }
    });
}

// Server-side Script Include for Ajax
var MyScriptInclude = Class.create();
MyScriptInclude.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    
    // Method called from client
    getIncidentCount: function() {
        var assignmentGroup = this.getParameter('sysparm_assignment_group');
        
        var gr = new GlideRecord('incident');
        gr.addQuery('assignment_group', assignmentGroup);
        gr.addQuery('state', 'NOT IN', '6,7'); // Not resolved/closed
        gr.query();
        
        return gr.getRowCount().toString();
    },
    
    getUserDetails: function() {
        var userId = this.getParameter('sysparm_user_id');
        
        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            var details = {
                name: user.getDisplayValue('name'),
                email: user.getValue('email'),
                department: user.getValue('department'),
                location: user.getValue('location'),
                manager: user.getValue('manager'),
                phone: user.getValue('phone')
            };
            return JSON.stringify(details);
        }
        
        return JSON.stringify({error: 'User not found'});
    },
    
    validateConfiguration: function() {
        try {
            var configData = JSON.parse(this.getParameter('sysparm_config_data'));
            
            // Perform validation logic
            var isValid = this._validateConfig(configData);
            
            return JSON.stringify({
                success: isValid,
                message: isValid ? 'Valid configuration' : 'Configuration errors found'
            });
        } catch (e) {
            return JSON.stringify({
                success: false,
                message: 'Invalid JSON data: ' + e.message
            });
        }
    },
    
    _validateConfig: function(config) {
        // Custom validation logic
        return config && config.name && config.type;
    },
    
    type: 'MyScriptInclude'
});

// ============================================================================
// ADVANCED EXAMPLES AND BEST PRACTICES
// ============================================================================

/**
 * Advanced Scripting Patterns
 */

// 1. Error Handling Pattern
function safeGlideRecordOperation() {
    try {
        var gr = new GlideRecord('incident');
        gr.addQuery('number', 'INC0000001');
        gr.query();
        
        if (gr.next()) {
            gr.setValue('state', '6'); // Resolved
            gr.setValue('resolution_notes', 'Issue resolved automatically');
            gr.update();
            
            gs.info('Incident ' + gr.getValue('number') + ' resolved');
            return true;
        } else {
            gs.warn('Incident not found');
            return false;
        }
    } catch (e) {
        gs.error('Error updating incident: ' + e.message);
        return false;
    }
}

// 2. Batch Processing Pattern
function batchProcessIncidents() {
    var batchSize = 100;
    var processed = 0;
    
    var gr = new GlideRecord('incident');
    gr.addQuery('state', '1'); // New incidents
    gr.addQuery('sys_created_on', '<', gs.daysAgoStart(1)); // Older than 1 day
    gr.setLimit(batchSize);
    gr.query();
    
    while (gr.next()) {
        // Auto-assign based on category
        var assignmentGroup = this.getAssignmentGroup(gr.getValue('category'));
        if (assignmentGroup) {
            gr.setValue('assignment_group', assignmentGroup);
            gr.setValue('state', '2'); // In Progress
            gr.update();
            processed++;
        }
    }
    
    gs.info('Processed ' + processed + ' incidents');
    return processed;
}

// 3. Dynamic Query Building
function buildDynamicQuery(table, filters) {
    var gr = new GlideRecord(table);
    
    // Apply filters dynamically
    for (var field in filters) {
        var filterValue = filters[field];
        
        if (filterValue.operator) {
            gr.addQuery(field, filterValue.operator, filterValue.value);
        } else {
            gr.addQuery(field, filterValue);
        }
    }
    
    return gr;
}

// Usage example:
var filters = {
    'priority': '1',
    'state': {'operator': 'NOT IN', 'value': '6,7'},
    'sys_created_on': {'operator': '>=', 'value': gs.daysAgoStart(7)}
};

var incidentQuery = buildDynamicQuery('incident', filters);
incidentQuery.query();

// 4. Performance Optimization
function optimizedQuery() {
    // Use indexed fields in queries
    var gr = new GlideRecord('incident');
    gr.addQuery('number', 'INC0000001'); // 'number' is indexed
    gr.setLimit(1); // Limit results when you only need one
    gr.query();
    
    if (gr.next()) {
        // Only get fields you need
        var incidentData = {
            number: gr.getValue('number'),
            state: gr.getValue('state'),
            priority: gr.getValue('priority')
        };
        return incidentData;
    }
    
    return null;
}

// 5. Workflow and Approval Integration
function triggerApprovalProcess(recordSysId, approvers) {
    var approval = new GlideRecord('sysapproval_approver');
    approval.initialize();
    approval.setValue('sysapproval', recordSysId);
    approval.setValue('approver', approvers[0]);
    approval.setValue('state', 'requested');
    approval.setValue('due_date', gs.daysAgo(-7)); // 7 days from now
    approval.insert();
    
    // Send notification
    var event = new GlideRecord('sysevent');
    event.initialize();
    event.setValue('name', 'approval.requested');
    event.setValue('table', 'sysapproval_approver');
    event.setValue('instance', approval.getUniqueValue());
    event.insert();
}

// ============================================================================
// TESTING AND DEBUGGING
// ============================================================================

/**
 * Testing and Debugging Utilities
 */

// Debug logging function
function debugLog(message, object) {
    if (gs.getProperty('glide.debug.enabled') == 'true') {
        var timestamp = gs.nowDateTime();
        var debugMsg = '[DEBUG ' + timestamp + '] ' + message;
        
        if (object) {
            debugMsg += ' | Object: ' + JSON.stringify(object);
        }
        
        gs.log(debugMsg, 'CustomDebug');
    }
}

// Performance measurement
function measurePerformance(functionName, func) {
    var startTime = new Date().getTime();
    var result = func();
    var endTime = new Date().getTime();
    
    gs.info('Performance - ' + functionName + ': ' + (endTime - startTime) + 'ms');
    return result;
}

// Example usage:
var result = measurePerformance('Incident Query', function() {
    return optimizedQuery();
});

/**
 * END OF SERVICENOW SCRIPTING REFERENCE
 * 
 * This comprehensive guide covers the most common ServiceNow scripting
 * scenarios and APIs. Remember to:
 * 
 * 1. Always test in a development instance first
 * 2. Use proper error handling
 * 3. Follow ServiceNow best practices
 * 4. Consider performance implications
 * 5. Document your code properly
 * 6. Use appropriate scoping for your applications
 */