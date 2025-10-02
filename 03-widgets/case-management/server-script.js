/**
 * ============================================================================
 * CASE MANAGEMENT WIDGET - SERVER SCRIPT
 * ============================================================================
 * 
 * This is the server-side script for the Case Management widget
 * Handles all database operations and business logic for case management
 * 
 * HOW TO USE:
 * 1. Navigate to: Service Portal > Widgets
 * 2. Find the widget with ID: case_management
 * 3. Paste this code in the "Server script" field
 * 4. Click "Update"
 */

(function() {
    'use strict';
    
    // =================================================================
    // SERVER SCRIPT MAIN FUNCTION
    // =================================================================
    
    // Initialize data object for client
    data.cases = [];
    data.categories = [];
    data.agents = [];
    data.summary = {};
    
    // Handle AJAX requests from client
    if (input && input.action) {
        handleAjaxRequest();
    } else {
        // Initial page load
        initializeWidget();
    }
    
    // =================================================================
    // AJAX REQUEST HANDLER
    // =================================================================
    
    /**
     * Handle different AJAX actions from client
     */
    function handleAjaxRequest() {
        try {
            switch (input.action) {
                case 'getCases':
                    getCases();
                    break;
                
                case 'getSummary':
                    getSummaryData();
                    break;
                
                case 'createCase':
                    createCase();
                    break;
                
                case 'updateCase':
                    updateCase();
                    break;
                
                case 'updateCaseState':
                    updateCaseState();
                    break;
                
                case 'assignCase':
                    assignCase();
                    break;
                
                case 'escalateCase':
                    escalateCase();
                    break;
                
                case 'duplicateCase':
                    duplicateCase();
                    break;
                
                case 'closeCase':
                    closeCase();
                    break;
                
                case 'bulkUpdateCases':
                    bulkUpdateCases();
                    break;
                
                case 'exportCases':
                    exportCases();
                    break;
                
                case 'searchCustomers':
                    searchCustomers();
                    break;
                
                case 'saveUserPreference':
                    saveUserPreference();
                    break;
                
                case 'saveFilterPreset':
                    saveFilterPreset();
                    break;
                
                default:
                    data.success = false;
                    data.message = 'Unknown action: ' + input.action;
            }
        } catch (error) {
            gs.error('Case Management Widget Error: ' + error.message);
            data.success = false;
            data.message = 'Internal server error';
        }
    }
    
    // =================================================================
    // INITIALIZATION FUNCTIONS
    // =================================================================
    
    /**
     * Initialize widget on first load
     */
    function initializeWidget() {
        try {
            // Load initial data
            data.categories = getCategoriesData();
            data.agents = getAgentsData();
            data.summary = getSummaryDataInternal();
            
            // Set widget configuration
            data.config = {
                pageSize: parseInt(gs.getProperty('sn_customerservice.case_management.page_size', '20')),
                autoRefresh: gs.getProperty('sn_customerservice.case_management.auto_refresh', 'true') === 'true',
                enableExport: gs.getProperty('sn_customerservice.case_management.enable_export', 'true') === 'true',
                enableBulkActions: gs.getProperty('sn_customerservice.case_management.enable_bulk_actions', 'true') === 'true'
            };
            
        } catch (error) {
            gs.error('Case Management Widget Initialization Error: ' + error.message);
        }
    }
    
    // =================================================================
    // CASE RETRIEVAL FUNCTIONS
    // =================================================================
    
    /**
     * Get cases with filters and pagination
     */
    function getCases() {
        var filters = input.filters || {};
        var searchQuery = input.searchQuery || '';
        var page = parseInt(input.page) || 1;
        var pageSize = parseInt(input.pageSize) || 20;
        var sortBy = input.sortBy || 'number';
        var sortDesc = input.sortDesc || false;
        
        try {
            var result = getCasesData(filters, searchQuery, page, pageSize, sortBy, sortDesc);
            
            data.success = true;
            data.cases = result.cases;
            data.totalCount = result.totalCount;
            
        } catch (error) {
            gs.error('Get Cases Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to retrieve cases';
        }
    }
    
    /**
     * Get cases data from database
     */
    function getCasesData(filters, searchQuery, page, pageSize, sortBy, sortDesc) {
        var gr = new GlideRecord('sn_customerservice_case');
        
        // Apply security filters
        if (!hasManagerRole()) {
            // Agents can only see their own cases or unassigned cases
            var qc = gr.addQuery('assigned_to', gs.getUserID());
            qc.addOrCondition('assigned_to', '');
        }
        
        // Apply filters
        applyFilters(gr, filters);
        
        // Apply search query
        if (searchQuery) {
            applySearchQuery(gr, searchQuery);
        }
        
        // Get total count
        gr.query();
        var totalCount = gr.getRowCount();
        
        // Apply sorting
        applySorting(gr, sortBy, sortDesc);
        
        // Apply pagination
        var startRow = (page - 1) * pageSize;
        gr.setLimit(pageSize);
        if (startRow > 0) {
            gr.setFirstRow(startRow);
        }
        
        gr.query();
        
        var cases = [];
        while (gr.next()) {
            cases.push(buildCaseObject(gr));
        }
        
        return {
            cases: cases,
            totalCount: totalCount
        };
    }
    
    /**
     * Apply filters to query
     */
    function applyFilters(gr, filters) {
        if (filters.state) {
            gr.addQuery('state', filters.state);
        }
        
        if (filters.priority) {
            gr.addQuery('priority', filters.priority);
        }
        
        if (filters.category) {
            gr.addQuery('category', filters.category);
        }
        
        if (filters.assigned_to) {
            if (filters.assigned_to === 'me') {
                gr.addQuery('assigned_to', gs.getUserID());
            } else if (filters.assigned_to === 'unassigned') {
                gr.addQuery('assigned_to', '');
            } else {
                gr.addQuery('assigned_to', filters.assigned_to);
            }
        }
        
        if (filters.caller_id) {
            gr.addQuery('caller_id', 'CONTAINS', filters.caller_id);
        }
        
        if (filters.created_from) {
            gr.addQuery('sys_created_on', '>=', filters.created_from + ' 00:00:00');
        }
        
        if (filters.created_to) {
            gr.addQuery('sys_created_on', '<=', filters.created_to + ' 23:59:59');
        }
        
        if (filters.sla_status) {
            applySLAFilter(gr, filters.sla_status);
        }
    }
    
    /**
     * Apply search query to multiple fields
     */
    function applySearchQuery(gr, searchQuery) {
        var qc = gr.addQuery('number', 'CONTAINS', searchQuery);
        qc.addOrCondition('short_description', 'CONTAINS', searchQuery);
        qc.addOrCondition('description', 'CONTAINS', searchQuery);
        qc.addOrCondition('caller_id.name', 'CONTAINS', searchQuery);
        qc.addOrCondition('caller_id.email', 'CONTAINS', searchQuery);
    }
    
    /**
     * Apply SLA status filter
     */
    function applySLAFilter(gr, slaStatus) {
        // This is a simplified SLA filter - in practice, you'd need to join with SLA tables
        switch (slaStatus) {
            case 'on_time':
                gr.addQuery('due_date', '>', 'javascript:gs.nowDateTime()');
                break;
            case 'at_risk':
                // Cases due within 4 hours
                var riskTime = new GlideDateTime();
                riskTime.addHours(4);
                gr.addQuery('due_date', '<=', riskTime);
                gr.addQuery('due_date', '>', 'javascript:gs.nowDateTime()');
                break;
            case 'breached':
                gr.addQuery('due_date', '<', 'javascript:gs.nowDateTime()');
                break;
        }
    }
    
    /**
     * Apply sorting to query
     */
    function applySorting(gr, sortBy, sortDesc) {
        var field = sortBy;
        
        // Map sort fields
        switch (sortBy) {
            case 'created_on':
                field = 'sys_created_on';
                break;
            case 'assigned_to':
                field = 'assigned_to.name';
                break;
        }
        
        if (sortDesc) {
            gr.orderByDesc(field);
        } else {
            gr.orderBy(field);
        }
    }
    
    /**
     * Build case object for client
     */
    function buildCaseObject(gr) {
        var case_ = {
            sys_id: gr.getUniqueValue(),
            number: gr.getDisplayValue('number'),
            short_description: gr.getDisplayValue('short_description'),
            description: gr.getDisplayValue('description'),
            state: gr.getValue('state'),
            priority: gr.getValue('priority'),
            category: gr.getDisplayValue('category'),
            caller_id: gr.getValue('caller_id'),
            caller_id_display: gr.getDisplayValue('caller_id'),
            company: gr.getDisplayValue('caller_id.company'),
            assigned_to: gr.getValue('assigned_to'),
            assigned_to_display: gr.getDisplayValue('assigned_to'),
            assigned_to_avatar: getUserAvatar(gr.getValue('assigned_to')),
            due_date: gr.getDisplayValue('due_date'),
            sys_created_on: gr.getDisplayValue('sys_created_on'),
            sys_updated_on: gr.getDisplayValue('sys_updated_on'),
            labels: getCaseLabels(gr.getUniqueValue()),
            sla_status: calculateSLAStatus(gr)
        };
        
        return case_;
    }
    
    /**
     * Get user avatar URL
     */
    function getUserAvatar(userId) {
        if (!userId) return '';
        
        var user = new GlideRecord('sys_user');
        if (user.get(userId)) {
            if (user.getValue('photo')) {
                return user.getDisplayValue('photo');
            }
        }
        
        // Return default avatar
        return '/images/icons/user_icon.png';
    }
    
    /**
     * Get case labels
     */
    function getCaseLabels(caseId) {
        var labels = [];
        
        // This would typically come from a labels table
        // For now, return sample labels based on case properties
        var caseGr = new GlideRecord('sn_customerservice_case');
        if (caseGr.get(caseId)) {
            if (caseGr.getValue('priority') === '1') {
                labels.push({name: 'Critical', color: '#dc3545'});
            }
            
            if (caseGr.getValue('escalation') === 'true') {
                labels.push({name: 'Escalated', color: '#ffc107'});
            }
            
            if (caseGr.getValue('vip') === 'true') {
                labels.push({name: 'VIP', color: '#6f42c1'});
            }
        }
        
        return labels;
    }
    
    /**
     * Calculate SLA status
     */
    function calculateSLAStatus(gr) {
        var dueDate = gr.getValue('due_date');
        if (!dueDate) return '';
        
        var due = new GlideDateTime(dueDate);
        var now = new GlideDateTime();
        var diff = due.getNumericValue() - now.getNumericValue();
        
        if (diff < 0) {
            return 'breached';
        } else if (diff < 4 * 60 * 60 * 1000) { // 4 hours
            return 'at_risk';
        } else {
            return 'on_time';
        }
    }
    
    // =================================================================
    // SUMMARY DATA FUNCTIONS
    // =================================================================
    
    /**
     * Get summary data for dashboard
     */
    function getSummaryData() {
        try {
            data.success = true;
            data.summary = getSummaryDataInternal();
        } catch (error) {
            gs.error('Get Summary Error: ' + error.message);
            data.success = false;
        }
    }
    
    /**
     * Get summary data internal
     */
    function getSummaryDataInternal() {
        var summary = {};
        
        // Get case counts by state
        summary.new_cases = getCaseCount('1');
        summary.in_progress_cases = getCaseCount('2');
        summary.resolved_cases = getCaseCountToday('6');
        summary.overdue_cases = getOverdueCaseCount();
        
        // Calculate trends (simplified - would typically compare to previous period)
        summary.new_trend = 'up';
        summary.new_change = 12;
        summary.progress_trend = 'down';
        summary.progress_change = 5;
        summary.resolved_trend = 'up';
        summary.resolved_change = 8;
        summary.overdue_trend = 'down';
        summary.overdue_change = 15;
        
        return summary;
    }
    
    /**
     * Get case count by state
     */
    function getCaseCount(state) {
        var gr = new GlideAggregate('sn_customerservice_case');
        gr.addQuery('state', state);
        
        if (!hasManagerRole()) {
            var qc = gr.addQuery('assigned_to', gs.getUserID());
            qc.addOrCondition('assigned_to', '');
        }
        
        gr.addAggregate('COUNT');
        gr.query();
        
        return gr.next() ? parseInt(gr.getAggregate('COUNT')) : 0;
    }
    
    /**
     * Get case count for today
     */
    function getCaseCountToday(state) {
        var gr = new GlideAggregate('sn_customerservice_case');
        gr.addQuery('state', state);
        gr.addQuery('sys_updated_on', '>=', gs.beginningOfToday());
        
        if (!hasManagerRole()) {
            var qc = gr.addQuery('assigned_to', gs.getUserID());
            qc.addOrCondition('assigned_to', '');
        }
        
        gr.addAggregate('COUNT');
        gr.query();
        
        return gr.next() ? parseInt(gr.getAggregate('COUNT')) : 0;
    }
    
    /**
     * Get overdue case count
     */
    function getOverdueCaseCount() {
        var gr = new GlideAggregate('sn_customerservice_case');
        gr.addQuery('due_date', '<', 'javascript:gs.nowDateTime()');
        gr.addQuery('state', 'NOT IN', '6,7,8'); // Not resolved, closed, or canceled
        
        if (!hasManagerRole()) {
            var qc = gr.addQuery('assigned_to', gs.getUserID());
            qc.addOrCondition('assigned_to', '');
        }
        
        gr.addAggregate('COUNT');
        gr.query();
        
        return gr.next() ? parseInt(gr.getAggregate('COUNT')) : 0;
    }
    
    // =================================================================
    // CASE MANAGEMENT FUNCTIONS
    // =================================================================
    
    /**
     * Create new case
     */
    function createCase() {
        try {
            var caseData = input.caseData || {};
            
            var gr = new GlideRecord('sn_customerservice_case');
            gr.initialize();
            
            // Set case fields
            gr.setValue('short_description', caseData.short_description || '');
            gr.setValue('description', caseData.description || '');
            gr.setValue('caller_id', caseData.caller_id || gs.getUserID());
            gr.setValue('category', caseData.category || '');
            gr.setValue('subcategory', caseData.subcategory || '');
            gr.setValue('priority', caseData.priority || '3');
            gr.setValue('assigned_to', caseData.assigned_to || '');
            gr.setValue('state', '1'); // New
            
            // Set due date based on priority
            setDueDate(gr, caseData.priority || '3');
            
            var caseId = gr.insert();
            
            if (caseId) {
                data.success = true;
                data.caseId = caseId;
                data.number = gr.getDisplayValue('number');
                data.message = 'Case created successfully';
                
                // Send notifications
                sendCaseCreatedNotification(caseId);
            } else {
                data.success = false;
                data.message = 'Failed to create case';
            }
            
        } catch (error) {
            gs.error('Create Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to create case';
        }
    }
    
    /**
     * Update existing case
     */
    function updateCase() {
        try {
            var caseId = input.caseId;
            var updates = input.updates || {};
            
            var gr = new GlideRecord('sn_customerservice_case');
            if (gr.get(caseId)) {
                // Check permissions
                if (!canUpdateCase(gr)) {
                    data.success = false;
                    data.message = 'Insufficient permissions to update this case';
                    return;
                }
                
                // Apply updates
                for (var field in updates) {
                    if (updates.hasOwnProperty(field) && isUpdateableField(field)) {
                        gr.setValue(field, updates[field]);
                    }
                }
                
                gr.update();
                
                data.success = true;
                data.message = 'Case updated successfully';
                
                // Send notifications if needed
                if (updates.assigned_to) {
                    sendCaseAssignedNotification(caseId);
                }
            } else {
                data.success = false;
                data.message = 'Case not found';
            }
            
        } catch (error) {
            gs.error('Update Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to update case';
        }
    }
    
    /**
     * Update case state (for kanban)
     */
    function updateCaseState() {
        try {
            var caseId = input.caseId;
            var newState = input.state;
            
            var gr = new GlideRecord('sn_customerservice_case');
            if (gr.get(caseId)) {
                if (!canUpdateCase(gr)) {
                    data.success = false;
                    data.message = 'Insufficient permissions';
                    return;
                }
                
                gr.setValue('state', newState);
                
                // Set resolved date if resolving
                if (newState === '6') {
                    gr.setValue('resolved_at', new GlideDateTime());
                    gr.setValue('resolved_by', gs.getUserID());
                }
                
                gr.update();
                
                data.success = true;
                data.message = 'Case state updated';
            } else {
                data.success = false;
                data.message = 'Case not found';
            }
            
        } catch (error) {
            gs.error('Update Case State Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to update case state';
        }
    }
    
    /**
     * Assign case to agent
     */
    function assignCase() {
        try {
            var caseId = input.caseId;
            var assigneeId = input.assigneeId;
            
            var gr = new GlideRecord('sn_customerservice_case');
            if (gr.get(caseId)) {
                if (!canUpdateCase(gr)) {
                    data.success = false;
                    data.message = 'Insufficient permissions';
                    return;
                }
                
                gr.setValue('assigned_to', assigneeId);
                gr.setValue('state', '2'); // In Progress
                gr.update();
                
                data.success = true;
                data.message = 'Case assigned successfully';
                
                // Send notification
                sendCaseAssignedNotification(caseId);
            } else {
                data.success = false;
                data.message = 'Case not found';
            }
            
        } catch (error) {
            gs.error('Assign Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to assign case';
        }
    }
    
    /**
     * Escalate case
     */
    function escalateCase() {
        try {
            var caseId = input.caseId;
            
            var gr = new GlideRecord('sn_customerservice_case');
            if (gr.get(caseId)) {
                if (!canUpdateCase(gr)) {
                    data.success = false;
                    data.message = 'Insufficient permissions';
                    return;
                }
                
                // Increase priority
                var currentPriority = parseInt(gr.getValue('priority'));
                if (currentPriority > 1) {
                    gr.setValue('priority', (currentPriority - 1).toString());
                }
                
                // Set escalation flag
                gr.setValue('escalation', true);
                gr.setValue('escalated_by', gs.getUserID());
                gr.setValue('escalated_at', new GlideDateTime());
                
                // Reassign to manager if needed
                var managerId = getManagerForEscalation();
                if (managerId) {
                    gr.setValue('assigned_to', managerId);
                }
                
                gr.update();
                
                data.success = true;
                data.message = 'Case escalated successfully';
                
                // Send escalation notification
                sendCaseEscalatedNotification(caseId);
            } else {
                data.success = false;
                data.message = 'Case not found';
            }
            
        } catch (error) {
            gs.error('Escalate Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to escalate case';
        }
    }
    
    /**
     * Duplicate case
     */
    function duplicateCase() {
        try {
            var caseId = input.caseId;
            
            var originalCase = new GlideRecord('sn_customerservice_case');
            if (originalCase.get(caseId)) {
                var newCase = new GlideRecord('sn_customerservice_case');
                newCase.initialize();
                
                // Copy relevant fields
                var fieldsToCopy = [
                    'short_description',
                    'description', 
                    'caller_id',
                    'category',
                    'subcategory',
                    'priority'
                ];
                
                for (var i = 0; i < fieldsToCopy.length; i++) {
                    var field = fieldsToCopy[i];
                    newCase.setValue(field, originalCase.getValue(field));
                }
                
                // Set as new case
                newCase.setValue('state', '1');
                newCase.setValue('short_description', '[DUPLICATE] ' + originalCase.getDisplayValue('short_description'));
                
                var newCaseId = newCase.insert();
                
                if (newCaseId) {
                    data.success = true;
                    data.newCaseId = newCaseId;
                    data.newNumber = newCase.getDisplayValue('number');
                    data.message = 'Case duplicated successfully';
                } else {
                    data.success = false;
                    data.message = 'Failed to duplicate case';
                }
            } else {
                data.success = false;
                data.message = 'Original case not found';
            }
            
        } catch (error) {
            gs.error('Duplicate Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to duplicate case';
        }
    }
    
    /**
     * Close case
     */
    function closeCase() {
        try {
            var caseId = input.caseId;
            var closeNotes = input.closeNotes || '';
            var resolution = input.resolution || '';
            
            var gr = new GlideRecord('sn_customerservice_case');
            if (gr.get(caseId)) {
                if (!canUpdateCase(gr)) {
                    data.success = false;
                    data.message = 'Insufficient permissions';
                    return;
                }
                
                gr.setValue('state', '7'); // Closed
                gr.setValue('close_notes', closeNotes);
                gr.setValue('resolution', resolution);
                gr.setValue('closed_at', new GlideDateTime());
                gr.setValue('closed_by', gs.getUserID());
                
                gr.update();
                
                data.success = true;
                data.message = 'Case closed successfully';
                
                // Send closure notification
                sendCaseClosedNotification(caseId);
            } else {
                data.success = false;
                data.message = 'Case not found';
            }
            
        } catch (error) {
            gs.error('Close Case Error: ' + error.message);
            data.success = false;
            data.message = 'Failed to close case';
        }
    }
    
    // =================================================================
    // BULK OPERATIONS
    // =================================================================
    
    /**
     * Bulk update cases
     */
    function bulkUpdateCases() {
        try {
            var caseIds = input.caseIds || [];
            var updates = input.updates || {};
            var successCount = 0;
            var failCount = 0;
            
            for (var i = 0; i < caseIds.length; i++) {
                var gr = new GlideRecord('sn_customerservice_case');
                if (gr.get(caseIds[i]) && canUpdateCase(gr)) {
                    
                    for (var field in updates) {
                        if (updates.hasOwnProperty(field) && isUpdateableField(field)) {
                            gr.setValue(field, updates[field]);
                        }
                    }
                    
                    if (gr.update()) {
                        successCount++;
                    } else {
                        failCount++;
                    }
                } else {
                    failCount++;
                }
            }
            
            data.success = true;
            data.successCount = successCount;
            data.failCount = failCount;
            data.message = 'Updated ' + successCount + ' cases successfully';
            
            if (failCount > 0) {
                data.message += ', ' + failCount + ' failed';
            }
            
        } catch (error) {
            gs.error('Bulk Update Cases Error: ' + error.message);
            data.success = false;
            data.message = 'Bulk update failed';
        }
    }
    
    // =================================================================
    // EXPORT FUNCTIONS
    // =================================================================
    
    /**
     * Export cases to CSV
     */
    function exportCases() {
        try {
            var filters = input.filters || {};
            var searchQuery = input.searchQuery || '';
            var sortBy = input.sortBy || 'number';
            var sortDesc = input.sortDesc || false;
            
            // Get all matching cases (no pagination for export)
            var result = getCasesData(filters, searchQuery, 1, 10000, sortBy, sortDesc);
            
            // Generate CSV
            var csvData = generateCSV(result.cases);
            
            data.success = true;
            data.csvData = csvData;
            
        } catch (error) {
            gs.error('Export Cases Error: ' + error.message);
            data.success = false;
            data.message = 'Export failed';
        }
    }
    
    /**
     * Generate CSV data from cases
     */
    function generateCSV(cases) {
        var headers = [
            'Number',
            'Subject',
            'State',
            'Priority',
            'Category', 
            'Customer',
            'Assigned To',
            'Created Date',
            'Due Date'
        ];
        
        var csv = headers.join(',') + '\n';
        
        for (var i = 0; i < cases.length; i++) {
            var case_ = cases[i];
            var row = [
                '"' + case_.number + '"',
                '"' + (case_.short_description || '').replace(/"/g, '""') + '"',
                '"' + getStateLabel(case_.state) + '"',
                '"' + getPriorityLabel(case_.priority) + '"',
                '"' + (case_.category || '') + '"',
                '"' + (case_.caller_id_display || '') + '"',
                '"' + (case_.assigned_to_display || '') + '"',
                '"' + (case_.sys_created_on || '') + '"',
                '"' + (case_.due_date || '') + '"'
            ];
            
            csv += row.join(',') + '\n';
        }
        
        return csv;
    }
    
    // =================================================================
    // UTILITY FUNCTIONS
    // =================================================================
    
    /**
     * Get categories data
     */
    function getCategoriesData() {
        var gr = new GlideRecord('sn_customerservice_category');
        gr.addActiveQuery();
        gr.orderBy('name');
        gr.query();
        
        var categories = [];
        while (gr.next()) {
            categories.push({
                sys_id: gr.getUniqueValue(),
                name: gr.getDisplayValue('name'),
                description: gr.getDisplayValue('description')
            });
        }
        
        return categories;
    }
    
    /**
     * Get agents data
     */
    function getAgentsData() {
        var gr = new GlideRecord('sys_user');
        gr.addActiveQuery();
        gr.addQuery('roles', 'CONTAINS', 'sn_customerservice_agent');
        gr.orderBy('name');
        gr.query();
        
        var agents = [];
        while (gr.next()) {
            agents.push({
                sys_id: gr.getUniqueValue(),
                name: gr.getDisplayValue('name'),
                email: gr.getDisplayValue('email')
            });
        }
        
        return agents;
    }
    
    /**
     * Search customers
     */
    function searchCustomers() {
        try {
            var query = input.query || '';
            
            if (query.length < 2) {
                data.success = true;
                data.customers = [];
                return;
            }
            
            var gr = new GlideRecord('sys_user');
            gr.addActiveQuery();
            var qc = gr.addQuery('name', 'CONTAINS', query);
            qc.addOrCondition('email', 'CONTAINS', query);
            gr.orderBy('name');
            gr.setLimit(10);
            gr.query();
            
            var customers = [];
            while (gr.next()) {
                customers.push({
                    sys_id: gr.getUniqueValue(),
                    name: gr.getDisplayValue('name'),
                    email: gr.getDisplayValue('email')
                });
            }
            
            data.success = true;
            data.customers = customers;
            
        } catch (error) {
            gs.error('Search Customers Error: ' + error.message);
            data.success = false;
            data.customers = [];
        }
    }
    
    /**
     * Save user preference
     */
    function saveUserPreference() {
        try {
            var preference = input.preference;
            var value = input.value;
            
            gs.getUser().setPreference('case_management.' + preference, value);
            
            data.success = true;
            
        } catch (error) {
            gs.error('Save User Preference Error: ' + error.message);
            data.success = false;
        }
    }
    
    /**
     * Save filter preset
     */
    function saveFilterPreset() {
        try {
            var name = input.name;
            var filters = input.filters;
            var searchQuery = input.searchQuery;
            
            var preset = {
                name: name,
                filters: filters,
                searchQuery: searchQuery,
                created: new GlideDateTime().toString()
            };
            
            gs.getUser().setPreference('case_management.filter_preset.' + name, JSON.stringify(preset));
            
            data.success = true;
            
        } catch (error) {
            gs.error('Save Filter Preset Error: ' + error.message);
            data.success = false;
        }
    }
    
    // =================================================================
    // PERMISSION FUNCTIONS
    // =================================================================
    
    /**
     * Check if user can update case
     */
    function canUpdateCase(caseGr) {
        // Admins and managers can update any case
        if (hasManagerRole()) {
            return true;
        }
        
        // Agents can update their assigned cases
        if (gs.hasRole('sn_customerservice_agent')) {
            return caseGr.getValue('assigned_to') === gs.getUserID();
        }
        
        return false;
    }
    
    /**
     * Check if user has manager role
     */
    function hasManagerRole() {
        return gs.hasRole('admin') || 
               gs.hasRole('sn_customerservice_manager') ||
               gs.hasRole('em_manager') ||
               gs.hasRole('em_admin');
    }
    
    /**
     * Check if field is updateable
     */
    function isUpdateableField(field) {
        var updateableFields = [
            'short_description',
            'description',
            'state',
            'priority',
            'category',
            'subcategory',
            'assigned_to',
            'due_date',
            'close_notes',
            'resolution'
        ];
        
        return updateableFields.indexOf(field) !== -1;
    }
    
    // =================================================================
    // HELPER FUNCTIONS
    // =================================================================
    
    /**
     * Set due date based on priority
     */
    function setDueDate(gr, priority) {
        var hours = 24; // Default 24 hours
        
        switch (priority) {
            case '1': // Critical
                hours = 4;
                break;
            case '2': // High
                hours = 8;
                break;
            case '3': // Moderate
                hours = 24;
                break;
            case '4': // Low
                hours = 72;
                break;
        }
        
        var dueDate = new GlideDateTime();
        dueDate.addHours(hours);
        gr.setValue('due_date', dueDate);
    }
    
    /**
     * Get manager for escalation
     */
    function getManagerForEscalation() {
        var manager = new GlideRecord('sys_user');
        manager.addActiveQuery();
        manager.addQuery('roles', 'CONTAINS', 'sn_customerservice_manager');
        manager.setLimit(1);
        manager.query();
        
        return manager.next() ? manager.getUniqueValue() : '';
    }
    
    /**
     * Get state label
     */
    function getStateLabel(state) {
        var labels = {
            '1': 'New',
            '2': 'In Progress',
            '3': 'On Hold',
            '6': 'Resolved',
            '7': 'Closed',
            '8': 'Canceled'
        };
        return labels[state] || 'Unknown';
    }
    
    /**
     * Get priority label
     */
    function getPriorityLabel(priority) {
        var labels = {
            '1': 'Critical',
            '2': 'High',
            '3': 'Moderate',
            '4': 'Low'
        };
        return labels[priority] || 'Unknown';
    }
    
    // =================================================================
    // NOTIFICATION FUNCTIONS
    // =================================================================
    
    /**
     * Send case created notification
     */
    function sendCaseCreatedNotification(caseId) {
        // Implementation would depend on your notification system
        gs.eventQueue('case.created', null, caseId);
    }
    
    /**
     * Send case assigned notification
     */
    function sendCaseAssignedNotification(caseId) {
        gs.eventQueue('case.assigned', null, caseId);
    }
    
    /**
     * Send case escalated notification
     */
    function sendCaseEscalatedNotification(caseId) {
        gs.eventQueue('case.escalated', null, caseId);
    }
    
    /**
     * Send case closed notification
     */
    function sendCaseClosedNotification(caseId) {
        gs.eventQueue('case.closed', null, caseId);
    }
    
})();