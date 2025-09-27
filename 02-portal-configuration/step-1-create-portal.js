/**
 * ============================================================================
 * STEP 1: CREATE PORTAL
 * ============================================================================
 * 
 * This script creates the main Customer Service Portal
 * 
 * HOW TO USE:
 * 1. Complete all steps in folder 01-setup-scripts first
 * 2. Navigate to: System Definition > Scripts - Background  
 * 3. Copy and paste this script
 * 4. Click "Run script"
 * 5. Verify portal is created successfully
 */

(function createCustomerServicePortal() {
    
    gs.info('=== Creating Customer Service Portal ===');
    
    try {
        // Check if portal already exists
        var existingPortal = checkExistingPortal();
        if (existingPortal) {
            gs.info('Portal already exists with ID: ' + existingPortal);
            return existingPortal;
        }
        
        // Create the portal
        var portalId = createPortalRecord();
        
        if (portalId) {
            gs.info('✅ Portal created successfully!');
            gs.info('Portal ID: ' + portalId);
            gs.info('Portal URL: https://' + gs.getProperty('glide.servlet.uri').replace('https://', '') + '/customer_service');
            gs.info('👉 Next step: Run step-2-create-pages.js');
            
            return portalId;
        } else {
            gs.error('❌ Failed to create portal');
            return null;
        }
        
    } catch (e) {
        gs.error('❌ Error creating portal: ' + e.message);
        return null;
    }
    
    // ========================================================================
    // PORTAL CREATION FUNCTIONS
    // ========================================================================
    
    function checkExistingPortal() {
        var portalGr = new GlideRecord('sp_portal');
        portalGr.addQuery('url_suffix', 'customer_service');
        portalGr.query();
        
        if (portalGr.hasNext()) {
            portalGr.next();
            gs.info('Portal already exists: ' + portalGr.getDisplayValue('title'));
            return portalGr.getUniqueValue();
        }
        
        return null;
    }
    
    function createPortalRecord() {
        try {
            var portalGr = new GlideRecord('sp_portal');
            portalGr.initialize();
            
            // Basic portal information
            portalGr.setValue('title', 'Customer Service Portal');
            portalGr.setValue('url_suffix', 'customer_service');
            portalGr.setValue('short_description', 'Self-service portal for customers');
            
            // Configuration
            portalGr.setValue('homepage', getOrCreateHomePage());
            portalGr.setValue('login_page', getOrCreateLoginPage());
            portalGr.setValue('theme', getDefaultTheme());
            
            // Portal settings
            portalGr.setValue('active', true);
            portalGr.setValue('enable_rtl', false);
            
            // Quick start configuration (JSON)
            var quickStartConfig = {
                "title": "Customer Service Portal",
                "enable_rtl": false,
                "enable_debug": false,
                "search_landing_page": "search",
                "login_page": "login",
                "brand": {
                    "logo": "",
                    "favicon": "",
                    "color_scheme": "default"
                }
            };
            
            portalGr.setValue('quick_start_config', JSON.stringify(quickStartConfig));
            
            // Knowledge base configuration
            portalGr.setValue('kb_knowledge_base', getDefaultKnowledgeBase());
            
            // Insert the portal
            var portalId = portalGr.insert();
            
            if (portalId) {
                gs.info('Portal record created with ID: ' + portalId);
                
                // Set up portal roles and permissions
                setupPortalRoles(portalId);
                
                return portalId;
            } else {
                gs.error('Failed to insert portal record');
                return null;
            }
            
        } catch (e) {
            gs.error('Error creating portal record: ' + e.message);
            return null;
        }
    }
    
    function getOrCreateHomePage() {
        return getOrCreatePage('home', 'Home', 'Portal home page');
    }
    
    function getOrCreateLoginPage() {
        return getOrCreatePage('login', 'Login', 'User login page');
    }
    
    function getOrCreatePage(pageId, title, description) {
        // Check if page exists
        var pageGr = new GlideRecord('sp_page');
        pageGr.addQuery('id', pageId);
        pageGr.query();
        
        if (pageGr.hasNext()) {
            pageGr.next();
            gs.info('Using existing page: ' + pageId);
            return pageGr.getUniqueValue();
        }
        
        // Create new page
        pageGr.initialize();
        pageGr.setValue('id', pageId);
        pageGr.setValue('title', title);
        pageGr.setValue('short_description', description);
        
        var pageRecord = pageGr.insert();
        
        if (pageRecord) {
            gs.info('Created page: ' + pageId + ' (ID: ' + pageRecord + ')');
            return pageRecord;
        } else {
            gs.error('Failed to create page: ' + pageId);
            return null;
        }
    }
    
    function getDefaultTheme() {
        // Try to find Service Portal Bootstrap Theme
        var themeGr = new GlideRecord('sp_theme');
        themeGr.addQuery('name', 'Service Portal Bootstrap Theme');
        themeGr.query();
        
        if (themeGr.hasNext()) {
            themeGr.next();
            gs.info('Using theme: ' + themeGr.getDisplayValue('name'));
            return themeGr.getUniqueValue();
        }
        
        // Fallback to any available theme
        themeGr = new GlideRecord('sp_theme');
        themeGr.orderBy('name');
        themeGr.setLimit(1);
        themeGr.query();
        
        if (themeGr.hasNext()) {
            themeGr.next();
            gs.info('Using fallback theme: ' + themeGr.getDisplayValue('name'));
            return themeGr.getUniqueValue();
        }
        
        gs.warn('No theme found - portal will use default styling');
        return null;
    }
    
    function getDefaultKnowledgeBase() {
        var kbGr = new GlideRecord('kb_knowledge_base');
        kbGr.addQuery('active', true);
        kbGr.orderBy('title');
        kbGr.setLimit(1);
        kbGr.query();
        
        if (kbGr.hasNext()) {
            kbGr.next();
            gs.info('Using knowledge base: ' + kbGr.getDisplayValue('title'));
            return kbGr.getUniqueValue();
        }
        
        gs.warn('No knowledge base found - create one if needed');
        return null;
    }
    
    function setupPortalRoles(portalId) {
        try {
            // This would typically be done through the portal configuration UI
            // For now, we'll just log that roles should be configured
            gs.info('Portal created - configure roles and permissions manually:');
            gs.info('1. Navigate to: Service Portal > Portals');
            gs.info('2. Open the Customer Service Portal');
            gs.info('3. Configure roles in the "Can read" field');
            gs.info('4. Add roles: public, customer, snc_external');
            
        } catch (e) {
            gs.warn('Could not automatically configure portal roles: ' + e.message);
        }
    }
    
})();

/**
 * ============================================================================
 * PORTAL VERIFICATION SCRIPT
 * ============================================================================
 * 
 * Use this script to verify the portal was created correctly:
 */

function verifyPortalCreation() {
    gs.info('=== Verifying Portal Creation ===');
    
    var portalGr = new GlideRecord('sp_portal');
    portalGr.addQuery('url_suffix', 'customer_service');
    portalGr.query();
    
    if (portalGr.hasNext()) {
        portalGr.next();
        
        gs.info('✅ Portal found:');
        gs.info('- Title: ' + portalGr.getDisplayValue('title'));
        gs.info('- URL Suffix: ' + portalGr.getValue('url_suffix'));
        gs.info('- Active: ' + portalGr.getValue('active'));
        gs.info('- Homepage: ' + portalGr.getDisplayValue('homepage'));
        gs.info('- Theme: ' + portalGr.getDisplayValue('theme'));
        
        // Check homepage exists
        if (portalGr.getValue('homepage')) {
            var pageGr = new GlideRecord('sp_page');
            if (pageGr.get(portalGr.getValue('homepage'))) {
                gs.info('✅ Homepage exists: ' + pageGr.getDisplayValue('title'));
            } else {
                gs.error('❌ Homepage not found');
            }
        }
        
        return true;
        
    } else {
        gs.error('❌ Portal not found');
        return false;
    }
}

/**
 * ============================================================================
 * PORTAL ACCESS TEST
 * ============================================================================
 * 
 * Test portal accessibility:
 */

function testPortalAccess() {
    gs.info('=== Testing Portal Access ===');
    
    try {
        var baseUrl = gs.getProperty('glide.servlet.uri');
        var portalUrl = baseUrl + '/customer_service';
        
        gs.info('Portal should be accessible at:');
        gs.info(portalUrl);
        
        // Note: Cannot make HTTP requests from background scripts
        // Manual verification required
        gs.info('📋 Manual verification required:');
        gs.info('1. Open a new browser tab');
        gs.info('2. Navigate to: ' + portalUrl);
        gs.info('3. Verify the portal loads without errors');
        
    } catch (e) {
        gs.error('Error testing portal access: ' + e.message);
    }
}

/**
 * ============================================================================
 * MANUAL PORTAL CREATION (Alternative Method)
 * ============================================================================
 * 
 * If the automated script doesn't work, create the portal manually:
 * 
 * 1. Navigate to: Service Portal > Portals
 * 2. Click "New" button
 * 3. Fill in the details:
 *    - Title: Customer Service Portal
 *    - URL Suffix: customer_service
 *    - Short Description: Self-service portal for customers
 *    - Active: checked
 *    - Theme: Service Portal Bootstrap Theme
 * 4. Click "Submit"
 * 5. Configure additional settings as needed
 * 
 * ============================================================================
 */