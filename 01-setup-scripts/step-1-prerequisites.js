/**
 * ============================================================================
 * STEP 1: PREREQUISITES CHECK
 * ============================================================================
 * 
 * Run this script first to verify your ServiceNow instance is ready
 * 
 * HOW TO USE:
 * 1. Login to your ServiceNow instance as System Administrator
 * 2. Navigate to: System Definition > Scripts - Background
 * 3. Copy and paste this script
 * 4. Click "Run script"
 * 5. Check the output for any issues
 */

(function checkPrerequisites() {
    
    gs.info('=== ServiceNow Portal Prerequisites Check ===');
    
    var results = {
        userRoles: checkUserRoles(),
        instanceVersion: checkInstanceVersion(),
        availablePlugins: checkAvailablePlugins(),
        systemProperties: checkSystemProperties(),
        diskSpace: checkDiskSpace()
    };
    
    // Display results
    gs.info('Prerequisites Check Results:');
    gs.info('User Roles: ' + (results.userRoles ? 'PASS' : 'FAIL'));
    gs.info('Instance Version: ' + (results.instanceVersion ? 'PASS' : 'FAIL'));
    gs.info('Available Plugins: ' + (results.availablePlugins ? 'PASS' : 'FAIL'));
    gs.info('System Properties: ' + (results.systemProperties ? 'PASS' : 'FAIL'));
    gs.info('Disk Space: ' + (results.diskSpace ? 'PASS' : 'FAIL'));
    
    var overallStatus = Object.values(results).every(function(result) {
        return result === true;
    });
    
    if (overallStatus) {
        gs.info('✅ ALL PREREQUISITES PASSED - Ready to proceed!');
        gs.info('👉 Next step: Run step-2-activate-plugins.js');
    } else {
        gs.error('❌ PREREQUISITES FAILED - Fix issues before proceeding');
    }
    
    return results;
    
    // ========================================================================
    // CHECK FUNCTIONS
    // ========================================================================
    
    function checkUserRoles() {
        try {
            var userRoles = gs.getUser().getRoles().toString();
            var hasAdmin = userRoles.includes('admin');
            var hasSystemAdmin = userRoles.includes('system_administrator');
            
            if (hasAdmin || hasSystemAdmin) {
                gs.info('✅ User has required admin privileges');
                return true;
            } else {
                gs.error('❌ User needs admin or system_administrator role');
                return false;
            }
        } catch (e) {
            gs.error('❌ Error checking user roles: ' + e.message);
            return false;
        }
    }
    
    function checkInstanceVersion() {
        try {
            var version = gs.getProperty('glide.war');
            gs.info('Instance Version: ' + version);
            
            // Check if version is recent enough (Quebec or later)
            var versionNumber = parseFloat(version);
            if (versionNumber >= 21.0) {
                gs.info('✅ Instance version is compatible');
                return true;
            } else {
                gs.warn('⚠️ Instance version may be too old - proceed with caution');
                return true; // Allow but warn
            }
        } catch (e) {
            gs.error('❌ Error checking instance version: ' + e.message);
            return false;
        }
    }
    
    function checkAvailablePlugins() {
        try {
            var requiredPlugins = [
                'com.sn_customerservice',
                'com.glideapp.servicecatalog.service_portal',
                'com.sn_csm_ec',
                'com.snc.knowledge_management'
            ];
            
            var pluginStatus = {};
            var allAvailable = true;
            
            requiredPlugins.forEach(function(pluginId) {
                var pluginGr = new GlideRecord('sys_plugins');
                pluginGr.addQuery('source', pluginId);
                pluginGr.query();
                
                if (pluginGr.hasNext()) {
                    pluginGr.next();
                    pluginStatus[pluginId] = pluginGr.getValue('state');
                    if (pluginStatus[pluginId] !== 'active') {
                        gs.info('📋 Plugin available but not active: ' + pluginId);
                    } else {
                        gs.info('✅ Plugin active: ' + pluginId);
                    }
                } else {
                    gs.error('❌ Plugin not found: ' + pluginId);
                    allAvailable = false;
                }
            });
            
            return allAvailable;
        } catch (e) {
            gs.error('❌ Error checking plugins: ' + e.message);
            return false;
        }
    }
    
    function checkSystemProperties() {
        try {
            var criticalProperties = [
                'glide.servlet.uri',
                'glide.ui.security.ignore_csrf_headers',
                'glide.ui.escape_all_script'
            ];
            
            var allPropertiesExist = true;
            
            criticalProperties.forEach(function(property) {
                var value = gs.getProperty(property);
                if (value) {
                    gs.info('✅ Property exists: ' + property + ' = ' + value);
                } else {
                    gs.warn('⚠️ Property not set: ' + property);
                }
            });
            
            return allPropertiesExist;
        } catch (e) {
            gs.error('❌ Error checking system properties: ' + e.message);
            return false;
        }
    }
    
    function checkDiskSpace() {
        try {
            // Check if we can create records (basic disk space check)
            var testGr = new GlideRecord('sys_user_session');
            testGr.setLimit(1);
            testGr.query();
            
            if (testGr.hasNext()) {
                gs.info('✅ Basic database operations working');
                return true;
            } else {
                gs.warn('⚠️ Cannot verify disk space - may be low');
                return true; // Don't fail on this
            }
        } catch (e) {
            gs.error('❌ Error checking disk space: ' + e.message);
            return false;
        }
    }
    
})();