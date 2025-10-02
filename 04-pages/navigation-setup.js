/**
 * ServiceNow Engagement Center - Navigation Setup Script
 * 
 * This script configures the portal navigation menu structure, including
 * main menu items, role-based visibility, and hierarchical organization.
 * 
 * Execute this script after creating all portal pages to establish
 * the complete navigation structure.
 * 
 * @author ServiceNow Development Team
 * @version 1.0
 * @date 2024-12-19
 */

(function() {
    'use strict';

    var NavigationSetup = {
        
        // Portal identifier
        PORTAL_SUFFIX: 'customer_engagement_portal',
        
        // Navigation configuration
        navigationConfig: {
            header_menu: {
                name: 'Customer Service Main Menu',
                items: [
                    {
                        label: 'Home',
                        page: 'home',
                        icon: 'fa-home',
                        roles: ['sn_customerservice_agent', 'sn_customerservice_manager', 'sn_customerservice_customer'],
                        order: 10,
                        type: 'page'
                    },
                    {
                        label: 'Cases',
                        page: 'cases',
                        icon: 'fa-ticket',
                        roles: ['sn_customerservice_agent', 'sn_customerservice_manager'],
                        order: 20,
                        type: 'dropdown',
                        children: [
                            {
                                label: 'All Cases',
                                page: 'cases',
                                roles: ['sn_customerservice_agent', 'sn_customerservice_manager'],
                                order: 10
                            },
                            {
                                label: 'My Cases',
                                page: 'cases',
                                url_params: 'assigned_to=me',
                                roles: ['sn_customerservice_agent', 'sn_customerservice_manager'],
                                order: 20
                            },
                            {
                                label: 'Create Case',
                                page: 'create_case',
                                roles: ['sn_customerservice_agent', 'sn_customerservice_manager'],
                                order: 30
                            },
                            {
                                label: 'Urgent Cases',
                                page: 'cases',
                                url_params: 'priority=1',
                                roles: ['sn_customerservice_agent', 'sn_customerservice_manager'],
                                order: 40
                            }
                        ]
                    },
                    {
                        label: 'Knowledge Base',
                        page: 'knowledge',
                        icon: 'fa-book',
                        roles: ['sn_customerservice_agent', 'sn_customerservice_manager', 'sn_customerservice_customer'],
                        order: 30,
                        type: 'page'
                    },
                    {
                        label: 'Dashboard',
                        page: 'dashboard',
                        icon: 'fa-dashboard',
                        roles: ['sn_customerservice_manager', 'admin'],
                        order: 40,
                        type: 'page'
                    },
                    {
                        label: 'My Profile',
                        page: 'my_profile',
                        icon: 'fa-user',
                        roles: ['sn_customerservice_agent', 'sn_customerservice_manager', 'sn_customerservice_customer'],
                        order: 50,
                        type: 'page'
                    }
                ]
            },
            
            footer_menu: {
                name: 'Customer Service Footer Menu',
                items: [
                    {
                        label: 'Contact Us',
                        page: 'contact',
                        roles: [],
                        order: 10,
                        type: 'page'
                    },
                    {
                        label: 'Help Center',
                        page: 'knowledge',
                        url_params: 'category=help',
                        roles: [],
                        order: 20,
                        type: 'page'
                    },
                    {
                        label: 'Privacy Policy',
                        url: '/privacy_policy',
                        roles: [],
                        order: 30,
                        type: 'external'
                    },
                    {
                        label: 'Terms of Service',
                        url: '/terms_of_service',
                        roles: [],
                        order: 40,
                        type: 'external'
                    }
                ]
            },
            
            breadcrumb_config: {
                enabled: true,
                show_home: true,
                separator: ' > ',
                max_items: 5
            },
            
            mobile_config: {
                hamburger_menu: true,
                collapse_threshold: 768,
                touch_friendly: true,
                swipe_navigation: true
            }
        },

        /**
         * Main setup function - orchestrates the entire navigation setup process
         */
        setup: function() {
            try {
                gs.info('[Navigation Setup] Starting navigation configuration...');
                
                // Find the portal
                var portal = this.getPortal();
                if (!portal) {
                    throw new Error('Portal not found: ' + this.PORTAL_SUFFIX);
                }
                
                // Setup navigation menus
                this.setupHeaderMenu(portal);
                this.setupFooterMenu(portal);
                this.configureBreadcrumbs(portal);
                this.setupMobileNavigation(portal);
                
                // Update portal configuration
                this.updatePortalConfig(portal);
                
                gs.info('[Navigation Setup] Navigation setup completed successfully');
                return {
                    success: true,
                    message: 'Navigation configured successfully',
                    portal_id: portal.sys_id.toString()
                };
                
            } catch (error) {
                gs.error('[Navigation Setup] Error: ' + error.message);
                return {
                    success: false,
                    error: error.message
                };
            }
        },

        /**
         * Get portal record
         */
        getPortal: function() {
            var portal = new GlideRecord('sp_portal');
            portal.addQuery('url_suffix', this.PORTAL_SUFFIX);
            portal.query();
            
            if (portal.next()) {
                return portal;
            }
            return null;
        },

        /**
         * Setup header navigation menu
         */
        setupHeaderMenu: function(portal) {
            gs.info('[Navigation Setup] Configuring header menu...');
            
            // Create or update header menu
            var menuId = this.createMenu('header_menu', this.navigationConfig.header_menu);
            
            // Update portal to use this menu
            portal.header_menu = menuId;
            portal.update();
            
            gs.info('[Navigation Setup] Header menu configured with ID: ' + menuId);
        },

        /**
         * Setup footer navigation menu
         */
        setupFooterMenu: function(portal) {
            gs.info('[Navigation Setup] Configuring footer menu...');
            
            // Create or update footer menu
            var menuId = this.createMenu('footer_menu', this.navigationConfig.footer_menu);
            
            // Update portal to use this menu
            portal.footer_menu = menuId;
            portal.update();
            
            gs.info('[Navigation Setup] Footer menu configured with ID: ' + menuId);
        },

        /**
         * Create navigation menu and items
         */
        createMenu: function(menuType, menuConfig) {
            // Create or find existing menu
            var menu = new GlideRecord('sp_header_menu');
            menu.addQuery('id', 'cs_portal_' + menuType);
            menu.query();
            
            if (!menu.next()) {
                menu.initialize();
                menu.id = 'cs_portal_' + menuType;
            }
            
            menu.name = menuConfig.name;
            menu.active = true;
            var menuId = menu.insert() || menu.update();
            
            // Clear existing menu items
            this.clearMenuItems(menuId);
            
            // Create new menu items
            for (var i = 0; i < menuConfig.items.length; i++) {
                this.createMenuItem(menuId, menuConfig.items[i], null);
            }
            
            return menuId;
        },

        /**
         * Create individual menu item
         */
        createMenuItem: function(menuId, itemConfig, parentId) {
            var menuItem = new GlideRecord('sp_header_menu_item');
            menuItem.initialize();
            
            // Basic properties
            menuItem.sp_header_menu = menuId;
            menuItem.title = itemConfig.label;
            menuItem.order = itemConfig.order || 100;
            menuItem.active = true;
            
            // Set parent if this is a child item
            if (parentId) {
                menuItem.parent = parentId;
            }
            
            // Configure link type and destination
            if (itemConfig.type === 'external' && itemConfig.url) {
                menuItem.type = 'external';
                menuItem.url = itemConfig.url;
            } else if (itemConfig.page) {
                menuItem.type = 'page';
                var pageId = this.getPageId(itemConfig.page);
                if (pageId) {
                    menuItem.page = pageId;
                    
                    // Add URL parameters if specified
                    if (itemConfig.url_params) {
                        menuItem.url_params = itemConfig.url_params;
                    }
                }
            }
            
            // Set icon
            if (itemConfig.icon) {
                menuItem.glyph = itemConfig.icon;
            }
            
            // Configure roles
            if (itemConfig.roles && itemConfig.roles.length > 0) {
                menuItem.roles = itemConfig.roles.join(',');
            }
            
            var itemId = menuItem.insert();
            
            // Create child items if this is a dropdown
            if (itemConfig.children && itemConfig.children.length > 0) {
                for (var i = 0; i < itemConfig.children.length; i++) {
                    this.createMenuItem(menuId, itemConfig.children[i], itemId);
                }
            }
            
            return itemId;
        },

        /**
         * Get page ID by page identifier
         */
        getPageId: function(pageId) {
            var page = new GlideRecord('sp_page');
            page.addQuery('id', pageId);
            page.query();
            
            if (page.next()) {
                return page.sys_id.toString();
            }
            
            gs.warn('[Navigation Setup] Page not found: ' + pageId);
            return null;
        },

        /**
         * Clear existing menu items
         */
        clearMenuItems: function(menuId) {
            var items = new GlideRecord('sp_header_menu_item');
            items.addQuery('sp_header_menu', menuId);
            items.query();
            items.deleteMultiple();
        },

        /**
         * Configure breadcrumb navigation
         */
        configureBreadcrumbs: function(portal) {
            gs.info('[Navigation Setup] Configuring breadcrumbs...');
            
            var config = this.navigationConfig.breadcrumb_config;
            
            // Update portal breadcrumb settings
            portal.enable_breadcrumbs = config.enabled;
            portal.breadcrumb_separator = config.separator;
            portal.show_home_breadcrumb = config.show_home;
            portal.update();
            
            // Create breadcrumb widget configuration if needed
            this.setupBreadcrumbWidget(config);
        },

        /**
         * Setup breadcrumb widget configuration
         */
        setupBreadcrumbWidget: function(config) {
            // Find or create breadcrumb widget instance options
            var widgetInstance = new GlideRecord('sp_instance');
            widgetInstance.addQuery('sp_widget.name', 'Breadcrumbs');
            widgetInstance.query();
            
            while (widgetInstance.next()) {
                var options = {};
                
                if (widgetInstance.options) {
                    try {
                        options = JSON.parse(widgetInstance.options);
                    } catch (e) {
                        options = {};
                    }
                }
                
                // Update breadcrumb options
                options.show_home = config.show_home;
                options.separator = config.separator;
                options.max_items = config.max_items;
                
                widgetInstance.options = JSON.stringify(options);
                widgetInstance.update();
            }
        },

        /**
         * Setup mobile navigation
         */
        setupMobileNavigation: function(portal) {
            gs.info('[Navigation Setup] Configuring mobile navigation...');
            
            var config = this.navigationConfig.mobile_config;
            
            // Update portal mobile settings
            portal.hamburger_menu = config.hamburger_menu;
            portal.collapse_threshold = config.collapse_threshold;
            portal.touch_friendly = config.touch_friendly;
            portal.update();
            
            // Add mobile-specific CSS
            this.addMobileCSS(portal, config);
        },

        /**
         * Add mobile-specific CSS
         */
        addMobileCSS: function(portal, config) {
            var mobileCSS = [
                '/* Mobile Navigation Styles */',
                '@media (max-width: ' + config.collapse_threshold + 'px) {',
                '  .navbar-nav { width: 100%; }',
                '  .navbar-nav .nav-item { text-align: left; }',
                '  .dropdown-menu { position: static; }',
                '}',
                '',
                '/* Touch-friendly navigation */',
                '.nav-link {',
                '  min-height: 44px;',
                '  display: flex;',
                '  align-items: center;',
                '}',
                '',
                '/* Hamburger menu animation */',
                '.navbar-toggler {',
                '  border: none;',
                '  padding: 4px 8px;',
                '}',
                '',
                '.navbar-toggler:focus {',
                '  box-shadow: none;',
                '}'
            ].join('\n');
            
            // Add to portal CSS
            if (portal.css) {
                portal.css += '\n\n' + mobileCSS;
            } else {
                portal.css = mobileCSS;
            }
            portal.update();
        },

        /**
         * Update portal configuration with navigation settings
         */
        updatePortalConfig: function(portal) {
            gs.info('[Navigation Setup] Updating portal configuration...');
            
            // Set navigation-related properties
            portal.enable_responsive = true;
            portal.show_header = true;
            portal.show_footer = true;
            
            // Update metadata
            portal.short_description = 'Customer Service Engagement Portal with comprehensive navigation';
            
            portal.update();
        },

        /**
         * Validate navigation setup
         */
        validate: function() {
            gs.info('[Navigation Setup] Validating navigation configuration...');
            
            var results = {
                portal_found: false,
                header_menu_configured: false,
                footer_menu_configured: false,
                pages_accessible: 0,
                total_pages: 0,
                errors: []
            };
            
            try {
                // Check portal exists
                var portal = this.getPortal();
                if (portal) {
                    results.portal_found = true;
                    
                    // Check header menu
                    if (portal.header_menu) {
                        results.header_menu_configured = this.validateMenu(portal.header_menu);
                    }
                    
                    // Check footer menu
                    if (portal.footer_menu) {
                        results.footer_menu_configured = this.validateMenu(portal.footer_menu);
                    }
                    
                    // Check page accessibility
                    var pageValidation = this.validatePages();
                    results.pages_accessible = pageValidation.accessible;
                    results.total_pages = pageValidation.total;
                    
                } else {
                    results.errors.push('Portal not found: ' + this.PORTAL_SUFFIX);
                }
                
            } catch (error) {
                results.errors.push('Validation error: ' + error.message);
            }
            
            return results;
        },

        /**
         * Validate menu configuration
         */
        validateMenu: function(menuId) {
            var menu = new GlideRecord('sp_header_menu');
            if (menu.get(menuId)) {
                var items = new GlideRecord('sp_header_menu_item');
                items.addQuery('sp_header_menu', menuId);
                items.addQuery('active', true);
                items.query();
                
                return items.getRowCount() > 0;
            }
            return false;
        },

        /**
         * Validate page accessibility
         */
        validatePages: function() {
            var accessible = 0;
            var total = 0;
            
            for (var pageId in this.navigationConfig.header_menu.items) {
                var item = this.navigationConfig.header_menu.items[pageId];
                if (item.page) {
                    total++;
                    if (this.getPageId(item.page)) {
                        accessible++;
                    }
                }
                
                if (item.children) {
                    for (var childId in item.children) {
                        var childItem = item.children[childId];
                        if (childItem.page) {
                            total++;
                            if (this.getPageId(childItem.page)) {
                                accessible++;
                            }
                        }
                    }
                }
            }
            
            return {
                accessible: accessible,
                total: total
            };
        },

        /**
         * Generate navigation report
         */
        generateReport: function() {
            var validation = this.validate();
            
            var report = [
                '=== ServiceNow Engagement Center - Navigation Setup Report ===',
                'Generated: ' + new GlideDateTime().getDisplayValue(),
                '',
                'Portal Configuration:',
                '  Portal Found: ' + (validation.portal_found ? 'YES' : 'NO'),
                '  Header Menu: ' + (validation.header_menu_configured ? 'CONFIGURED' : 'NOT CONFIGURED'),
                '  Footer Menu: ' + (validation.footer_menu_configured ? 'CONFIGURED' : 'NOT CONFIGURED'),
                '',
                'Page Accessibility:',
                '  Accessible Pages: ' + validation.pages_accessible + '/' + validation.total_pages,
                '  Success Rate: ' + Math.round((validation.pages_accessible / validation.total_pages) * 100) + '%',
                ''
            ];
            
            if (validation.errors.length > 0) {
                report.push('Errors Found:');
                for (var i = 0; i < validation.errors.length; i++) {
                    report.push('  - ' + validation.errors[i]);
                }
                report.push('');
            }
            
            var portal = this.getPortal();
            if (portal) {
                report.push('Portal Information:');
                report.push('  Portal ID: ' + portal.sys_id);
                report.push('  Portal Title: ' + portal.title);
                report.push('  Portal URL: ' + portal.url_suffix);
                report.push('');
            }
            
            report.push('Navigation Menu Structure:');
            this.addMenuToReport(report, 'Header Menu', this.navigationConfig.header_menu);
            this.addMenuToReport(report, 'Footer Menu', this.navigationConfig.footer_menu);
            
            return report.join('\n');
        },

        /**
         * Add menu structure to report
         */
        addMenuToReport: function(report, menuName, menuConfig) {
            report.push('  ' + menuName + ':');
            
            for (var i = 0; i < menuConfig.items.length; i++) {
                var item = menuConfig.items[i];
                report.push('    - ' + item.label + ' (' + (item.page || item.url) + ')');
                
                if (item.children) {
                    for (var j = 0; j < item.children.length; j++) {
                        var child = item.children[j];
                        report.push('      └─ ' + child.label + ' (' + (child.page || child.url) + ')');
                    }
                }
            }
            report.push('');
        }
    };

    // Execute setup if running directly
    if (typeof gs !== 'undefined') {
        gs.info('=== Starting Navigation Setup ===');
        
        var result = NavigationSetup.setup();
        
        if (result.success) {
            gs.info('✓ Navigation setup completed successfully');
            gs.info('Portal ID: ' + result.portal_id);
            
            // Generate and display report
            var report = NavigationSetup.generateReport();
            gs.info('\n' + report);
            
        } else {
            gs.error('✗ Navigation setup failed: ' + result.error);
        }
        
        gs.info('=== Navigation Setup Complete ===');
    }

    // Export for external use
    return NavigationSetup;

})();