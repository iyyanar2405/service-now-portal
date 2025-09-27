/**
 * ============================================================================
 * STEP 2: ACTIVATE REQUIRED PLUGINS
 * ============================================================================
 * 
 * This script activates all required plugins for ServiceNow Portal
 * 
 * HOW TO USE:
 * 1. Make sure step-1-prerequisites.js passed
 * 2. Navigate to: System Definition > Scripts - Background
 * 3. Copy and paste this script
 * 4. Click "Run script"
 * 5. Wait for plugins to activate (may take 10-15 minutes)
 * 
 * NOTE: Some plugins may require instance restart
 */

(function activatePlugins() {
    
    gs.info('=== Activating Required Plugins ===');
    
    // Define plugins in activation order (dependencies first)
    var pluginsToActivate = [
        {
            id: 'com.glideapp.servicecatalog.service_portal',
            name: 'Service Portal',
            description: 'Core Service Portal functionality',
            required: true
        },
        {
            id: 'com.snc.knowledge_management',
            name: 'Knowledge Management',
            description: 'Knowledge base and articles',
            required: true
        },
        {
            id: 'com.sn_customerservice',
            name: 'Customer Service Management',
            description: 'CSM core functionality',
            required: true
        },
        {
            id: 'com.sn_csm_ec',
            name: 'Engagement Center',
            description: 'Customer engagement portal',
            required: true
        }
    ];
    
    var activationResults = [];
    
    // Check and activate each plugin
    pluginsToActivate.forEach(function(plugin) {
        var result = checkAndActivatePlugin(plugin);
        activationResults.push(result);
    });
    
    // Display summary
    displayActivationSummary(activationResults);
    
    return activationResults;
    
    // ========================================================================
    // PLUGIN ACTIVATION FUNCTIONS
    // ========================================================================
    
    function checkAndActivatePlugin(plugin) {
        try {
            gs.info('--- Processing Plugin: ' + plugin.name + ' ---');
            
            var pluginGr = new GlideRecord('sys_plugins');
            pluginGr.addQuery('source', plugin.id);
            pluginGr.query();
            
            if (!pluginGr.hasNext()) {
                gs.error('❌ Plugin not found: ' + plugin.id);
                return {
                    plugin: plugin,
                    status: 'NOT_FOUND',
                    message: 'Plugin not available on this instance'
                };
            }
            
            pluginGr.next();
            var currentState = pluginGr.getValue('state');
            
            switch (currentState) {
                case 'active':
                    gs.info('✅ Plugin already active: ' + plugin.name);
                    return {
                        plugin: plugin,
                        status: 'ALREADY_ACTIVE',
                        message: 'Plugin is already activated'
                    };
                
                case 'available':
                    gs.info('🔄 Activating plugin: ' + plugin.name);
                    return activatePlugin(pluginGr, plugin);
                
                default:
                    gs.warn('⚠️ Plugin in unexpected state: ' + currentState);
                    return {
                        plugin: plugin,
                        status: 'UNEXPECTED_STATE',
                        message: 'Plugin state: ' + currentState
                    };
            }
            
        } catch (e) {
            gs.error('❌ Error processing plugin ' + plugin.name + ': ' + e.message);
            return {
                plugin: plugin,
                status: 'ERROR',
                message: e.message
            };
        }
    }
    
    function activatePlugin(pluginGr, plugin) {
        try {
            // Set plugin to active
            pluginGr.setValue('state', 'active');
            pluginGr.update();
            
            gs.info('✅ Plugin activation initiated: ' + plugin.name);
            gs.info('⏳ This may take several minutes to complete...');
            
            return {
                plugin: plugin,
                status: 'ACTIVATION_STARTED',
                message: 'Plugin activation initiated successfully'
            };
            
        } catch (e) {
            gs.error('❌ Failed to activate plugin: ' + e.message);
            return {
                plugin: plugin,
                status: 'ACTIVATION_FAILED',
                message: e.message
            };
        }
    }
    
    function displayActivationSummary(results) {
        gs.info('');
        gs.info('=== PLUGIN ACTIVATION SUMMARY ===');
        
        var successful = 0;
        var alreadyActive = 0;
        var failed = 0;
        
        results.forEach(function(result) {
            var status = result.status;
            var pluginName = result.plugin.name;
            
            switch (status) {
                case 'ALREADY_ACTIVE':
                    alreadyActive++;
                    gs.info('✅ ' + pluginName + ': Already Active');
                    break;
                case 'ACTIVATION_STARTED':
                    successful++;
                    gs.info('🔄 ' + pluginName + ': Activation Started');
                    break;
                default:
                    failed++;
                    gs.error('❌ ' + pluginName + ': ' + result.message);
                    break;
            }
        });
        
        gs.info('');
        gs.info('Summary:');
        gs.info('- Already Active: ' + alreadyActive);
        gs.info('- Activation Started: ' + successful);
        gs.info('- Failed: ' + failed);
        
        if (failed === 0) {
            gs.info('');
            gs.info('✅ ALL PLUGINS PROCESSED SUCCESSFULLY!');
            gs.info('⏳ Wait 10-15 minutes for activation to complete');
            gs.info('📋 Check System Definition > Plugins to monitor progress');
            gs.info('👉 Next step: Run step-3-system-properties.js');
        } else {
            gs.error('');
            gs.error('❌ SOME PLUGINS FAILED TO ACTIVATE');
            gs.error('🔧 Fix failed plugins before proceeding');
            gs.error('💡 Check System Logs for detailed error information');
        }
    }
    
})();

/**
 * ============================================================================
 * MANUAL PLUGIN ACTIVATION (Alternative Method)
 * ============================================================================
 * 
 * If the automated script doesn't work, use this manual process:
 * 
 * 1. Navigate to: System Definition > Plugins
 * 2. Search for each plugin by name:
 *    - Service Portal
 *    - Knowledge Management  
 *    - Customer Service Management
 *    - Engagement Center
 * 
 * 3. For each plugin:
 *    - Click on the plugin name
 *    - Click "Activate/Upgrade" button
 *    - Wait for activation to complete
 * 
 * 4. Verify activation:
 *    - Check that State = "Active"
 *    - Look for green checkmark icon
 * 
 * 5. Restart instance if prompted
 * 
 * ============================================================================
 */