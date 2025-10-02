/**
 * ServiceNow Engagement Center - Access Control List (ACL) Configuration
 * 
 * This script creates comprehensive ACLs for the Customer Service portal,
 * implementing proper security controls based on role-based access.
 * 
 * @version 1.0
 * @date 2024-12-19
 * @author ServiceNow Implementation Team
 */

// ================================================================
// MAIN EXECUTION FUNCTION
// ================================================================

function createCustomerServiceACLs() {
    gs.print("=== Starting Customer Service ACL Creation ===");
    
    try {
        // Create table-level ACLs
        createTableACLs();
        
        // Create field-level ACLs
        createFieldACLs();
        
        // Create operation-specific ACLs
        createOperationACLs();
        
        // Create portal-specific ACLs
        createPortalACLs();
        
        // Create knowledge base ACLs
        createKnowledgeACLs();
        
        // Create user management ACLs
        createUserManagementACLs();
        
        // Validate ACL configuration
        validateACLConfiguration();
        
        gs.print("=== Customer Service ACL Creation Completed Successfully ===");
        
    } catch (error) {
        gs.error("ACL Creation Failed: " + error.message);
        gs.print("Stack trace: " + error.stack);
    }
}

// ================================================================
// TABLE-LEVEL ACCESS CONTROLS
// ================================================================

function createTableACLs() {
    gs.print("Creating table-level ACLs...");
    
    var tableACLs = [
        {
            name: 'sn_customerservice_case',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin',
            condition: 'caseReadAccess()',
            script: getCaseReadScript(),
            active: true,
            order: 100
        },
        {
            name: 'sn_customerservice_case',
            type: 'record', 
            operation: 'write',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin',
            condition: 'caseWriteAccess()',
            script: getCaseWriteScript(),
            active: true,
            order: 100
        },
        {
            name: 'sn_customerservice_case',
            type: 'record',
            operation: 'create',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,portal_user_cs',
            condition: 'caseCreateAccess()',
            script: getCaseCreateScript(),
            active: true,
            order: 100
        },
        {
            name: 'sn_customerservice_case',
            type: 'record',
            operation: 'delete',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: 'caseDeleteAccess()',
            script: getCaseDeleteScript(),
            active: true,
            order: 100
        },
        {
            name: 'kb_knowledge',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,knowledge_manager_cs,portal_user_cs',
            condition: 'knowledgeReadAccess()',
            script: getKnowledgeReadScript(),
            active: true,
            order: 100
        },
        {
            name: 'kb_knowledge',
            type: 'record',
            operation: 'write',
            roles: 'sn_customerservice_manager,sn_customerservice_admin,knowledge_manager_cs',
            condition: 'knowledgeWriteAccess()',
            script: getKnowledgeWriteScript(),
            active: true,
            order: 100
        },
        {
            name: 'sys_user',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,portal_user_cs',
            condition: 'userReadAccess()',
            script: getUserReadScript(),
            active: true,
            order: 100
        }
    ];
    
    tableACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("Table-level ACLs created successfully.");
}

// ================================================================
// FIELD-LEVEL ACCESS CONTROLS
// ================================================================

function createFieldACLs() {
    gs.print("Creating field-level ACLs...");
    
    var fieldACLs = [
        // Case sensitive fields
        {
            name: 'sn_customerservice_case',
            type: 'sn_customerservice_case.escalation_level',
            operation: 'read',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'sn_customerservice_case',
            type: 'sn_customerservice_case.escalation_level',
            operation: 'write',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'sn_customerservice_case',
            type: 'sn_customerservice_case.manager_notes',
            operation: 'read',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'sn_customerservice_case',
            type: 'sn_customerservice_case.manager_notes',
            operation: 'write',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        // User sensitive fields
        {
            name: 'sys_user',
            type: 'sys_user.user_password',
            operation: 'read',
            roles: 'admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'sys_user',
            type: 'sys_user.user_password',
            operation: 'write',
            roles: 'admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'sys_user',
            type: 'sys_user.internal_notes',
            operation: 'read',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        // Knowledge article sensitive fields
        {
            name: 'kb_knowledge',
            type: 'kb_knowledge.workflow_state',
            operation: 'write',
            roles: 'knowledge_manager_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 200
        },
        {
            name: 'kb_knowledge',
            type: 'kb_knowledge.author',
            operation: 'write',
            roles: 'knowledge_manager_cs,sn_customerservice_admin',
            condition: 'authorFieldAccess()',
            script: getAuthorFieldScript(),
            active: true,
            order: 200
        }
    ];
    
    fieldACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("Field-level ACLs created successfully.");
}

// ================================================================
// OPERATION-SPECIFIC ACCESS CONTROLS
// ================================================================

function createOperationACLs() {
    gs.print("Creating operation-specific ACLs...");
    
    var operationACLs = [
        // Case assignment operations
        {
            name: 'sn_customerservice_case.assignment_group',
            type: 'sn_customerservice_case.assignment_group',
            operation: 'write',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: 'assignmentGroupAccess()',
            script: getAssignmentGroupScript(),
            active: true,
            order: 150
        },
        {
            name: 'sn_customerservice_case.assigned_to',
            type: 'sn_customerservice_case.assigned_to',
            operation: 'write',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin',
            condition: 'assignedToAccess()',
            script: getAssignedToScript(),
            active: true,
            order: 150
        },
        // Case state management
        {
            name: 'sn_customerservice_case.state',
            type: 'sn_customerservice_case.state',
            operation: 'write',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin',
            condition: 'caseStateAccess()',
            script: getCaseStateScript(),
            active: true,
            order: 150
        },
        // Knowledge workflow operations
        {
            name: 'kb_knowledge.workflow_state',
            type: 'kb_knowledge.workflow_state', 
            operation: 'write',
            roles: 'knowledge_manager_cs,sn_customerservice_admin',
            condition: 'knowledgeWorkflowAccess()',
            script: getKnowledgeWorkflowScript(),
            active: true,
            order: 150
        }
    ];
    
    operationACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("Operation-specific ACLs created successfully.");
}

// ================================================================
// PORTAL-SPECIFIC ACCESS CONTROLS
// ================================================================

function createPortalACLs() {
    gs.print("Creating portal-specific ACLs...");
    
    var portalACLs = [
        // Portal page access
        {
            name: 'sp_page',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,portal_user_cs,portal_admin_cs',
            condition: 'portalPageAccess()',
            script: getPortalPageScript(),
            active: true,
            order: 100
        },
        {
            name: 'sp_page',
            type: 'record',
            operation: 'write',
            roles: 'portal_admin_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        // Portal widget access
        {
            name: 'sp_widget',
            type: 'record',
            operation: 'read',
            roles: 'portal_admin_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        {
            name: 'sp_widget',
            type: 'record',
            operation: 'write',
            roles: 'portal_admin_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        // Portal theme access
        {
            name: 'sp_theme',
            type: 'record',
            operation: 'read',
            roles: 'portal_admin_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        {
            name: 'sp_theme',
            type: 'record',
            operation: 'write',
            roles: 'portal_admin_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        }
    ];
    
    portalACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("Portal-specific ACLs created successfully.");
}

// ================================================================
// KNOWLEDGE BASE ACCESS CONTROLS
// ================================================================

function createKnowledgeACLs() {
    gs.print("Creating knowledge base ACLs...");
    
    var knowledgeACLs = [
        // Knowledge categories
        {
            name: 'kb_category',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,knowledge_manager_cs,portal_user_cs',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        {
            name: 'kb_category',
            type: 'record',
            operation: 'write',
            roles: 'knowledge_manager_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        // Knowledge feedback
        {
            name: 'kb_feedback',
            type: 'record',
            operation: 'read',
            roles: 'knowledge_manager_cs,sn_customerservice_manager,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        {
            name: 'kb_feedback',
            type: 'record',
            operation: 'create',
            roles: 'sn_customerservice_agent,sn_customerservice_manager,sn_customerservice_admin,portal_user_cs',
            condition: '',
            script: '',
            active: true,
            order: 100
        },
        // Knowledge analytics
        {
            name: 'kb_social_qa_question',
            type: 'record',
            operation: 'read',
            roles: 'knowledge_manager_cs,sn_customerservice_admin',
            condition: '',
            script: '',
            active: true,
            order: 100
        }
    ];
    
    knowledgeACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("Knowledge base ACLs created successfully.");
}

// ================================================================
// USER MANAGEMENT ACCESS CONTROLS
// ================================================================

function createUserManagementACLs() {
    gs.print("Creating user management ACLs...");
    
    var userMgmtACLs = [
        // User role assignments
        {
            name: 'sys_user_has_role',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: 'userRoleReadAccess()',
            script: getUserRoleReadScript(),
            active: true,
            order: 100
        },
        {
            name: 'sys_user_has_role',
            type: 'record',
            operation: 'write',
            roles: 'sn_customerservice_admin',
            condition: 'userRoleWriteAccess()',
            script: getUserRoleWriteScript(),
            active: true,
            order: 100
        },
        // User group membership
        {
            name: 'sys_user_grmember',
            type: 'record',
            operation: 'read',
            roles: 'sn_customerservice_manager,sn_customerservice_admin',
            condition: 'groupMemberReadAccess()',
            script: getGroupMemberReadScript(),
            active: true,
            order: 100
        },
        {
            name: 'sys_user_grmember',
            type: 'record',
            operation: 'write',
            roles: 'sn_customerservice_admin',
            condition: 'groupMemberWriteAccess()',
            script: getGroupMemberWriteScript(),
            active: true,
            order: 100
        }
    ];
    
    userMgmtACLs.forEach(function(aclConfig) {
        createACLRecord(aclConfig);
    });
    
    gs.print("User management ACLs created successfully.");
}

// ================================================================
// ACL RECORD CREATION HELPER
// ================================================================

function createACLRecord(config) {
    try {
        // Check if ACL already exists
        var existingACL = new GlideRecord('sys_security_acl');
        existingACL.addQuery('name', config.name);
        existingACL.addQuery('type', config.type);
        existingACL.addQuery('operation', config.operation);
        existingACL.query();
        
        if (existingACL.next()) {
            gs.print("ACL already exists: " + config.name + "." + config.operation + " - Updating...");
            updateACL(existingACL, config);
        } else {
            gs.print("Creating new ACL: " + config.name + "." + config.operation);
            createNewACL(config);
        }
        
    } catch (error) {
        gs.error("Error creating ACL " + config.name + ": " + error.message);
    }
}

function createNewACL(config) {
    var acl = new GlideRecord('sys_security_acl');
    acl.initialize();
    
    acl.name = config.name;
    acl.type = config.type;
    acl.operation = config.operation;
    acl.admin_overrides = true;
    acl.active = config.active;
    acl.advanced = true;
    acl.condition = config.condition;
    acl.script = config.script;
    acl.roles = config.roles;
    acl.order = config.order;
    acl.description = "Customer Service Portal ACL - Auto-generated";
    
    var aclId = acl.insert();
    
    if (aclId) {
        gs.print("Successfully created ACL: " + aclId);
    } else {
        gs.error("Failed to create ACL for: " + config.name);
    }
}

function updateACL(existingACL, config) {
    existingACL.condition = config.condition;
    existingACL.script = config.script;
    existingACL.roles = config.roles;
    existingACL.active = config.active;
    existingACL.order = config.order;
    
    existingACL.update();
    gs.print("Updated existing ACL: " + existingACL.sys_id);
}

// ================================================================
// ACL SCRIPT FUNCTIONS
// ================================================================

function getCaseReadScript() {
    return `
// Case Read Access Control
function caseReadAccess() {
    // Administrators have full access
    if (gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Managers can read all cases in their department
    if (gs.hasRole("sn_customerservice_manager")) {
        var userGroup = gs.getUser().getCompanyID();
        return (current.assignment_group.getRefRecord().u_department == userGroup);
    }
    
    // Agents can read assigned cases or cases in their group
    if (gs.hasRole("sn_customerservice_agent")) {
        var userId = gs.getUserID();
        var userGroups = gs.getUser().getMyGroups().toArray();
        
        return (current.assigned_to == userId || 
                userGroups.indexOf(current.assignment_group.toString()) > -1);
    }
    
    // Portal users can only read their own cases
    if (gs.hasRole("portal_user_cs")) {
        return (current.caller == gs.getUserID() || 
                current.opened_by == gs.getUserID());
    }
    
    return false;
}

return caseReadAccess();
    `;
}

function getCaseWriteScript() {
    return `
// Case Write Access Control
function caseWriteAccess() {
    // Administrators have full access
    if (gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Managers can write to cases in their department
    if (gs.hasRole("sn_customerservice_manager")) {
        var userGroup = gs.getUser().getCompanyID();
        return (current.assignment_group.getRefRecord().u_department == userGroup);
    }
    
    // Agents can write to assigned cases or cases in their group
    if (gs.hasRole("sn_customerservice_agent")) {
        var userId = gs.getUserID();
        var userGroups = gs.getUser().getMyGroups().toArray();
        
        return (current.assigned_to == userId || 
                userGroups.indexOf(current.assignment_group.toString()) > -1);
    }
    
    // Portal users can write to their own cases (limited fields)
    if (gs.hasRole("portal_user_cs")) {
        return (current.caller == gs.getUserID() || 
                current.opened_by == gs.getUserID());
    }
    
    return false;
}

return caseWriteAccess();
    `;
}

function getCaseCreateScript() {
    return `
// Case Create Access Control
function caseCreateAccess() {
    // All authorized users can create cases
    return (gs.hasRole("sn_customerservice_agent") || 
            gs.hasRole("sn_customerservice_manager") || 
            gs.hasRole("sn_customerservice_admin") ||
            gs.hasRole("portal_user_cs"));
}

return caseCreateAccess();
    `;
}

function getCaseDeleteScript() {
    return `
// Case Delete Access Control
function caseDeleteAccess() {
    // Only managers and administrators can delete cases
    if (gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    if (gs.hasRole("sn_customerservice_manager")) {
        // Managers can only delete cases that are not closed
        return (current.state != '6' && current.state != '7'); // Not Resolved or Closed
    }
    
    return false;
}

return caseDeleteAccess();
    `;
}

function getKnowledgeReadScript() {
    return `
// Knowledge Read Access Control
function knowledgeReadAccess() {
    // Knowledge managers and admins can read all articles
    if (gs.hasRole("knowledge_manager_cs") || gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Agents and managers can read published articles
    if (gs.hasRole("sn_customerservice_agent") || gs.hasRole("sn_customerservice_manager")) {
        return (current.workflow_state == "published");
    }
    
    // Portal users can only read published public articles
    if (gs.hasRole("portal_user_cs")) {
        return (current.workflow_state == "published" && current.can_read_user_criteria == "");
    }
    
    return false;
}

return knowledgeReadAccess();
    `;
}

function getKnowledgeWriteScript() {
    return `
// Knowledge Write Access Control
function knowledgeWriteAccess() {
    // Knowledge managers and admins have full write access
    if (gs.hasRole("knowledge_manager_cs") || gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Managers can edit draft articles they created
    if (gs.hasRole("sn_customerservice_manager")) {
        return (current.author == gs.getUserID() && current.workflow_state == "draft");
    }
    
    return false;
}

return knowledgeWriteAccess();
    `;
}

function getUserReadScript() {
    return `
// User Read Access Control
function userReadAccess() {
    // Admins can read all user records
    if (gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Managers can read users in their department
    if (gs.hasRole("sn_customerservice_manager")) {
        var userDept = gs.getUser().getCompanyID();
        return (current.company == userDept);
    }
    
    // Agents can read users related to their cases
    if (gs.hasRole("sn_customerservice_agent")) {
        // Check if user is related to any assigned cases
        var caseGR = new GlideRecord('sn_customerservice_case');
        caseGR.addQuery('caller', current.sys_id);
        caseGR.addQuery('assigned_to', gs.getUserID());
        caseGR.query();
        return (caseGR.hasNext());
    }
    
    // Portal users can only read their own profile
    if (gs.hasRole("portal_user_cs")) {
        return (current.sys_id == gs.getUserID());
    }
    
    return false;
}

return userReadAccess();
    `;
}

function getAssignmentGroupScript() {
    return `
// Assignment Group Access Control
function assignmentGroupAccess() {
    // Only managers and admins can change assignment groups
    return (gs.hasRole("sn_customerservice_manager") || 
            gs.hasRole("sn_customerservice_admin"));
}

return assignmentGroupAccess();
    `;
}

function getAssignedToScript() {
    return `
// Assigned To Access Control
function assignedToAccess() {
    // Admins can assign to anyone
    if (gs.hasRole("sn_customerservice_admin")) {
        return true;
    }
    
    // Managers can assign within their team
    if (gs.hasRole("sn_customerservice_manager")) {
        return true; // Business logic validation in business rule
    }
    
    // Agents can only assign to themselves
    if (gs.hasRole("sn_customerservice_agent")) {
        return (current.assigned_to == gs.getUserID() || current.assigned_to.nil());
    }
    
    return false;
}

return assignedToAccess();
    `;
}

function getCaseStateScript() {
    return `
// Case State Access Control
function caseStateAccess() {
    // All CS roles can update case state with business rule validation
    return (gs.hasRole("sn_customerservice_agent") || 
            gs.hasRole("sn_customerservice_manager") || 
            gs.hasRole("sn_customerservice_admin"));
}

return caseStateAccess();
    `;
}

function getKnowledgeWorkflowScript() {
    return `
// Knowledge Workflow Access Control
function knowledgeWorkflowAccess() {
    // Only knowledge managers and admins can change workflow state
    return (gs.hasRole("knowledge_manager_cs") || 
            gs.hasRole("sn_customerservice_admin"));
}

return knowledgeWorkflowAccess();
    `;
}

function getAuthorFieldScript() {
    return `
// Author Field Access Control
function authorFieldAccess() {
    // Prevent changing author except by knowledge managers and admins
    return (gs.hasRole("knowledge_manager_cs") || 
            gs.hasRole("sn_customerservice_admin"));
}

return authorFieldAccess();
    `;
}

function getPortalPageScript() {
    return `
// Portal Page Access Control
function portalPageAccess() {
    // Check if page is for customer service portal
    if (current.id && current.id.startsWith('cs_')) {
        // All CS users can access CS portal pages
        return (gs.hasRole("sn_customerservice_agent") || 
                gs.hasRole("sn_customerservice_manager") || 
                gs.hasRole("sn_customerservice_admin") ||
                gs.hasRole("portal_user_cs"));
    }
    
    // Portal admins can access all pages
    return gs.hasRole("portal_admin_cs");
}

return portalPageAccess();
    `;
}

function getUserRoleReadScript() {
    return `
// User Role Read Access Control
function userRoleReadAccess() {
    // Managers can read role assignments for their team
    if (gs.hasRole("sn_customerservice_manager")) {
        var user = current.user.getRefRecord();
        var userDept = gs.getUser().getCompanyID();
        return (user.company == userDept);
    }
    
    // Admins can read all CS role assignments
    if (gs.hasRole("sn_customerservice_admin")) {
        var roleName = current.role.getRefRecord().name;
        return (roleName.startsWith('sn_customerservice_') || 
                roleName.startsWith('portal_') || 
                roleName.startsWith('knowledge_'));
    }
    
    return false;
}

return userRoleReadAccess();
    `;
}

function getUserRoleWriteScript() {
    return `
// User Role Write Access Control
function userRoleWriteAccess() {
    // Only CS admins can modify role assignments
    if (gs.hasRole("sn_customerservice_admin")) {
        var roleName = current.role.getRefRecord().name;
        return (roleName.startsWith('sn_customerservice_') || 
                roleName.startsWith('portal_') || 
                roleName.startsWith('knowledge_'));
    }
    
    return false;
}

return userRoleWriteAccess();
    `;
}

function getGroupMemberReadScript() {
    return `
// Group Member Read Access Control
function groupMemberReadAccess() {
    // Managers can read group memberships for CS groups
    if (gs.hasRole("sn_customerservice_manager") || gs.hasRole("sn_customerservice_admin")) {
        var groupName = current.group.getRefRecord().name;
        return (groupName.indexOf('Customer Service') > -1 || 
                groupName.indexOf('CS ') > -1);
    }
    
    return false;
}

return groupMemberReadAccess();
    `;
}

function getGroupMemberWriteScript() {
    return `
// Group Member Write Access Control
function groupMemberWriteAccess() {
    // Only CS admins can modify group memberships
    if (gs.hasRole("sn_customerservice_admin")) {
        var groupName = current.group.getRefRecord().name;
        return (groupName.indexOf('Customer Service') > -1 || 
                groupName.indexOf('CS ') > -1);
    }
    
    return false;
}

return groupMemberWriteAccess();
    `;
}

// ================================================================
// ACL VALIDATION AND TESTING
// ================================================================

function validateACLConfiguration() {
    gs.print("Validating ACL configuration...");
    
    try {
        // Test case access scenarios
        validateCaseAccess();
        
        // Test knowledge access scenarios
        validateKnowledgeAccess();
        
        // Test user access scenarios
        validateUserAccess();
        
        // Test portal access scenarios
        validatePortalAccess();
        
        gs.print("ACL validation completed successfully.");
        
    } catch (error) {
        gs.error("ACL validation failed: " + error.message);
    }
}

function validateCaseAccess() {
    gs.print("Validating case access ACLs...");
    
    // Check case read ACL
    var caseACL = new GlideRecord('sys_security_acl');
    caseACL.addQuery('name', 'sn_customerservice_case');
    caseACL.addQuery('operation', 'read');
    caseACL.query();
    
    if (!caseACL.next()) {
        throw new Error("Case read ACL not found");
    }
    
    if (!caseACL.active) {
        throw new Error("Case read ACL is not active");
    }
    
    gs.print("Case access ACLs validated successfully.");
}

function validateKnowledgeAccess() {
    gs.print("Validating knowledge access ACLs...");
    
    // Check knowledge read ACL
    var knowledgeACL = new GlideRecord('sys_security_acl');
    knowledgeACL.addQuery('name', 'kb_knowledge');
    knowledgeACL.addQuery('operation', 'read');
    knowledgeACL.query();
    
    if (!knowledgeACL.next()) {
        throw new Error("Knowledge read ACL not found");
    }
    
    if (!knowledgeACL.active) {
        throw new Error("Knowledge read ACL is not active");
    }
    
    gs.print("Knowledge access ACLs validated successfully.");
}

function validateUserAccess() {
    gs.print("Validating user access ACLs...");
    
    // Check user read ACL
    var userACL = new GlideRecord('sys_security_acl');
    userACL.addQuery('name', 'sys_user');
    userACL.addQuery('operation', 'read');
    userACL.query();
    
    if (!userACL.next()) {
        throw new Error("User read ACL not found");
    }
    
    if (!userACL.active) {
        throw new Error("User read ACL is not active");
    }
    
    gs.print("User access ACLs validated successfully.");
}

function validatePortalAccess() {
    gs.print("Validating portal access ACLs...");
    
    // Check portal page ACL
    var portalACL = new GlideRecord('sys_security_acl');
    portalACL.addQuery('name', 'sp_page');
    portalACL.addQuery('operation', 'read');
    portalACL.query();
    
    if (!portalACL.next()) {
        throw new Error("Portal page read ACL not found");
    }
    
    if (!portalACL.active) {
        throw new Error("Portal page read ACL is not active");
    }
    
    gs.print("Portal access ACLs validated successfully.");
}

// ================================================================
// UTILITY FUNCTIONS
// ================================================================

function removeExistingACLs() {
    gs.print("Removing existing Customer Service ACLs...");
    
    var aclTables = [
        'sn_customerservice_case',
        'kb_knowledge', 
        'sys_user',
        'sp_page',
        'sp_widget',
        'sp_theme',
        'kb_category',
        'kb_feedback',
        'sys_user_has_role',
        'sys_user_grmember'
    ];
    
    aclTables.forEach(function(tableName) {
        var acl = new GlideRecord('sys_security_acl');
        acl.addQuery('name', tableName);
        acl.addQuery('description', 'CONTAINS', 'Customer Service Portal ACL');
        acl.query();
        
        while (acl.next()) {
            gs.print("Removing ACL: " + acl.name + "." + acl.operation);
            acl.deleteRecord();
        }
    });
    
    gs.print("Existing ACLs removed successfully.");
}

function generateACLReport() {
    gs.print("=== ACL Configuration Report ===");
    
    var report = [];
    
    var acl = new GlideRecord('sys_security_acl');
    acl.addQuery('description', 'CONTAINS', 'Customer Service Portal ACL');
    acl.addQuery('active', true);
    acl.orderBy('name');
    acl.orderBy('operation');
    acl.query();
    
    while (acl.next()) {
        report.push({
            name: acl.name.toString(),
            type: acl.type.toString(), 
            operation: acl.operation.toString(),
            roles: acl.roles.toString(),
            condition: acl.condition.toString(),
            active: acl.active.toString()
        });
    }
    
    report.forEach(function(item) {
        gs.print("ACL: " + item.name + " | Operation: " + item.operation + " | Roles: " + item.roles);
    });
    
    gs.print("=== Report Complete ===");
    return report;
}

// ================================================================
// EXECUTION
// ================================================================

// Uncomment to run the script
// createCustomerServiceACLs();

// Uncomment to remove existing ACLs before creating new ones
// removeExistingACLs();
// createCustomerServiceACLs();

// Uncomment to generate ACL report
// generateACLReport();