/**
 * ============================================================================
 * ServiceNow CSM Portal - Configuration and Usage Examples
 * ============================================================================
 * 
 * This file demonstrates how to configure and use the ServiceNow CSM Portal
 * Complete implementation with real-world examples
 */

// ============================================================================
// STEP 1: BASIC CONFIGURATION
// ============================================================================

// Define your portal configuration before loading the portal
window.SNPortalConfig = {
    // Required: ServiceNow instance details
    MODULE_ID: "your-instance.service-now.com#your-module-id",
    
    // Portal appearance
    appearance: {
        primaryColor: "#667eea",
        secondaryColor: "#764ba2",
        position: "right", // "left" or "right"
        iconSize: "60px"
    },
    
    // Feature toggles
    features: {
        proactiveHelp: true,
        notifications: true,
        analytics: true,
        mobileSupport: true
    }
};

// ============================================================================
// STEP 2: ADVANCED CONFIGURATION EXAMPLES
// ============================================================================

// Example 1: Corporate Branding
const corporateBrandingConfig = {
    MODULE_ID: "acme-corp.service-now.com#customer-portal",
    
    appearance: {
        primaryColor: "#1f4e79",      // Corporate blue
        secondaryColor: "#2d5aa0",    // Lighter blue
        position: "right",
        iconSize: "60px",
        padding: {
            vertical: "20px",
            horizontal: "30px"
        }
    },
    
    branding: {
        companyName: "ACME Corporation",
        logoUrl: "https://acme-corp.com/logo.svg",
        theme: "corporate"
    },
    
    features: {
        proactiveHelp: true,
        notifications: true,
        analytics: true,
        mobileSupport: true,
        chatBot: true,
        fileUpload: true
    },
    
    authentication: {
        type: "SAML",
        autoLogin: true,
        guestAccess: false
    }
};

// Example 2: Healthcare Configuration
const healthcareConfig = {
    MODULE_ID: "healthcare-org.service-now.com#patient-portal",
    
    appearance: {
        primaryColor: "#0066cc",      // Medical blue
        secondaryColor: "#004d99",
        position: "right",
        iconSize: "55px"
    },
    
    features: {
        proactiveHelp: true,
        notifications: true,
        analytics: true,
        mobileSupport: true,
        appointmentBooking: true,
        prescriptionRefill: true,
        healthRecords: true
    },
    
    accessibility: {
        highContrast: true,
        screenReaderOptimized: true,
        keyboardNavigation: true
    },
    
    compliance: {
        hipaaCompliant: true,
        dataEncryption: true,
        auditLogging: true
    }
};

// Example 3: E-commerce Support
const ecommerceConfig = {
    MODULE_ID: "online-store.service-now.com#customer-support",
    
    appearance: {
        primaryColor: "#ff6b6b",      // Brand red
        secondaryColor: "#ee5a52",
        position: "right",
        iconSize: "65px"
    },
    
    features: {
        proactiveHelp: true,
        notifications: true,
        analytics: true,
        mobileSupport: true,
        orderTracking: true,
        returnRequests: true,
        productSupport: true,
        liveShopping: true
    },
    
    integrations: {
        shopify: {
            enabled: true,
            apiKey: "your-shopify-api-key"
        },
        stripe: {
            enabled: true,
            publishableKey: "your-stripe-key"
        }
    }
};

// ============================================================================
// STEP 3: INITIALIZATION METHODS
// ============================================================================

// Method 1: Simple Initialization (Recommended)
document.addEventListener('DOMContentLoaded', function() {
    // Configuration is already set in window.SNPortalConfig
    // Portal will auto-initialize
});

// Method 2: Manual Initialization
document.addEventListener('DOMContentLoaded', function() {
    ServiceNowPortal.init(corporateBrandingConfig)
        .then(() => {
            console.log('Portal initialized successfully');
            
            // Optional: Add custom event listeners
            setupCustomEventListeners();
        })
        .catch(error => {
            console.error('Portal initialization failed:', error);
        });
});

// Method 3: Conditional Initialization
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in or meets certain criteria
    checkUserStatus().then(userStatus => {
        if (userStatus.isAuthenticated && userStatus.hasPortalAccess) {
            ServiceNowPortal.init({
                ...corporateBrandingConfig,
                userId: userStatus.userId,
                userRoles: userStatus.roles
            });
        } else {
            // Initialize with guest configuration
            ServiceNowPortal.init({
                ...corporateBrandingConfig,
                features: {
                    ...corporateBrandingConfig.features,
                    guestMode: true
                }
            });
        }
    });
});

// ============================================================================
// STEP 4: CUSTOM EVENT LISTENERS AND INTERACTIONS
// ============================================================================

function setupCustomEventListeners() {
    // Listen for portal events
    window.addEventListener('message', function(event) {
        if (event.origin !== window.SNPortalConfig.EC_ORIGIN) return;
        
        switch(event.data.type) {
            case 'CUSTOM_USER_ACTION':
                handleCustomUserAction(event.data);
                break;
                
            case 'SUPPORT_TICKET_CREATED':
                handleTicketCreated(event.data);
                break;
                
            case 'CHAT_MESSAGE_RECEIVED':
                handleChatMessage(event.data);
                break;
        }
    });
    
    // Custom portal interactions
    document.addEventListener('keydown', function(event) {
        // Custom keyboard shortcuts
        if (event.ctrlKey && event.key === 'h') {
            event.preventDefault();
            ServiceNowPortal.toggle();
        }
    });
}

function handleCustomUserAction(data) {
    console.log('Custom user action:', data);
    
    // Example: Track specific user interactions
    ServiceNowPortal.trackEvent('custom_action', {
        action: data.action,
        timestamp: new Date().toISOString(),
        userId: data.userId
    });
}

function handleTicketCreated(data) {
    console.log('Support ticket created:', data);
    
    // Show success notification
    ServiceNowPortal.showTooltip(`Ticket ${data.ticketNumber} created successfully!`);
    
    // Update notification count
    ServiceNowPortal.showNotification(data.totalOpenTickets);
}

function handleChatMessage(data) {
    // Play notification sound for new messages
    if (data.isNewMessage && !ServiceNowPortal.isOpen()) {
        playNotificationSound();
        
        // Show preview tooltip
        ServiceNowPortal.showTooltip(`New message: ${data.preview}`);
    }
}

// ============================================================================
// STEP 5: UTILITY FUNCTIONS
// ============================================================================

function checkUserStatus() {
    return fetch('/api/user/status')
        .then(response => response.json())
        .catch(() => ({ isAuthenticated: false, hasPortalAccess: false }));
}

function playNotificationSound() {
    const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjaG0fLNeSsFJYLS8thpMgofcL3t66BKDQNKpeP2s2QkCjmN1PLJdTgGCj+S2/LNeSsFJOPO8dcfCkCQQQoUXrTp66hVFApGn+DyvmQhBRaByfHVdCEBKHnJ8N2QQQWT4e9q+8');
    audio.volume = 0.3;
    audio.play().catch(() => {}); // Ignore errors if audio is blocked
}

// ============================================================================
// STEP 6: INTEGRATION EXAMPLES
// ============================================================================

// Example 1: Integration with existing website
class WebsitePortalIntegration {
    constructor() {
        this.portalConfig = {
            ...window.SNPortalConfig,
            features: {
                ...window.SNPortalConfig.features,
                websiteIntegration: true
            }
        };
    }
    
    init() {
        // Initialize portal with website-specific settings
        ServiceNowPortal.init(this.portalConfig).then(() => {
            this.setupWebsiteIntegration();
        });
    }
    
    setupWebsiteIntegration() {
        // Add portal trigger buttons throughout the website
        const helpButtons = document.querySelectorAll('.help-button');
        helpButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                ServiceNowPortal.open();
                
                // Pass context to portal
                const context = button.dataset.context;
                if (context) {
                    this.sendContextToPortal(context);
                }
            });
        });
        
        // Integrate with existing search
        const searchForm = document.querySelector('#site-search');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                const query = e.target.querySelector('input').value;
                if (query.includes('help') || query.includes('support')) {
                    e.preventDefault();
                    ServiceNowPortal.open();
                    this.sendSearchQueryToPortal(query);
                }
            });
        }
    }
    
    sendContextToPortal(context) {
        setTimeout(() => {
            ServiceNowPortal.postMessage({
                type: 'SET_CONTEXT',
                context: context
            });
        }, 1000);
    }
    
    sendSearchQueryToPortal(query) {
        setTimeout(() => {
            ServiceNowPortal.postMessage({
                type: 'SEARCH_QUERY',
                query: query
            });
        }, 1000);
    }
}

// Example 2: React Component Integration
const ReactPortalComponent = {
    componentDidMount() {
        if (!ServiceNowPortal.isInitialized()) {
            ServiceNowPortal.init(this.props.portalConfig);
        }
    },
    
    componentWillUnmount() {
        ServiceNowPortal.destroy();
    },
    
    handleOpenPortal() {
        ServiceNowPortal.open();
    },
    
    render() {
        return React.createElement('div', {
            className: 'portal-integration'
        }, [
            React.createElement('button', {
                key: 'help-btn',
                onClick: this.handleOpenPortal,
                className: 'help-button'
            }, 'Get Help')
        ]);
    }
};

// Example 3: Vue.js Integration
const VuePortalMixin = {
    mounted() {
        ServiceNowPortal.init(this.portalConfig);
    },
    
    beforeDestroy() {
        ServiceNowPortal.destroy();
    },
    
    methods: {
        openPortal() {
            ServiceNowPortal.open();
        },
        
        togglePortal() {
            ServiceNowPortal.toggle();
        }
    }
};

// ============================================================================
// STEP 7: TROUBLESHOOTING AND DEBUGGING
// ============================================================================

// Enable debug mode
window.SNPortalConfig.debug = true;

// Debug utilities
const PortalDebugger = {
    logState() {
        console.table(ServiceNowPortal.getState());
    },
    
    logConfig() {
        console.table(ServiceNowPortal.getConfig());
    },
    
    testPortal() {
        console.log('Testing portal functionality...');
        
        ServiceNowPortal.open();
        setTimeout(() => {
            ServiceNowPortal.close();
            console.log('Portal test completed');
        }, 2000);
    },
    
    simulateNotification() {
        ServiceNowPortal.showNotification(Math.floor(Math.random() * 10) + 1);
    },
    
    testTooltip() {
        ServiceNowPortal.showTooltip('This is a test tooltip');
        setTimeout(() => {
            ServiceNowPortal.hideTooltip();
        }, 3000);
    }
};

// Add to global scope for debugging
window.PortalDebugger = PortalDebugger;

// ============================================================================
// STEP 8: PRODUCTION DEPLOYMENT EXAMPLE
// ============================================================================

// Production configuration
const productionConfig = {
    MODULE_ID: process.env.SERVICENOW_MODULE_ID,
    
    appearance: {
        primaryColor: "#2563eb",
        secondaryColor: "#1d4ed8",
        position: "right",
        iconSize: "60px"
    },
    
    features: {
        proactiveHelp: true,
        notifications: true,
        analytics: true,
        mobileSupport: true
    },
    
    performance: {
        lazyLoad: true,
        cacheEnabled: true,
        compressionEnabled: true
    },
    
    security: {
        csrfProtection: true,
        contentSecurityPolicy: true,
        dataEncryption: true
    },
    
    monitoring: {
        errorTracking: true,
        performanceTracking: true,
        userAnalytics: true
    }
};

// Production initialization
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ServiceNowPortal: ServiceNowPortal,
        configurations: {
            corporate: corporateBrandingConfig,
            healthcare: healthcareConfig,
            ecommerce: ecommerceConfig,
            production: productionConfig
        },
        integrations: {
            website: WebsitePortalIntegration,
            react: ReactPortalComponent,
            vue: VuePortalMixin
        },
        utilities: {
            debugger: PortalDebugger
        }
    };
}

// ============================================================================
// STEP 9: IMPLEMENTATION CHECKLIST
// ============================================================================

/*
IMPLEMENTATION CHECKLIST:

□ Step 1: Include the main portal JavaScript file
□ Step 2: Configure portal settings in window.SNPortalConfig
□ Step 3: Set up ServiceNow instance and module ID
□ Step 4: Configure authentication (SAML/OIDC/Guest)
□ Step 5: Customize appearance and branding
□ Step 6: Enable required features
□ Step 7: Test on different devices and browsers
□ Step 8: Set up analytics and monitoring
□ Step 9: Configure security settings
□ Step 10: Deploy to production environment

TESTING CHECKLIST:

□ Portal opens and closes correctly
□ Mobile responsiveness works
□ Notifications display properly
□ Proactive help functions
□ Keyboard navigation works
□ Screen reader compatibility
□ Performance is acceptable
□ All integrations work
□ Analytics data is collected
□ Security measures are active

DEPLOYMENT CHECKLIST:

□ Code review completed
□ All tests pass
□ Documentation updated
□ Security audit passed
□ Performance benchmarks met
□ Backup plans in place
□ Monitoring configured
□ Support team trained
□ Rollback plan ready
□ Production deployment approved
*/