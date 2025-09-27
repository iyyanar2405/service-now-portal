/**
 * ============================================================================
 * STEP 3: CONFIGURE SYSTEM PROPERTIES
 * ============================================================================
 * 
 * This script sets up essential system properties for ServiceNow Portal
 * 
 * HOW TO USE:
 * 1. Make sure plugins are activated from step-2
 * 2. Navigate to: System Definition > Scripts - Background
 * 3. Copy and paste this script
 * 4. Click "Run script"
 * 5. Verify all properties are set correctly
 */

(function configureSystemProperties() {
    
    gs.info('=== Configuring System Properties ===');
    
    // Define all required system properties
    var systemProperties = [
        // Core Portal Properties
        {
            name: 'glide.cs.enable_engagement_center',
            value: 'true',
            description: 'Enable Engagement Center functionality',
            category: 'Engagement Center'
        },
        {
            name: 'glide.cs.ec.default_portal',
            value: 'customer_service',
            description: 'Default portal for Engagement Center',
            category: 'Engagement Center'
        },
        {
            name: 'glide.cs.ec.enable_chat',
            value: 'true',
            description: 'Enable chat functionality',
            category: 'Engagement Center'
        },
        {
            name: 'glide.cs.ec.enable_knowledge',
            value: 'true',
            description: 'Enable knowledge base integration',
            category: 'Engagement Center'
        },
        
        // Service Portal Properties
        {
            name: 'glide.service_portal.security.strict_csp',
            value: 'false',
            description: 'Content Security Policy (set false for development)',
            category: 'Service Portal'
        },
        {
            name: 'glide.service_portal.max_widgets_per_page',
            value: '50',
            description: 'Maximum widgets per page',
            category: 'Service Portal'
        },
        {
            name: 'glide.service_portal.cache_timeout',
            value: '300',
            description: 'Cache timeout in seconds',
            category: 'Service Portal'
        },
        {
            name: 'glide.service_portal.widget_cache',
            value: 'true',
            description: 'Enable widget caching',
            category: 'Service Portal'
        },
        
        // Security Properties
        {
            name: 'glide.authenticate.multisso.redirect',
            value: 'true',
            description: 'Enable multi-SSO redirect',
            category: 'Security'
        },
        {
            name: 'glide.ui.security.ignore_csrf_headers',
            value: 'false',
            description: 'CSRF protection headers',
            category: 'Security'
        },
        
        // Knowledge Management Properties
        {
            name: 'glide.knowman.enable_social_qa',
            value: 'true',
            description: 'Enable social Q&A features',
            category: 'Knowledge'
        },
        {
            name: 'glide.knowman.enable_feedback',
            value: 'true',
            description: 'Enable article feedback',
            category: 'Knowledge'
        }
    ];
    
    var results = [];
    
    // Process each property
    systemProperties.forEach(function(property) {
        var result = setSystemProperty(property);
        results.push(result);
    });
    
    // Display summary
    displayPropertySummary(results);
    
    return results;
    
    // ========================================================================
    // PROPERTY CONFIGURATION FUNCTIONS
    // ========================================================================
    
    function setSystemProperty(property) {
        try {
            gs.info('--- Setting Property: ' + property.name + ' ---');
            
            // Check if property already exists
            var existingValue = gs.getProperty(property.name);
            
            if (existingValue === property.value) {
                gs.info('✅ Property already set correctly: ' + property.name);
                return {
                    property: property,
                    status: 'ALREADY_SET',
                    oldValue: existingValue,
                    newValue: property.value
                };
            }
            
            // Set the property
            gs.setProperty(property.name, property.value);
            
            // Verify the property was set
            var verifyValue = gs.getProperty(property.name);
            
            if (verifyValue === property.value) {
                gs.info('✅ Property set successfully: ' + property.name + ' = ' + property.value);
                return {
                    property: property,
                    status: 'SET_SUCCESS',
                    oldValue: existingValue,
                    newValue: verifyValue
                };
            } else {
                gs.error('❌ Property verification failed: ' + property.name);
                return {
                    property: property,
                    status: 'VERIFICATION_FAILED',
                    oldValue: existingValue,
                    newValue: verifyValue
                };
            }
            
        } catch (e) {
            gs.error('❌ Error setting property ' + property.name + ': ' + e.message);
            return {
                property: property,
                status: 'ERROR',
                message: e.message
            };
        }
    }
    
    function displayPropertySummary(results) {
        gs.info('');
        gs.info('=== SYSTEM PROPERTIES CONFIGURATION SUMMARY ===');
        
        var successful = 0;
        var alreadySet = 0;
        var failed = 0;
        
        // Group results by category
        var categories = {};
        
        results.forEach(function(result) {
            var category = result.property.category;
            if (!categories[category]) {
                categories[category] = [];
            }
            categories[category].push(result);
            
            // Count statuses
            switch (result.status) {
                case 'ALREADY_SET':
                    alreadySet++;
                    break;
                case 'SET_SUCCESS':
                    successful++;
                    break;
                default:
                    failed++;
                    break;
            }
        });
        
        // Display by category
        Object.keys(categories).forEach(function(category) {
            gs.info('');
            gs.info('--- ' + category + ' Properties ---');
            
            categories[category].forEach(function(result) {
                var property = result.property;
                var statusIcon = getStatusIcon(result.status);
                
                gs.info(statusIcon + ' ' + property.name + ': ' + property.description);
                
                if (result.oldValue && result.oldValue !== result.newValue) {
                    gs.info('   Changed from: ' + result.oldValue + ' → ' + result.newValue);
                }
            });
        });
        
        // Display overall summary
        gs.info('');
        gs.info('Overall Summary:');
        gs.info('- Already Set: ' + alreadySet);
        gs.info('- Successfully Set: ' + successful);
        gs.info('- Failed: ' + failed);
        gs.info('- Total Properties: ' + results.length);
        
        if (failed === 0) {
            gs.info('');
            gs.info('✅ ALL SYSTEM PROPERTIES CONFIGURED SUCCESSFULLY!');
            gs.info('🔄 Some properties may require instance restart to take effect');
            gs.info('👉 Next step: Move to folder 02-portal-configuration');
        } else {
            gs.error('');
            gs.error('❌ SOME PROPERTIES FAILED TO SET');
            gs.error('🔧 Review failed properties and set them manually');
            gs.error('📋 Navigate to: System Properties > System Properties');
        }
    }
    
    function getStatusIcon(status) {
        switch (status) {
            case 'ALREADY_SET':
                return '✅';
            case 'SET_SUCCESS':
                return '🔧';
            case 'VERIFICATION_FAILED':
            case 'ERROR':
                return '❌';
            default:
                return '⚠️';
        }
    }
    
})();

/**
 * ============================================================================
 * PROPERTY VERIFICATION SCRIPT
 * ============================================================================
 * 
 * Use this script to verify all properties are set correctly:
 */

function verifySystemProperties() {
    gs.info('=== Verifying System Properties ===');
    
    var propertiesToCheck = [
        'glide.cs.enable_engagement_center',
        'glide.cs.ec.default_portal',
        'glide.cs.ec.enable_chat',
        'glide.cs.ec.enable_knowledge',
        'glide.service_portal.security.strict_csp',
        'glide.service_portal.max_widgets_per_page'
    ];
    
    var allCorrect = true;
    
    propertiesToCheck.forEach(function(propertyName) {
        var value = gs.getProperty(propertyName);
        if (value) {
            gs.info('✅ ' + propertyName + ' = ' + value);
        } else {
            gs.error('❌ ' + propertyName + ' is not set');
            allCorrect = false;
        }
    });
    
    return allCorrect;
}

/**
 * ============================================================================
 * MANUAL PROPERTY SETUP (Alternative Method)
 * ============================================================================
 * 
 * If the automated script doesn't work, set these properties manually:
 * 
 * 1. Navigate to: System Properties > System Properties
 * 2. Click "New" and create each property:
 * 
 * Property Name: glide.cs.enable_engagement_center
 * Value: true
 * Type: true/false
 * 
 * Property Name: glide.cs.ec.default_portal  
 * Value: customer_service
 * Type: string
 * 
 * Property Name: glide.cs.ec.enable_chat
 * Value: true
 * Type: true/false
 * 
 * Property Name: glide.cs.ec.enable_knowledge
 * Value: true
 * Type: true/false
 * 
 * 3. Save each property
 * 4. Restart instance if required
 * 
 * ============================================================================
 */