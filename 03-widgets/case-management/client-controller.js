/**
 * ============================================================================
 * CASE MANAGEMENT WIDGET - CLIENT CONTROLLER
 * ============================================================================
 * 
 * This is the client-side AngularJS controller for the Case Management widget
 * Provides complete case lifecycle management for Service Portal
 * 
 * HOW TO USE:
 * 1. Navigate to: Service Portal > Widgets
 * 2. Find the widget with ID: case_management
 * 3. Paste this code in the "Client controller" field
 * 4. Click "Update"
 */

(function() {
    'use strict';
    
    angular.module('sn.widget.case_management', ['ui.sortable'])
        .controller('CaseManagementController', CaseManagementController);

    CaseManagementController.$inject = ['$scope', '$timeout', '$location', '$window', '$uibModal'];

    function CaseManagementController($scope, $timeout, $location, $window, $uibModal) {
        var c = this;
        
        // =================================================================
        // INITIALIZATION & VARIABLES
        // =================================================================
        
        // View state
        c.currentView = 'list'; // list, grid, kanban
        c.isLoading = false;
        c.showSummary = true;
        c.showAdvancedFilters = false;
        
        // Data arrays
        c.cases = [];
        c.categories = data.categories || [];
        c.agents = data.agents || [];
        c.selectedCases = [];
        
        // Search and filters
        c.searchQuery = '';
        c.filters = {
            state: '',
            priority: '', 
            category: '',
            assigned_to: '',
            created_from: '',
            created_to: '',
            sla_status: '',
            caller_id: ''
        };
        
        // Pagination
        c.currentPage = 1;
        c.pageSize = 20;
        c.totalCases = 0;
        c.totalPages = 1;
        
        // Sorting
        c.sortBy = 'number';
        c.sortDesc = true;
        c.sortField = 'number';
        c.selectAll = false;
        
        // Summary data
        c.summary = data.summary || {};
        
        // Kanban columns
        c.kanbanColumns = [
            {state: '1', title: 'New', color: '#007bff'},
            {state: '2', title: 'In Progress', color: '#ffc107'},
            {state: '3', title: 'On Hold', color: '#6c757d'},
            {state: '6', title: 'Resolved', color: '#28a745'},
            {state: '7', title: 'Closed', color: '#6f42c1'}
        ];
        
        // Sortable options for kanban
        c.sortableOptions = {
            connectWith: '.kanban-cards',
            handle: '.kanban-card',
            placeholder: 'kanban-placeholder',
            update: function(e, ui) {
                c.updateCaseState(ui.item.scope().case, ui.item.sortable.droptarget.scope().column.state);
            }
        };
        
        // Initialize widget
        init();
        
        // =================================================================
        // INITIALIZATION FUNCTIONS
        // =================================================================
        
        /**
         * Initialize the widget
         */
        function init() {
            console.log('Case Management Widget initialized');
            
            // Load initial data
            loadCases();
            loadSummaryData();
            
            // Setup auto-refresh
            setupAutoRefresh();
            
            // Setup keyboard shortcuts
            setupKeyboardShortcuts();
        }
        
        /**
         * Setup auto-refresh timer
         */
        function setupAutoRefresh() {
            var refreshInterval = 30000; // 30 seconds
            
            var refreshTimer = $timeout(function refresh() {
                if (!c.isLoading && !hasActiveModals()) {
                    loadSummaryData();
                    refreshTimer = $timeout(refresh, refreshInterval);
                }
            }, refreshInterval);
            
            $scope.$on('$destroy', function() {
                $timeout.cancel(refreshTimer);
            });
        }
        
        /**
         * Setup keyboard shortcuts
         */
        function setupKeyboardShortcuts() {
            angular.element($window).on('keydown', function(e) {
                if (e.ctrlKey || e.metaKey) {
                    switch(e.keyCode) {
                        case 78: // N - New Case
                            e.preventDefault();
                            c.showCreateDialog();
                            break;
                        case 82: // R - Refresh
                            e.preventDefault();
                            c.refreshCases();
                            break;
                        case 70: // F - Focus search
                            e.preventDefault();
                            angular.element('.search-input').focus();
                            break;
                    }
                }
            });
        }
        
        // =================================================================
        // VIEW MANAGEMENT FUNCTIONS
        // =================================================================
        
        /**
         * Set the current view mode
         */
        c.setView = function(view) {
            c.currentView = view;
            
            // Save user preference
            server.get({
                action: 'saveUserPreference',
                preference: 'case_view',
                value: view
            });
        };
        
        /**
         * Toggle advanced filters panel
         */
        c.toggleAdvancedFilters = function() {
            c.showAdvancedFilters = !c.showAdvancedFilters;
        };
        
        /**
         * Toggle summary dashboard
         */
        c.toggleSummary = function() {
            c.showSummary = !c.showSummary;
        };
        
        // =================================================================
        // DATA LOADING FUNCTIONS
        // =================================================================
        
        /**
         * Load cases with current filters
         */
        function loadCases() {
            c.isLoading = true;
            
            var params = {
                action: 'getCases',
                filters: c.filters,
                searchQuery: c.searchQuery,
                page: c.currentPage,
                pageSize: c.pageSize,
                sortBy: c.sortBy,
                sortDesc: c.sortDesc
            };
            
            server.get(params).then(function(response) {
                c.isLoading = false;
                
                if (response.data.success) {
                    c.cases = response.data.cases || [];
                    c.totalCases = response.data.totalCount || 0;
                    c.totalPages = Math.ceil(c.totalCases / c.pageSize);
                    
                    // Reset selection
                    c.selectedCases = [];
                    c.selectAll = false;
                } else {
                    showError('Failed to load cases: ' + response.data.message);
                }
            }).catch(function(error) {
                c.isLoading = false;
                showError('Error loading cases: ' + error.message);
            });
        }
        
        /**
         * Load summary dashboard data
         */
        function loadSummaryData() {
            server.get({action: 'getSummary'}).then(function(response) {
                if (response.data.success) {
                    c.summary = response.data.summary || {};
                }
            });
        }
        
        /**
         * Refresh cases data
         */
        c.refreshCases = function() {
            loadCases();
            loadSummaryData();
            showSuccess('Cases refreshed successfully');
        };
        
        // =================================================================
        // SEARCH AND FILTER FUNCTIONS
        // =================================================================
        
        /**
         * Perform search
         */
        c.performSearch = function() {
            c.currentPage = 1;
            loadCases();
        };
        
        /**
         * Handle search keyup events
         */
        c.onSearchKeyUp = function(event) {
            if (event.keyCode === 13) { // Enter
                c.performSearch();
            }
        };
        
        /**
         * Clear search
         */
        c.clearSearch = function() {
            c.searchQuery = '';
            c.performSearch();
        };
        
        /**
         * Apply filters
         */
        c.applyFilters = function() {
            c.currentPage = 1;
            loadCases();
        };
        
        /**
         * Clear all filters
         */
        c.clearAllFilters = function() {
            c.filters = {
                state: '',
                priority: '',
                category: '',
                assigned_to: '',
                created_from: '',
                created_to: '',
                sla_status: '',
                caller_id: ''
            };
            c.searchQuery = '';
            c.applyFilters();
        };
        
        /**
         * Check if any filters are active
         */
        c.hasActiveFilters = function() {
            return c.searchQuery || 
                   Object.keys(c.filters).some(function(key) {
                       return c.filters[key] && c.filters[key] !== '';
                   });
        };
        
        /**
         * Save filter preset
         */
        c.saveFilterPreset = function() {
            var presetName = prompt('Enter a name for this filter preset:');
            if (presetName) {
                server.get({
                    action: 'saveFilterPreset',
                    name: presetName,
                    filters: c.filters,
                    searchQuery: c.searchQuery
                }).then(function(response) {
                    if (response.data.success) {
                        showSuccess('Filter preset saved: ' + presetName);
                    } else {
                        showError('Failed to save filter preset');
                    }
                });
            }
        };
        
        // =================================================================
        // SORTING FUNCTIONS
        // =================================================================
        
        /**
         * Sort cases
         */
        c.sortCases = function() {
            switch (c.sortBy) {
                case 'number':
                    c.sortField = 'number';
                    break;
                case 'priority':
                    c.sortField = 'priority';
                    break;
                case 'state':
                    c.sortField = 'state';
                    break;
                case 'created_on':
                    c.sortField = 'sys_created_on';
                    break;
                case 'due_date':
                    c.sortField = 'due_date';
                    break;
                case 'assigned_to':
                    c.sortField = 'assigned_to_display';
                    break;
                default:
                    c.sortField = 'number';
            }
            
            loadCases();
        };
        
        /**
         * Toggle sort direction
         */
        c.toggleSortDirection = function() {
            c.sortDesc = !c.sortDesc;
            loadCases();
        };
        
        // =================================================================
        // SELECTION FUNCTIONS
        // =================================================================
        
        /**
         * Toggle select all cases
         */
        c.toggleSelectAll = function() {
            c.cases.forEach(function(case_) {
                case_.selected = c.selectAll;
            });
            c.updateSelectedCases();
        };
        
        /**
         * Update selected cases array
         */
        c.updateSelectedCases = function() {
            c.selectedCases = c.cases.filter(function(case_) {
                return case_.selected;
            });
            
            // Update select all checkbox
            c.selectAll = c.selectedCases.length === c.cases.length && c.cases.length > 0;
        };
        
        // =================================================================
        // CASE ACTION FUNCTIONS
        // =================================================================
        
        /**
         * Show create case dialog
         */
        c.showCreateDialog = function() {
            var modalInstance = $uibModal.open({
                templateUrl: 'create-case-modal.html',
                controller: 'CreateCaseController',
                controllerAs: 'vm',
                size: 'lg',
                resolve: {
                    categories: function() { return c.categories; },
                    agents: function() { return c.agents; }
                }
            });
            
            modalInstance.result.then(function(newCase) {
                loadCases();
                showSuccess('Case created successfully: ' + newCase.number);
            });
        };
        
        /**
         * Open case details
         */
        c.openCase = function(case_) {
            $window.open('?id=case&sys_id=' + case_.sys_id, '_blank');
        };
        
        /**
         * Edit case
         */
        c.editCase = function(case_) {
            var modalInstance = $uibModal.open({
                templateUrl: 'edit-case-modal.html',
                controller: 'EditCaseController',
                controllerAs: 'vm',
                size: 'lg',
                resolve: {
                    case: function() { return angular.copy(case_); },
                    categories: function() { return c.categories; },
                    agents: function() { return c.agents; }
                }
            });
            
            modalInstance.result.then(function(updatedCase) {
                loadCases();
                showSuccess('Case updated successfully');
            });
        };
        
        /**
         * Assign case
         */
        c.assignCase = function(case_) {
            var modalInstance = $uibModal.open({
                templateUrl: 'assign-case-modal.html',
                controller: 'AssignCaseController',
                controllerAs: 'vm',
                resolve: {
                    case: function() { return case_; },
                    agents: function() { return c.agents; }
                }
            });
            
            modalInstance.result.then(function() {
                loadCases();
                showSuccess('Case assigned successfully');
            });
        };
        
        /**
         * Escalate case
         */
        c.escalateCase = function(case_) {
            if (confirm('Are you sure you want to escalate case ' + case_.number + '?')) {
                server.get({
                    action: 'escalateCase',
                    caseId: case_.sys_id
                }).then(function(response) {
                    if (response.data.success) {
                        loadCases();
                        showSuccess('Case escalated successfully');
                    } else {
                        showError('Failed to escalate case: ' + response.data.message);
                    }
                });
            }
        };
        
        /**
         * Duplicate case
         */
        c.duplicateCase = function(case_) {
            server.get({
                action: 'duplicateCase',
                caseId: case_.sys_id
            }).then(function(response) {
                if (response.data.success) {
                    loadCases();
                    showSuccess('Case duplicated successfully: ' + response.data.newNumber);
                } else {
                    showError('Failed to duplicate case: ' + response.data.message);
                }
            });
        };
        
        /**
         * Close case
         */
        c.closeCase = function(case_) {
            var modalInstance = $uibModal.open({
                templateUrl: 'close-case-modal.html',
                controller: 'CloseCaseController',
                controllerAs: 'vm',
                resolve: {
                    case: function() { return case_; }
                }
            });
            
            modalInstance.result.then(function() {
                loadCases();
                showSuccess('Case closed successfully');
            });
        };
        
        /**
         * Update case state (for kanban drag & drop)
         */
        c.updateCaseState = function(case_, newState) {
            server.get({
                action: 'updateCaseState',
                caseId: case_.sys_id,
                state: newState
            }).then(function(response) {
                if (response.data.success) {
                    case_.state = newState;
                    showSuccess('Case state updated');
                } else {
                    showError('Failed to update case state');
                    // Revert the change
                    loadCases();
                }
            });
        };
        
        // =================================================================
        // BULK ACTIONS
        // =================================================================
        
        /**
         * Show bulk actions modal
         */
        c.bulkActions = function() {
            if (c.selectedCases.length === 0) {
                showWarning('Please select at least one case');
                return;
            }
            
            var modalInstance = $uibModal.open({
                templateUrl: 'bulk-actions-modal.html',
                controller: 'BulkActionsController',
                controllerAs: 'vm',
                resolve: {
                    selectedCases: function() { return c.selectedCases; },
                    agents: function() { return c.agents; }
                }
            });
            
            modalInstance.result.then(function(result) {
                if (result.success) {
                    loadCases();
                    showSuccess(result.message);
                }
            });
        };
        
        // =================================================================
        // EXPORT FUNCTIONS
        // =================================================================
        
        /**
         * Export cases to CSV
         */
        c.exportCases = function() {
            var params = {
                action: 'exportCases',
                filters: c.filters,
                searchQuery: c.searchQuery,
                sortBy: c.sortBy,
                sortDesc: c.sortDesc
            };
            
            server.get(params).then(function(response) {
                if (response.data.success) {
                    downloadFile(response.data.csvData, 'cases_export.csv', 'text/csv');
                    showSuccess('Cases exported successfully');
                } else {
                    showError('Failed to export cases: ' + response.data.message);
                }
            });
        };
        
        // =================================================================
        // PAGINATION FUNCTIONS
        // =================================================================
        
        /**
         * Go to specific page
         */
        c.goToPage = function(page) {
            if (page >= 1 && page <= c.totalPages && page !== c.currentPage) {
                c.currentPage = page;
                loadCases();
            }
        };
        
        /**
         * Get page numbers for pagination
         */
        c.getPageNumbers = function() {
            var pages = [];
            var start = Math.max(1, c.currentPage - 2);
            var end = Math.min(c.totalPages, start + 4);
            
            for (var i = start; i <= end; i++) {
                pages.push(i);
            }
            
            return pages;
        };
        
        /**
         * Get start record number
         */
        c.getStartRecord = function() {
            return (c.currentPage - 1) * c.pageSize + 1;
        };
        
        /**
         * Get end record number
         */
        c.getEndRecord = function() {
            return Math.min(c.currentPage * c.pageSize, c.totalCases);
        };
        
        // =================================================================
        // KANBAN FUNCTIONS
        // =================================================================
        
        /**
         * Get cases for specific kanban column
         */
        c.getCasesForColumn = function(state) {
            return c.cases.filter(function(case_) {
                return case_.state === state;
            });
        };
        
        // =================================================================
        // UTILITY FUNCTIONS
        // =================================================================
        
        /**
         * Get priority label
         */
        c.getPriorityLabel = function(priority) {
            var labels = {
                '1': 'Critical',
                '2': 'High', 
                '3': 'Moderate',
                '4': 'Low'
            };
            return labels[priority] || 'Unknown';
        };
        
        /**
         * Get state label
         */
        c.getStateLabel = function(state) {
            var labels = {
                '1': 'New',
                '2': 'In Progress',
                '3': 'On Hold',
                '6': 'Resolved',
                '7': 'Closed',
                '8': 'Canceled'
            };
            return labels[state] || 'Unknown';
        };
        
        /**
         * Get SLA label
         */
        c.getSLALabel = function(slaStatus) {
            var labels = {
                'on_time': 'On Time',
                'at_risk': 'At Risk',
                'breached': 'Breached'
            };
            return labels[slaStatus] || '';
        };
        
        /**
         * Check if case is overdue
         */
        c.isOverdue = function(case_) {
            if (!case_.due_date) return false;
            return new Date(case_.due_date) < new Date();
        };
        
        /**
         * Check if case is due soon
         */
        c.isDueSoon = function(case_) {
            if (!case_.due_date) return false;
            var dueDate = new Date(case_.due_date);
            var now = new Date();
            var hours24 = 24 * 60 * 60 * 1000;
            return (dueDate - now) <= hours24 && dueDate > now;
        };
        
        /**
         * Get time remaining until due date
         */
        c.getTimeRemaining = function(dueDate) {
            if (!dueDate) return '';
            
            var due = new Date(dueDate);
            var now = new Date();
            var diff = due - now;
            
            if (diff < 0) {
                return 'Overdue';
            }
            
            var days = Math.floor(diff / (1000 * 60 * 60 * 24));
            var hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            
            if (days > 0) {
                return days + ' day(s) remaining';
            } else if (hours > 0) {
                return hours + ' hour(s) remaining';
            } else {
                return 'Due soon';
            }
        };
        
        /**
         * Search customers for typeahead
         */
        c.searchCustomers = function(query) {
            return server.get({
                action: 'searchCustomers',
                query: query
            }).then(function(response) {
                return response.data.customers || [];
            });
        };
        
        // =================================================================
        // HELPER FUNCTIONS
        // =================================================================
        
        /**
         * Check if there are active modals
         */
        function hasActiveModals() {
            return angular.element('.modal').length > 0;
        }
        
        /**
         * Download file
         */
        function downloadFile(data, filename, mimeType) {
            var blob = new Blob([data], {type: mimeType});
            var url = $window.URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            $window.URL.revokeObjectURL(url);
        }
        
        /**
         * Show success message
         */
        function showSuccess(message) {
            if (typeof spUtil !== 'undefined') {
                spUtil.addInfoMessage(message);
            } else {
                console.log('Success: ' + message);
            }
        }
        
        /**
         * Show error message
         */
        function showError(message) {
            if (typeof spUtil !== 'undefined') {
                spUtil.addErrorMessage(message);
            } else {
                console.error('Error: ' + message);
            }
        }
        
        /**
         * Show warning message
         */
        function showWarning(message) {
            if (typeof spUtil !== 'undefined') {
                spUtil.addInfoMessage(message);
            } else {
                console.warn('Warning: ' + message);
            }
        }
        
        // =================================================================
        // CLEANUP
        // =================================================================
        
        /**
         * Cleanup when scope is destroyed
         */
        $scope.$on('$destroy', function() {
            // Remove event listeners
            angular.element($window).off('keydown');
        });
    }
})();