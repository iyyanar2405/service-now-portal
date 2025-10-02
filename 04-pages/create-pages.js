/**
 * ============================================================================
 * PORTAL PAGES CREATION SCRIPT
 * ============================================================================
 * 
 * This script creates all necessary pages for the ServiceNow Engagement Center
 * Run this in the ServiceNow Script Background to create pages automatically
 * 
 * HOW TO USE:
 * 1. Navigate to: System Definition > Scripts - Background
 * 2. Paste this entire script
 * 3. Click "Run script"
 * 4. Check the output log for results
 */

// Main execution function
(function createPortalPages() {
    
    gs.info("=== STARTING PORTAL PAGES CREATION ===");
    
    try {
        
        // Get the portal
        var portal = getPortal();
        if (!portal) {
            gs.error("Portal 'customer_engagement_portal' not found. Please run setup scripts first.");
            return;
        }
        
        var portalSysId = portal.getUniqueValue();
        gs.info("Found portal: " + portal.getDisplayValue());
        
        // Create all pages
        var pages = [
            createHomePage(portalSysId),
            createCaseListPage(portalSysId),
            createCaseDetailPage(portalSysId),
            createKnowledgeHomePage(portalSysId),
            createKnowledgeSearchPage(portalSysId),
            createKnowledgeArticlePage(portalSysId),
            createCreateCasePage(portalSysId),
            createMyProfilePage(portalSysId),
            createDashboardPage(portalSysId),
            createContactUsPage(portalSysId)
        ];
        
        // Update portal navigation
        updatePortalNavigation(portalSysId, pages);
        
        gs.info("=== PORTAL PAGES CREATION COMPLETED ===");
        gs.info("Created " + pages.length + " pages successfully");
        
    } catch (error) {
        gs.error("Error creating portal pages: " + error.toString());
    }
    
    /**
     * Get the customer engagement portal
     */
    function getPortal() {
        var portal = new GlideRecord('sp_portal');
        portal.addQuery('url_suffix', 'customer_engagement_portal');
        portal.query();
        return portal.next() ? portal : null;
    }
    
    /**
     * Create the home page
     */
    function createHomePage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'home');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Home page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'home');
        page.setValue('title', 'Customer Service Portal');
        page.setValue('short_description', 'Welcome to the Customer Service Portal');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        // Define the page structure with containers and widgets
        var pageContent = {
            "layout": "grid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "hero-banner",
                                    "options": {
                                        "title": "Welcome to Customer Service",
                                        "subtitle": "Your one-stop portal for customer support",
                                        "background_color": "#667eea",
                                        "text_color": "#ffffff"
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    "columns": [
                        {
                            "size": 8,
                            "widgets": [
                                {
                                    "widget": "quick_actions",
                                    "options": {
                                        "show_all_categories": true,
                                        "actions_per_row": 3
                                    }
                                }
                            ]
                        },
                        {
                            "size": 4,
                            "widgets": [
                                {
                                    "widget": "case-stats-widget",
                                    "options": {
                                        "chart_type": "donut",
                                        "show_trends": true
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    "columns": [
                        {
                            "size": 6,
                            "widgets": [
                                {
                                    "widget": "recent-cases-widget",
                                    "options": {
                                        "limit": 10,
                                        "show_priority": true
                                    }
                                }
                            ]
                        },
                        {
                            "size": 6,
                            "widgets": [
                                {
                                    "widget": "knowledge-highlights-widget",
                                    "options": {
                                        "limit": 5,
                                        "category": "popular"
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Home page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'home',
            title: 'Home',
            url: '?id=home'
        };
    }
    
    /**
     * Create the case list page
     */
    function createCaseListPage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'cases');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Cases page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'cases');
        page.setValue('title', 'Cases');
        page.setValue('short_description', 'Manage and track customer cases');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "page-header-widget",
                                    "options": {
                                        "title": "Case Management",
                                        "subtitle": "View, search, and manage customer cases",
                                        "breadcrumbs": [
                                            {"label": "Home", "url": "?id=home"},
                                            {"label": "Cases", "url": "?id=cases"}
                                        ]
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "case_management",
                                    "options": {
                                        "default_view": "list",
                                        "page_size": 25,
                                        "show_dashboard": true,
                                        "enable_bulk_actions": true,
                                        "enable_export": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Cases page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'cases',
            title: 'Cases',
            url: '?id=cases'
        };
    }
    
    /**
     * Create the case detail page
     */
    function createCaseDetailPage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'case_detail');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Case Detail page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'case_detail');
        page.setValue('title', 'Case Details');
        page.setValue('short_description', 'View and edit case details');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "case-detail-widget",
                                    "options": {
                                        "show_history": true,
                                        "show_attachments": true,
                                        "enable_editing": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Case Detail page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'case_detail',
            title: 'Case Details',
            url: '?id=case_detail'
        };
    }
    
    /**
     * Create the knowledge home page
     */
    function createKnowledgeHomePage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'knowledge');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Knowledge page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'knowledge');
        page.setValue('title', 'Knowledge Base');
        page.setValue('short_description', 'Browse and search knowledge articles');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "knowledge_search",
                                    "options": {
                                        "show_categories": true,
                                        "show_popular": true,
                                        "results_per_page": 10
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Knowledge page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'knowledge',
            title: 'Knowledge Base',
            url: '?id=knowledge'
        };
    }
    
    /**
     * Create the knowledge search page
     */
    function createKnowledgeSearchPage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'kb_search');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Knowledge Search page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'kb_search');
        page.setValue('title', 'Knowledge Search Results');
        page.setValue('short_description', 'Search results for knowledge articles');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "kb-search-results-widget",
                                    "options": {
                                        "results_per_page": 20,
                                        "show_facets": true,
                                        "enable_sorting": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Knowledge Search page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'kb_search',
            title: 'Search Results',
            url: '?id=kb_search'
        };
    }
    
    /**
     * Create the knowledge article page
     */
    function createKnowledgeArticlePage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'kb_article');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Knowledge Article page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'kb_article');
        page.setValue('title', 'Knowledge Article');
        page.setValue('short_description', 'View knowledge article details');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "kb-article-widget",
                                    "options": {
                                        "show_feedback": true,
                                        "show_related": true,
                                        "enable_rating": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Knowledge Article page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'kb_article',
            title: 'Article',
            url: '?id=kb_article'
        };
    }
    
    /**
     * Create the create case page
     */
    function createCreateCasePage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'create_case');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Create Case page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'create_case');
        page.setValue('title', 'Create New Case');
        page.setValue('short_description', 'Create a new customer case');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 12,
                            "widgets": [
                                {
                                    "widget": "case-form-widget",
                                    "options": {
                                        "mode": "create",
                                        "redirect_on_success": "?id=cases",
                                        "enable_attachments": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Create Case page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'create_case',
            title: 'Create Case',
            url: '?id=create_case'
        };
    }
    
    /**
     * Create the my profile page
     */
    function createMyProfilePage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'my_profile');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("My Profile page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'my_profile');
        page.setValue('title', 'My Profile');
        page.setValue('short_description', 'Manage your profile and preferences');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_agent,sn_customerservice_manager');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 8,
                            "widgets": [
                                {
                                    "widget": "user-profile-widget",
                                    "options": {
                                        "editable": true,
                                        "show_preferences": true
                                    }
                                }
                            ]
                        },
                        {
                            "size": 4,
                            "widgets": [
                                {
                                    "widget": "user-stats-widget",
                                    "options": {
                                        "show_case_count": true,
                                        "show_performance": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated My Profile page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'my_profile',
            title: 'My Profile',
            url: '?id=my_profile'
        };
    }
    
    /**
     * Create the dashboard page
     */
    function createDashboardPage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'dashboard');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Dashboard page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'dashboard');
        page.setValue('title', 'Dashboard');
        page.setValue('short_description', 'Analytics and performance dashboard');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', false);
        page.setValue('roles', 'sn_customerservice_manager,admin');
        
        var pageContent = {
            "layout": "grid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 3,
                            "widgets": [
                                {
                                    "widget": "metric-card-widget",
                                    "options": {
                                        "metric": "total_cases",
                                        "title": "Total Cases"
                                    }
                                }
                            ]
                        },
                        {
                            "size": 3,
                            "widgets": [
                                {
                                    "widget": "metric-card-widget",
                                    "options": {
                                        "metric": "open_cases",
                                        "title": "Open Cases"
                                    }
                                }
                            ]
                        },
                        {
                            "size": 3,
                            "widgets": [
                                {
                                    "widget": "metric-card-widget",
                                    "options": {
                                        "metric": "avg_resolution_time",
                                        "title": "Avg Resolution Time"
                                    }
                                }
                            ]
                        },
                        {
                            "size": 3,
                            "widgets": [
                                {
                                    "widget": "metric-card-widget",
                                    "options": {
                                        "metric": "satisfaction_score",
                                        "title": "Satisfaction Score"
                                    }
                                }
                            ]
                        }
                    ]
                },
                {
                    "columns": [
                        {
                            "size": 8,
                            "widgets": [
                                {
                                    "widget": "case-trend-chart-widget",
                                    "options": {
                                        "chart_type": "line",
                                        "time_period": "30_days"
                                    }
                                }
                            ]
                        },
                        {
                            "size": 4,
                            "widgets": [
                                {
                                    "widget": "top-agents-widget",
                                    "options": {
                                        "limit": 10,
                                        "metric": "cases_resolved"
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Dashboard page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'dashboard',
            title: 'Dashboard',
            url: '?id=dashboard'
        };
    }
    
    /**
     * Create the contact us page
     */
    function createContactUsPage(portalSysId) {
        
        var page = new GlideRecord('sp_page');
        page.addQuery('id', 'contact');
        page.addQuery('sp_portal', portalSysId);
        page.query();
        
        if (page.next()) {
            gs.info("Contact Us page already exists, updating...");
        } else {
            page.initialize();
        }
        
        page.setValue('id', 'contact');
        page.setValue('title', 'Contact Us');
        page.setValue('short_description', 'Get in touch with our support team');
        page.setValue('sp_portal', portalSysId);
        page.setValue('public', true);
        page.setValue('roles', '');
        
        var pageContent = {
            "layout": "fluid",
            "rows": [
                {
                    "columns": [
                        {
                            "size": 8,
                            "widgets": [
                                {
                                    "widget": "contact-form-widget",
                                    "options": {
                                        "enable_attachments": true,
                                        "create_case_on_submit": true
                                    }
                                }
                            ]
                        },
                        {
                            "size": 4,
                            "widgets": [
                                {
                                    "widget": "contact-info-widget",
                                    "options": {
                                        "show_phone": true,
                                        "show_email": true,
                                        "show_hours": true
                                    }
                                }
                            ]
                        }
                    ]
                }
            ]
        };
        
        page.setValue('page', JSON.stringify(pageContent));
        
        var sysId = page.update() || page.insert();
        gs.info("Created/Updated Contact Us page: " + sysId);
        
        return {
            sys_id: sysId,
            id: 'contact',
            title: 'Contact Us',
            url: '?id=contact'
        };
    }
    
    /**
     * Update portal navigation with created pages
     */
    function updatePortalNavigation(portalSysId, pages) {
        
        gs.info("Updating portal navigation...");
        
        // Define the navigation structure
        var navigationItems = [
            {
                "label": "Home",
                "url": "?id=home",
                "icon": "fa-home",
                "order": 100
            },
            {
                "label": "Cases",
                "url": "?id=cases", 
                "icon": "fa-briefcase",
                "order": 200,
                "children": [
                    {
                        "label": "All Cases",
                        "url": "?id=cases",
                        "order": 210
                    },
                    {
                        "label": "Create Case",
                        "url": "?id=create_case",
                        "order": 220
                    }
                ]
            },
            {
                "label": "Knowledge Base",
                "url": "?id=knowledge",
                "icon": "fa-book",
                "order": 300
            },
            {
                "label": "Dashboard",
                "url": "?id=dashboard",
                "icon": "fa-chart-bar",
                "order": 400,
                "roles": "sn_customerservice_manager,admin"
            },
            {
                "label": "My Profile",
                "url": "?id=my_profile",
                "icon": "fa-user",
                "order": 500
            }
        ];
        
        // Clear existing navigation
        var existingNav = new GlideRecord('sp_header_footer');
        existingNav.addQuery('sp_portal', portalSysId);
        existingNav.addQuery('type', 'header');
        existingNav.query();
        existingNav.deleteMultiple();
        
        // Create navigation items
        navigationItems.forEach(function(item) {
            createNavigationItem(portalSysId, item, null);
            
            if (item.children) {
                item.children.forEach(function(child) {
                    createNavigationItem(portalSysId, child, item.label);
                });
            }
        });
        
        gs.info("Portal navigation updated successfully");
    }
    
    /**
     * Create a navigation item
     */
    function createNavigationItem(portalSysId, item, parentLabel) {
        
        var nav = new GlideRecord('sp_header_footer');
        nav.initialize();
        nav.setValue('sp_portal', portalSysId);
        nav.setValue('type', 'header');
        nav.setValue('label', item.label);
        nav.setValue('url', item.url);
        nav.setValue('order', item.order || 1000);
        
        if (item.icon) {
            nav.setValue('glyph', item.icon);
        }
        
        if (item.roles) {
            nav.setValue('roles', item.roles);
        }
        
        if (parentLabel) {
            // This would be for submenu items if supported
            nav.setValue('parent', parentLabel);
        }
        
        nav.insert();
    }
    
})();