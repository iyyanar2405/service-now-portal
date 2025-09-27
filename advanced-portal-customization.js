/* ============================================================================ */
/* 6. ADVANCED PORTAL CUSTOMIZATION EXAMPLES */
/* ============================================================================ */

/**
 * PORTAL THEME CONFIGURATION
 * Complete theme system with custom CSS variables and components
 */

// portal-theme-config.js
var PortalTheme = {
    // Primary Theme Colors
    colors: {
        primary: '#667eea',
        secondary: '#764ba2', 
        success: '#28a745',
        warning: '#ffc107',
        danger: '#dc3545',
        info: '#17a2b8',
        light: '#f8f9fa',
        dark: '#343a40'
    },
    
    // Typography Settings
    typography: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        headingFontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        baseFontSize: '14px',
        lineHeight: 1.5
    },
    
    // Layout Configuration
    layout: {
        containerMaxWidth: '1200px',
        sidebarWidth: '280px',
        headerHeight: '70px',
        footerHeight: '60px'
    },
    
    // Component Styles
    components: {
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        transition: 'all 0.3s ease'
    },
    
    // Responsive Breakpoints
    breakpoints: {
        xs: '576px',
        sm: '768px', 
        md: '992px',
        lg: '1200px',
        xl: '1400px'
    }
};

/**
 * LAYOUT MANAGER
 * Dynamic layout system for responsive portal pages
 */

// layout-manager.js
function LayoutManager() {
    var self = this;
    
    // Layout Templates
    self.layouts = {
        'one-column': {
            template: '<div class="container-fluid"><div class="row"><div class="col-12" data-zone="main"></div></div></div>',
            zones: ['main']
        },
        'two-column-left': {
            template: '<div class="container-fluid"><div class="row"><div class="col-md-3" data-zone="sidebar"></div><div class="col-md-9" data-zone="main"></div></div></div>',
            zones: ['sidebar', 'main']
        },
        'two-column-right': {
            template: '<div class="container-fluid"><div class="row"><div class="col-md-9" data-zone="main"></div><div class="col-md-3" data-zone="sidebar"></div></div></div>',
            zones: ['main', 'sidebar']
        },
        'three-column': {
            template: '<div class="container-fluid"><div class="row"><div class="col-md-3" data-zone="left"></div><div class="col-md-6" data-zone="main"></div><div class="col-md-3" data-zone="right"></div></div></div>',
            zones: ['left', 'main', 'right']
        }
    };
    
    // Initialize Layout
    self.init = function(layoutType, containerId) {
        var layout = self.layouts[layoutType];
        if (!layout) return false;
        
        var container = document.getElementById(containerId);
        if (!container) return false;
        
        container.innerHTML = layout.template;
        self.setupResponsive();
        return true;
    };
    
    // Responsive Layout Handling
    self.setupResponsive = function() {
        var mediaQuery = window.matchMedia('(max-width: 768px)');
        
        function handleResponsive(e) {
            var zones = document.querySelectorAll('[data-zone]');
            zones.forEach(function(zone) {
                if (e.matches) {
                    zone.classList.remove('col-md-3', 'col-md-6', 'col-md-9');
                    zone.classList.add('col-12');
                } else {
                    zone.classList.remove('col-12');
                    // Restore original classes based on layout
                    self.restoreResponsiveClasses(zone);
                }
            });
        }
        
        mediaQuery.addListener(handleResponsive);
        handleResponsive(mediaQuery);
    };
    
    // Widget Zone Management
    self.addWidget = function(zoneId, widgetConfig) {
        var zone = document.querySelector('[data-zone="' + zoneId + '"]');
        if (!zone) return false;
        
        var widget = self.createWidget(widgetConfig);
        zone.appendChild(widget);
        return true;
    };
    
    self.createWidget = function(config) {
        var widget = document.createElement('div');
        widget.className = 'widget-container';
        widget.innerHTML = '<div class="widget-content" id="' + config.id + '"></div>';
        return widget;
    };
}

/**
 * ADVANCED WIDGET COMMUNICATION
 * Event-driven communication system between widgets
 */

// widget-communication.js
function WidgetCommunication() {
    var self = this;
    var eventListeners = {};
    var sharedData = {};
    
    // Event Broadcasting
    self.broadcast = function(eventName, data, source) {
        console.log('Broadcasting event:', eventName, 'from:', source);
        
        // Emit to all registered listeners
        if (eventListeners[eventName]) {
            eventListeners[eventName].forEach(function(listener) {
                if (listener.widgetId !== source) {
                    try {
                        listener.callback(data, source);
                    } catch (e) {
                        console.error('Error in event listener:', e);
                    }
                }
            });
        }
        
        // Store in shared data if persistent
        if (data && data.persistent) {
            sharedData[eventName] = data;
        }
    };
    
    // Event Subscription
    self.subscribe = function(eventName, widgetId, callback) {
        if (!eventListeners[eventName]) {
            eventListeners[eventName] = [];
        }
        
        eventListeners[eventName].push({
            widgetId: widgetId,
            callback: callback
        });
        
        // Send existing data if available
        if (sharedData[eventName]) {
            callback(sharedData[eventName], 'shared-data');
        }
    };
    
    // Unsubscribe from events
    self.unsubscribe = function(eventName, widgetId) {
        if (eventListeners[eventName]) {
            eventListeners[eventName] = eventListeners[eventName].filter(function(listener) {
                return listener.widgetId !== widgetId;
            });
        }
    };
    
    // Shared Data Management
    self.setSharedData = function(key, value, source) {
        sharedData[key] = value;
        self.broadcast('data-updated', {
            key: key,
            value: value,
            persistent: true
        }, source);
    };
    
    self.getSharedData = function(key) {
        return sharedData[key];
    };
    
    // Cross-Widget Form Validation
    self.validateAcrossWidgets = function(validationRules) {
        var results = {};
        
        validationRules.forEach(function(rule) {
            var widgetData = self.getSharedData(rule.dataKey);
            if (widgetData) {
                results[rule.field] = rule.validator(widgetData);
            }
        });
        
        return results;
    };
}

// Global communication instance
window.WidgetComm = new WidgetCommunication();

/**
 * WIDGET LIFECYCLE MANAGEMENT
 * Advanced lifecycle hooks and state management
 */

// widget-lifecycle.js
function WidgetLifecycle(widgetId) {
    var self = this;
    var state = 'initializing';
    var hooks = {};
    
    // Lifecycle States
    self.states = {
        INITIALIZING: 'initializing',
        LOADING: 'loading',
        READY: 'ready',
        UPDATING: 'updating',
        ERROR: 'error',
        DESTROYED: 'destroyed'
    };
    
    // Register Lifecycle Hooks
    self.on = function(hookName, callback) {
        if (!hooks[hookName]) hooks[hookName] = [];
        hooks[hookName].push(callback);
    };
    
    // Execute Lifecycle Hooks
    self.trigger = function(hookName, data) {
        if (hooks[hookName]) {
            hooks[hookName].forEach(function(callback) {
                try {
                    callback(data);
                } catch (e) {
                    console.error('Error in lifecycle hook:', hookName, e);
                }
            });
        }
    };
    
    // State Management
    self.setState = function(newState, data) {
        var oldState = state;
        state = newState;
        
        console.log('Widget ' + widgetId + ' state change:', oldState, '->', newState);
        
        // Trigger state change hook
        self.trigger('stateChange', {
            oldState: oldState,
            newState: newState,
            data: data
        });
        
        // Trigger specific state hooks
        self.trigger(newState, data);
    };
    
    self.getState = function() {
        return state;
    };
    
    // Built-in Lifecycle Methods
    self.initialize = function(data) {
        self.setState(self.states.LOADING, data);
        self.trigger('beforeInit', data);
        // Initialization logic here
        self.setState(self.states.READY, data);
        self.trigger('afterInit', data);
    };
    
    self.update = function(data) {
        if (state === self.states.READY) {
            self.setState(self.states.UPDATING, data);
            self.trigger('beforeUpdate', data);
            // Update logic here
            self.setState(self.states.READY, data);
            self.trigger('afterUpdate', data);
        }
    };
    
    self.destroy = function() {
        self.trigger('beforeDestroy');
        self.setState(self.states.DESTROYED);
        self.trigger('afterDestroy');
        
        // Cleanup
        hooks = {};
        window.WidgetComm.unsubscribe(null, widgetId);
    };
}

/**
 * FORM BUILDER SYSTEM
 * Dynamic form generation with validation
 */

// form-builder.js
function FormBuilder(containerId) {
    var self = this;
    var container = document.getElementById(containerId);
    var formData = {};
    var validators = {};
    
    // Field Types
    self.fieldTypes = {
        text: {
            template: '<input type="text" class="form-control" />',
            getValue: function(element) { return element.value; }
        },
        textarea: {
            template: '<textarea class="form-control" rows="4"></textarea>',
            getValue: function(element) { return element.value; }
        },
        select: {
            template: '<select class="form-control"></select>',
            getValue: function(element) { return element.value; }
        },
        checkbox: {
            template: '<div class="checkbox"><label><input type="checkbox" /> {label}</label></div>',
            getValue: function(element) { return element.checked; }
        },
        radio: {
            template: '<div class="radio"><label><input type="radio" name="{name}" value="{value}" /> {label}</label></div>',
            getValue: function(element) { return element.checked ? element.value : null; }
        },
        date: {
            template: '<input type="date" class="form-control" />',
            getValue: function(element) { return element.value; }
        },
        reference: {
            template: '<div class="input-group"><input type="text" class="form-control" readonly /><span class="input-group-btn"><button class="btn btn-default" type="button"><i class="fa fa-search"></i></button></span></div>',
            getValue: function(element) { return element.dataset.value; }
        }
    };
    
    // Build Form
    self.buildForm = function(formConfig) {
        var form = document.createElement('form');
        form.className = 'form-horizontal';
        
        formConfig.sections.forEach(function(section) {
            var sectionEl = self.createSection(section);
            form.appendChild(sectionEl);
        });
        
        container.appendChild(form);
        self.setupValidation(formConfig.validation);
        return form;
    };
    
    // Create Form Section
    self.createSection = function(section) {
        var sectionEl = document.createElement('div');
        sectionEl.className = 'form-section';
        
        if (section.title) {
            var header = document.createElement('div');
            header.className = 'form-section-header';
            header.innerHTML = '<h3>' + section.title + '</h3>';
            if (section.description) {
                header.innerHTML += '<p>' + section.description + '</p>';
            }
            sectionEl.appendChild(header);
        }
        
        section.fields.forEach(function(field) {
            var fieldEl = self.createField(field);
            sectionEl.appendChild(fieldEl);
        });
        
        return sectionEl;
    };
    
    // Create Form Field
    self.createField = function(fieldConfig) {
        var fieldType = self.fieldTypes[fieldConfig.type];
        if (!fieldType) return null;
        
        var fieldGroup = document.createElement('div');
        fieldGroup.className = 'form-group';
        
        var label = document.createElement('label');
        label.className = 'col-sm-3 control-label';
        label.textContent = fieldConfig.label;
        if (fieldConfig.required) {
            label.innerHTML += ' <span class="text-danger">*</span>';
        }
        
        var inputCol = document.createElement('div');
        inputCol.className = 'col-sm-9';
        
        var input = self.createInput(fieldConfig, fieldType);
        inputCol.appendChild(input);
        
        if (fieldConfig.helpText) {
            var help = document.createElement('span');
            help.className = 'help-block';
            help.textContent = fieldConfig.helpText;
            inputCol.appendChild(help);
        }
        
        fieldGroup.appendChild(label);
        fieldGroup.appendChild(inputCol);
        
        return fieldGroup;
    };
    
    // Create Input Element
    self.createInput = function(fieldConfig, fieldType) {
        var template = fieldType.template;
        
        // Replace template variables
        template = template.replace(/{label}/g, fieldConfig.label);
        template = template.replace(/{name}/g, fieldConfig.name);
        template = template.replace(/{value}/g, fieldConfig.value || '');
        
        var wrapper = document.createElement('div');
        wrapper.innerHTML = template;
        var input = wrapper.firstElementChild;
        
        input.id = fieldConfig.name;
        input.name = fieldConfig.name;
        
        if (fieldConfig.value) {
            if (fieldType.getValue) {
                input.value = fieldConfig.value;
            }
        }
        
        // Setup options for select/radio
        if (fieldConfig.options && (fieldConfig.type === 'select' || fieldConfig.type === 'radio')) {
            self.setupOptions(input, fieldConfig);
        }
        
        // Setup change handler
        input.addEventListener('change', function() {
            self.updateFormData(fieldConfig.name, fieldType.getValue(input));
            self.validateField(fieldConfig.name);
        });
        
        return input;
    };
    
    // Setup Options for Select/Radio
    self.setupOptions = function(input, fieldConfig) {
        if (fieldConfig.type === 'select') {
            fieldConfig.options.forEach(function(option) {
                var optionEl = document.createElement('option');
                optionEl.value = option.value;
                optionEl.textContent = option.label;
                input.appendChild(optionEl);
            });
        }
    };
    
    // Validation System
    self.setupValidation = function(validationConfig) {
        if (!validationConfig) return;
        
        Object.keys(validationConfig).forEach(function(fieldName) {
            validators[fieldName] = validationConfig[fieldName];
        });
    };
    
    self.validateField = function(fieldName) {
        var validator = validators[fieldName];
        if (!validator) return true;
        
        var value = formData[fieldName];
        var isValid = true;
        var errors = [];
        
        // Required validation
        if (validator.required && (!value || value.trim() === '')) {
            isValid = false;
            errors.push('This field is required');
        }
        
        // Custom validation
        if (validator.custom && typeof validator.custom === 'function') {
            var customResult = validator.custom(value);
            if (customResult !== true) {
                isValid = false;
                errors.push(customResult);
            }
        }
        
        self.showFieldValidation(fieldName, isValid, errors);
        return isValid;
    };
    
    self.validateForm = function() {
        var isValid = true;
        Object.keys(validators).forEach(function(fieldName) {
            if (!self.validateField(fieldName)) {
                isValid = false;
            }
        });
        return isValid;
    };
    
    // Show Field Validation
    self.showFieldValidation = function(fieldName, isValid, errors) {
        var field = document.getElementById(fieldName);
        var formGroup = field.closest('.form-group');
        
        // Remove existing validation classes
        formGroup.classList.remove('has-error', 'has-success');
        
        // Remove existing error messages
        var existingErrors = formGroup.querySelectorAll('.error-message');
        existingErrors.forEach(function(error) {
            error.remove();
        });
        
        if (isValid) {
            formGroup.classList.add('has-success');
        } else {
            formGroup.classList.add('has-error');
            
            // Add error messages
            errors.forEach(function(error) {
                var errorEl = document.createElement('span');
                errorEl.className = 'help-block error-message text-danger';
                errorEl.textContent = error;
                formGroup.querySelector('.col-sm-9').appendChild(errorEl);
            });
        }
    };
    
    // Form Data Management
    self.updateFormData = function(fieldName, value) {
        formData[fieldName] = value;
        
        // Broadcast form data change
        window.WidgetComm.broadcast('form-data-changed', {
            fieldName: fieldName,
            value: value,
            formData: formData
        }, containerId);
    };
    
    self.getFormData = function() {
        return formData;
    };
    
    self.setFormData = function(data) {
        formData = data;
        // Update form fields with new data
        Object.keys(data).forEach(function(fieldName) {
            var field = document.getElementById(fieldName);
            if (field) {
                field.value = data[fieldName];
            }
        });
    };
}

/**
 * PORTAL ANALYTICS
 * Track user interactions and widget performance
 */

// portal-analytics.js
function PortalAnalytics() {
    var self = this;
    var events = [];
    var sessionData = {
        sessionId: self.generateSessionId(),
        startTime: new Date(),
        userId: null,
        events: []
    };
    
    // Track Widget Events
    self.trackEvent = function(eventType, widgetId, data) {
        var event = {
            timestamp: new Date(),
            eventType: eventType,
            widgetId: widgetId,
            data: data || {},
            sessionId: sessionData.sessionId
        };
        
        events.push(event);
        sessionData.events.push(event);
        
        // Send to server if configured
        self.sendToServer(event);
        
        console.log('Analytics Event:', event);
    };
    
    // Track Widget Performance
    self.trackPerformance = function(widgetId, metrics) {
        self.trackEvent('performance', widgetId, {
            loadTime: metrics.loadTime,
            renderTime: metrics.renderTime,
            dataSize: metrics.dataSize,
            errorCount: metrics.errorCount
        });
    };
    
    // Track User Interactions
    self.trackInteraction = function(widgetId, action, target) {
        self.trackEvent('interaction', widgetId, {
            action: action,
            target: target,
            timestamp: new Date()
        });
    };
    
    // Generate Session ID
    self.generateSessionId = function() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    };
    
    // Send to Server
    self.sendToServer = function(event) {
        // Implementation would depend on ServiceNow's analytics API
        // This is a placeholder for the actual implementation
        if (window.g_analytics_enabled) {
            // Send via AJAX or GlideAjax
        }
    };
    
    // Get Analytics Data
    self.getSessionData = function() {
        return sessionData;
    };
    
    self.getEvents = function(filter) {
        if (!filter) return events;
        
        return events.filter(function(event) {
            return Object.keys(filter).every(function(key) {
                return event[key] === filter[key];
            });
        });
    };
}

// Global analytics instance
window.PortalAnalytics = new PortalAnalytics();

/**
 * PORTAL ACCESSIBILITY
 * Accessibility enhancements and ARIA support
 */

// accessibility-helper.js
function AccessibilityHelper() {
    var self = this;
    
    // Setup ARIA Labels and Roles
    self.setupARIA = function() {
        // Main navigation
        var navElements = document.querySelectorAll('nav');
        navElements.forEach(function(nav, index) {
            if (!nav.getAttribute('role')) {
                nav.setAttribute('role', 'navigation');
            }
            if (!nav.getAttribute('aria-label')) {
                nav.setAttribute('aria-label', 'Main navigation ' + (index + 1));
            }
        });
        
        // Form controls
        var formControls = document.querySelectorAll('.form-control');
        formControls.forEach(function(control) {
            var label = document.querySelector('label[for="' + control.id + '"]');
            if (label && !control.getAttribute('aria-labelledby')) {
                control.setAttribute('aria-labelledby', label.id || 'label_' + control.id);
            }
        });
        
        // Tables
        var tables = document.querySelectorAll('table');
        tables.forEach(function(table) {
            if (!table.getAttribute('role')) {
                table.setAttribute('role', 'table');
            }
            
            var caption = table.querySelector('caption');
            if (!caption) {
                caption = document.createElement('caption');
                caption.className = 'sr-only';
                caption.textContent = 'Data table';
                table.insertBefore(caption, table.firstChild);
            }
        });
    };
    
    // Keyboard Navigation
    self.setupKeyboardNavigation = function() {
        // Tab trapping for modals
        var modals = document.querySelectorAll('.modal');
        modals.forEach(function(modal) {
            self.setupModalKeyboardTrap(modal);
        });
        
        // Arrow key navigation for tables
        var tables = document.querySelectorAll('table[role="table"]');
        tables.forEach(function(table) {
            self.setupTableKeyboardNavigation(table);
        });
    };
    
    // Modal Keyboard Trap
    self.setupModalKeyboardTrap = function(modal) {
        var focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;
        
        var firstElement = focusableElements[0];
        var lastElement = focusableElements[focusableElements.length - 1];
        
        modal.addEventListener('keydown', function(e) {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            } else if (e.key === 'Escape') {
                var closeButton = modal.querySelector('.close, [data-dismiss="modal"]');
                if (closeButton) {
                    closeButton.click();
                }
            }
        });
    };
    
    // Screen Reader Announcements
    self.announce = function(message, priority) {
        var announcer = document.getElementById('aria-live-announcer');
        if (!announcer) {
            announcer = document.createElement('div');
            announcer.id = 'aria-live-announcer';
            announcer.setAttribute('aria-live', priority || 'polite');
            announcer.setAttribute('aria-atomic', 'true');
            announcer.className = 'sr-only';
            document.body.appendChild(announcer);
        }
        
        announcer.textContent = message;
        
        // Clear after announcement
        setTimeout(function() {
            announcer.textContent = '';
        }, 1000);
    };
    
    // High Contrast Mode Support
    self.setupHighContrast = function() {
        var mediaQuery = window.matchMedia('(prefers-contrast: high)');
        
        function handleHighContrast(e) {
            if (e.matches) {
                document.body.classList.add('high-contrast');
            } else {
                document.body.classList.remove('high-contrast');
            }
        }
        
        mediaQuery.addListener(handleHighContrast);
        handleHighContrast(mediaQuery);
    };
    
    // Initialize Accessibility
    self.init = function() {
        self.setupARIA();
        self.setupKeyboardNavigation();
        self.setupHighContrast();
        
        // Announce page load for screen readers
        setTimeout(function() {
            self.announce('Page loaded successfully');
        }, 1000);
    };
}

// Initialize accessibility on DOM ready
document.addEventListener('DOMContentLoaded', function() {
    var accessibilityHelper = new AccessibilityHelper();
    accessibilityHelper.init();
});

/**
 * EXPORT FOR SERVICENOW IMPLEMENTATION
 * Ready-to-use components for Service Portal
 */

// Export all components for use in ServiceNow
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PortalTheme: PortalTheme,
        LayoutManager: LayoutManager,
        WidgetCommunication: WidgetCommunication,
        WidgetLifecycle: WidgetLifecycle,
        FormBuilder: FormBuilder,
        PortalAnalytics: PortalAnalytics,
        AccessibilityHelper: AccessibilityHelper
    };
}