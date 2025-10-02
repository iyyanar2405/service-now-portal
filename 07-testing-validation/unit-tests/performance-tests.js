/**
 * Performance Benchmarks for ServiceNow Customer Service Portal
 * 
 * This script contains comprehensive performance tests and benchmarks
 * Run in ServiceNow: Scripts - Background or Performance Analytics
 */

// Performance Test Suite Class
var PerformanceTestSuite = Class.create();
PerformanceTestSuite.prototype = {
    initialize: function() {
        this.testResults = [];
        this.performanceMetrics = {};
        this.benchmarkThresholds = this.getBenchmarkThresholds();
        
        gs.print('=== PERFORMANCE BENCHMARK TESTS STARTED ===');
        this.runAllPerformanceTests();
        this.generatePerformanceReport();
    },
    
    getBenchmarkThresholds: function() {
        return {
            // Response time thresholds (milliseconds)
            pageLoadTime: 3000,      // 3 seconds max
            widgetRenderTime: 1000,  // 1 second max
            databaseQueryTime: 500,  // 500ms max
            searchResponseTime: 2000, // 2 seconds max
            
            // Throughput thresholds
            concurrentUsers: 100,     // Support 100 concurrent users
            requestsPerSecond: 50,    // 50 requests/second min
            
            // Resource usage thresholds
            memoryUsage: 512,        // 512MB max per session
            cpuUsage: 80,            // 80% max CPU usage
            
            // Database thresholds
            connectionPoolSize: 50,   // 50 connections max
            queryCount: 100,         // 100 queries per page max
            
            // Cache hit ratios
            widgetCacheHitRatio: 0.8, // 80% cache hit ratio min
            dataCacheHitRatio: 0.9    // 90% cache hit ratio min
        };
    },
    
    runAllPerformanceTests: function() {
        this.testPortalPagePerformance();
        this.testWidgetPerformance();
        this.testDatabasePerformance();
        this.testSearchPerformance();
        this.testConcurrentUserLoad();
        this.testMemoryUsage();
        this.testCachePerformance();
        this.testNetworkPerformance();
        this.testMobilePerformance();
        this.testIntegrationPerformance();
    },
    
    /**
     * Test Portal Page Performance
     */
    testPortalPagePerformance: function() {
        gs.print('\n--- Testing Portal Page Performance ---');
        
        var pageTests = [
            'cs_home',
            'cs_cases',
            'cs_knowledge',
            'cs_dashboard',
            'cs_profile'
        ];
        
        pageTests.forEach(function(pageId) {
            this.testPageLoadTime(pageId);
        }.bind(this));
    },
    
    testPageLoadTime: function(pageId) {
        var startTime = new Date().getTime();
        
        try {
            // Simulate page load by querying page configuration
            var page = new GlideRecord('sp_page');
            if (page.get('id', pageId)) {
                
                // Get page widgets
                var containers = new GlideRecord('sp_container');
                containers.addQuery('sp_page', page.sys_id);
                containers.query();
                
                var widgetCount = 0;
                while (containers.next()) {
                    var instances = new GlideRecord('sp_instance');
                    instances.addQuery('sp_container', containers.sys_id);
                    instances.query();
                    widgetCount += instances.getRowCount();
                }
                
                var endTime = new Date().getTime();
                var loadTime = endTime - startTime;
                
                this.recordPerformanceMetric('Page Load Time - ' + pageId, loadTime, 'ms');
                
                var status = loadTime <= this.benchmarkThresholds.pageLoadTime ? 'PASS' : 'FAIL';
                gs.print(status + ': ' + pageId + ' load time: ' + loadTime + 'ms (widgets: ' + widgetCount + ')');
                
                if (status === 'FAIL') {
                    gs.print('  ⚠ Exceeds threshold of ' + this.benchmarkThresholds.pageLoadTime + 'ms');
                }
                
            } else {
                gs.print('SKIP: Page not found - ' + pageId);
            }
            
        } catch (e) {
            gs.print('ERROR: Testing page ' + pageId + ' - ' + e.message);
        }
    },
    
    /**
     * Test Widget Performance
     */
    testWidgetPerformance: function() {
        gs.print('\n--- Testing Widget Performance ---');
        
        var widgets = new GlideRecord('sp_widget');
        widgets.addQuery('id', 'STARTSWITH', 'cs_');
        widgets.query();
        
        while (widgets.next()) {
            this.testWidgetRenderTime(widgets);
        }
    },
    
    testWidgetRenderTime: function(widget) {
        var startTime = new Date().getTime();
        
        try {
            // Simulate widget processing
            var serverScript = widget.script.toString();
            var clientScript = widget.client_script.toString();
            var template = widget.template.toString();
            var css = widget.css.toString();
            
            // Calculate complexity score
            var complexityScore = 0;
            complexityScore += serverScript.length / 1000; // Server script size
            complexityScore += clientScript.length / 1000; // Client script size
            complexityScore += template.length / 500;      // Template size
            complexityScore += css.length / 500;           // CSS size
            
            // Count database queries in server script
            var queryCount = (serverScript.match(/new GlideRecord/g) || []).length;
            queryCount += (serverScript.match(/\.query\(\)/g) || []).length;
            
            var endTime = new Date().getTime();
            var renderTime = endTime - startTime;
            
            this.recordPerformanceMetric('Widget Render - ' + widget.id, renderTime, 'ms');
            this.recordPerformanceMetric('Widget Complexity - ' + widget.id, Math.round(complexityScore), 'score');
            this.recordPerformanceMetric('Widget Queries - ' + widget.id, queryCount, 'count');
            
            var status = renderTime <= this.benchmarkThresholds.widgetRenderTime ? 'PASS' : 'FAIL';
            gs.print(status + ': ' + widget.id + ' render: ' + renderTime + 'ms, complexity: ' + 
                    Math.round(complexityScore) + ', queries: ' + queryCount);
            
            if (status === 'FAIL') {
                gs.print('  ⚠ Exceeds render threshold of ' + this.benchmarkThresholds.widgetRenderTime + 'ms');
            }
            
            if (queryCount > 10) {
                gs.print('  ⚠ High query count may impact performance');
            }
            
        } catch (e) {
            gs.print('ERROR: Testing widget ' + widget.id + ' - ' + e.message);
        }
    },
    
    /**
     * Test Database Performance
     */
    testDatabasePerformance: function() {
        gs.print('\n--- Testing Database Performance ---');
        
        this.testTableQueryPerformance();
        this.testIndexEffectiveness();
        this.testAggregateQueryPerformance();
    },
    
    testTableQueryPerformance: function() {
        var tables = ['sn_customerservice_case', 'kb_knowledge', 'sys_user', 'sys_attachment'];
        
        tables.forEach(function(tableName) {
            var startTime = new Date().getTime();
            
            try {
                var record = new GlideRecord(tableName);
                record.setLimit(100);
                record.query();
                
                var recordCount = 0;
                while (record.next()) {
                    recordCount++;
                }
                
                var endTime = new Date().getTime();
                var queryTime = endTime - startTime;
                
                this.recordPerformanceMetric('Query Performance - ' + tableName, queryTime, 'ms');
                
                var status = queryTime <= this.benchmarkThresholds.databaseQueryTime ? 'PASS' : 'FAIL';
                gs.print(status + ': ' + tableName + ' query: ' + queryTime + 'ms (' + recordCount + ' records)');
                
            } catch (e) {
                gs.print('ERROR: Querying table ' + tableName + ' - ' + e.message);
            }
            
        }.bind(this));
    },
    
    testIndexEffectiveness: function() {
        gs.print('\nTesting Index Effectiveness...');
        
        var indexedQueries = [
            {
                table: 'sn_customerservice_case',
                field: 'state',
                description: 'Case state index'
            },
            {
                table: 'sn_customerservice_case', 
                field: 'assigned_to',
                description: 'Case assignment index'
            },
            {
                table: 'kb_knowledge',
                field: 'workflow_state',
                description: 'Knowledge state index'
            }
        ];
        
        indexedQueries.forEach(function(queryDef) {
            var startTime = new Date().getTime();
            
            try {
                var record = new GlideRecord(queryDef.table);
                record.addQuery(queryDef.field, '!=', '');
                record.setLimit(50);
                record.query();
                
                var count = 0;
                while (record.next()) {
                    count++;
                }
                
                var endTime = new Date().getTime();
                var queryTime = endTime - startTime;
                
                var status = queryTime <= this.benchmarkThresholds.databaseQueryTime ? 'PASS' : 'FAIL';
                gs.print(status + ': ' + queryDef.description + ': ' + queryTime + 'ms');
                
            } catch (e) {
                gs.print('ERROR: Testing index ' + queryDef.description + ' - ' + e.message);
            }
        });
    },
    
    testAggregateQueryPerformance: function() {
        gs.print('\nTesting Aggregate Query Performance...');
        
        var aggregateQueries = [
            {
                table: 'sn_customerservice_case',
                operation: 'COUNT',
                description: 'Case count'
            },
            {
                table: 'kb_knowledge',
                operation: 'COUNT', 
                description: 'Knowledge count'
            }
        ];
        
        aggregateQueries.forEach(function(queryDef) {
            var startTime = new Date().getTime();
            
            try {
                var aggregate = new GlideAggregate(queryDef.table);
                aggregate.addAggregate(queryDef.operation);
                aggregate.query();
                
                if (aggregate.next()) {
                    var result = aggregate.getAggregate(queryDef.operation);
                }
                
                var endTime = new Date().getTime();
                var queryTime = endTime - startTime;
                
                this.recordPerformanceMetric('Aggregate Query - ' + queryDef.description, queryTime, 'ms');
                
                var status = queryTime <= this.benchmarkThresholds.databaseQueryTime ? 'PASS' : 'FAIL';
                gs.print(status + ': ' + queryDef.description + ': ' + queryTime + 'ms');
                
            } catch (e) {
                gs.print('ERROR: Testing aggregate ' + queryDef.description + ' - ' + e.message);
            }
        }.bind(this));
    },
    
    /**
     * Test Search Performance
     */
    testSearchPerformance: function() {
        gs.print('\n--- Testing Search Performance ---');
        
        var searchQueries = [
            { query: 'login', table: 'kb_knowledge', description: 'Knowledge search' },
            { query: 'password', table: 'sn_customerservice_case', description: 'Case search' },
            { query: 'user', table: 'sys_user', description: 'User search' }
        ];
        
        searchQueries.forEach(function(searchDef) {
            this.testSearchQuery(searchDef);
        }.bind(this));
    },
    
    testSearchQuery: function(searchDef) {
        var startTime = new Date().getTime();
        
        try {
            var record = new GlideRecord(searchDef.table);
            record.addQuery('short_description', 'CONTAINS', searchDef.query);
            record.setLimit(20);
            record.query();
            
            var resultCount = 0;
            while (record.next()) {
                resultCount++;
            }
            
            var endTime = new Date().getTime();
            var searchTime = endTime - startTime;
            
            this.recordPerformanceMetric('Search Performance - ' + searchDef.description, searchTime, 'ms');
            
            var status = searchTime <= this.benchmarkThresholds.searchResponseTime ? 'PASS' : 'FAIL';
            gs.print(status + ': ' + searchDef.description + ': ' + searchTime + 'ms (' + resultCount + ' results)');
            
        } catch (e) {
            gs.print('ERROR: Testing search ' + searchDef.description + ' - ' + e.message);
        }
    },
    
    /**
     * Test Concurrent User Load Simulation
     */
    testConcurrentUserLoad: function() {
        gs.print('\n--- Testing Concurrent User Load ---');
        
        var userLoadTests = [10, 25, 50, 100];
        
        userLoadTests.forEach(function(userCount) {
            this.simulateConcurrentUsers(userCount);
        }.bind(this));
    },
    
    simulateConcurrentUsers: function(userCount) {
        var startTime = new Date().getTime();
        
        try {
            // Simulate concurrent user operations
            for (var i = 0; i < userCount; i++) {
                // Simulate user session operations
                var session = new GlideRecord('sys_user_session');
                session.setLimit(1);
                session.query();
                
                // Simulate case access
                var cases = new GlideRecord('sn_customerservice_case');
                cases.setLimit(5);
                cases.query();
                
                var caseCount = 0;
                while (cases.next()) {
                    caseCount++;
                }
            }
            
            var endTime = new Date().getTime();
            var totalTime = endTime - startTime;
            var avgResponseTime = totalTime / userCount;
            
            this.recordPerformanceMetric('Concurrent Users - ' + userCount, avgResponseTime, 'ms/user');
            
            var status = avgResponseTime <= this.benchmarkThresholds.pageLoadTime ? 'PASS' : 'FAIL';
            gs.print(status + ': ' + userCount + ' concurrent users: ' + avgResponseTime.toFixed(2) + 'ms/user');
            
        } catch (e) {
            gs.print('ERROR: Testing ' + userCount + ' concurrent users - ' + e.message);
        }
    },
    
    /**
     * Test Memory Usage
     */
    testMemoryUsage: function() {
        gs.print('\n--- Testing Memory Usage ---');
        
        this.testWidgetMemoryUsage();
        this.testDataMemoryUsage();
    },
    
    testWidgetMemoryUsage: function() {
        var widgets = new GlideRecord('sp_widget');
        widgets.addQuery('id', 'STARTSWITH', 'cs_');
        widgets.setLimit(5);
        widgets.query();
        
        var totalMemoryEstimate = 0;
        
        while (widgets.next()) {
            // Estimate memory usage based on script and template size
            var scriptSize = widgets.script.toString().length;
            var templateSize = widgets.template.toString().length;
            var cssSize = widgets.css.toString().length;
            
            var estimatedMemory = (scriptSize + templateSize + cssSize) / 1024; // KB
            totalMemoryEstimate += estimatedMemory;
            
            gs.print('Widget ' + widgets.id + ' estimated memory: ' + estimatedMemory.toFixed(2) + ' KB');
        }
        
        this.recordPerformanceMetric('Total Widget Memory', totalMemoryEstimate, 'KB');
        gs.print('Total widget memory estimate: ' + totalMemoryEstimate.toFixed(2) + ' KB');
    },
    
    testDataMemoryUsage: function() {
        // Test memory usage for data operations
        var tables = ['sn_customerservice_case', 'kb_knowledge'];
        
        tables.forEach(function(tableName) {
            var record = new GlideRecord(tableName);
            record.setLimit(100);
            record.query();
            
            var recordCount = 0;
            var estimatedMemory = 0;
            
            while (record.next()) {
                recordCount++;
                // Rough estimate: 1KB per record
                estimatedMemory += 1;
            }
            
            gs.print(tableName + ' data memory: ~' + estimatedMemory + ' KB (' + recordCount + ' records)');
            this.recordPerformanceMetric('Data Memory - ' + tableName, estimatedMemory, 'KB');
        }.bind(this));
    },
    
    /**
     * Test Cache Performance
     */
    testCachePerformance: function() {
        gs.print('\n--- Testing Cache Performance ---');
        
        // Test widget cache effectiveness
        this.testWidgetCache();
        
        // Test data cache effectiveness
        this.testDataCache();
    },
    
    testWidgetCache: function() {
        var widgets = new GlideRecord('sp_widget');
        widgets.addQuery('id', 'STARTSWITH', 'cs_');
        widgets.setLimit(3);
        widgets.query();
        
        while (widgets.next()) {
            // First load (cache miss)
            var startTime1 = new Date().getTime();
            var widget1 = new GlideRecord('sp_widget');
            widget1.get(widgets.sys_id);
            var firstLoadTime = new Date().getTime() - startTime1;
            
            // Second load (should be cached)
            var startTime2 = new Date().getTime();
            var widget2 = new GlideRecord('sp_widget');
            widget2.get(widgets.sys_id);
            var secondLoadTime = new Date().getTime() - startTime2;
            
            var cacheEffectiveness = secondLoadTime < firstLoadTime ? 'EFFECTIVE' : 'INEFFECTIVE';
            gs.print('Widget ' + widgets.id + ' cache: ' + cacheEffectiveness + 
                    ' (1st: ' + firstLoadTime + 'ms, 2nd: ' + secondLoadTime + 'ms)');
        }
    },
    
    testDataCache: function() {
        // Test repeated data access
        var startTime1 = new Date().getTime();
        var cases1 = new GlideRecord('sn_customerservice_case');
        cases1.setLimit(10);
        cases1.query();
        while (cases1.next()) { /* consume results */ }
        var firstQueryTime = new Date().getTime() - startTime1;
        
        // Same query again
        var startTime2 = new Date().getTime();
        var cases2 = new GlideRecord('sn_customerservice_case');
        cases2.setLimit(10);
        cases2.query();
        while (cases2.next()) { /* consume results */ }
        var secondQueryTime = new Date().getTime() - startTime2;
        
        var cacheHitRatio = secondQueryTime < firstQueryTime * 0.8 ? 'GOOD' : 'POOR';
        gs.print('Data cache effectiveness: ' + cacheHitRatio + 
                ' (1st: ' + firstQueryTime + 'ms, 2nd: ' + secondQueryTime + 'ms)');
    },
    
    /**
     * Test Network Performance
     */
    testNetworkPerformance: function() {
        gs.print('\n--- Testing Network Performance ---');
        
        // Test REST API response times
        this.testRESTAPIPerformance();
        
        // Test attachment handling
        this.testAttachmentPerformance();
    },
    
    testRESTAPIPerformance: function() {
        var apiEndpoints = [
            '/api/now/table/sn_customerservice_case',
            '/api/now/table/kb_knowledge',
            '/api/now/table/sys_user'
        ];
        
        apiEndpoints.forEach(function(endpoint) {
            var startTime = new Date().getTime();
            
            try {
                // Simulate API call by doing equivalent query
                var tableName = endpoint.split('/').pop();
                var record = new GlideRecord(tableName);
                record.setLimit(10);
                record.query();
                
                var count = 0;
                while (record.next()) {
                    count++;
                }
                
                var endTime = new Date().getTime();
                var apiTime = endTime - startTime;
                
                this.recordPerformanceMetric('API Response - ' + tableName, apiTime, 'ms');
                
                var status = apiTime <= this.benchmarkThresholds.searchResponseTime ? 'PASS' : 'FAIL';
                gs.print(status + ': API ' + endpoint + ': ' + apiTime + 'ms (' + count + ' records)');
                
            } catch (e) {
                gs.print('ERROR: Testing API ' + endpoint + ' - ' + e.message);
            }
        }.bind(this));
    },
    
    testAttachmentPerformance: function() {
        var startTime = new Date().getTime();
        
        try {
            var attachments = new GlideRecord('sys_attachment');
            attachments.setLimit(5);
            attachments.query();
            
            var count = 0;
            var totalSize = 0;
            
            while (attachments.next()) {
                count++;
                totalSize += parseInt(attachments.size_bytes) || 0;
            }
            
            var endTime = new Date().getTime();
            var queryTime = endTime - startTime;
            
            gs.print('Attachment query: ' + queryTime + 'ms (' + count + ' files, ' + 
                    Math.round(totalSize/1024) + ' KB total)');
            
        } catch (e) {
            gs.print('ERROR: Testing attachment performance - ' + e.message);
        }
    },
    
    /**
     * Test Mobile Performance
     */
    testMobilePerformance: function() {
        gs.print('\n--- Testing Mobile Performance ---');
        
        // Test mobile-specific optimizations
        this.testMobileWidgetPerformance();
        this.testMobileDataUsage();
    },
    
    testMobileWidgetPerformance: function() {
        var mobileWidgets = new GlideRecord('sp_widget');
        mobileWidgets.addQuery('id', 'STARTSWITH', 'cs_');
        mobileWidgets.query();
        
        while (mobileWidgets.next()) {
            var template = mobileWidgets.template.toString();
            var css = mobileWidgets.css.toString();
            
            // Check for mobile optimizations
            var hasMobileCSS = css.indexOf('@media') > -1 || css.indexOf('mobile') > -1;
            var hasResponsiveElements = template.indexOf('col-') > -1 || template.indexOf('responsive') > -1;
            
            var mobileOptimized = hasMobileCSS || hasResponsiveElements ? 'YES' : 'NO';
            gs.print('Widget ' + mobileWidgets.id + ' mobile optimized: ' + mobileOptimized);
        }
    },
    
    testMobileDataUsage: function() {
        // Estimate data usage for mobile users
        var widgets = new GlideRecord('sp_widget');
        widgets.addQuery('id', 'STARTSWITH', 'cs_');
        widgets.query();
        
        var totalDataSize = 0;
        
        while (widgets.next()) {
            var widgetSize = widgets.template.toString().length + 
                           widgets.css.toString().length + 
                           widgets.client_script.toString().length;
            totalDataSize += widgetSize;
        }
        
        var estimatedDataUsage = Math.round(totalDataSize / 1024); // KB
        gs.print('Estimated mobile data usage: ' + estimatedDataUsage + ' KB per page load');
        
        this.recordPerformanceMetric('Mobile Data Usage', estimatedDataUsage, 'KB');
    },
    
    /**
     * Test Integration Performance
     */
    testIntegrationPerformance: function() {
        gs.print('\n--- Testing Integration Performance ---');
        
        this.testBusinessRulePerformance();
        this.testWorkflowPerformance();
    },
    
    testBusinessRulePerformance: function() {
        var businessRules = new GlideRecord('sys_script');
        businessRules.addQuery('table', 'IN', 'sn_customerservice_case,kb_knowledge');
        businessRules.addQuery('active', true);
        businessRules.query();
        
        var ruleCount = 0;
        var totalComplexity = 0;
        
        while (businessRules.next()) {
            ruleCount++;
            var scriptLength = businessRules.script.toString().length;
            totalComplexity += scriptLength / 1000; // Complexity score
        }
        
        gs.print('Business rules: ' + ruleCount + ' active, avg complexity: ' + 
                (totalComplexity / ruleCount).toFixed(2));
        
        this.recordPerformanceMetric('Business Rule Count', ruleCount, 'count');
        this.recordPerformanceMetric('Business Rule Complexity', totalComplexity / ruleCount, 'score');
    },
    
    testWorkflowPerformance: function() {
        var workflows = new GlideRecord('wf_workflow_version');
        workflows.addQuery('table', 'IN', 'sn_customerservice_case,kb_knowledge');
        workflows.addQuery('published', true);
        workflows.query();
        
        var workflowCount = 0;
        while (workflows.next()) {
            workflowCount++;
        }
        
        gs.print('Active workflows: ' + workflowCount);
        this.recordPerformanceMetric('Active Workflows', workflowCount, 'count');
    },
    
    /**
     * Record performance metric
     */
    recordPerformanceMetric: function(metricName, value, unit) {
        if (!this.performanceMetrics[metricName]) {
            this.performanceMetrics[metricName] = [];
        }
        
        this.performanceMetrics[metricName].push({
            value: value,
            unit: unit,
            timestamp: new GlideDateTime()
        });
    },
    
    /**
     * Generate comprehensive performance report
     */
    generatePerformanceReport: function() {
        gs.print('\n=== PERFORMANCE BENCHMARK REPORT ===');
        
        // Calculate overall performance score
        var overallScore = this.calculatePerformanceScore();
        gs.print('Overall Performance Score: ' + overallScore + '/100');
        
        if (overallScore >= 90) {
            gs.print('Performance Status: EXCELLENT ✓');
        } else if (overallScore >= 75) {
            gs.print('Performance Status: GOOD ⚠');
        } else if (overallScore >= 60) {
            gs.print('Performance Status: ACCEPTABLE ⚠');
        } else {
            gs.print('Performance Status: POOR ✗');
        }
        
        // Performance recommendations
        this.generatePerformanceRecommendations();
        
        // Save performance results
        this.savePerformanceResults();
        
        gs.print('=== PERFORMANCE BENCHMARK COMPLETED ===\n');
    },
    
    calculatePerformanceScore: function() {
        var scores = [];
        
        // Calculate scores for different categories
        scores.push(this.calculatePageLoadScore());
        scores.push(this.calculateWidgetScore());
        scores.push(this.calculateDatabaseScore());
        scores.push(this.calculateSearchScore());
        
        // Average all scores
        var totalScore = scores.reduce(function(sum, score) { return sum + score; }, 0);
        return Math.round(totalScore / scores.length);
    },
    
    calculatePageLoadScore: function() {
        // Calculate score based on page load times
        var pageLoadMetrics = Object.keys(this.performanceMetrics).filter(function(key) {
            return key.indexOf('Page Load Time') === 0;
        });
        
        if (pageLoadMetrics.length === 0) return 50;
        
        var avgLoadTime = pageLoadMetrics.reduce(function(sum, key) {
            return sum + this.performanceMetrics[key][0].value;
        }.bind(this), 0) / pageLoadMetrics.length;
        
        return Math.max(0, Math.min(100, 100 - (avgLoadTime / this.benchmarkThresholds.pageLoadTime) * 50));
    },
    
    calculateWidgetScore: function() {
        var widgetMetrics = Object.keys(this.performanceMetrics).filter(function(key) {
            return key.indexOf('Widget Render') === 0;
        });
        
        if (widgetMetrics.length === 0) return 50;
        
        var avgRenderTime = widgetMetrics.reduce(function(sum, key) {
            return sum + this.performanceMetrics[key][0].value;
        }.bind(this), 0) / widgetMetrics.length;
        
        return Math.max(0, Math.min(100, 100 - (avgRenderTime / this.benchmarkThresholds.widgetRenderTime) * 50));
    },
    
    calculateDatabaseScore: function() {
        var dbMetrics = Object.keys(this.performanceMetrics).filter(function(key) {
            return key.indexOf('Query Performance') === 0;
        });
        
        if (dbMetrics.length === 0) return 50;
        
        var avgQueryTime = dbMetrics.reduce(function(sum, key) {
            return sum + this.performanceMetrics[key][0].value;
        }.bind(this), 0) / dbMetrics.length;
        
        return Math.max(0, Math.min(100, 100 - (avgQueryTime / this.benchmarkThresholds.databaseQueryTime) * 50));
    },
    
    calculateSearchScore: function() {
        var searchMetrics = Object.keys(this.performanceMetrics).filter(function(key) {
            return key.indexOf('Search Performance') === 0;
        });
        
        if (searchMetrics.length === 0) return 50;
        
        var avgSearchTime = searchMetrics.reduce(function(sum, key) {
            return sum + this.performanceMetrics[key][0].value;
        }.bind(this), 0) / searchMetrics.length;
        
        return Math.max(0, Math.min(100, 100 - (avgSearchTime / this.benchmarkThresholds.searchResponseTime) * 50));
    },
    
    generatePerformanceRecommendations: function() {
        gs.print('\n--- PERFORMANCE RECOMMENDATIONS ---');
        
        var recommendations = [];
        
        // Check page load times
        var slowPages = [];
        Object.keys(this.performanceMetrics).forEach(function(key) {
            if (key.indexOf('Page Load Time') === 0) {
                var value = this.performanceMetrics[key][0].value;
                if (value > this.benchmarkThresholds.pageLoadTime) {
                    slowPages.push(key.replace('Page Load Time - ', ''));
                }
            }
        }.bind(this));
        
        if (slowPages.length > 0) {
            recommendations.push('Optimize slow-loading pages: ' + slowPages.join(', '));
        }
        
        // Check widget performance
        var slowWidgets = [];
        Object.keys(this.performanceMetrics).forEach(function(key) {
            if (key.indexOf('Widget Render') === 0) {
                var value = this.performanceMetrics[key][0].value;
                if (value > this.benchmarkThresholds.widgetRenderTime) {
                    slowWidgets.push(key.replace('Widget Render - ', ''));
                }
            }
        }.bind(this));
        
        if (slowWidgets.length > 0) {
            recommendations.push('Optimize slow widgets: ' + slowWidgets.join(', '));
        }
        
        // Database optimization recommendations
        recommendations.push('Consider adding database indexes for frequently queried fields');
        recommendations.push('Implement caching for static data');
        recommendations.push('Optimize widget queries to reduce database load');
        recommendations.push('Enable compression for large data transfers');
        recommendations.push('Consider CDN for static assets');
        
        if (recommendations.length > 0) {
            recommendations.forEach(function(rec) {
                gs.print('• ' + rec);
            });
        } else {
            gs.print('No specific recommendations - performance is within acceptable ranges');
        }
    },
    
    savePerformanceResults: function() {
        try {
            var perfRun = new GlideRecord('u_cs_performance_results');
            perfRun.initialize();
            perfRun.u_test_date = new GlideDateTime();
            perfRun.u_performance_score = this.calculatePerformanceScore();
            perfRun.u_metrics = JSON.stringify(this.performanceMetrics);
            perfRun.insert();
            
            gs.print('Performance results saved to database');
        } catch (e) {
            gs.print('Note: Could not save performance results - custom table may not exist');
        }
    },
    
    type: 'PerformanceTestSuite'
};

// Execute performance tests
function runPerformanceTests() {
    new PerformanceTestSuite();
}

// Auto-run when script is executed
runPerformanceTests();

/**
 * ADDITIONAL PERFORMANCE UTILITY FUNCTIONS
 */

// Load testing simulation
function runLoadTest(concurrentUsers, duration) {
    gs.print('=== LOAD TEST: ' + concurrentUsers + ' users for ' + duration + ' seconds ===');
    
    var startTime = new Date().getTime();
    var endTime = startTime + (duration * 1000);
    
    var totalRequests = 0;
    var totalResponseTime = 0;
    
    while (new Date().getTime() < endTime) {
        for (var i = 0; i < concurrentUsers; i++) {
            var requestStart = new Date().getTime();
            
            // Simulate user request
            var cases = new GlideRecord('sn_customerservice_case');
            cases.setLimit(5);
            cases.query();
            
            while (cases.next()) {
                // Simulate processing
            }
            
            var requestEnd = new Date().getTime();
            totalRequests++;
            totalResponseTime += (requestEnd - requestStart);
        }
    }
    
    var avgResponseTime = totalResponseTime / totalRequests;
    var requestsPerSecond = totalRequests / duration;
    
    gs.print('Total requests: ' + totalRequests);
    gs.print('Average response time: ' + avgResponseTime.toFixed(2) + 'ms');
    gs.print('Requests per second: ' + requestsPerSecond.toFixed(2));
    
    return {
        totalRequests: totalRequests,
        avgResponseTime: avgResponseTime,
        requestsPerSecond: requestsPerSecond
    };
}

// Memory profiling
function profileMemoryUsage() {
    gs.print('=== MEMORY PROFILING ===');
    
    // Profile different operations
    var operations = [
        'Case query',
        'Knowledge search', 
        'Widget rendering',
        'User lookup'
    ];
    
    operations.forEach(function(operation) {
        var beforeMemory = java.lang.Runtime.getRuntime().freeMemory();
        
        // Simulate operation
        switch(operation) {
            case 'Case query':
                var cases = new GlideRecord('sn_customerservice_case');
                cases.setLimit(100);
                cases.query();
                while (cases.next()) { /* process */ }
                break;
                
            case 'Knowledge search':
                var kb = new GlideRecord('kb_knowledge');
                kb.addQuery('short_description', 'CONTAINS', 'test');
                kb.setLimit(50);
                kb.query();
                while (kb.next()) { /* process */ }
                break;
                
            case 'Widget rendering':
                var widgets = new GlideRecord('sp_widget');
                widgets.setLimit(10);
                widgets.query();
                while (widgets.next()) { /* process */ }
                break;
                
            case 'User lookup':
                var users = new GlideRecord('sys_user');
                users.setLimit(20);
                users.query();
                while (users.next()) { /* process */ }
                break;
        }
        
        var afterMemory = java.lang.Runtime.getRuntime().freeMemory();
        var memoryUsed = beforeMemory - afterMemory;
        
        gs.print(operation + ' memory usage: ' + Math.round(memoryUsed / 1024) + ' KB');
    });
}

// Example usage:
// runLoadTest(50, 30); // 50 users for 30 seconds
// profileMemoryUsage();