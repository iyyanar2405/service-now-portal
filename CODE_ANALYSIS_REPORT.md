# ServiceNow sn_csm_ec.js Analysis Report

## Overview
This document provides a detailed analysis of the ServiceNow Customer Service Management Engagement Center JavaScript file (`sn_csm_ec.js`). This file implements the client-side portal functionality for ServiceNow's customer service portal.

## Key Components Analysis

### 1. Module Structure
The code follows an IIFE (Immediately Invoked Function Expression) pattern:

```javascript
var SN_CSM_EC = (function() {
    // Private variables and functions
    return {
        // Public API
        init: function(e) { ... },
        destroy: function() { ... },
        // ... other public methods
    };
})();
```

### 2. Configuration Variables Discovered

#### API Endpoints
```javascript
// Base configuration
var IFRAME_SRC = "";              // Portal iframe source
var EC_ORIGIN = "";              // Engagement center origin
var CONFIG_ID = "";              // Configuration identifier
var PORTAL_ID = "";              // Portal identifier

// Authentication endpoints
var IFRAME_LOGOUT_SRC = "";      // Logout endpoint
var ID_TOKEN = "";               // Authentication token
```

#### UI Configuration
```javascript
// Widget dimensions and positioning
var IFRAME_DOCOUT_WIDTH = "420px";
var IFRAME_DOCIN_WIDTH = "400px";
var IFRAME_HEIGHT = "700px";
var FLOATING_BUBBLE_SIZE = "60";
var IFRAME_V_PADDING = "10";
var IFRAME_H_PADDING = "50";
var MESSENGER_LOCATION = "right";

// Visual styling
var ICON_COLOR = "#4F52BE";
var NOTIFICATION_COUNT_BG_COLOR = '#B5DDE5';
var NOTIFICATION_COUNT_TEXT_COLOR = "#000000";
```

### 3. Feature Context Mapping
The code reveals a comprehensive feature mapping system:

```javascript
var CONTEXT_FEATURE_MAP = {
    "CHAT": {
        static: { "id": "em_chat", "context_load": "chat" },
        params: {
            "case_id": "sysparm_case_sys_id",
            "topic_id": "sysparm_default_topic",
            "language": "sysparm_requester_session_language"
        }
    },
    "CASE": {
        static: { "id": "ec_case_details" },
        params: { "table": "table", "sys_id": "sys_id" }
    },
    "WORK_ORDER": {
        static: { "id": "em_task_details" },
        params: { "table": "table", "sys_id": "sys_id" }
    }
    // ... additional features
};
```

### 4. Table Names and System IDs Discovered

#### ServiceNow Tables
- `sn_customerservice_case` - Customer service cases
- `wm_order` - Work orders
- `wu_appointment` - Walk-up appointments

#### Catalog Item System IDs
- `NEW_CASE_CAT_ITEM_SYS_ID = "097aa7701d7da410f877631e17be4ede"` (Default)
- Customer variant: `"5fc3f6141d756410f877631e17be4ece"`
- `TECHNICIAN_APPOINTMENT_ITEM_SYS_ID = "19b5cede07642010f55596fe0ad3003c"`

### 5. Authentication Mechanisms

#### SAML Authentication
```javascript
function authenticateViaSAML() {
    if(!isLoggedInUser){
        var popupFeature = "toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=100, height=100";
        popupObjectReference = window.open(
            EC_ORIGIN + '/sn_csm_ec_saml_auth_landing_page.do', 
            "login", 
            popupFeature
        );
    }
}
```

#### OIDC Authentication
```javascript
function authenticateViaOIDC() {
    try {
        fetchTokenCallback().then(function(token) {
            if (token) {
                ID_TOKEN = token;
                // Handle MFA and portal authentication
            }
        });
    } catch (err) {
        throw new Error("Token fetch failed");
    }
}
```

### 6. API Communication Patterns

#### Request Handler
```javascript
function fetchRequest(opts) {
    opts.headers = opts.headers || {};
    opts.props = opts.props || {};
    
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open(opts.method, opts.url);
        xhr.onload = function () { resolve(xhr.responseText); };
        xhr.onerror = function () { 
            reject({ status: this.status, statusText: xhr.statusText }); 
        };
        
        Object.keys(opts.headers).forEach(function (key) {
            xhr.setRequestHeader(key, opts.headers[key]);
        });
        
        Object.keys(opts.props).forEach(function (key) {
            xhr[key] = opts.props[key];
        });
        
        xhr.send(opts);
    });
}
```

#### Discovered API Endpoints
- `/api/sn_csm_ec/engagement_center_api/modules/{CONFIG_ID}`
- `/api/sn_csm_ec/engagement_center_api/checkUserRoles`
- `/sn_csm_ec_saml_auth_landing_page.do`
- `/sn_csm_ec_oidc_intermediate_login_page.do`
- `/logout.do?sysparm_goto_url=`

### 7. State Management

#### Session Storage Keys
```javascript
var STORAGE_LAUNCHER_STATUS_KEY = "ec.launcher_last_status";
var STORAGE_LAST_NAVIGATION_DATA_KEY = "ec.last_nav_data";
```

#### Widget States
- `IS_WIDGET_COLLAPSED` - Widget visibility state
- `POPUP_SHOW` - Popup notification state
- `proactiveHelpOpen` - Proactive help system state
- `isLoggedInUser` - User authentication state

### 8. Cross-Origin Communication
The code implements extensive iframe communication using `postMessage`:

#### Message Types
- `SYC` - Synchronization message
- `LOGIN_EVENT` - User login event
- `CLOSE_MESSENGER` / `OPEN_MESSENGER` - Widget control
- `IFRAME_DOC_OUT` / `IFRAME_DOC_IN` - Docking states
- `SHOW_NOTIFICATION` - Notification display
- `UPDATE_NOTIFICATION_COUNT` - Badge updates

### 9. Proactive Help System

The code implements a sophisticated proactive help system:

#### Help Types
- `animation` - Animated launcher icon
- `offer_chat` - Proactive chat offering
- `offer_search` - Proactive search suggestions
- `offer_recommendations` - AI-powered recommendations

#### Animation Types
- `bounce` - Bouncing animation
- `ripple` - Ripple effect
- `slide-in` - Slide-in animation

### 10. Security Observations

#### Potential Security Concerns
1. **Client-side token handling**: Tokens stored in JavaScript variables
2. **Cross-origin communication**: Extensive iframe messaging
3. **Dynamic script injection**: Form and iframe creation
4. **Local storage usage**: Sensitive state stored in browser

#### Authentication Flow Security
- SAML popup-based authentication
- OIDC token exchange
- MFA support implementation
- Session validation mechanisms

## Key Functions Analysis

### Core Initialization
```javascript
function setConfig(configData) {
    // Validates and sets configuration
    // Loads portal configuration from API
    // Initializes authentication flows
}

function loadConfig() {
    // Fetches configuration from engagement center API
    // Sets up portal URLs and authentication methods
    // Customizes messenger appearance
}
```

### Widget Management
```javascript
function toggleWidget() {
    // Handles widget open/close state
    // Manages popup notifications
    // Controls proactive help interactions
}

function compileTemplate(templateSrc) {
    // Dynamically creates widget HTML
    // Sets up event listeners
    // Configures iframe communication
}
```

### Authentication Handling
```javascript
function onExternalUserLogin() {
    // Handles external authentication events
    // Determines authentication method (SAML/OIDC)
    // Initializes post-login widget state
}
```

## Recommendations for Reverse Engineering

### 1. API Discovery
- Monitor network traffic for additional API endpoints
- Test different parameter combinations
- Check for undocumented endpoints

### 2. Authentication Testing
- Test SAML assertion handling
- Validate OIDC token security
- Check session management

### 3. Configuration Analysis
- Examine portal configuration responses
- Test different configuration parameters
- Analyze feature flag behavior

### 4. Security Assessment
- Test for XSS in iframe communication
- Check token exposure risks
- Validate access controls

## Extracted Patterns for Further Investigation

### URL Patterns
- Portal URLs: `/{PORTAL_ID}`
- Feature URLs: `?id={feature_id}&context_load=true`
- Authentication: `/sn_csm_ec_*_page.do`

### Parameter Patterns
- System parameters: `sysparm_*`
- Feature parameters: `id`, `spa`, `context_load`
- Table operations: `table`, `sys_id`

### User Role Dependencies
The code shows role-based feature access for:
- `NEW_CASE`
- `NEW_WORK_ORDER`

Different catalog items are used based on user type (customer vs. employee).

## Conclusion

The `sn_csm_ec.js` file reveals a complex, feature-rich customer service portal implementation with:

1. Multiple authentication methods (SAML, OIDC)
2. Sophisticated state management
3. Cross-origin iframe communication
4. Proactive help and AI recommendation systems
5. Role-based access controls
6. Extensive configuration capabilities

This analysis provides valuable insights into ServiceNow's architecture and can guide further reverse engineering efforts.