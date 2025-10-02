/**
 * ============================================================================
 * SECURITY ROLES CREATION SCRIPT
 * ============================================================================
 * 
 * This script creates all necessary security roles and permissions 
 * for the ServiceNow Engagement Center portal
 * 
 * HOW TO USE:
 * 1. Navigate to: System Definition > Scripts - Background
 * 2. Paste this entire script
 * 3. Click "Run script"
 * 4. Check the output log for results
 */

(function createSecurityRoles() {
    
    gs.info("=== STARTING SECURITY ROLES CREATION ===");
    
    try {
        
        // Create roles
        var roles = [
            createCustomerServiceAgent(),
            createCustomerServiceManager(), 
            createCustomerServiceAdmin(),
            createKnowledgeManager(),
            createPortalUser(),
            createPortalAdmin()
        ];
        
        // Create role hierarchies
        createRoleHierarchies(roles);
        
        // Set up ACLs
        setupACLs();
        
        // Configure system properties
        configureSystemProperties();
        
        gs.info("=== SECURITY ROLES CREATION COMPLETED ===");
        gs.info("Created " + roles.length + " roles successfully");
        
    } catch (error) {
        gs.error("Error creating security roles: " + error.toString());
    }
    
    /**
     * Create Customer Service Agent role
     */
    function createCustomerServiceAgent() {
        
        var role = createRole({
            name: 'sn_customerservice_agent',
            description: 'Customer Service Agent - Can manage cases and access knowledge base',
            suffix: 'customer_service_agent',
            assignable_by: 'sn_customerservice_manager'
        });
        
        if (role) {
            // Grant specific permissions
            grantTableAccess(role, 'sn_customerservice_case', ['read', 'write', 'create']);
            grantTableAccess(role, 'kb_knowledge', ['read']);
            grantTableAccess(role, 'kb_knowledge_base', ['read']);
            grantTableAccess(role, 'sys_attachment', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sys_user', ['read']);
            grantTableAccess(role, 'sys_user_group', ['read']);
            grantTableAccess(role, 'task', ['read', 'write']);
            grantTableAccess(role, 'incident', ['read', 'write']);
            
            // Portal access permissions
            grantPortalAccess(role, 'customer_engagement_portal');
            
            gs.info("Created Customer Service Agent role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create Customer Service Manager role
     */
    function createCustomerServiceManager() {
        
        var role = createRole({
            name: 'sn_customerservice_manager',
            description: 'Customer Service Manager - Full case management and team oversight',
            suffix: 'customer_service_manager',
            assignable_by: 'sn_customerservice_admin'
        });
        
        if (role) {
            // Grant manager permissions (includes all agent permissions plus more)
            grantTableAccess(role, 'sn_customerservice_case', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'kb_knowledge', ['read', 'write', 'create']);
            grantTableAccess(role, 'kb_knowledge_base', ['read', 'write']);
            grantTableAccess(role, 'sys_attachment', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sys_user', ['read', 'write']);
            grantTableAccess(role, 'sys_user_group', ['read', 'write', 'create']);
            grantTableAccess(role, 'task', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'incident', ['read', 'write', 'create', 'delete']);
            
            // Analytics and reporting
            grantTableAccess(role, 'pa_dashboards', ['read']);
            grantTableAccess(role, 'sys_report', ['read', 'create']);
            
            // Portal access and administration
            grantPortalAccess(role, 'customer_engagement_portal');
            grantPortalAdmin(role);
            
            gs.info("Created Customer Service Manager role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create Customer Service Admin role
     */
    function createCustomerServiceAdmin() {
        
        var role = createRole({
            name: 'sn_customerservice_admin',
            description: 'Customer Service Administrator - Full system configuration access',
            suffix: 'customer_service_admin',
            assignable_by: 'admin'
        });
        
        if (role) {
            // Grant admin permissions
            grantTableAccess(role, 'sn_customerservice_case', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'kb_knowledge', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'kb_knowledge_base', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sys_attachment', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sys_user', ['read', 'write', 'create']);
            grantTableAccess(role, 'sys_user_group', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sys_user_role', ['read', 'write', 'create']);
            
            // System configuration
            grantTableAccess(role, 'sys_properties', ['read', 'write']);
            grantTableAccess(role, 'sys_script_include', ['read', 'write']);
            grantTableAccess(role, 'sys_ui_action', ['read', 'write']);
            grantTableAccess(role, 'sys_security_acl', ['read', 'write']);
            
            // Portal administration
            grantTableAccess(role, 'sp_portal', ['read', 'write', 'create']);
            grantTableAccess(role, 'sp_page', ['read', 'write', 'create']);
            grantTableAccess(role, 'sp_widget', ['read', 'write', 'create']);
            grantTableAccess(role, 'sp_theme', ['read', 'write', 'create']);
            
            gs.info("Created Customer Service Admin role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create Knowledge Manager role
     */
    function createKnowledgeManager() {
        
        var role = createRole({
            name: 'knowledge_manager_cs',
            description: 'Knowledge Manager - Customer Service knowledge base management',
            suffix: 'knowledge_manager',
            assignable_by: 'sn_customerservice_admin'
        });
        
        if (role) {
            // Grant knowledge management permissions
            grantTableAccess(role, 'kb_knowledge', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'kb_knowledge_base', ['read', 'write', 'create']);
            grantTableAccess(role, 'kb_category', ['read', 'write', 'create']);
            grantTableAccess(role, 'kb_feedback', ['read', 'write']);
            grantTableAccess(role, 'kb_submission', ['read', 'write']);
            grantTableAccess(role, 'sys_attachment', ['read', 'write', 'create', 'delete']);
            
            // Content workflow
            grantTableAccess(role, 'wf_workflow', ['read']);
            grantTableAccess(role, 'wf_activity', ['read', 'write']);
            
            gs.info("Created Knowledge Manager role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create Portal User role
     */
    function createPortalUser() {
        
        var role = createRole({
            name: 'portal_user_cs',
            description: 'Portal User - Basic portal access for customers',
            suffix: 'portal_user',
            assignable_by: 'sn_customerservice_agent'
        });
        
        if (role) {
            // Grant basic portal permissions
            grantTableAccess(role, 'sn_customerservice_case', ['read', 'create']);
            grantTableAccess(role, 'kb_knowledge', ['read']);
            grantTableAccess(role, 'sys_attachment', ['read', 'create']);
            grantTableAccess(role, 'sys_user', ['read']); // Own profile only
            
            // Portal access
            grantPortalAccess(role, 'customer_engagement_portal');
            
            gs.info("Created Portal User role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create Portal Admin role
     */
    function createPortalAdmin() {
        
        var role = createRole({
            name: 'portal_admin_cs',
            description: 'Portal Administrator - Portal configuration and customization',
            suffix: 'portal_admin',
            assignable_by: 'admin'
        });
        
        if (role) {
            // Grant portal admin permissions
            grantTableAccess(role, 'sp_portal', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_page', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_widget', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_theme', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_css_include', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_js_include', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_header_footer', ['read', 'write', 'create', 'delete']);
            grantTableAccess(role, 'sp_menu', ['read', 'write', 'create', 'delete']);
            
            gs.info("Created Portal Admin role: " + role);
        }
        
        return role;
    }
    
    /**
     * Create a role record
     */
    function createRole(config) {
        
        var role = new GlideRecord('sys_user_role');
        role.addQuery('name', config.name);
        role.query();
        
        if (role.next()) {
            gs.info("Role already exists: " + config.name + ", updating...");
        } else {
            role.initialize();
            role.setValue('name', config.name);
        }
        
        role.setValue('description', config.description);
        role.setValue('suffix', config.suffix);
        role.setValue('assignable_by', config.assignable_by || '');
        role.setValue('can_delegate', true);
        role.setValue('elevated_privilege', false);
        
        var roleId = role.update() || role.insert();
        gs.info("Created/Updated role: " + config.name + " (" + roleId + ")");
        
        return roleId;
    }
    
    /**
     * Grant table access permissions
     */
    function grantTableAccess(roleSysId, tableName, operations) {
        
        operations.forEach(function(operation) {
            
            // Check if ACL already exists
            var acl = new GlideRecord('sys_security_acl');
            acl.addQuery('type', 'record');
            acl.addQuery('operation', operation);
            acl.addQuery('name', tableName);
            acl.addQuery('condition', 'gs.hasRole("' + getRoleName(roleSysId) + '")');
            acl.query();
            
            if (!acl.next()) {
                acl.initialize();
                acl.setValue('type', 'record');
                acl.setValue('operation', operation);
                acl.setValue('name', tableName);
                acl.setValue('condition', 'gs.hasRole("' + getRoleName(roleSysId) + '")');
                acl.setValue('script', '');
                acl.setValue('active', true);
                acl.setValue('advanced', false);
                
                var aclId = acl.insert();
                gs.debug("Created ACL: " + tableName + "." + operation + " for role " + getRoleName(roleSysId));
            }
        });
    }
    
    /**
     * Grant portal access
     */
    function grantPortalAccess(roleSysId, portalSuffix) {
        
        var portal = new GlideRecord('sp_portal');
        portal.addQuery('url_suffix', portalSuffix);
        portal.query();
        
        if (portal.next()) {
            var roleName = getRoleName(roleSysId);
            var currentRoles = portal.getValue('roles') || '';
            
            if (currentRoles.indexOf(roleName) === -1) {
                var newRoles = currentRoles ? currentRoles + ',' + roleName : roleName;
                portal.setValue('roles', newRoles);
                portal.update();
                gs.info("Granted portal access: " + roleName + " -> " + portalSuffix);
            }
        }
    }
    
    /**
     * Grant portal admin permissions
     */
    function grantPortalAdmin(roleSysId) {
        
        var roleName = getRoleName(roleSysId);
        
        // Grant Service Portal admin role if it exists
        var spAdminRole = new GlideRecord('sys_user_role');
        spAdminRole.addQuery('name', 'sp_admin');
        spAdminRole.query();
        
        if (spAdminRole.next()) {
            var roleContains = new GlideRecord('sys_user_role_contains');
            roleContains.addQuery('role', roleSysId);
            roleContains.addQuery('contains', spAdminRole.getUniqueValue());
            roleContains.query();
            
            if (!roleContains.next()) {
                roleContains.initialize();
                roleContains.setValue('role', roleSysId);
                roleContains.setValue('contains', spAdminRole.getUniqueValue());
                roleContains.insert();
                gs.info("Granted sp_admin role to: " + roleName);
            }
        }
    }
    
    /**
     * Get role name by sys_id
     */
    function getRoleName(roleSysId) {
        
        var role = new GlideRecord('sys_user_role');
        if (role.get(roleSysId)) {
            return role.getValue('name');
        }
        return '';
    }
    
    /**
     * Create role hierarchies
     */
    function createRoleHierarchies(roles) {
        
        gs.info("Creating role hierarchies...");
        
        // Map role names to sys_ids for easier reference
        var roleMap = {};
        roles.forEach(function(roleSysId) {
            var roleName = getRoleName(roleSysId);
            roleMap[roleName] = roleSysId;
        });
        
        // Define hierarchy: Manager contains Agent
        if (roleMap['sn_customerservice_manager'] && roleMap['sn_customerservice_agent']) {
            createRoleContains(roleMap['sn_customerservice_manager'], roleMap['sn_customerservice_agent']);
        }
        
        // Define hierarchy: Admin contains Manager  
        if (roleMap['sn_customerservice_admin'] && roleMap['sn_customerservice_manager']) {
            createRoleContains(roleMap['sn_customerservice_admin'], roleMap['sn_customerservice_manager']);
        }
        
        // Define hierarchy: Admin contains Knowledge Manager
        if (roleMap['sn_customerservice_admin'] && roleMap['knowledge_manager_cs']) {
            createRoleContains(roleMap['sn_customerservice_admin'], roleMap['knowledge_manager_cs']);
        }
        
        gs.info("Role hierarchies created successfully");
    }
    
    /**
     * Create role contains relationship
     */
    function createRoleContains(parentRoleSysId, childRoleSysId) {
        
        var contains = new GlideRecord('sys_user_role_contains');
        contains.addQuery('role', parentRoleSysId);
        contains.addQuery('contains', childRoleSysId);
        contains.query();
        
        if (!contains.next()) {
            contains.initialize();
            contains.setValue('role', parentRoleSysId);
            contains.setValue('contains', childRoleSysId);
            contains.insert();
            
            gs.info("Created role hierarchy: " + getRoleName(parentRoleSysId) + 
                   " contains " + getRoleName(childRoleSysId));
        }
    }
    
    /**
     * Set up Access Control Lists (ACLs)
     */
    function setupACLs() {
        
        gs.info("Setting up custom ACLs...");
        
        // Case access control - agents can only see assigned cases or cases from their group
        createCustomACL({
            table: 'sn_customerservice_case',
            operation: 'read',
            condition: 'gs.hasRole("sn_customerservice_manager") || ' +
                      'current.assigned_to == gs.getUserID() || ' +
                      'gs.getUser().isMemberOf(current.assignment_group)',
            name: 'Case Read Access Control'
        });
        
        // Case write control - only assigned agents can update
        createCustomACL({
            table: 'sn_customerservice_case', 
            operation: 'write',
            condition: 'gs.hasRole("sn_customerservice_manager") || ' +
                      '(gs.hasRole("sn_customerservice_agent") && ' +
                      '(current.assigned_to == gs.getUserID() || ' +
                      'gs.getUser().isMemberOf(current.assignment_group)))',
            name: 'Case Write Access Control'
        });
        
        // Knowledge base security - published articles only for agents
        createCustomACL({
            table: 'kb_knowledge',
            operation: 'read', 
            condition: 'gs.hasRole("knowledge_manager_cs") || ' +
                      '(gs.hasRole("sn_customerservice_agent") && current.workflow_state == "published")',
            name: 'Knowledge Read Access Control'
        });
        
        // Portal user restrictions - own records only
        createCustomACL({
            table: 'sys_user',
            operation: 'read',
            condition: 'gs.hasRole("sn_customerservice_agent") || ' +
                      '(gs.hasRole("portal_user_cs") && current.sys_id == gs.getUserID())',
            name: 'User Profile Access Control'  
        });
        
        gs.info("Custom ACLs created successfully");
    }
    
    /**
     * Create custom ACL record
     */
    function createCustomACL(config) {
        
        var acl = new GlideRecord('sys_security_acl');
        acl.addQuery('name', config.table);
        acl.addQuery('operation', config.operation);
        acl.addQuery('condition', config.condition);
        acl.query();
        
        if (!acl.next()) {
            acl.initialize();
            acl.setValue('type', 'record');
            acl.setValue('name', config.table);
            acl.setValue('operation', config.operation);
            acl.setValue('condition', config.condition);
            acl.setValue('script', '');
            acl.setValue('active', true);
            acl.setValue('advanced', false);
            acl.setValue('description', config.name || '');
            
            acl.insert();
            gs.info("Created custom ACL: " + config.name);
        }
    }
    
    /**
     * Configure system properties for security
     */
    function configureSystemProperties() {
        
        gs.info("Configuring security system properties...");
        
        var properties = [
            {
                name: 'sn_customerservice.security.enable_row_level',
                value: 'true',
                description: 'Enable row-level security for customer service records'
            },
            {
                name: 'sn_customerservice.portal.require_authentication', 
                value: 'true',
                description: 'Require authentication for portal access'
            },
            {
                name: 'sn_customerservice.case.auto_assign_group',
                value: 'Customer Service',
                description: 'Default assignment group for new cases'
            },
            {
                name: 'sn_customerservice.knowledge.workflow_required',
                value: 'true', 
                description: 'Require workflow approval for knowledge articles'
            },
            {
                name: 'glide.ui.security.allow_cross_scope_access',
                value: 'false',
                description: 'Restrict cross-scope access for security'
            }
        ];
        
        properties.forEach(function(prop) {
            setSystemProperty(prop.name, prop.value, prop.description);
        });
        
        gs.info("System properties configured successfully");
    }
    
    /**
     * Set system property
     */
    function setSystemProperty(name, value, description) {
        
        var prop = new GlideRecord('sys_properties');
        prop.addQuery('name', name);
        prop.query();
        
        if (prop.next()) {
            prop.setValue('value', value);
            prop.update();
            gs.info("Updated system property: " + name + " = " + value);
        } else {
            prop.initialize();
            prop.setValue('name', name);
            prop.setValue('value', value);
            prop.setValue('description', description || '');
            prop.setValue('type', 'string');
            prop.setValue('suffix', 'customer_service_security');
            prop.insert();
            gs.info("Created system property: " + name + " = " + value);
        }
    }
    
})();