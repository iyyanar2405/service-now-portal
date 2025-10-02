/**
 * Widget Unit Tests for ServiceNow Customer Service Portal
 * 
 * This script contains comprehensive unit tests for all portal widgets
 * Run in ServiceNow: Scripts - Background or ATF (Application Test Framework)
 */

// Widget Test Suite Class
var WidgetTestSuite = Class.create();
WidgetTestSuite.prototype = {
    initialize: function() {
        this.testResults = [];
        this.totalTests = 0;
        this.passedTests = 0;
        this.failedTests = 0;
        
        gs.print('=== WIDGET UNIT TESTS STARTED ===');
        this.runAllWidgetTests();
        this.generateReport();
    },
    
    runAllWidgetTests: function() {
        // Test all Customer Service portal widgets
        this.testCaseManagementWidget();
        this.testKnowledgeSearchWidget();
        this.testQuickActionsWidget();
        this.testDashboardWidget();
        this.testUserProfileWidget();
        this.testNavigationWidget();
        this.testNotificationWidget();
        this.testAttachmentWidget();
        this.testFilterWidget();
        this.testReportingWidget();
    },
    
    /**
     * Test Case Management Widget functionality
     */
    testCaseManagementWidget: function() {
        gs.print('\n--- Testing Case Management Widget ---');
        
        // Test 1: Widget exists and is active
        this.runTest('Case Management Widget - Exists', function() {
            var widget = new GlideRecord('sp_widget');
            return widget.get('id', 'cs_case_management') && widget.active == true;
        });
        
        // Test 2: Required dependencies are available
        this.runTest('Case Management Widget - Dependencies', function() {
            var dependencies = ['sp_form_widget', 'sp_list_widget'];
            var allExist = true;
            
            dependencies.forEach(function(dep) {
                var widget = new GlideRecord('sp_widget');
                if (!widget.get('id', dep)) {
                    allExist = false;
                }
            });
            
            return allExist;
        });
        
        // Test 3: Client controller script syntax
        this.runTest('Case Management Widget - Client Controller Syntax', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_case_management')) {
                var clientScript = widget.client_script.toString();
                
                // Check for required controller elements
                var hasController = clientScript.indexOf('function($scope') > -1;
                var hasInit = clientScript.indexOf('$scope.init') > -1 || 
                             clientScript.indexOf('initialize') > -1;
                
                return hasController && clientScript.length > 100;
            }
            return false;
        });
        
        // Test 4: Server script functionality
        this.runTest('Case Management Widget - Server Script', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_case_management')) {
                var serverScript = widget.script.toString();
                
                // Check for data object and case query logic
                var hasDataObject = serverScript.indexOf('data.') > -1;
                var hasCaseQuery = serverScript.indexOf('sn_customerservice_case') > -1;
                
                return hasDataObject && hasCaseQuery;
            }
            return false;
        });
        
        // Test 5: HTML template structure
        this.runTest('Case Management Widget - HTML Template', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_case_management')) {
                var template = widget.template.toString();
                
                // Check for essential HTML structure
                var hasContainer = template.indexOf('case-management') > -1;
                var hasForm = template.indexOf('ng-') > -1; // Angular directives
                
                return hasContainer && hasForm && template.length > 200;
            }
            return false;
        });
        
        // Test 6: CSS styles present
        this.runTest('Case Management Widget - CSS Styles', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_case_management')) {
                var css = widget.css.toString();
                
                // Check for widget-specific styles
                var hasWidgetStyles = css.indexOf('.case-management') > -1 ||
                                    css.indexOf('.cs-case') > -1;
                
                return hasWidgetStyles && css.length > 50;
            }
            return false;
        });
    },
    
    /**
     * Test Knowledge Search Widget
     */
    testKnowledgeSearchWidget: function() {
        gs.print('\n--- Testing Knowledge Search Widget ---');
        
        // Test 1: Widget configuration
        this.runTest('Knowledge Search Widget - Configuration', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_knowledge_search')) {
                return widget.active == true && widget.template.toString().length > 0;
            }
            return false;
        });
        
        // Test 2: Search functionality in server script
        this.runTest('Knowledge Search Widget - Search Logic', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_knowledge_search')) {
                var serverScript = widget.script.toString();
                
                var hasSearchLogic = serverScript.indexOf('kb_knowledge') > -1;
                var hasQuery = serverScript.indexOf('query()') > -1 ||
                              serverScript.indexOf('addQuery') > -1;
                
                return hasSearchLogic && hasQuery;
            }
            return false;
        });
        
        // Test 3: Client-side search handling
        this.runTest('Knowledge Search Widget - Client Search Handler', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_knowledge_search')) {
                var clientScript = widget.client_script.toString();
                
                var hasSearchFunction = clientScript.indexOf('search') > -1;
                var hasServerCall = clientScript.indexOf('server.get') > -1 ||
                                   clientScript.indexOf('server.update') > -1;
                
                return hasSearchFunction && hasServerCall;
            }
            return false;
        });
        
        // Test 4: Knowledge base table access
        this.runTest('Knowledge Search Widget - KB Table Access', function() {
            var kbTable = new GlideRecord('kb_knowledge');
            kbTable.setLimit(1);
            kbTable.query();
            
            return kbTable.hasNext(); // Should be able to query KB table
        });
    },
    
    /**
     * Test Quick Actions Widget
     */
    testQuickActionsWidget: function() {
        gs.print('\n--- Testing Quick Actions Widget ---');
        
        // Test 1: Widget exists
        this.runTest('Quick Actions Widget - Exists', function() {
            var widget = new GlideRecord('sp_widget');
            return widget.get('id', 'cs_quick_actions') && widget.active == true;
        });
        
        // Test 2: Action buttons configuration
        this.runTest('Quick Actions Widget - Action Buttons', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_quick_actions')) {
                var template = widget.template.toString();
                
                var hasButtons = template.indexOf('btn') > -1 || 
                               template.indexOf('button') > -1;
                var hasActions = template.indexOf('ng-click') > -1;
                
                return hasButtons && hasActions;
            }
            return false;
        });
        
        // Test 3: Client controller actions
        this.runTest('Quick Actions Widget - Client Actions', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_quick_actions')) {
                var clientScript = widget.client_script.toString();
                
                var hasActionFunctions = clientScript.indexOf('function') > -1;
                var hasClickHandlers = clientScript.indexOf('click') > -1 ||
                                      clientScript.indexOf('action') > -1;
                
                return hasActionFunctions;
            }
            return false;
        });
    },
    
    /**
     * Test Dashboard Widget
     */
    testDashboardWidget: function() {
        gs.print('\n--- Testing Dashboard Widget ---');
        
        // Test 1: Dashboard widget configuration
        this.runTest('Dashboard Widget - Configuration', function() {
            var widget = new GlideRecord('sp_widget');
            return widget.get('id', 'cs_dashboard') && widget.active == true;
        });
        
        // Test 2: Metrics calculation
        this.runTest('Dashboard Widget - Metrics Logic', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_dashboard')) {
                var serverScript = widget.script.toString();
                
                var hasMetrics = serverScript.indexOf('count') > -1 ||
                               serverScript.indexOf('aggregate') > -1;
                var hasData = serverScript.indexOf('data.') > -1;
                
                return hasMetrics && hasData;
            }
            return false;
        });
        
        // Test 3: Chart integration
        this.runTest('Dashboard Widget - Chart Integration', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_dashboard')) {
                var template = widget.template.toString();
                
                var hasChart = template.indexOf('chart') > -1 ||
                              template.indexOf('canvas') > -1 ||
                              template.indexOf('svg') > -1;
                
                return hasChart;
            }
            return false;
        });
    },
    
    /**
     * Test User Profile Widget
     */
    testUserProfileWidget: function() {
        gs.print('\n--- Testing User Profile Widget ---');
        
        // Test 1: Profile widget exists
        this.runTest('User Profile Widget - Exists', function() {
            var widget = new GlideRecord('sp_widget');
            return widget.get('id', 'cs_user_profile') && widget.active == true;
        });
        
        // Test 2: User data retrieval
        this.runTest('User Profile Widget - User Data', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_user_profile')) {
                var serverScript = widget.script.toString();
                
                var hasUserQuery = serverScript.indexOf('gs.getUser') > -1 ||
                                  serverScript.indexOf('sys_user') > -1;
                
                return hasUserQuery;
            }
            return false;
        });
        
        // Test 3: Profile form handling
        this.runTest('User Profile Widget - Form Handling', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_user_profile')) {
                var clientScript = widget.client_script.toString();
                
                var hasFormHandling = clientScript.indexOf('form') > -1 ||
                                    clientScript.indexOf('save') > -1 ||
                                    clientScript.indexOf('update') > -1;
                
                return hasFormHandling;
            }
            return false;
        });
    },
    
    /**
     * Test Navigation Widget
     */
    testNavigationWidget: function() {
        gs.print('\n--- Testing Navigation Widget ---');
        
        // Test 1: Navigation menu structure
        this.runTest('Navigation Widget - Menu Structure', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_navigation')) {
                var template = widget.template.toString();
                
                var hasNav = template.indexOf('nav') > -1 ||
                           template.indexOf('menu') > -1;
                var hasLinks = template.indexOf('href') > -1 ||
                             template.indexOf('ui-sref') > -1;
                
                return hasNav && hasLinks;
            }
            return false;
        });
        
        // Test 2: Role-based menu items
        this.runTest('Navigation Widget - Role Based Menu', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_navigation')) {
                var serverScript = widget.script.toString();
                
                var hasRoleCheck = serverScript.indexOf('hasRole') > -1 ||
                                  serverScript.indexOf('canRead') > -1;
                
                return hasRoleCheck;
            }
            return false;
        });
    },
    
    /**
     * Test Notification Widget
     */
    testNotificationWidget: function() {
        gs.print('\n--- Testing Notification Widget ---');
        
        // Test 1: Notification widget exists
        this.runTest('Notification Widget - Exists', function() {
            var widget = new GlideRecord('sp_widget');
            return widget.get('id', 'cs_notifications');
        });
        
        // Test 2: Notification display logic
        this.runTest('Notification Widget - Display Logic', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_notifications')) {
                var template = widget.template.toString();
                
                var hasNotificationElements = template.indexOf('alert') > -1 ||
                                            template.indexOf('notification') > -1 ||
                                            template.indexOf('message') > -1;
                
                return hasNotificationElements;
            }
            return false;
        });
    },
    
    /**
     * Test Attachment Widget
     */
    testAttachmentWidget: function() {
        gs.print('\n--- Testing Attachment Widget ---');
        
        // Test 1: File upload functionality
        this.runTest('Attachment Widget - File Upload', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_attachments')) {
                var template = widget.template.toString();
                
                var hasFileInput = template.indexOf('file') > -1 ||
                                  template.indexOf('upload') > -1;
                
                return hasFileInput;
            }
            return false;
        });
        
        // Test 2: Attachment security
        this.runTest('Attachment Widget - Security Validation', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_attachments')) {
                var serverScript = widget.script.toString();
                
                var hasSecurity = serverScript.indexOf('canWrite') > -1 ||
                                serverScript.indexOf('attachment') > -1;
                
                return hasSecurity;
            }
            return false;
        });
    },
    
    /**
     * Test Filter Widget
     */
    testFilterWidget: function() {
        gs.print('\n--- Testing Filter Widget ---');
        
        // Test 1: Filter configuration
        this.runTest('Filter Widget - Configuration', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_filter')) {
                var template = widget.template.toString();
                
                var hasFilterElements = template.indexOf('filter') > -1 ||
                                       template.indexOf('select') > -1 ||
                                       template.indexOf('input') > -1;
                
                return hasFilterElements;
            }
            return false;
        });
        
        // Test 2: Filter application logic
        this.runTest('Filter Widget - Filter Logic', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_filter')) {
                var clientScript = widget.client_script.toString();
                
                var hasFilterFunction = clientScript.indexOf('filter') > -1 ||
                                       clientScript.indexOf('search') > -1;
                
                return hasFilterFunction;
            }
            return false;
        });
    },
    
    /**
     * Test Reporting Widget
     */
    testReportingWidget: function() {
        gs.print('\n--- Testing Reporting Widget ---');
        
        // Test 1: Report generation
        this.runTest('Reporting Widget - Report Generation', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_reporting')) {
                var serverScript = widget.script.toString();
                
                var hasReportLogic = serverScript.indexOf('report') > -1 ||
                                   serverScript.indexOf('aggregate') > -1 ||
                                   serverScript.indexOf('group') > -1;
                
                return hasReportLogic;
            }
            return false;
        });
        
        // Test 2: Export functionality
        this.runTest('Reporting Widget - Export Function', function() {
            var widget = new GlideRecord('sp_widget');
            if (widget.get('id', 'cs_reporting')) {
                var clientScript = widget.client_script.toString();
                
                var hasExport = clientScript.indexOf('export') > -1 ||
                               clientScript.indexOf('download') > -1 ||
                               clientScript.indexOf('csv') > -1;
                
                return hasExport;
            }
            return false;
        });
    },
    
    /**
     * Generic test runner
     */
    runTest: function(testName, testFunction) {
        this.totalTests++;
        
        try {
            var result = testFunction();
            if (result) {
                this.passedTests++;
                gs.print('✓ PASS: ' + testName);
                this.testResults.push({
                    name: testName,
                    status: 'PASS',
                    message: 'Test completed successfully'
                });
            } else {
                this.failedTests++;
                gs.print('✗ FAIL: ' + testName);
                this.testResults.push({
                    name: testName,
                    status: 'FAIL',
                    message: 'Test assertion failed'
                });
            }
        } catch (e) {
            this.failedTests++;
            gs.print('✗ ERROR: ' + testName + ' - ' + e.message);
            this.testResults.push({
                name: testName,
                status: 'ERROR',
                message: e.message
            });
        }
    },
    
    /**
     * Generate comprehensive test report
     */
    generateReport: function() {
        gs.print('\n=== WIDGET UNIT TEST REPORT ===');
        gs.print('Total Tests: ' + this.totalTests);
        gs.print('Passed: ' + this.passedTests + ' (' + 
                Math.round((this.passedTests / this.totalTests) * 100) + '%)');
        gs.print('Failed: ' + this.failedTests + ' (' + 
                Math.round((this.failedTests / this.totalTests) * 100) + '%)');
        
        if (this.failedTests > 0) {
            gs.print('\n--- FAILED TESTS ---');
            this.testResults.forEach(function(test) {
                if (test.status !== 'PASS') {
                    gs.print('- ' + test.name + ': ' + test.message);
                }
            });
        }
        
        // Overall test status
        if (this.failedTests === 0) {
            gs.print('\n✓ ALL WIDGET TESTS PASSED');
        } else {
            gs.print('\n⚠ SOME WIDGET TESTS FAILED - Review and fix issues');
        }
        
        gs.print('=== WIDGET UNIT TESTS COMPLETED ===\n');
        
        // Store results for reporting
        this.saveTestResults();
    },
    
    /**
     * Save test results to custom table for tracking
     */
    saveTestResults: function() {
        try {
            var testRun = new GlideRecord('u_cs_test_results');
            testRun.initialize();
            testRun.u_test_suite = 'Widget Unit Tests';
            testRun.u_total_tests = this.totalTests;
            testRun.u_passed_tests = this.passedTests;
            testRun.u_failed_tests = this.failedTests;
            testRun.u_test_date = new GlideDateTime();
            testRun.u_test_results = JSON.stringify(this.testResults);
            testRun.insert();
            
            gs.print('Test results saved to database');
        } catch (e) {
            gs.print('Note: Could not save test results - custom table may not exist');
        }
    },
    
    type: 'WidgetTestSuite'
};

// Execute widget tests
function runWidgetTests() {
    new WidgetTestSuite();
}

// Auto-run when script is executed
runWidgetTests();

/**
 * ADDITIONAL UTILITY FUNCTIONS FOR WIDGET TESTING
 */

// Test widget performance
function testWidgetPerformance(widgetId) {
    gs.print('=== WIDGET PERFORMANCE TEST: ' + widgetId + ' ===');
    
    var startTime = new GlideDateTime();
    
    // Simulate widget load
    var widget = new GlideRecord('sp_widget');
    if (widget.get('id', widgetId)) {
        
        // Test script execution time
        var scriptStartTime = new Date().getTime();
        
        try {
            // Simulate server script execution
            eval('(function() {' + widget.script + '})()');
            
            var scriptEndTime = new Date().getTime();
            var executionTime = scriptEndTime - scriptStartTime;
            
            gs.print('Widget server script execution time: ' + executionTime + 'ms');
            
            if (executionTime > 1000) {
                gs.print('⚠ WARNING: Widget script execution is slow (>' + executionTime + 'ms)');
            } else {
                gs.print('✓ Widget script execution time is acceptable');
            }
            
        } catch (e) {
            gs.print('✗ ERROR: Widget script has syntax errors - ' + e.message);
        }
        
        // Test template size
        var templateSize = widget.template.toString().length;
        gs.print('Widget template size: ' + templateSize + ' characters');
        
        if (templateSize > 10000) {
            gs.print('⚠ WARNING: Large template size may impact performance');
        }
        
        // Test CSS size
        var cssSize = widget.css.toString().length;
        gs.print('Widget CSS size: ' + cssSize + ' characters');
        
    } else {
        gs.print('✗ ERROR: Widget not found - ' + widgetId);
    }
    
    var endTime = new GlideDateTime();
    gs.print('Total performance test time: ' + 
            (endTime.getNumericValue() - startTime.getNumericValue()) + 'ms');
}

// Test widget dependencies
function testWidgetDependencies(widgetId) {
    gs.print('=== WIDGET DEPENDENCY TEST: ' + widgetId + ' ===');
    
    var widget = new GlideRecord('sp_widget');
    if (widget.get('id', widgetId)) {
        
        // Check for required AngularJS dependencies
        var clientScript = widget.client_script.toString();
        var dependencies = [];
        
        if (clientScript.indexOf('$scope') > -1) dependencies.push('$scope');
        if (clientScript.indexOf('$http') > -1) dependencies.push('$http');
        if (clientScript.indexOf('spUtil') > -1) dependencies.push('spUtil');
        if (clientScript.indexOf('$location') > -1) dependencies.push('$location');
        if (clientScript.indexOf('$window') > -1) dependencies.push('$window');
        
        gs.print('Angular dependencies found: ' + dependencies.join(', '));
        
        // Check for CSS framework dependencies
        var template = widget.template.toString();
        var cssFrameworks = [];
        
        if (template.indexOf('bootstrap') > -1 || template.indexOf('btn-') > -1) {
            cssFrameworks.push('Bootstrap');
        }
        if (template.indexOf('fa-') > -1 || template.indexOf('fas ') > -1) {
            cssFrameworks.push('Font Awesome');
        }
        if (template.indexOf('glyphicon') > -1) {
            cssFrameworks.push('Glyphicons');
        }
        
        if (cssFrameworks.length > 0) {
            gs.print('CSS framework dependencies: ' + cssFrameworks.join(', '));
        }
        
        // Check for widget options/dependencies
        var widgetDeps = new GlideRecord('sp_widget_dependency');
        widgetDeps.addQuery('sp_widget', widget.sys_id);
        widgetDeps.query();
        
        if (widgetDeps.hasNext()) {
            gs.print('Configured widget dependencies found');
            while (widgetDeps.next()) {
                gs.print('- ' + widgetDeps.dependency.getDisplayValue());
            }
        }
        
    } else {
        gs.print('✗ ERROR: Widget not found - ' + widgetId);
    }
}

// Example usage:
// testWidgetPerformance('cs_case_management');
// testWidgetDependencies('cs_knowledge_search');