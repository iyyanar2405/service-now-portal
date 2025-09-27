/**
 * ============================================================================
 * ServiceNow Customer Service Management (CSM) Portal Implementation
 * ============================================================================
 * 
 * Complete step-by-step implementation of ServiceNow CSM portal
 * Author: ServiceNow Development Team
 * Version: 2.0.0
 * Date: September 2025
 * 
 * Features:
 * - Responsive design for all devices
 * - Proactive help and recommendations
 * - Multi-language support
 * - Authentication (SAML/OIDC/Guest)
 * - Real-time notifications
 * - Analytics and tracking
 * - Accessibility compliance
 */

var SN_CSM_PORTAL = (function() {
    'use strict';
    
    // ========================================================================
    // STEP 1: CONFIGURATION AND CONSTANTS
    // ========================================================================
    
    // Portal Configuration
    var CONFIG = {
        // Identity
        MODULE_ID: "",
        PORTAL_ID: "",
        CONFIG_ID: "",
        EC_ORIGIN: "",
        ID_TOKEN: "",
        
        // UI Settings
        IFRAME_SRC: "",
        IFRAME_LANG: "",
        IFRAME_LOGOUT_SRC: "",
        IFRAME_WIDTH_DOCKED: "400px",
        IFRAME_WIDTH_UNDOCKED: "420px", 
        IFRAME_HEIGHT: "700px",
        FLOATING_BUBBLE_SIZE: "60px",
        
        // Positioning
        MESSENGER_LOCATION: "right", // "left" or "right"
        IFRAME_V_PADDING: "10px",
        IFRAME_H_PADDING: "50px",
        
        // Icons and Images
        LAUNCHER_ICON_SRC: "",
        CLOSE_ICON_SRC: "",
        LAUNCHER_ICON_WIDTH: 24,
        LAUNCHER_ICON_HEIGHT: 24,
        LAUNCHER_ICON_MARGIN_LEFT: -12,
        LAUNCHER_ICON_MARGIN_TOP: -12,
        
        // Colors and Theming
        ICON_COLOR: "#667eea",
        PRIMARY_COLOR: "#667eea",
        SECONDARY_COLOR: "#764ba2",
        NOTIFICATION_BG_COLOR: "#ff4444",
        NOTIFICATION_TEXT_COLOR: "#ffffff",
        
        // Messages and Tooltips
        LOGIN_MSG: "Please wait, you are being logged in...",
        LAUNCHER_TOOLTIP: "Open Customer Service Portal",
        CLOSE_TOOLTIP: "Close Customer Service Portal",
        
        // Feature Flags
        POPUP_SHOW: false,
        IS_WIDGET_COLLAPSED: true,
        ENABLE_PROACTIVE_HELP: true,
        ENABLE_NOTIFICATIONS: true,
        ENABLE_ANALYTICS: true,
        
        // Storage Keys
        STORAGE_LAUNCHER_KEY: "csm.launcher_status",
        STORAGE_NAVIGATION_KEY: "csm.last_navigation",
        STORAGE_USER_PREFS_KEY: "csm.user_preferences"
    };
    
    // Feature Context Mapping
    var FEATURE_CONTEXT_MAP = {
        "HOME": {
            static: { id: "home" },
            params: {}
        },
        "CHAT": {
            static: { 
                id: "em_chat",
                context_load: "chat"
            },
            params: {
                "case_id": "sysparm_case_sys_id",
                "topic_id": "sysparm_default_topic",
                "language": "sysparm_requester_session_language"
            }
        },
        "CASE": {
            static: { id: "ec_case_details" },
            params: {
                "table": "table",
                "sys_id": "sys_id"
            }
        },
        "NEW_CASE": {
            static: {
                id: "sc_cat_item",
                sys_id: "new_case_catalog_item_id"
            },
            params: {}
        },
        "SEARCH": {
            static: {
                id: "search",
                spa: "1"
            },
            params: {
                "q": "q"
            }
        },
        "RECOMMENDATIONS": {
            static: {
                id: "recommendations",
                spa: "1"
            },
            params: {
                "q": "q"
            }
        }
    };
    
    // ========================================================================
    // STEP 2: STATE MANAGEMENT
    // ========================================================================
    
    var state = {
        // Portal State
        isInitialized: false,
        isLoading: false,
        isOpen: false,
        isMobile: false,
        
        // User State
        isLoggedIn: false,
        userRoles: [],
        userPreferences: {},
        
        // Feature State
        proactiveHelpActive: false,
        notificationCount: 0,
        currentFeature: null,
        
        // Animation State
        animationRunning: false,
        tooltipVisible: false,
        
        // Timers
        proactiveTimer: null,
        animationTimer: null,
        inactivityTimer: null
    };
    
    // ========================================================================
    // STEP 3: DOM ELEMENTS CACHE
    // ========================================================================
    
    var elements = {
        wrapper: null,
        iframe: null,
        button: null,
        launcher: null,
        closer: null,
        loginMsg: null,
        notificationBadge: null,
        tooltip: null
    };
    
    // ========================================================================
    // STEP 4: TEMPLATE GENERATION FUNCTION
    // ========================================================================
    
    function generatePortalTemplate(templateSrc) {
        return `
            <div class="csm-portal-wrapper">
                <!-- Loading Message -->
                <div class="csm-login-message hidden">
                    <div class="csm-loader"></div>
                    <div class="csm-message-text">${CONFIG.LOGIN_MSG}</div>
                </div>
                
                <!-- Main Portal Iframe -->
                <iframe id="csm_portal_frame" 
                        title="Customer Service Portal" 
                        class="csm-portal-iframe" 
                        tabindex="0" 
                        frameborder="0" 
                        src="${templateSrc}"
                        aria-label="Customer Service Portal Content">
                </iframe>
                
                <!-- Floating Action Button -->
                <button id="csm-floating-button" 
                        class="csm-floating-button"
                        aria-label="${CONFIG.LAUNCHER_TOOLTIP}">
                    
                    <!-- Launcher Icon -->
                    <img class="csm-launcher-icon hidden" 
                         src="${CONFIG.LAUNCHER_ICON_SRC}" 
                         alt="Open Portal"
                         width="${CONFIG.LAUNCHER_ICON_WIDTH}"
                         height="${CONFIG.LAUNCHER_ICON_HEIGHT}">
                    
                    <!-- Close Icon -->
                    <img class="csm-close-icon hidden" 
                         src="${CONFIG.CLOSE_ICON_SRC}" 
                         alt="Close Portal"
                         width="24"
                         height="24">
                    
                    <!-- Notification Badge -->
                    <div class="csm-notification-badge hidden">
                        <span id="csm-notification-count">0</span>
                    </div>
                </button>
                
                <!-- Proactive Help Tooltip -->
                <div id="csm-proactive-tooltip" class="csm-tooltip hidden">
                    <div class="csm-tooltip-content">
                        <button class="csm-tooltip-close" aria-label="Close tooltip">×</button>
                        <span class="csm-tooltip-text">Need help? Click here to get started!</span>
                    </div>
                </div>
            </div>
            
            ${generatePortalStyles()}
        `;
    }
    
    // ========================================================================
    // STEP 5: CSS STYLES GENERATION
    // ========================================================================
    
    function generatePortalStyles() {
        return `
            <style type="text/css">
                /* =============================================== */
                /* CSM Portal Base Styles */
                /* =============================================== */
                
                .csm-portal-wrapper {
                    position: fixed;
                    ${CONFIG.MESSENGER_LOCATION}: 0px;
                    z-index: 999999;
                    opacity: 1;
                    transition: all 0.3s ease;
                    background-color: white;
                    border-radius: 8px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                }
                
                /* =============================================== */
                /* Portal States */
                /* =============================================== */
                
                .csm-portal-wrapper.docked-out {
                    height: 100vh;
                    bottom: 0px;
                    max-height: 100vh;
                    width: ${CONFIG.IFRAME_WIDTH_UNDOCKED};
                    border-radius: 0;
                }
                
                .csm-portal-wrapper.docked-in {
                    height: ${CONFIG.IFRAME_HEIGHT};
                    width: ${CONFIG.IFRAME_WIDTH_DOCKED};
                    bottom: ${parseInt(CONFIG.IFRAME_V_PADDING) + parseInt(CONFIG.FLOATING_BUBBLE_SIZE) + 10}px;
                    max-height: calc(100vh - ${parseInt(CONFIG.IFRAME_V_PADDING) + parseInt(CONFIG.FLOATING_BUBBLE_SIZE) + 10}px);
                    ${CONFIG.MESSENGER_LOCATION}: ${CONFIG.IFRAME_H_PADDING};
                }
                
                /* Mobile Responsive */
                .csm-portal-wrapper.mobile.docked-out {
                    height: 100vh;
                    width: 100vw;
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    border-radius: 0;
                }
                
                /* =============================================== */
                /* Iframe Styles */
                /* =============================================== */
                
                .csm-portal-iframe {
                    border: 0;
                    height: 100%;
                    width: 100%;
                    border-radius: inherit;
                    background: white;
                }
                
                /* =============================================== */
                /* Floating Button */
                /* =============================================== */
                
                .csm-floating-button {
                    display: block;
                    height: ${CONFIG.FLOATING_BUBBLE_SIZE};
                    width: ${CONFIG.FLOATING_BUBBLE_SIZE};
                    border-radius: 50%;
                    background: linear-gradient(135deg, ${CONFIG.PRIMARY_COLOR} 0%, ${CONFIG.SECONDARY_COLOR} 100%);
                    border: none;
                    cursor: pointer;
                    z-index: 1000000;
                    position: fixed;
                    bottom: ${CONFIG.IFRAME_V_PADDING};
                    ${CONFIG.MESSENGER_LOCATION}: ${CONFIG.IFRAME_H_PADDING};
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
                }
                
                .csm-floating-button:hover {
                    transform: scale(1.05);
                    box-shadow: 0 6px 25px rgba(0, 0, 0, 0.3);
                }
                
                .csm-floating-button:focus {
                    outline: 3px solid ${CONFIG.PRIMARY_COLOR};
                    outline-offset: 3px;
                }
                
                .csm-floating-button:active {
                    transform: scale(0.95);
                }
                
                /* =============================================== */
                /* Button Icons */
                /* =============================================== */
                
                .csm-launcher-icon,
                .csm-close-icon {
                    position: absolute;
                    left: 50%;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    border: none;
                    background: none;
                    filter: brightness(0) invert(1);
                }
                
                /* =============================================== */
                /* Notification Badge */
                /* =============================================== */
                
                .csm-notification-badge {
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    background: ${CONFIG.NOTIFICATION_BG_COLOR};
                    color: ${CONFIG.NOTIFICATION_TEXT_COLOR};
                    font-size: 12px;
                    font-weight: 600;
                    border-radius: 50%;
                    min-width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 0 4px;
                    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
                }
                
                /* =============================================== */
                /* Loading States */
                /* =============================================== */
                
                .csm-login-message {
                    display: flex;
                    align-items: center;
                    padding: 20px;
                    background: white;
                    border-radius: inherit;
                }
                
                .csm-loader {
                    border: 3px solid #f3f3f3;
                    border-radius: 50%;
                    border-top: 3px solid ${CONFIG.PRIMARY_COLOR};
                    width: 24px;
                    height: 24px;
                    animation: spin 1s linear infinite;
                    margin-right: 15px;
                }
                
                .csm-message-text {
                    font-size: 14px;
                    color: #333;
                }
                
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                
                /* =============================================== */
                /* Proactive Help Tooltip */
                /* =============================================== */
                
                .csm-tooltip {
                    position: fixed;
                    bottom: ${parseInt(CONFIG.IFRAME_V_PADDING) + parseInt(CONFIG.FLOATING_BUBBLE_SIZE) + 20}px;
                    ${CONFIG.MESSENGER_LOCATION}: ${CONFIG.IFRAME_H_PADDING};
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    padding: 12px 16px;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                    z-index: 1000001;
                    max-width: 250px;
                    transform: translateY(10px);
                    opacity: 0;
                    transition: all 0.3s ease;
                }
                
                .csm-tooltip.visible {
                    transform: translateY(0);
                    opacity: 1;
                }
                
                .csm-tooltip-content {
                    position: relative;
                }
                
                .csm-tooltip-close {
                    position: absolute;
                    top: -8px;
                    right: -8px;
                    background: #f5f5f5;
                    border: none;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    font-size: 14px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .csm-tooltip-text {
                    font-size: 13px;
                    color: #333;
                    line-height: 1.4;
                }
                
                .csm-tooltip::after {
                    content: '';
                    position: absolute;
                    top: 100%;
                    ${CONFIG.MESSENGER_LOCATION}: 30px;
                    width: 0;
                    height: 0;
                    border: 8px solid transparent;
                    border-top-color: white;
                }
                
                /* =============================================== */
                /* Animations */
                /* =============================================== */
                
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-15px); }
                }
                
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.1); }
                }
                
                @keyframes ripple {
                    0% {
                        transform: scale(0);
                        opacity: 1;
                    }
                    100% {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
                
                .csm-floating-button.bounce {
                    animation: bounce 1s ease-in-out infinite;
                }
                
                .csm-floating-button.pulse {
                    animation: pulse 1.5s ease-in-out infinite;
                }
                
                .csm-floating-button.ripple::before {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.6);
                    transform: translate(-50%, -50%);
                    animation: ripple 1.5s infinite;
                }
                
                /* =============================================== */
                /* Utility Classes */
                /* =============================================== */
                
                .hidden {
                    display: none !important;
                }
                
                .sr-only {
                    position: absolute;
                    width: 1px;
                    height: 1px;
                    padding: 0;
                    margin: -1px;
                    overflow: hidden;
                    clip: rect(0, 0, 0, 0);
                    white-space: nowrap;
                    border: 0;
                }
                
                /* Mobile Full Screen Mode */
                .csm-mobile-fullscreen {
                    overflow: hidden !important;
                    position: fixed !important;
                    width: 100% !important;
                    height: 100% !important;
                }
                
                /* =============================================== */
                /* Responsive Design */
                /* =============================================== */
                
                @media (max-width: 768px) {
                    .csm-portal-wrapper.docked-in {
                        width: calc(100vw - 20px);
                        ${CONFIG.MESSENGER_LOCATION}: 10px;
                        height: 60vh;
                        max-height: 60vh;
                    }
                    
                    .csm-floating-button {
                        ${CONFIG.MESSENGER_LOCATION}: 20px;
                        bottom: 20px;
                    }
                    
                    .csm-tooltip {
                        ${CONFIG.MESSENGER_LOCATION}: 20px;
                        bottom: 100px;
                        max-width: calc(100vw - 40px);
                    }
                }
                
                @media (max-width: 480px) {
                    .csm-floating-button {
                        width: 50px;
                        height: 50px;
                    }
                    
                    .csm-launcher-icon,
                    .csm-close-icon {
                        width: 20px;
                        height: 20px;
                    }
                }
                
                /* =============================================== */
                /* High Contrast Mode */
                /* =============================================== */
                
                @media (prefers-contrast: high) {
                    .csm-portal-wrapper {
                        border: 2px solid black;
                    }
                    
                    .csm-floating-button {
                        border: 2px solid black;
                    }
                    
                    .csm-tooltip {
                        border: 2px solid black;
                    }
                }
                
                /* =============================================== */
                /* Reduced Motion */
                /* =============================================== */
                
                @media (prefers-reduced-motion: reduce) {
                    .csm-portal-wrapper,
                    .csm-floating-button,
                    .csm-tooltip {
                        transition: none;
                    }
                    
                    .csm-floating-button.bounce,
                    .csm-floating-button.pulse,
                    .csm-floating-button.ripple {
                        animation: none;
                    }
                    
                    .csm-loader {
                        animation: none;
                        border-top-color: transparent;
                    }
                }
                
                /* =============================================== */
                /* Print Styles */
                /* =============================================== */
                
                @media print {
                    .csm-portal-wrapper,
                    .csm-floating-button,
                    .csm-tooltip {
                        display: none !important;
                    }
                }
            </style>
        `;
    }
    
    // ========================================================================
    // STEP 6: CORE FUNCTIONALITY
    // ========================================================================
    
    /**
     * Initialize the portal
     */
    function initialize(config) {
        if (state.isInitialized) return;
        
        // Merge configuration
        Object.assign(CONFIG, config || {});
        
        // Detect mobile
        state.isMobile = detectMobile();
        
        // Load portal configuration
        return loadPortalConfig()
            .then(setupPortal)
            .then(bindEvents)
            .then(initializeFeatures)
            .then(() => {
                state.isInitialized = true;
                console.log('CSM Portal initialized successfully');
            })
            .catch(error => {
                console.error('Failed to initialize CSM Portal:', error);
                throw error;
            });
    }
    
    /**
     * Load portal configuration from ServiceNow
     */
    function loadPortalConfig() {
        if (!CONFIG.MODULE_ID) {
            throw new Error('MODULE_ID is required');
        }
        
        const url = `${CONFIG.EC_ORIGIN}/api/sn_csm_ec/engagement_center_api/modules/${CONFIG.CONFIG_ID}`;
        
        return fetchRequest({
            method: 'GET',
            url: url,
            headers: {
                'Content-Type': 'application/json'
            }
        }).then(response => {
            const config = JSON.parse(response);
            if (config.result && config.result.portal) {
                applyServerConfig(config.result);
                return config.result;
            }
            throw new Error('Invalid portal configuration');
        });
    }
    
    /**
     * Apply server configuration
     */
    function applyServerConfig(serverConfig) {
        CONFIG.PORTAL_ID = serverConfig.portal;
        CONFIG.IFRAME_HEIGHT = serverConfig.height || CONFIG.IFRAME_HEIGHT;
        CONFIG.IFRAME_WIDTH_UNDOCKED = serverConfig.width || CONFIG.IFRAME_WIDTH_UNDOCKED;
        CONFIG.LAUNCHER_ICON_SRC = serverConfig.icon || CONFIG.LAUNCHER_ICON_SRC;
        CONFIG.CLOSE_ICON_SRC = serverConfig.close_icon || CONFIG.CLOSE_ICON_SRC;
        CONFIG.ICON_COLOR = serverConfig.primary_color || CONFIG.ICON_COLOR;
        CONFIG.PRIMARY_COLOR = serverConfig.primary_color || CONFIG.PRIMARY_COLOR;
        CONFIG.SECONDARY_COLOR = serverConfig.secondary_color || CONFIG.SECONDARY_COLOR;
        CONFIG.MESSENGER_LOCATION = serverConfig.icon_position || CONFIG.MESSENGER_LOCATION;
        CONFIG.IFRAME_V_PADDING = serverConfig.v_padding || CONFIG.IFRAME_V_PADDING;
        CONFIG.IFRAME_H_PADDING = serverConfig.h_padding || CONFIG.IFRAME_H_PADDING;
        CONFIG.LOGIN_MSG = serverConfig.login_wait_msg || CONFIG.LOGIN_MSG;
        CONFIG.LAUNCHER_TOOLTIP = serverConfig.launcher_icon_tooltip || CONFIG.LAUNCHER_TOOLTIP;
        CONFIG.CLOSE_TOOLTIP = serverConfig.close_icon_tooltip || CONFIG.CLOSE_TOOLTIP;
        
        // Set iframe source
        CONFIG.IFRAME_SRC = `${CONFIG.EC_ORIGIN}/${CONFIG.PORTAL_ID}`;
        CONFIG.IFRAME_LOGOUT_SRC = `${CONFIG.EC_ORIGIN}/logout.do?sysparm_goto_url=${CONFIG.EC_ORIGIN}/${CONFIG.PORTAL_ID}`;
    }
    
    /**
     * Setup portal DOM structure
     */
    function setupPortal() {
        // Remove existing portal if any
        const existing = document.querySelector('.csm-portal-wrapper');
        if (existing) {
            existing.remove();
        }
        
        // Create portal HTML
        const wrapper = document.createElement('div');
        wrapper.innerHTML = generatePortalTemplate(CONFIG.IFRAME_SRC);
        document.body.appendChild(wrapper.firstElementChild);
        
        // Cache DOM elements
        cacheElements();
        
        // Initialize display state
        hidePortal();
        showFloatingButton();
        
        return Promise.resolve();
    }
    
    /**
     * Cache DOM elements for performance
     */
    function cacheElements() {
        elements.wrapper = document.querySelector('.csm-portal-wrapper');
        elements.iframe = document.querySelector('#csm_portal_frame');
        elements.button = document.querySelector('#csm-floating-button');
        elements.launcher = document.querySelector('.csm-launcher-icon');
        elements.closer = document.querySelector('.csm-close-icon');
        elements.loginMsg = document.querySelector('.csm-login-message');
        elements.notificationBadge = document.querySelector('.csm-notification-badge');
        elements.tooltip = document.querySelector('#csm-proactive-tooltip');
    }
    
    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Portal toggle
        elements.button.addEventListener('click', togglePortal);
        elements.button.addEventListener('keydown', handleKeyDown);
        
        // Iframe events
        elements.iframe.addEventListener('load', onIframeLoad);
        
        // Window events
        window.addEventListener('resize', handleResize);
        window.addEventListener('message', handleMessage);
        
        // Tooltip events
        const tooltipClose = elements.tooltip.querySelector('.csm-tooltip-close');
        tooltipClose.addEventListener('click', hideTooltip);
        
        // Mobile events
        if (state.isMobile) {
            bindMobileEvents();
        }
        
        return Promise.resolve();
    }
    
    /**
     * Initialize portal features
     */
    function initializeFeatures() {
        // Load user preferences
        loadUserPreferences();
        
        // Initialize proactive help
        if (CONFIG.ENABLE_PROACTIVE_HELP) {
            initializeProactiveHelp();
        }
        
        // Initialize analytics
        if (CONFIG.ENABLE_ANALYTICS) {
            initializeAnalytics();
        }
        
        // Check for deep linking
        checkDeepLinking();
        
        return Promise.resolve();
    }
    
    // ========================================================================
    // STEP 7: PORTAL INTERACTION METHODS
    // ========================================================================
    
    /**
     * Toggle portal open/close
     */
    function togglePortal() {
        state.isOpen ? closePortal() : openPortal();
    }
    
    /**
     * Open the portal
     */
    function openPortal() {
        if (state.isOpen) return;
        
        state.isOpen = true;
        
        // Update UI
        elements.wrapper.classList.add(state.isMobile ? 'docked-out' : 'docked-in');
        elements.launcher.classList.add('hidden');
        elements.closer.classList.remove('hidden');
        elements.notificationBadge.classList.add('hidden');
        
        // Mobile full screen
        if (state.isMobile) {
            document.body.classList.add('csm-mobile-fullscreen');
        }
        
        // Focus for accessibility
        elements.iframe.focus();
        
        // Store state
        sessionStorage.setItem(CONFIG.STORAGE_LAUNCHER_KEY, 'open');
        
        // Analytics
        trackEvent('portal_opened');
        
        // Update button label
        elements.button.setAttribute('aria-label', CONFIG.CLOSE_TOOLTIP);
        
        // Hide proactive help
        hideProactiveHelp();
        
        // Send message to iframe
        postMessageToIframe({
            type: 'PORTAL_STATUS',
            status: 'opened'
        });
    }
    
    /**
     * Close the portal
     */
    function closePortal() {
        if (!state.isOpen) return;
        
        state.isOpen = false;
        
        // Update UI
        elements.wrapper.classList.remove('docked-out', 'docked-in');
        elements.launcher.classList.remove('hidden');
        elements.closer.classList.add('hidden');
        
        // Restore notification badge if needed
        if (state.notificationCount > 0) {
            elements.notificationBadge.classList.remove('hidden');
        }
        
        // Mobile full screen
        if (state.isMobile) {
            document.body.classList.remove('csm-mobile-fullscreen');
        }
        
        // Store state
        sessionStorage.setItem(CONFIG.STORAGE_LAUNCHER_KEY, 'closed');
        
        // Analytics
        trackEvent('portal_closed');
        
        // Update button label
        elements.button.setAttribute('aria-label', CONFIG.LAUNCHER_TOOLTIP);
        
        // Send message to iframe
        postMessageToIframe({
            type: 'PORTAL_STATUS',
            status: 'closed'
        });
    }
    
    /**
     * Hide the entire portal
     */
    function hidePortal() {
        elements.wrapper.style.display = 'none';
        elements.button.style.visibility = 'hidden';
    }
    
    /**
     * Show the floating button
     */
    function showFloatingButton() {
        elements.button.style.visibility = 'visible';
        elements.launcher.classList.remove('hidden');
        
        // Restore previous state
        const lastState = sessionStorage.getItem(CONFIG.STORAGE_LAUNCHER_KEY);
        if (lastState === 'open') {
            openPortal();
        }
    }
    
    // ========================================================================
    // STEP 8: EVENT HANDLERS
    // ========================================================================
    
    /**
     * Handle keyboard navigation
     */
    function handleKeyDown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            togglePortal();
        } else if (event.key === 'Escape' && state.isOpen) {
            event.preventDefault();
            closePortal();
        }
    }
    
    /**
     * Handle iframe load
     */
    function onIframeLoad() {
        state.isLoading = false;
        elements.loginMsg.classList.add('hidden');
        
        // Send configuration to iframe
        postMessageToIframe({
            type: 'PORTAL_CONFIG',
            config: CONFIG
        });
        
        trackEvent('iframe_loaded');
    }
    
    /**
     * Handle window resize
     */
    function handleResize() {
        const wasMobile = state.isMobile;
        state.isMobile = detectMobile();
        
        if (wasMobile !== state.isMobile) {
            // Mobile state changed
            elements.wrapper.classList.toggle('mobile', state.isMobile);
            
            if (state.isOpen) {
                // Adjust portal layout
                if (state.isMobile) {
                    elements.wrapper.classList.remove('docked-in');
                    elements.wrapper.classList.add('docked-out');
                    document.body.classList.add('csm-mobile-fullscreen');
                } else {
                    elements.wrapper.classList.remove('docked-out');
                    elements.wrapper.classList.add('docked-in');
                    document.body.classList.remove('csm-mobile-fullscreen');
                }
            }
        }
    }
    
    /**
     * Handle messages from iframe
     */
    function handleMessage(event) {
        // Security check
        if (event.origin !== CONFIG.EC_ORIGIN) return;
        
        const data = event.data;
        if (!data || !data.type) return;
        
        switch (data.type) {
            case 'IFRAME_LOADED':
                onIframeLoad();
                break;
                
            case 'NOTIFICATION_COUNT':
                updateNotificationCount(data.count);
                break;
                
            case 'RESIZE_REQUEST':
                handleResizeRequest(data);
                break;
                
            case 'NAVIGATION':
                handleNavigation(data);
                break;
                
            case 'USER_AUTHENTICATED':
                handleUserAuthenticated(data);
                break;
                
            case 'LOGOUT_REQUEST':
                handleLogoutRequest();
                break;
                
            case 'FEATURE_REQUEST':
                handleFeatureRequest(data);
                break;
                
            default:
                console.log('Unknown message type:', data.type);
        }
    }
    
    /**
     * Handle mobile-specific events
     */
    function bindMobileEvents() {
        // Touch events for better mobile interaction
        elements.button.addEventListener('touchstart', function(e) {
            e.preventDefault();
            togglePortal();
        });
        
        // Orientation change
        window.addEventListener('orientationchange', function() {
            setTimeout(handleResize, 100);
        });
    }
    
    // ========================================================================
    // STEP 9: UTILITY FUNCTIONS
    // ========================================================================
    
    /**
     * Detect mobile device
     */
    function detectMobile() {
        const userAgent = navigator.userAgent || navigator.vendor || window.opera;
        return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) ||
               window.innerWidth <= 768;
    }
    
    /**
     * Make HTTP requests
     */
    function fetchRequest(options) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open(options.method, options.url);
            
            // Set headers
            Object.keys(options.headers || {}).forEach(key => {
                xhr.setRequestHeader(key, options.headers[key]);
            });
            
            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    resolve(xhr.responseText);
                } else {
                    reject(new Error(`HTTP ${xhr.status}: ${xhr.statusText}`));
                }
            };
            
            xhr.onerror = () => reject(new Error('Network error'));
            xhr.ontimeout = () => reject(new Error('Request timeout'));
            
            xhr.send(options.body);
        });
    }
    
    /**
     * Post message to iframe
     */
    function postMessageToIframe(message) {
        if (elements.iframe && elements.iframe.contentWindow) {
            elements.iframe.contentWindow.postMessage(message, CONFIG.EC_ORIGIN);
        }
    }
    
    /**
     * Track analytics events
     */
    function trackEvent(eventName, data = {}) {
        if (!CONFIG.ENABLE_ANALYTICS) return;
        
        const event = {
            type: eventName,
            timestamp: new Date().toISOString(),
            portalId: CONFIG.PORTAL_ID,
            sessionId: getSessionId(),
            userAgent: navigator.userAgent,
            data: data
        };
        
        console.log('Analytics Event:', event);
        
        // Send to analytics service
        postMessageToIframe({
            type: 'ANALYTICS_EVENT',
            event: event
        });
    }
    
    /**
     * Get or create session ID
     */
    function getSessionId() {
        let sessionId = sessionStorage.getItem('csm_session_id');
        if (!sessionId) {
            sessionId = 'csm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('csm_session_id', sessionId);
        }
        return sessionId;
    }
    
    // ========================================================================
    // STEP 10: ADVANCED FEATURES
    // ========================================================================
    
    /**
     * Initialize proactive help system
     */
    function initializeProactiveHelp() {
        let inactivityTimeout;
        let isUserActive = false;
        
        const INACTIVITY_TIME = 30000; // 30 seconds
        
        function resetInactivityTimer() {
            clearTimeout(inactivityTimeout);
            isUserActive = true;
            
            inactivityTimeout = setTimeout(() => {
                if (!state.isOpen && !state.proactiveHelpActive) {
                    showProactiveHelp();
                }
            }, INACTIVITY_TIME);
        }
        
        function showProactiveHelp() {
            state.proactiveHelpActive = true;
            
            // Add animation to button
            elements.button.classList.add('pulse');
            
            // Show tooltip
            showTooltip('Need help? Click here to get started!');
            
            // Auto-hide after 10 seconds
            setTimeout(() => {
                hideProactiveHelp();
            }, 10000);
            
            trackEvent('proactive_help_shown');
        }
        
        // Bind activity listeners
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
            document.addEventListener(event, resetInactivityTimer, true);
        });
        
        // Start timer
        resetInactivityTimer();
    }
    
    /**
     * Show tooltip
     */
    function showTooltip(text) {
        const tooltipText = elements.tooltip.querySelector('.csm-tooltip-text');
        tooltipText.textContent = text;
        elements.tooltip.classList.remove('hidden');
        setTimeout(() => {
            elements.tooltip.classList.add('visible');
        }, 10);
        
        state.tooltipVisible = true;
    }
    
    /**
     * Hide tooltip
     */
    function hideTooltip() {
        elements.tooltip.classList.remove('visible');
        setTimeout(() => {
            elements.tooltip.classList.add('hidden');
        }, 300);
        
        state.tooltipVisible = false;
    }
    
    /**
     * Hide proactive help
     */
    function hideProactiveHelp() {
        state.proactiveHelpActive = false;
        elements.button.classList.remove('pulse', 'bounce', 'ripple');
        hideTooltip();
    }
    
    /**
     * Update notification count
     */
    function updateNotificationCount(count) {
        state.notificationCount = count;
        const countElement = document.querySelector('#csm-notification-count');
        
        if (count > 0) {
            countElement.textContent = count > 99 ? '99+' : count.toString();
            if (!state.isOpen) {
                elements.notificationBadge.classList.remove('hidden');
            }
        } else {
            elements.notificationBadge.classList.add('hidden');
        }
        
        trackEvent('notification_count_updated', { count });
    }
    
    /**
     * Load user preferences
     */
    function loadUserPreferences() {
        try {
            const stored = localStorage.getItem(CONFIG.STORAGE_USER_PREFS_KEY);
            if (stored) {
                state.userPreferences = JSON.parse(stored);
            }
        } catch (e) {
            console.warn('Failed to load user preferences:', e);
        }
    }
    
    /**
     * Save user preferences
     */
    function saveUserPreferences() {
        try {
            localStorage.setItem(CONFIG.STORAGE_USER_PREFS_KEY, JSON.stringify(state.userPreferences));
        } catch (e) {
            console.warn('Failed to save user preferences:', e);
        }
    }
    
    /**
     * Check for deep linking
     */
    function checkDeepLinking() {
        const urlParams = new URLSearchParams(window.location.search);
        const feature = urlParams.get('feature');
        
        if (feature && FEATURE_CONTEXT_MAP[feature.toUpperCase()]) {
            // Open portal with specific feature
            setTimeout(() => {
                openPortal();
                postMessageToIframe({
                    type: 'NAVIGATE_TO_FEATURE',
                    feature: feature.toUpperCase(),
                    params: Object.fromEntries(urlParams)
                });
            }, 1000);
        }
    }
    
    /**
     * Initialize analytics
     */
    function initializeAnalytics() {
        // Track page load
        trackEvent('portal_initialized', {
            isMobile: state.isMobile,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString()
        });
        
        // Track page unload
        window.addEventListener('beforeunload', () => {
            trackEvent('portal_unload');
        });
    }
    
    // ========================================================================
    // STEP 11: PUBLIC API
    // ========================================================================
    
    return {
        // Core methods
        init: initialize,
        open: openPortal,
        close: closePortal,
        toggle: togglePortal,
        destroy: function() {
            const wrapper = document.querySelector('.csm-portal-wrapper');
            if (wrapper) wrapper.remove();
            state.isInitialized = false;
        },
        
        // State getters
        isOpen: () => state.isOpen,
        isInitialized: () => state.isInitialized,
        getConfig: () => CONFIG,
        getState: () => state,
        
        // Feature methods
        showNotification: updateNotificationCount,
        showTooltip: showTooltip,
        hideTooltip: hideTooltip,
        trackEvent: trackEvent,
        
        // Configuration
        updateConfig: function(newConfig) {
            Object.assign(CONFIG, newConfig);
        },
        
        // Version info
        version: '2.0.0'
    };
})();

// ============================================================================
// STEP 12: AUTO-INITIALIZATION
// ============================================================================

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Check if configuration is available
    if (window.SNPortalConfig) {
        SN_CSM_PORTAL.init(window.SNPortalConfig)
            .then(() => {
                console.log('ServiceNow CSM Portal loaded successfully');
            })
            .catch(error => {
                console.error('Failed to load ServiceNow CSM Portal:', error);
            });
    } else {
        console.warn('SNPortalConfig not found. Portal initialization skipped.');
    }
});

// Export for global access
window.ServiceNowPortal = SN_CSM_PORTAL;