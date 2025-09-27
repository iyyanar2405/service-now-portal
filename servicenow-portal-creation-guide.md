# ServiceNow Customer Service Portal - Step by Step Creation Guide

## 🚀 Complete Implementation Guide for ServiceNow CSM Portal

This guide will walk you through creating a complete ServiceNow Customer Service Management (CSM) portal from scratch.

---

## 📋 **STEP 1: Project Setup and Prerequisites**

### Prerequisites
```bash
# Ensure you have the following tools installed:
- Node.js (v14 or higher)
- ServiceNow Developer Instance
- VS Code or similar IDE
- Git for version control
```

### Project Structure
```
service-now-portal/
├── css/
│   ├── portal-styles.css
│   └── responsive.css
├── js/
│   ├── sn_csm_ec.js (main portal file)
│   ├── portal-widgets.js
│   └── portal-utils.js
├── html/
│   ├── portal-template.html
│   └── widget-templates.html
├── config/
│   ├── portal-config.json
│   └── widget-config.json
└── docs/
    ├── implementation-guide.md
    └── api-reference.md
```

---

## 📋 **STEP 2: Core Portal Configuration**

### 2.1 Create Portal Configuration
First, we need to define the basic portal configuration:

```javascript
// Portal Configuration Object
var PORTAL_CONFIG = {
    // Portal Identity
    moduleId: "your-module-id",
    portalId: "customer_service_portal",
    
    // UI Configuration
    appearance: {
        primaryColor: "#667eea",
        secondaryColor: "#764ba2",
        iconSize: "60px",
        position: "right", // or "left"
        padding: {
            vertical: "10px",
            horizontal: "50px"
        }
    },
    
    // Features Configuration
    features: {
        chat: true,
        notifications: true,
        proactiveHelp: true,
        recommendations: true,
        mobileSupport: true
    },
    
    // Authentication
    authentication: {
        type: "SAML", // or "OIDC" or "none"
        guestMode: false
    }
};
```

---

## 📋 **STEP 3: HTML Template Structure**

### 3.1 Create Base HTML Template
```html
<!-- Main Portal Container -->
<div class="ecEmbedWrapper">
    <!-- Login Message Section -->
    <div class="loginMsg hidden">
        <div class="loader"></div>
        <div class="msgText">Please wait, you are being logged in...</div>
    </div>
    
    <!-- Main Portal Iframe -->
    <iframe id="em_iframe" 
            title="Messenger" 
            class="" 
            tabindex="0" 
            frameborder="0" 
            src="{{TEMPLATE_SRC}}">
    </iframe>
    
    <!-- Floating Action Button -->
    <button id="ecLauncherFloatingBubble">
        <img class="ecEmbedWidgetlauncher hidden" 
             src="{{LAUNCHER_ICON_SRC}}" 
             title="{{LAUNCHER_TOOLTIP}}" 
             alt="Messenger launcher">
        <img class="ecEmbedWidgetClose hidden" 
             src="{{CLOSE_ICON_SRC}}" 
             title="{{CLOSE_TOOLTIP}}" 
             alt="Messenger close">
        
        <!-- Notification Badge -->
        <div class="notificationCount hidden">
            <span id="notificationCountValue">{{NOTIFICATION_COUNT}}</span>
        </div>
    </button>
</div>
```

---

## 📋 **STEP 4: CSS Styling System**

### 4.1 Base Styles
```css
/* Portal Container Styles */
.ecEmbedWrapper {
    position: fixed;
    right: 0px; /* or left: 0px */
    z-index: 999999;
    opacity: 1;
    transition: width .5s ease-out, height .5s ease-out;
    background-color: white;
    border-radius: 5px;
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0px 2px 11px rgba(0, 0, 0, 0.5);
}

/* Floating Button Styles */
button#ecLauncherFloatingBubble {
    display: block;
    height: 60px;
    width: 60px;
    border-radius: 50%;
    background-color: #667eea;
    border: none;
    cursor: pointer;
    z-index: 100;
    position: fixed;
    bottom: 10px;
    right: 50px;
}

/* Responsive States */
.ecEmbedWrapper.dockOut {
    height: 100%;
    bottom: 0px;
    max-height: 100%;
    width: 420px;
}

.ecEmbedWrapper.dockIn {
    height: 700px;
    width: 400px;
    bottom: 75px;
    max-height: calc(100% - 75px);
    right: 50px;
}

/* Mobile Responsive */
.ecEmbedWrapper.dockOut.mobile {
    height: 100%;
    width: 100%;
    position: absolute;
    max-height: 100%;
    bottom: 0px;
}
```

### 4.2 Animation Styles
```css
/* Loading Animation */
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.ecEmbedWrapper .loader {
    border: 16px solid #f3f3f3;
    border-radius: 50%;
    border-top: 16px solid #3498db;
    width: 30px;
    height: 30px;
    animation: spin 2s linear infinite;
    display: inline-block;
}

/* Bounce Animation for Proactive Help */
@keyframes bounce {
    from { transform: translateY(0px); }
    to { transform: translateY(-25px); }
}

.bounce-animation {
    animation: bounce 1s infinite alternate;
}

/* Ripple Animation */
@keyframes ripple {
    from {
        opacity: 1;
        transform: scale(0);
    }
    to {
        opacity: 0;
        transform: scale(2);
    }
}

.ripple-animation:before {
    content: "";
    position: absolute;
    width: 100%;
    height: 100%;
    background-color: inherit;
    border-radius: 50%;
    z-index: -1;
    animation: ripple 1.5s ease-out 0.2s infinite;
    bottom: 0;
    right: 0;
}
```

---

## 📋 **STEP 5: JavaScript Implementation**

### 5.1 Core Portal Class
```javascript
var ServiceNowPortal = (function() {
    'use strict';
    
    // Private variables
    var config = {};
    var elements = {};
    var state = {
        isOpen: false,
        isLoading: false,
        isMobile: false
    };
    
    // Initialize Portal
    function init(userConfig) {
        config = Object.assign({}, PORTAL_CONFIG, userConfig);
        setupElements();
        bindEvents();
        loadPortal();
    }
    
    // Setup DOM Elements
    function setupElements() {
        elements.wrapper = document.querySelector('.ecEmbedWrapper');
        elements.iframe = document.querySelector('#em_iframe');
        elements.button = document.querySelector('#ecLauncherFloatingBubble');
        elements.launcher = document.querySelector('.ecEmbedWidgetlauncher');
        elements.closer = document.querySelector('.ecEmbedWidgetClose');
        elements.loginMsg = document.querySelector('.loginMsg');
    }
    
    // Bind Event Listeners
    function bindEvents() {
        elements.button.addEventListener('click', togglePortal);
        window.addEventListener('resize', handleResize);
        window.addEventListener('message', handleMessage);
    }
    
    // Toggle Portal Open/Close
    function togglePortal() {
        state.isOpen ? closePortal() : openPortal();
    }
    
    // Open Portal
    function openPortal() {
        state.isOpen = true;
        elements.wrapper.classList.add('dockOut');
        elements.launcher.classList.add('hidden');
        elements.closer.classList.remove('hidden');
        
        if (state.isMobile) {
            document.body.classList.add('ecHtmlPageMobileFullScreen');
        }
        
        // Focus on iframe for accessibility
        elements.iframe.focus();
        
        // Track analytics
        trackEvent('portal_opened');
    }
    
    // Close Portal
    function closePortal() {
        state.isOpen = false;
        elements.wrapper.classList.remove('dockOut');
        elements.launcher.classList.remove('hidden');
        elements.closer.classList.add('hidden');
        
        if (state.isMobile) {
            document.body.classList.remove('ecHtmlPageMobileFullScreen');
        }
        
        // Track analytics
        trackEvent('portal_closed');
    }
    
    // Handle Window Resize
    function handleResize() {
        state.isMobile = window.innerWidth <= 768;
        elements.wrapper.classList.toggle('mobile', state.isMobile);
    }
    
    // Handle Messages from Iframe
    function handleMessage(event) {
        if (event.origin !== config.portalOrigin) return;
        
        switch(event.data.type) {
            case 'PORTAL_LOADED':
                onPortalLoaded();
                break;
            case 'NOTIFICATION_COUNT':
                updateNotificationCount(event.data.count);
                break;
            case 'RESIZE_REQUEST':
                handleResizeRequest(event.data);
                break;
        }
    }
    
    // Portal Loaded Handler
    function onPortalLoaded() {
        state.isLoading = false;
        elements.loginMsg.classList.add('hidden');
        elements.button.style.visibility = 'visible';
    }
    
    // Update Notification Count
    function updateNotificationCount(count) {
        var badge = document.querySelector('.notificationCount');
        var value = document.querySelector('#notificationCountValue');
        
        if (count > 0) {
            value.textContent = count > 99 ? '99+' : count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
    
    // Track Analytics Events
    function trackEvent(eventName, data) {
        console.log('Portal Event:', eventName, data);
        // Send to analytics service
    }
    
    // Public API
    return {
        init: init,
        open: openPortal,
        close: closePortal,
        toggle: togglePortal,
        isOpen: function() { return state.isOpen; }
    };
})();
```

---

## 📋 **STEP 6: Advanced Features Implementation**

### 6.1 Proactive Help System
```javascript
// Proactive Help Manager
var ProactiveHelp = {
    config: {
        inactivityTime: 30000, // 30 seconds
        animationType: 'bounce', // 'bounce', 'ripple', 'slide-in'
        showTooltip: true,
        tooltipText: 'Need help? Click here!'
    },
    
    init: function() {
        this.setupEventListeners();
        this.startInactivityTimer();
    },
    
    setupEventListeners: function() {
        document.addEventListener('mousemove', this.resetTimer.bind(this));
        document.addEventListener('keypress', this.resetTimer.bind(this));
        document.addEventListener('click', this.resetTimer.bind(this));
    },
    
    startInactivityTimer: function() {
        this.timer = setTimeout(() => {
            this.showProactiveHelp();
        }, this.config.inactivityTime);
    },
    
    resetTimer: function() {
        clearTimeout(this.timer);
        this.startInactivityTimer();
    },
    
    showProactiveHelp: function() {
        var button = document.querySelector('#ecLauncherFloatingBubble');
        button.classList.add(this.config.animationType + '-animation');
        
        if (this.config.showTooltip) {
            this.showTooltip();
        }
        
        // Auto-hide after 10 seconds
        setTimeout(() => {
            this.hideProactiveHelp();
        }, 10000);
    },
    
    hideProactiveHelp: function() {
        var button = document.querySelector('#ecLauncherFloatingBubble');
        button.classList.remove('bounce-animation', 'ripple-animation', 'slide-in-animation');
        this.hideTooltip();
    },
    
    showTooltip: function() {
        // Create and show tooltip
        var tooltip = document.createElement('div');
        tooltip.className = 'proactive-tooltip';
        tooltip.innerHTML = this.config.tooltipText;
        document.body.appendChild(tooltip);
    },
    
    hideTooltip: function() {
        var tooltip = document.querySelector('.proactive-tooltip');
        if (tooltip) {
            tooltip.remove();
        }
    }
};
```

### 6.2 Mobile Support
```javascript
// Mobile Support Manager
var MobileSupport = {
    init: function() {
        this.detectMobile();
        this.setupMobileStyles();
        this.bindMobileEvents();
    },
    
    detectMobile: function() {
        var userAgent = navigator.userAgent || navigator.vendor || window.opera;
        return /Android|iPhone|IEMobile|Windows Phone|BlackBerry|BB/gm.test(userAgent);
    },
    
    setupMobileStyles: function() {
        if (this.detectMobile()) {
            document.body.classList.add('mobile-device');
        }
    },
    
    bindMobileEvents: function() {
        // Handle orientation change
        window.addEventListener('orientationchange', function() {
            setTimeout(() => {
                // Recalculate dimensions
                ServiceNowPortal.handleResize();
            }, 100);
        });
        
        // Handle touch events
        var button = document.querySelector('#ecLauncherFloatingBubble');
        button.addEventListener('touchstart', function(e) {
            e.preventDefault();
            ServiceNowPortal.toggle();
        });
    }
};
```

---

## 📋 **STEP 7: Configuration and Customization**

### 7.1 Portal Configuration File
```json
{
  "portal": {
    "id": "customer_service_portal",
    "title": "Customer Service",
    "description": "Get help and support",
    "version": "1.0.0"
  },
  "appearance": {
    "theme": {
      "primaryColor": "#667eea",
      "secondaryColor": "#764ba2",
      "textColor": "#333333",
      "backgroundColor": "#ffffff"
    },
    "layout": {
      "position": "right",
      "size": {
        "width": "400px",
        "height": "700px",
        "mobileWidth": "100%",
        "mobileHeight": "100%"
      },
      "padding": {
        "top": "10px",
        "right": "50px",
        "bottom": "10px",
        "left": "50px"
      }
    },
    "icons": {
      "launcher": "https://example.com/launcher-icon.svg",
      "close": "https://example.com/close-icon.svg",
      "size": "60px"
    }
  },
  "features": {
    "chat": {
      "enabled": true,
      "offline": false
    },
    "proactiveHelp": {
      "enabled": true,
      "inactivityTime": 30000,
      "animationType": "bounce",
      "tooltip": {
        "enabled": true,
        "text": "Need help? Click here!"
      }
    },
    "notifications": {
      "enabled": true,
      "badgeColor": "#ff4444",
      "sound": true
    },
    "recommendations": {
      "enabled": true,
      "contextual": true
    }
  },
  "authentication": {
    "type": "SAML",
    "guestMode": false,
    "autoLogin": true
  },
  "analytics": {
    "enabled": true,
    "trackEvents": ["open", "close", "message_sent", "file_upload"]
  }
}
```

---

## 📋 **STEP 8: Implementation Steps**

### Step 8.1: Create the Main Portal File
1. Create `sn_csm_ec.js` with the complete implementation
2. Include all configuration variables
3. Add the template generation function
4. Implement event handlers and lifecycle methods

### Step 8.2: Style Implementation
1. Create comprehensive CSS for all portal states
2. Add responsive design for mobile devices
3. Include animations and transitions
4. Add accessibility support

### Step 8.3: Integration
1. Configure ServiceNow instance settings
2. Upload portal files to ServiceNow
3. Configure portal pages and widgets
4. Set up authentication and security

### Step 8.4: Testing
1. Test on different devices and browsers
2. Verify accessibility compliance
3. Test all features and interactions
4. Performance testing and optimization

---

## 📋 **STEP 9: Deployment Checklist**

### Pre-Deployment
- [ ] Code review completed
- [ ] All features tested
- [ ] Mobile responsiveness verified
- [ ] Accessibility compliance checked
- [ ] Performance optimized
- [ ] Security review completed

### Deployment
- [ ] Backup existing portal
- [ ] Deploy to staging environment
- [ ] Run integration tests
- [ ] Deploy to production
- [ ] Monitor for issues

### Post-Deployment
- [ ] Verify all features working
- [ ] Monitor user feedback
- [ ] Track analytics and usage
- [ ] Plan future enhancements

---

## 🎯 **Best Practices**

### Performance
- Minimize DOM manipulation
- Use event delegation
- Optimize iframe loading
- Implement lazy loading for heavy components

### Accessibility
- Proper ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support

### Security
- Validate all inputs
- Sanitize iframe sources
- Implement CSP headers
- Regular security audits

### Maintenance
- Modular code structure
- Comprehensive documentation
- Version control
- Regular updates and patches

---

This guide provides a complete foundation for creating a ServiceNow Customer Service portal. Follow each step carefully and customize according to your specific requirements.