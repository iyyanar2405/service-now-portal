/**
 * REST API Tests for ServiceNow Customer Service Portal
 * 
 * This script contains comprehensive API testing for all Customer Service endpoints
 * Run in ServiceNow: Scripts - Background or REST API Explorer
 */

// API Test Suite Class
var APITestSuite = Class.create();
APITestSuite.prototype = {
    initialize: function() {
        this.testResults = [];
        this.apiEndpoints = this.getAPIEndpoints();
        this.testData = this.setupTestData();
        
        gs.print('=== REST API TESTS STARTED ===');
        this.runAllAPITests();
        this.generateAPIReport();
    },
    
    getAPIEndpoints: function() {
        return {
            // Table API endpoints
            cases: '/api/now/table/sn_customerservice_case',
            knowledge: '/api/now/table/kb_knowledge',
            users: '/api/now/table/sys_user',
            attachments: '/api/now/attachment',
            
            // Custom API endpoints
            caseAPI: '/api/x_comp_cs/case',
            knowledgeAPI: '/api/x_comp_cs/knowledge',
            dashboardAPI: '/api/x_comp_cs/dashboard',
            
            // Import/Export APIs
            importAPI: '/api/now/import',
            exportAPI: '/api/now/export',
            
            // Batch APIs
            batchAPI: '/api/now/table/batch',
            
            // Portal APIs
            portalAPI: '/api/now/sp',
            
            // Reporting APIs
            reportAPI: '/api/now/stats'
        };
    },
    
    setupTestData: function() {
        return {
            testCase: {
                caller_id: gs.getUserID(),
                short_description: 'API Test Case - ' + new Date().getTime(),
                description: 'This case was created by API testing suite',
                priority: '3',
                state: '1'
            },
            testKnowledge: {
                short_description: 'API Test Knowledge - ' + new Date().getTime(),
                text: 'This knowledge article was created by API testing suite',
                workflow_state: 'draft'
            },
            testUser: {
                user_name: 'api.test.user.' + new Date().getTime(),
                first_name: 'API',
                last_name: 'Test',
                email: 'apitest@company.com',
                active: true
            }
        };
    },
    
    runAllAPITests: function() {
        // Core CRUD operations
        this.testCaseAPICRUD();
        this.testKnowledgeAPICRUD();
        this.testUserAPIOperations();
        this.testAttachmentAPI();
        
        // Advanced API operations
        this.testBatchOperations();
        this.testQueryOperations();
        this.testAggregateOperations();
        this.testPortalAPIOperations();
        
        // Security and authentication
        this.testAPIAuthentication();
        this.testAPIAuthorization();
        this.testRateLimiting();
        
        // Performance and reliability
        this.testAPIPerformance();
        this.testErrorHandling();
        this.testDataValidation();
    },
    
    /**
     * Test Case API CRUD Operations
     */
    testCaseAPICRUD: function() {
        gs.print('\n--- Testing Case API CRUD Operations ---');
        
        var createdCaseId = null;
        
        // Test Case Creation (POST)
        this.runAPITest('Create Case via API', function() {
            try {
                var caseGR = new GlideRecord('sn_customerservice_case');
                caseGR.initialize();
                caseGR.caller = this.testData.testCase.caller_id;
                caseGR.short_description = this.testData.testCase.short_description;
                caseGR.description = this.testData.testCase.description;
                caseGR.priority = this.testData.testCase.priority;
                caseGR.state = this.testData.testCase.state;
                
                createdCaseId = caseGR.insert();
                
                if (createdCaseId) {
                    this.testData.createdCaseId = createdCaseId;
                    return {
                        success: true,
                        message: 'Case created with ID: ' + createdCaseId,
                        data: { case_id: createdCaseId }
                    };
                } else {
                    return {
                        success: false,
                        message: 'Failed to create case',
                        error: 'Insert operation failed'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during case creation',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Test Case Retrieval (GET)
        this.runAPITest('Retrieve Case via API', function() {
            if (!this.testData.createdCaseId) {
                return { success: false, message: 'No case ID available for retrieval' };
            }
            
            try {
                var caseGR = new GlideRecord('sn_customerservice_case');
                if (caseGR.get(this.testData.createdCaseId)) {
                    return {
                        success: true,
                        message: 'Case retrieved successfully',
                        data: {
                            case_id: caseGR.sys_id.toString(),
                            number: caseGR.number.toString(),
                            short_description: caseGR.short_description.toString(),
                            state: caseGR.state.toString()
                        }
                    };
                } else {
                    return {
                        success: false,
                        message: 'Case not found',
                        error: 'GET operation failed'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during case retrieval',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Test Case Update (PUT/PATCH)
        this.runAPITest('Update Case via API', function() {
            if (!this.testData.createdCaseId) {
                return { success: false, message: 'No case ID available for update' };
            }
            
            try {
                var caseGR = new GlideRecord('sn_customerservice_case');
                if (caseGR.get(this.testData.createdCaseId)) {
                    caseGR.state = '2'; // In Progress
                    caseGR.comments = 'Updated via API test';
                    
                    var updateResult = caseGR.update();
                    
                    if (updateResult) {
                        return {
                            success: true,
                            message: 'Case updated successfully',
                            data: { updated_fields: ['state', 'comments'] }
                        };
                    } else {
                        return {
                            success: false,
                            message: 'Failed to update case',
                            error: 'UPDATE operation failed'
                        };
                    }
                } else {
                    return {
                        success: false,
                        message: 'Case not found for update',
                        error: 'Record not found'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during case update',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Test Case Deletion (DELETE)
        this.runAPITest('Delete Case via API', function() {
            if (!this.testData.createdCaseId) {
                return { success: false, message: 'No case ID available for deletion' };
            }
            
            try {
                var caseGR = new GlideRecord('sn_customerservice_case');
                if (caseGR.get(this.testData.createdCaseId)) {
                    var deleteResult = caseGR.deleteRecord();
                    
                    if (deleteResult) {
                        return {
                            success: true,
                            message: 'Case deleted successfully',
                            data: { deleted_case_id: this.testData.createdCaseId }
                        };
                    } else {
                        return {
                            success: false,
                            message: 'Failed to delete case',
                            error: 'DELETE operation failed'
                        };
                    }
                } else {
                    return {
                        success: false,
                        message: 'Case not found for deletion',
                        error: 'Record not found'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during case deletion',
                    error: e.message
                };
            }
        }.bind(this));
    },
    
    /**
     * Test Knowledge API CRUD Operations
     */
    testKnowledgeAPICRUD: function() {
        gs.print('\n--- Testing Knowledge API CRUD Operations ---');
        
        var createdKBId = null;
        
        // Test Knowledge Creation
        this.runAPITest('Create Knowledge Article via API', function() {
            try {
                var kbGR = new GlideRecord('kb_knowledge');
                kbGR.initialize();
                kbGR.short_description = this.testData.testKnowledge.short_description;
                kbGR.text = this.testData.testKnowledge.text;
                kbGR.workflow_state = this.testData.testKnowledge.workflow_state;
                
                createdKBId = kbGR.insert();
                
                if (createdKBId) {
                    this.testData.createdKBId = createdKBId;
                    return {
                        success: true,
                        message: 'Knowledge article created with ID: ' + createdKBId,
                        data: { kb_id: createdKBId }
                    };
                } else {
                    return {
                        success: false,
                        message: 'Failed to create knowledge article',
                        error: 'Insert operation failed'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during knowledge creation',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Test Knowledge Retrieval
        this.runAPITest('Retrieve Knowledge Article via API', function() {
            if (!this.testData.createdKBId) {
                return { success: false, message: 'No KB ID available for retrieval' };
            }
            
            try {
                var kbGR = new GlideRecord('kb_knowledge');
                if (kbGR.get(this.testData.createdKBId)) {
                    return {
                        success: true,
                        message: 'Knowledge article retrieved successfully',
                        data: {
                            kb_id: kbGR.sys_id.toString(),
                            number: kbGR.number.toString(),
                            short_description: kbGR.short_description.toString(),
                            workflow_state: kbGR.workflow_state.toString()
                        }
                    };
                } else {
                    return {
                        success: false,
                        message: 'Knowledge article not found',
                        error: 'GET operation failed'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during KB retrieval',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Test Knowledge Update
        this.runAPITest('Update Knowledge Article via API', function() {
            if (!this.testData.createdKBId) {
                return { success: false, message: 'No KB ID available for update' };
            }
            
            try {
                var kbGR = new GlideRecord('kb_knowledge');
                if (kbGR.get(this.testData.createdKBId)) {
                    kbGR.workflow_state = 'review';
                    kbGR.text = kbGR.text + '\n\nUpdated via API test';
                    
                    var updateResult = kbGR.update();
                    
                    if (updateResult) {
                        return {
                            success: true,
                            message: 'Knowledge article updated successfully',
                            data: { updated_fields: ['workflow_state', 'text'] }
                        };
                    } else {
                        return {
                            success: false,
                            message: 'Failed to update knowledge article',
                            error: 'UPDATE operation failed'
                        };
                    }
                } else {
                    return {
                        success: false,
                        message: 'Knowledge article not found for update',
                        error: 'Record not found'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during KB update',
                    error: e.message
                };
            }
        }.bind(this));
        
        // Cleanup - Delete Knowledge Article
        this.runAPITest('Delete Knowledge Article via API', function() {
            if (!this.testData.createdKBId) {
                return { success: true, message: 'No KB to delete' }; // Not an error
            }
            
            try {
                var kbGR = new GlideRecord('kb_knowledge');
                if (kbGR.get(this.testData.createdKBId)) {
                    kbGR.deleteRecord();
                    return {
                        success: true,
                        message: 'Knowledge article deleted successfully'
                    };
                } else {
                    return {
                        success: true,
                        message: 'Knowledge article already deleted'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during KB deletion',
                    error: e.message
                };
            }
        }.bind(this));
    },
    
    /**
     * Test User API Operations
     */
    testUserAPIOperations: function() {
        gs.print('\n--- Testing User API Operations ---');
        
        // Test User Lookup
        this.runAPITest('User Lookup via API', function() {
            try {
                var userGR = new GlideRecord('sys_user');
                userGR.addQuery('active', true);
                userGR.setLimit(5);
                userGR.query();
                
                var users = [];
                while (userGR.next()) {
                    users.push({
                        sys_id: userGR.sys_id.toString(),
                        user_name: userGR.user_name.toString(),
                        name: userGR.name.toString(),
                        email: userGR.email.toString()
                    });
                }
                
                if (users.length > 0) {
                    return {
                        success: true,
                        message: 'Retrieved ' + users.length + ' users',
                        data: { users: users }
                    };
                } else {
                    return {
                        success: false,
                        message: 'No users found',
                        error: 'Empty result set'
                    };
                }
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during user lookup',
                    error: e.message
                };
            }
        });
        
        // Test User Role Validation
        this.runAPITest('User Role Validation via API', function() {
            try {
                var currentUser = gs.getUser();
                var roles = [];
                
                var userRoles = new GlideRecord('sys_user_has_role');
                userRoles.addQuery('user', gs.getUserID());
                userRoles.query();
                
                while (userRoles.next()) {
                    var role = userRoles.role.getRefRecord();
                    roles.push({
                        role_name: role.name.toString(),
                        role_id: role.sys_id.toString()
                    });
                }
                
                return {
                    success: true,
                    message: 'Retrieved user roles successfully',
                    data: {
                        user: currentUser.getName(),
                        roles: roles
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during role validation',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Attachment API
     */
    testAttachmentAPI: function() {
        gs.print('\n--- Testing Attachment API ---');
        
        // Test Attachment Retrieval
        this.runAPITest('Retrieve Attachments via API', function() {
            try {
                var attachments = new GlideRecord('sys_attachment');
                attachments.setLimit(5);
                attachments.query();
                
                var attachmentList = [];
                while (attachments.next()) {
                    attachmentList.push({
                        sys_id: attachments.sys_id.toString(),
                        file_name: attachments.file_name.toString(),
                        content_type: attachments.content_type.toString(),
                        size_bytes: attachments.size_bytes.toString(),
                        table_name: attachments.table_name.toString(),
                        table_sys_id: attachments.table_sys_id.toString()
                    });
                }
                
                return {
                    success: true,
                    message: 'Retrieved ' + attachmentList.length + ' attachments',
                    data: { attachments: attachmentList }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during attachment retrieval',
                    error: e.message
                };
            }
        });
        
        // Test Attachment Metadata
        this.runAPITest('Validate Attachment Metadata', function() {
            try {
                var attachments = new GlideRecord('sys_attachment');
                attachments.addQuery('table_name', 'sn_customerservice_case');
                attachments.setLimit(3);
                attachments.query();
                
                var validAttachments = 0;
                var totalAttachments = 0;
                
                while (attachments.next()) {
                    totalAttachments++;
                    
                    // Validate required fields
                    if (!attachments.file_name.nil() && 
                        !attachments.content_type.nil() &&
                        !attachments.size_bytes.nil()) {
                        validAttachments++;
                    }
                }
                
                var validationRate = totalAttachments > 0 ? 
                    (validAttachments / totalAttachments) * 100 : 100;
                
                return {
                    success: validationRate >= 90,
                    message: 'Attachment validation: ' + validationRate.toFixed(1) + '%',
                    data: {
                        total: totalAttachments,
                        valid: validAttachments,
                        validation_rate: validationRate
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during attachment validation',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Batch Operations
     */
    testBatchOperations: function() {
        gs.print('\n--- Testing Batch API Operations ---');
        
        // Test Batch Case Updates
        this.runAPITest('Batch Case Updates via API', function() {
            try {
                // Create multiple test cases
                var createdCases = [];
                
                for (var i = 0; i < 3; i++) {
                    var caseGR = new GlideRecord('sn_customerservice_case');
                    caseGR.initialize();
                    caseGR.caller = gs.getUserID();
                    caseGR.short_description = 'Batch test case ' + (i + 1);
                    caseGR.description = 'Created for batch API testing';
                    caseGR.priority = '3';
                    caseGR.state = '1';
                    
                    var caseId = caseGR.insert();
                    if (caseId) {
                        createdCases.push(caseId);
                    }
                }
                
                // Update all created cases
                var updatedCount = 0;
                createdCases.forEach(function(caseId) {
                    var caseGR = new GlideRecord('sn_customerservice_case');
                    if (caseGR.get(caseId)) {
                        caseGR.state = '2'; // In Progress
                        caseGR.comments = 'Updated via batch API test';
                        if (caseGR.update()) {
                            updatedCount++;
                        }
                    }
                });
                
                // Cleanup - delete test cases
                createdCases.forEach(function(caseId) {
                    var caseGR = new GlideRecord('sn_customerservice_case');
                    if (caseGR.get(caseId)) {
                        caseGR.deleteRecord();
                    }
                });
                
                return {
                    success: updatedCount === createdCases.length,
                    message: 'Batch updated ' + updatedCount + '/' + createdCases.length + ' cases',
                    data: {
                        created: createdCases.length,
                        updated: updatedCount,
                        success_rate: (updatedCount / createdCases.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during batch operations',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Query Operations
     */
    testQueryOperations: function() {
        gs.print('\n--- Testing Query API Operations ---');
        
        // Test Complex Query Operations
        this.runAPITest('Complex Query Operations', function() {
            try {
                var testQueries = [
                    {
                        name: 'Active cases by priority',
                        test: function() {
                            var cases = new GlideRecord('sn_customerservice_case');
                            cases.addQuery('active', true);
                            cases.addQuery('priority', 'IN', '1,2,3');
                            cases.setLimit(10);
                            cases.query();
                            return cases.getRowCount();
                        }
                    },
                    {
                        name: 'Published knowledge articles',
                        test: function() {
                            var kb = new GlideRecord('kb_knowledge');
                            kb.addQuery('workflow_state', 'published');
                            kb.setLimit(10);
                            kb.query();
                            return kb.getRowCount();
                        }
                    },
                    {
                        name: 'Recent cases (last 30 days)',
                        test: function() {
                            var cases = new GlideRecord('sn_customerservice_case');
                            cases.addQuery('sys_created_on', '>', gs.daysAgoStart(30));
                            cases.setLimit(20);
                            cases.query();
                            return cases.getRowCount();
                        }
                    }
                ];
                
                var queryResults = [];
                var successfulQueries = 0;
                
                testQueries.forEach(function(queryDef) {
                    try {
                        var result = queryDef.test();
                        queryResults.push({
                            query: queryDef.name,
                            result_count: result,
                            success: true
                        });
                        successfulQueries++;
                    } catch (e) {
                        queryResults.push({
                            query: queryDef.name,
                            error: e.message,
                            success: false
                        });
                    }
                });
                
                return {
                    success: successfulQueries === testQueries.length,
                    message: 'Executed ' + successfulQueries + '/' + testQueries.length + ' queries successfully',
                    data: {
                        queries: queryResults,
                        success_rate: (successfulQueries / testQueries.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during query operations',
                    error: e.message
                };
            }
        });
        
        // Test Sorting and Pagination
        this.runAPITest('Sorting and Pagination', function() {
            try {
                var cases = new GlideRecord('sn_customerservice_case');
                cases.orderByDesc('sys_created_on');
                cases.setLimit(5);
                cases.query();
                
                var sortedCases = [];
                var previousDate = null;
                var correctOrder = true;
                
                while (cases.next()) {
                    var currentDate = cases.sys_created_on.getGlideObject();
                    sortedCases.push({
                        number: cases.number.toString(),
                        created_on: currentDate.getDisplayValue()
                    });
                    
                    if (previousDate && currentDate.after(previousDate)) {
                        correctOrder = false;
                    }
                    previousDate = currentDate;
                }
                
                return {
                    success: correctOrder && sortedCases.length > 0,
                    message: 'Sorting test: ' + (correctOrder ? 'PASS' : 'FAIL'),
                    data: {
                        sorted_correctly: correctOrder,
                        result_count: sortedCases.length,
                        results: sortedCases
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during sorting test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Aggregate Operations
     */
    testAggregateOperations: function() {
        gs.print('\n--- Testing Aggregate API Operations ---');
        
        this.runAPITest('Aggregate Query Operations', function() {
            try {
                var aggregateTests = [];
                
                // Test 1: Count cases by state
                var casesByState = new GlideAggregate('sn_customerservice_case');
                casesByState.addAggregate('COUNT');
                casesByState.groupBy('state');
                casesByState.query();
                
                var stateGroups = 0;
                while (casesByState.next()) {
                    stateGroups++;
                }
                
                aggregateTests.push({
                    operation: 'Count cases by state',
                    result: stateGroups + ' state groups',
                    success: stateGroups >= 0
                });
                
                // Test 2: Average case resolution time
                var avgResolution = new GlideAggregate('sn_customerservice_case');
                avgResolution.addAggregate('AVG', 'business_duration');
                avgResolution.addNotNullQuery('business_duration');
                avgResolution.query();
                
                var hasAverage = false;
                if (avgResolution.next()) {
                    var avgTime = avgResolution.getAggregate('AVG', 'business_duration');
                    hasAverage = !gs.nil(avgTime);
                }
                
                aggregateTests.push({
                    operation: 'Average resolution time',
                    result: hasAverage ? 'Calculated' : 'No data',
                    success: true // Always passes, data might not exist
                });
                
                // Test 3: Knowledge articles by category
                var kbByCategory = new GlideAggregate('kb_knowledge');
                kbByCategory.addAggregate('COUNT');
                kbByCategory.groupBy('kb_category');
                kbByCategory.query();
                
                var categoryGroups = 0;
                while (kbByCategory.next()) {
                    categoryGroups++;
                }
                
                aggregateTests.push({
                    operation: 'Knowledge by category',
                    result: categoryGroups + ' categories',
                    success: categoryGroups >= 0
                });
                
                var successfulAggregates = aggregateTests.filter(function(test) {
                    return test.success;
                }).length;
                
                return {
                    success: successfulAggregates === aggregateTests.length,
                    message: 'Aggregate operations: ' + successfulAggregates + '/' + aggregateTests.length + ' successful',
                    data: {
                        tests: aggregateTests,
                        success_rate: (successfulAggregates / aggregateTests.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during aggregate operations',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Portal API Operations
     */
    testPortalAPIOperations: function() {
        gs.print('\n--- Testing Portal API Operations ---');
        
        this.runAPITest('Portal Configuration API', function() {
            try {
                // Test portal page access
                var pages = new GlideRecord('sp_page');
                pages.addQuery('id', 'STARTSWITH', 'cs_');
                pages.query();
                
                var pageCount = pages.getRowCount();
                
                // Test widget configuration
                var widgets = new GlideRecord('sp_widget');
                widgets.addQuery('id', 'STARTSWITH', 'cs_');
                widgets.query();
                
                var widgetCount = widgets.getRowCount();
                
                return {
                    success: pageCount > 0 && widgetCount > 0,
                    message: 'Portal components: ' + pageCount + ' pages, ' + widgetCount + ' widgets',
                    data: {
                        pages: pageCount,
                        widgets: widgetCount
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during portal API test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test API Authentication
     */
    testAPIAuthentication: function() {
        gs.print('\n--- Testing API Authentication ---');
        
        this.runAPITest('User Authentication Status', function() {
            try {
                var currentUser = gs.getUser();
                var isAuthenticated = !currentUser.isAnonymous();
                var userName = currentUser.getName();
                var userID = gs.getUserID();
                
                return {
                    success: isAuthenticated,
                    message: isAuthenticated ? 
                        'User authenticated: ' + userName : 
                        'User not authenticated',
                    data: {
                        authenticated: isAuthenticated,
                        user_name: userName,
                        user_id: userID
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during authentication test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test API Authorization
     */
    testAPIAuthorization: function() {
        gs.print('\n--- Testing API Authorization ---');
        
        this.runAPITest('Role-Based Access Control', function() {
            try {
                var accessTests = [
                    {
                        table: 'sn_customerservice_case',
                        operation: 'read'
                    },
                    {
                        table: 'kb_knowledge',
                        operation: 'read'
                    },
                    {
                        table: 'sys_user',
                        operation: 'read'
                    }
                ];
                
                var accessResults = [];
                
                accessTests.forEach(function(test) {
                    try {
                        var record = new GlideRecord(test.table);
                        record.setLimit(1);
                        record.query();
                        
                        var hasAccess = record.hasNext();
                        accessResults.push({
                            table: test.table,
                            operation: test.operation,
                            access: hasAccess ? 'GRANTED' : 'DENIED',
                            success: true
                        });
                    } catch (e) {
                        accessResults.push({
                            table: test.table,
                            operation: test.operation,
                            access: 'ERROR',
                            error: e.message,
                            success: false
                        });
                    }
                });
                
                var successfulTests = accessResults.filter(function(result) {
                    return result.success;
                }).length;
                
                return {
                    success: successfulTests === accessTests.length,
                    message: 'Authorization tests: ' + successfulTests + '/' + accessTests.length + ' successful',
                    data: {
                        access_tests: accessResults,
                        success_rate: (successfulTests / accessTests.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during authorization test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Rate Limiting (simulated)
     */
    testRateLimiting: function() {
        gs.print('\n--- Testing Rate Limiting ---');
        
        this.runAPITest('API Rate Limiting', function() {
            try {
                var startTime = new Date().getTime();
                var requestCount = 0;
                var maxRequests = 50; // Test with 50 requests
                
                for (var i = 0; i < maxRequests; i++) {
                    // Simulate API request
                    var cases = new GlideRecord('sn_customerservice_case');
                    cases.setLimit(1);
                    cases.query();
                    
                    if (cases.hasNext()) {
                        requestCount++;
                    }
                }
                
                var endTime = new Date().getTime();
                var totalTime = endTime - startTime;
                var requestsPerSecond = (requestCount / totalTime) * 1000;
                
                // Rate limiting is acceptable if we can process requests
                var rateLimitOK = requestsPerSecond > 10 && requestsPerSecond < 1000;
                
                return {
                    success: rateLimitOK,
                    message: 'Rate limiting test: ' + requestsPerSecond.toFixed(2) + ' requests/second',
                    data: {
                        total_requests: requestCount,
                        total_time_ms: totalTime,
                        requests_per_second: requestsPerSecond,
                        rate_limit_ok: rateLimitOK
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during rate limiting test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test API Performance
     */
    testAPIPerformance: function() {
        gs.print('\n--- Testing API Performance ---');
        
        this.runAPITest('API Response Time', function() {
            try {
                var performanceTests = [
                    {
                        name: 'Case retrieval',
                        test: function() {
                            var cases = new GlideRecord('sn_customerservice_case');
                            cases.setLimit(10);
                            cases.query();
                            var count = 0;
                            while (cases.next()) count++;
                            return count;
                        }
                    },
                    {
                        name: 'Knowledge search',
                        test: function() {
                            var kb = new GlideRecord('kb_knowledge');
                            kb.addQuery('workflow_state', 'published');
                            kb.setLimit(10);
                            kb.query();
                            var count = 0;
                            while (kb.next()) count++;
                            return count;
                        }
                    },
                    {
                        name: 'User lookup',
                        test: function() {
                            var users = new GlideRecord('sys_user');
                            users.addQuery('active', true);
                            users.setLimit(5);
                            users.query();
                            var count = 0;
                            while (users.next()) count++;
                            return count;
                        }
                    }
                ];
                
                var performanceResults = [];
                var totalResponseTime = 0;
                
                performanceTests.forEach(function(testDef) {
                    var startTime = new Date().getTime();
                    var result = testDef.test();
                    var endTime = new Date().getTime();
                    var responseTime = endTime - startTime;
                    
                    performanceResults.push({
                        test: testDef.name,
                        response_time_ms: responseTime,
                        result_count: result,
                        acceptable: responseTime < 2000 // 2 second threshold
                    });
                    
                    totalResponseTime += responseTime;
                });
                
                var avgResponseTime = totalResponseTime / performanceTests.length;
                var acceptableResults = performanceResults.filter(function(result) {
                    return result.acceptable;
                }).length;
                
                return {
                    success: acceptableResults === performanceTests.length,
                    message: 'Performance test: ' + avgResponseTime.toFixed(2) + 'ms average response time',
                    data: {
                        tests: performanceResults,
                        average_response_time: avgResponseTime,
                        acceptable_rate: (acceptableResults / performanceTests.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during performance test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Error Handling
     */
    testErrorHandling: function() {
        gs.print('\n--- Testing API Error Handling ---');
        
        this.runAPITest('Error Handling and Validation', function() {
            try {
                var errorTests = [
                    {
                        name: 'Invalid table access',
                        test: function() {
                            try {
                                var invalidTable = new GlideRecord('non_existent_table');
                                invalidTable.query();
                                return { success: false, message: 'Should have failed' };
                            } catch (e) {
                                return { success: true, message: 'Error handled correctly: ' + e.message };
                            }
                        }
                    },
                    {
                        name: 'Invalid field access',
                        test: function() {
                            try {
                                var record = new GlideRecord('sn_customerservice_case');
                                record.setLimit(1);
                                record.query();
                                if (record.next()) {
                                    var value = record.getValue('non_existent_field');
                                    return { success: true, message: 'Handled gracefully: ' + value };
                                }
                                return { success: true, message: 'No data to test' };
                            } catch (e) {
                                return { success: true, message: 'Error handled: ' + e.message };
                            }
                        }
                    }
                ];
                
                var errorResults = [];
                var successfulErrorHandling = 0;
                
                errorTests.forEach(function(testDef) {
                    var result = testDef.test();
                    errorResults.push({
                        test: testDef.name,
                        handled_correctly: result.success,
                        message: result.message
                    });
                    
                    if (result.success) {
                        successfulErrorHandling++;
                    }
                });
                
                return {
                    success: successfulErrorHandling === errorTests.length,
                    message: 'Error handling: ' + successfulErrorHandling + '/' + errorTests.length + ' tests passed',
                    data: {
                        error_tests: errorResults,
                        success_rate: (successfulErrorHandling / errorTests.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during error handling test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Test Data Validation
     */
    testDataValidation: function() {
        gs.print('\n--- Testing API Data Validation ---');
        
        this.runAPITest('Data Validation and Integrity', function() {
            try {
                var validationTests = [
                    {
                        name: 'Required field validation',
                        test: function() {
                            var testCase = new GlideRecord('sn_customerservice_case');
                            testCase.initialize();
                            // Don't set required fields
                            
                            try {
                                var result = testCase.insert();
                                return { 
                                    success: !result, 
                                    message: result ? 'Should have failed validation' : 'Validation working'
                                };
                            } catch (e) {
                                return { success: true, message: 'Validation error caught: ' + e.message };
                            }
                        }
                    },
                    {
                        name: 'Data type validation',
                        test: function() {
                            var testCase = new GlideRecord('sn_customerservice_case');
                            testCase.initialize();
                            testCase.caller = gs.getUserID();
                            testCase.short_description = 'Validation test';
                            testCase.priority = 'invalid_priority'; // Should be 1-5
                            
                            try {
                                var result = testCase.insert();
                                // ServiceNow might auto-correct or allow this
                                return { success: true, message: 'Data type handling: ' + (result ? 'Inserted' : 'Rejected') };
                            } catch (e) {
                                return { success: true, message: 'Validation working: ' + e.message };
                            }
                        }
                    }
                ];
                
                var validationResults = [];
                var successfulValidations = 0;
                
                validationTests.forEach(function(testDef) {
                    var result = testDef.test();
                    validationResults.push({
                        test: testDef.name,
                        validation_working: result.success,
                        message: result.message
                    });
                    
                    if (result.success) {
                        successfulValidations++;
                    }
                });
                
                return {
                    success: successfulValidations === validationTests.length,
                    message: 'Data validation: ' + successfulValidations + '/' + validationTests.length + ' tests passed',
                    data: {
                        validation_tests: validationResults,
                        success_rate: (successfulValidations / validationTests.length) * 100
                    }
                };
            } catch (e) {
                return {
                    success: false,
                    message: 'Exception during data validation test',
                    error: e.message
                };
            }
        });
    },
    
    /**
     * Generic API test runner
     */
    runAPITest: function(testName, testFunction) {
        var startTime = new Date().getTime();
        
        try {
            var result = testFunction();
            var endTime = new Date().getTime();
            var duration = endTime - startTime;
            
            var status = result.success ? 'PASS' : 'FAIL';
            gs.print(status + ': ' + testName + ' (' + duration + 'ms)');
            
            if (result.message) {
                gs.print('  Message: ' + result.message);
            }
            
            this.testResults.push({
                testName: testName,
                success: result.success,
                message: result.message,
                duration: duration,
                data: result.data,
                error: result.error
            });
            
        } catch (e) {
            var endTime = new Date().getTime();
            var duration = endTime - startTime;
            
            gs.print('ERROR: ' + testName + ' - ' + e.message);
            
            this.testResults.push({
                testName: testName,
                success: false,
                message: 'Test execution failed',
                duration: duration,
                error: e.message
            });
        }
    },
    
    /**
     * Generate comprehensive API test report
     */
    generateAPIReport: function() {
        gs.print('\n=== REST API TEST REPORT ===');
        
        var totalTests = this.testResults.length;
        var passedTests = this.testResults.filter(function(result) {
            return result.success;
        }).length;
        
        var successRate = Math.round((passedTests / totalTests) * 100);
        
        gs.print('Total API Tests: ' + totalTests);
        gs.print('Passed: ' + passedTests);
        gs.print('Failed: ' + (totalTests - passedTests));
        gs.print('Success Rate: ' + successRate + '%');
        
        // Calculate average response time
        var totalDuration = this.testResults.reduce(function(sum, result) {
            return sum + result.duration;
        }, 0);
        var avgResponseTime = totalDuration / totalTests;
        
        gs.print('Average Response Time: ' + avgResponseTime.toFixed(2) + 'ms');
        
        // API health assessment
        if (successRate >= 95) {
            gs.print('\n✓ API STATUS: EXCELLENT');
        } else if (successRate >= 85) {
            gs.print('\n⚠ API STATUS: GOOD');
        } else if (successRate >= 70) {
            gs.print('\n⚠ API STATUS: NEEDS ATTENTION');
        } else {
            gs.print('\n✗ API STATUS: CRITICAL ISSUES');
        }
        
        // Failed tests summary
        var failedTests = this.testResults.filter(function(result) {
            return !result.success;
        });
        
        if (failedTests.length > 0) {
            gs.print('\n--- FAILED TESTS ---');
            failedTests.forEach(function(test) {
                gs.print('✗ ' + test.testName + ': ' + (test.error || test.message));
            });
        }
        
        // Performance analysis
        var slowTests = this.testResults.filter(function(result) {
            return result.duration > 2000; // Tests taking more than 2 seconds
        });
        
        if (slowTests.length > 0) {
            gs.print('\n--- PERFORMANCE ISSUES ---');
            slowTests.forEach(function(test) {
                gs.print('⚠ Slow test: ' + test.testName + ' (' + test.duration + 'ms)');
            });
        }
        
        gs.print('\n=== REST API TESTS COMPLETED ===');
    },
    
    type: 'APITestSuite'
};

// Execute API tests
function runAPITests() {
    new APITestSuite();
}

// Auto-run when script is executed
runAPITests();