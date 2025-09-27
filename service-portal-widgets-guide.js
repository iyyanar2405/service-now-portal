/**
 * ServiceNow Service Portal Widget Development Guide
 * Complete examples for Client Controllers, Server Scripts, CSS/HTML, and Angular.js
 * 
 * @author ServiceNow Developer
 * @date 2025-09-22
 * @version 1.0
 */

// ============================================================================
// 1. SERVICE PORTAL WIDGET STRUCTURE
// ============================================================================

/**
 * Widget Structure Overview:
 * - HTML Template: User interface markup
 * - CSS/SCSS: Styling and responsive design
 * - Client Controller: Client-side JavaScript (AngularJS)
 * - Server Script: Server-side JavaScript
 * - Option Schema: Widget configuration options
 * - Demo Data: Test data for widget development
 */

// ============================================================================
// 2. CLIENT CONTROLLER EXAMPLES
// ============================================================================

/**
 * Basic Client Controller Template
 * File: Client Controller
 */
function ClientController($scope, $http, spUtil, $timeout, $location, $window) {
    
    /* Widget Controller Properties */
    var c = this;
    
    // Initialize widget data
    c.data = c.data || {};
    c.options = c.options || {};
    
    // Widget state management
    c.loading = false;
    c.error = null;
    c.currentPage = 1;
    c.itemsPerPage = 10;
    
    // Form data
    c.formData = {
        search: '',
        filters: {},
        selectedItems: []
    };
    
    /* Initialization */
    c.init = function() {
        c.loadInitialData();
        c.setupEventListeners();
        c.configureWidget();
    };
    
    /* Data Loading Methods */
    c.loadInitialData = function() {
        c.loading = true;
        c.error = null;
        
        // Get server data
        c.server.get({
            action: 'load_data',
            page: c.currentPage,
            limit: c.itemsPerPage,
            search: c.formData.search
        }).then(function(response) {
            c.data.items = response.data.items || [];
            c.data.totalCount = response.data.totalCount || 0;
            c.data.hasMore = response.data.hasMore || false;
            c.loading = false;
        }).catch(function(error) {
            c.error = 'Failed to load data: ' + error.message;
            c.loading = false;
        });
    };
    
    /* Search and Filter Methods */
    c.performSearch = function() {
        c.currentPage = 1;
        c.loadInitialData();
    };
    
    c.clearSearch = function() {
        c.formData.search = '';
        c.formData.filters = {};
        c.performSearch();
    };
    
    c.applyFilter = function(filterKey, filterValue) {
        c.formData.filters[filterKey] = filterValue;
        c.performSearch();
    };
    
    /* Item Management */
    c.selectItem = function(item) {
        var index = c.formData.selectedItems.indexOf(item.sys_id);
        if (index > -1) {
            c.formData.selectedItems.splice(index, 1);
        } else {
            c.formData.selectedItems.push(item.sys_id);
        }
    };
    
    c.isItemSelected = function(item) {
        return c.formData.selectedItems.indexOf(item.sys_id) > -1;
    };
    
    c.selectAll = function() {
        if (c.allSelected()) {
            c.formData.selectedItems = [];
        } else {
            c.formData.selectedItems = c.data.items.map(function(item) {
                return item.sys_id;
            });
        }
    };
    
    c.allSelected = function() {
        return c.data.items && c.data.items.length > 0 && 
               c.formData.selectedItems.length === c.data.items.length;
    };
    
    /* Pagination */
    c.loadMore = function() {
        if (c.data.hasMore && !c.loading) {
            c.currentPage++;
            c.loading = true;
            
            c.server.get({
                action: 'load_data',
                page: c.currentPage,
                limit: c.itemsPerPage,
                search: c.formData.search
            }).then(function(response) {
                c.data.items = c.data.items.concat(response.data.items || []);
                c.data.hasMore = response.data.hasMore || false;
                c.loading = false;
            });
        }
    };
    
    /* CRUD Operations */
    c.createItem = function(itemData) {
        c.loading = true;
        
        c.server.get({
            action: 'create_item',
            data: itemData
        }).then(function(response) {
            if (response.data.success) {
                c.data.items.unshift(response.data.item);
                spUtil.addInfoMessage('Item created successfully');
                c.closeModal();
            } else {
                c.error = response.data.error || 'Failed to create item';
            }
            c.loading = false;
        });
    };
    
    c.updateItem = function(itemId, updateData) {
        c.loading = true;
        
        c.server.get({
            action: 'update_item',
            item_id: itemId,
            data: updateData
        }).then(function(response) {
            if (response.data.success) {
                // Update item in local array
                var index = c.data.items.findIndex(function(item) {
                    return item.sys_id === itemId;
                });
                if (index > -1) {
                    c.data.items[index] = response.data.item;
                }
                spUtil.addInfoMessage('Item updated successfully');
            } else {
                c.error = response.data.error || 'Failed to update item';
            }
            c.loading = false;
        });
    };
    
    c.deleteItem = function(itemId) {
        if (confirm('Are you sure you want to delete this item?')) {
            c.loading = true;
            
            c.server.get({
                action: 'delete_item',
                item_id: itemId
            }).then(function(response) {
                if (response.data.success) {
                    // Remove from local array
                    c.data.items = c.data.items.filter(function(item) {
                        return item.sys_id !== itemId;
                    });
                    spUtil.addInfoMessage('Item deleted successfully');
                } else {
                    c.error = response.data.error || 'Failed to delete item';
                }
                c.loading = false;
            });
        }
    };
    
    /* Modal and UI Methods */
    c.openModal = function(modalId, item) {
        c.selectedItem = item || {};
        c.modalAction = item ? 'edit' : 'create';
        $('#' + modalId).modal('show');
    };
    
    c.closeModal = function() {
        $('.modal').modal('hide');
        c.selectedItem = {};
        c.error = null;
    };
    
    /* Navigation */
    c.navigateToItem = function(item) {
        $location.path('/item/' + item.sys_id);
    };
    
    c.openInNewWindow = function(url) {
        $window.open(url, '_blank');
    };
    
    /* Utility Methods */
    c.formatDate = function(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString();
    };
    
    c.formatCurrency = function(amount) {
        if (!amount) return '$0.00';
        return '$' + parseFloat(amount).toFixed(2);
    };
    
    c.truncateText = function(text, length) {
        if (!text) return '';
        return text.length > length ? text.substring(0, length) + '...' : text;
    };
    
    /* Event Listeners */
    c.setupEventListeners = function() {
        // Listen for widget refresh events
        $scope.$on('widget.refresh', function() {
            c.loadInitialData();
        });
        
        // Listen for external data updates
        $scope.$on('data.updated', function(event, data) {
            if (data.table === c.options.table) {
                c.loadInitialData();
            }
        });
        
        // Cleanup on destroy
        $scope.$on('$destroy', function() {
            // Clean up any intervals, listeners, etc.
        });
    };
    
    /* Widget Configuration */
    c.configureWidget = function() {
        // Apply widget options
        c.title = c.options.title || 'Default Title';
        c.showSearch = c.options.show_search !== 'false';
        c.allowSelection = c.options.allow_selection === 'true';
        c.itemsPerPage = parseInt(c.options.items_per_page) || 10;
    };
    
    /* Advanced Features */
    c.exportData = function(format) {
        var exportData = {
            action: 'export_data',
            format: format,
            items: c.formData.selectedItems.length > 0 ? 
                   c.formData.selectedItems : 
                   c.data.items.map(function(item) { return item.sys_id; })
        };
        
        c.server.get(exportData).then(function(response) {
            if (response.data.success) {
                // Download file
                var blob = new Blob([response.data.content], {
                    type: response.data.mimeType
                });
                var url = window.URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = response.data.filename;
                a.click();
                window.URL.revokeObjectURL(url);
            }
        });
    };
    
    c.refreshWidget = function() {
        c.loadInitialData();
        spUtil.addInfoMessage('Widget refreshed');
    };
    
    // Auto-refresh functionality
    c.startAutoRefresh = function(interval) {
        c.autoRefreshInterval = setInterval(function() {
            $scope.$apply(function() {
                c.loadInitialData();
            });
        }, interval * 1000);
    };
    
    c.stopAutoRefresh = function() {
        if (c.autoRefreshInterval) {
            clearInterval(c.autoRefreshInterval);
            c.autoRefreshInterval = null;
        }
    };
    
    /* Initialize widget */
    c.init();
}

/**
 * Advanced Client Controller with Form Handling
 * File: Client Controller
 */
function FormClientController($scope, $http, spUtil, $q) {
    var c = this;
    
    // Form configuration
    c.formConfig = {
        fields: c.data.fields || [],
        sections: c.data.sections || [],
        validation: c.data.validation || {}
    };
    
    // Form data and state
    c.formData = {};
    c.formErrors = {};
    c.formTouched = {};
    c.isSubmitting = false;
    
    /* Form Methods */
    c.initializeForm = function() {
        // Initialize form data from server
        angular.forEach(c.formConfig.fields, function(field) {
            c.formData[field.name] = field.default_value || '';
            if (field.type === 'reference' && field.value) {
                c.loadReferenceDisplay(field);
            }
        });
        
        // Load existing record if editing
        if (c.options.sys_id) {
            c.loadRecord(c.options.sys_id);
        }
    };
    
    c.loadRecord = function(sysId) {
        c.server.get({
            action: 'load_record',
            sys_id: sysId
        }).then(function(response) {
            if (response.data.success) {
                c.formData = response.data.record;
                c.originalData = angular.copy(c.formData);
            }
        });
    };
    
    /* Validation */
    c.validateField = function(fieldName) {
        var field = c.getFieldConfig(fieldName);
        var value = c.formData[fieldName];
        var errors = [];
        
        // Required validation
        if (field.mandatory && (!value || value === '')) {
            errors.push(field.label + ' is required');
        }
        
        // Type-specific validation
        switch (field.type) {
            case 'email':
                if (value && !c.isValidEmail(value)) {
                    errors.push('Please enter a valid email address');
                }
                break;
            case 'phone':
                if (value && !c.isValidPhone(value)) {
                    errors.push('Please enter a valid phone number');
                }
                break;
            case 'integer':
                if (value && !c.isValidInteger(value)) {
                    errors.push('Please enter a valid number');
                }
                break;
        }
        
        // Custom validation
        if (field.validation && field.validation.pattern) {
            var regex = new RegExp(field.validation.pattern);
            if (value && !regex.test(value)) {
                errors.push(field.validation.message || 'Invalid format');
            }
        }
        
        c.formErrors[fieldName] = errors;
        return errors.length === 0;
    };
    
    c.validateForm = function() {
        var isValid = true;
        angular.forEach(c.formConfig.fields, function(field) {
            if (!c.validateField(field.name)) {
                isValid = false;
            }
        });
        return isValid;
    };
    
    /* Field Utilities */
    c.getFieldConfig = function(fieldName) {
        return c.formConfig.fields.find(function(field) {
            return field.name === fieldName;
        });
    };
    
    c.isFieldVisible = function(fieldName) {
        var field = c.getFieldConfig(fieldName);
        if (!field || !field.conditions) return true;
        
        // Evaluate visibility conditions
        return c.evaluateConditions(field.conditions);
    };
    
    c.isFieldReadonly = function(fieldName) {
        var field = c.getFieldConfig(fieldName);
        if (!field) return false;
        
        return field.readonly || 
               (field.readonly_conditions && c.evaluateConditions(field.readonly_conditions));
    };
    
    c.evaluateConditions = function(conditions) {
        // Simple condition evaluation
        return conditions.every(function(condition) {
            var fieldValue = c.formData[condition.field];
            switch (condition.operator) {
                case 'equals':
                    return fieldValue === condition.value;
                case 'not_equals':
                    return fieldValue !== condition.value;
                case 'contains':
                    return fieldValue && fieldValue.indexOf(condition.value) > -1;
                default:
                    return true;
            }
        });
    };
    
    /* Reference Field Handling */
    c.loadReferenceDisplay = function(field) {
        if (!c.formData[field.name]) return;
        
        c.server.get({
            action: 'get_reference_display',
            table: field.reference_table,
            sys_id: c.formData[field.name],
            display_field: field.display_field || 'name'
        }).then(function(response) {
            if (response.data.success) {
                c.formData[field.name + '_display'] = response.data.display_value;
            }
        });
    };
    
    c.searchReference = function(field, searchTerm) {
        return c.server.get({
            action: 'search_reference',
            table: field.reference_table,
            search: searchTerm,
            limit: 20
        }).then(function(response) {
            return response.data.results || [];
        });
    };
    
    /* Form Submission */
    c.submitForm = function() {
        if (!c.validateForm()) {
            spUtil.addErrorMessage('Please correct the errors before submitting');
            return;
        }
        
        c.isSubmitting = true;
        
        var submitData = {
            action: c.options.sys_id ? 'update_record' : 'create_record',
            table: c.options.table,
            data: c.formData
        };
        
        if (c.options.sys_id) {
            submitData.sys_id = c.options.sys_id;
        }
        
        c.server.get(submitData).then(function(response) {
            if (response.data.success) {
                spUtil.addInfoMessage(
                    c.options.sys_id ? 'Record updated successfully' : 'Record created successfully'
                );
                
                // Emit success event
                $scope.$emit('form.submitted', {
                    record: response.data.record,
                    action: c.options.sys_id ? 'update' : 'create'
                });
                
                // Navigate or reset form
                if (c.options.redirect_url) {
                    window.location.href = c.options.redirect_url;
                } else if (!c.options.sys_id) {
                    c.resetForm();
                }
            } else {
                spUtil.addErrorMessage(response.data.error || 'Failed to submit form');
            }
            c.isSubmitting = false;
        }).catch(function(error) {
            spUtil.addErrorMessage('An error occurred while submitting the form');
            c.isSubmitting = false;
        });
    };
    
    c.resetForm = function() {
        c.formData = {};
        c.formErrors = {};
        c.formTouched = {};
        c.initializeForm();
    };
    
    /* Utility Validation Functions */
    c.isValidEmail = function(email) {
        var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };
    
    c.isValidPhone = function(phone) {
        var regex = /^[\+]?[1-9][\d]{0,15}$/;
        return regex.test(phone.replace(/\D/g, ''));
    };
    
    c.isValidInteger = function(value) {
        return /^-?\d+$/.test(value);
    };
    
    /* Initialize */
    c.initializeForm();
}

// ============================================================================
// 3. SERVER SCRIPT EXAMPLES
// ============================================================================

/**
 * Basic Server Script Template
 * File: Server Script
 */
(function() {
    
    /* Server Script Variables */
    data.items = data.items || [];
    data.totalCount = 0;
    data.hasMore = false;
    data.error = null;
    
    /* Input Parameters */
    var action = input.action || 'load_data';
    var page = parseInt(input.page) || 1;
    var limit = parseInt(input.limit) || 10;
    var search = input.search || '';
    var tableName = options.table || 'incident';
    
    /* Main Action Handler */
    switch (action) {
        case 'load_data':
            loadData();
            break;
        case 'create_item':
            createItem();
            break;
        case 'update_item':
            updateItem();
            break;
        case 'delete_item':
            deleteItem();
            break;
        case 'export_data':
            exportData();
            break;
        default:
            data.error = 'Unknown action: ' + action;
    }
    
    /* Data Loading Function */
    function loadData() {
        try {
            var gr = new GlideRecord(tableName);
            
            // Apply search filters
            if (search) {
                var searchQuery = buildSearchQuery(search);
                gr.addEncodedQuery(searchQuery);
            }
            
            // Apply widget-specific filters
            applyFilters(gr);
            
            // Get total count
            gr.query();
            data.totalCount = gr.getRowCount();
            
            // Apply pagination
            var offset = (page - 1) * limit;
            gr.chooseWindow(offset, offset + limit);
            
            // Order results
            var orderBy = options.order_by || 'sys_created_on';
            var orderDirection = options.order_direction || 'DESC';
            
            if (orderDirection.toUpperCase() === 'DESC') {
                gr.orderByDesc(orderBy);
            } else {
                gr.orderBy(orderBy);
            }
            
            gr.query();
            
            // Build results
            var items = [];
            while (gr.next()) {
                items.push(buildItemObject(gr));
            }
            
            data.items = items;
            data.hasMore = (offset + limit) < data.totalCount;
            data.currentPage = page;
            
        } catch (e) {
            data.error = 'Error loading data: ' + e.message;
            gs.error('Widget error: ' + e.message);
        }
    }
    
    /* Item Creation */
    function createItem() {
        try {
            var itemData = input.data || {};
            var gr = new GlideRecord(tableName);
            gr.initialize();
            
            // Set field values
            for (var field in itemData) {
                if (itemData.hasOwnProperty(field) && gr.isValidField(field)) {
                    gr.setValue(field, itemData[field]);
                }
            }
            
            // Apply business rules and validations
            var validationResult = validateRecord(gr, 'create');
            if (!validationResult.valid) {
                data.success = false;
                data.error = validationResult.message;
                return;
            }
            
            var sysId = gr.insert();
            
            if (sysId) {
                // Load the created record
                gr.get(sysId);
                data.success = true;
                data.item = buildItemObject(gr);
                
                // Log creation
                gs.info('Created ' + tableName + ' record: ' + sysId);
                
                // Trigger custom events
                triggerCustomEvent('item.created', {
                    table: tableName,
                    sys_id: sysId,
                    record: data.item
                });
                
            } else {
                data.success = false;
                data.error = 'Failed to create record';
            }
            
        } catch (e) {
            data.success = false;
            data.error = 'Error creating item: ' + e.message;
            gs.error('Widget create error: ' + e.message);
        }
    }
    
    /* Item Update */
    function updateItem() {
        try {
            var itemId = input.item_id;
            var updateData = input.data || {};
            
            if (!itemId) {
                data.success = false;
                data.error = 'Item ID is required';
                return;
            }
            
            var gr = new GlideRecord(tableName);
            if (gr.get(itemId)) {
                
                // Check permissions
                if (!gr.canWrite()) {
                    data.success = false;
                    data.error = 'Insufficient permissions to update this record';
                    return;
                }
                
                // Store original values for audit
                var originalValues = {};
                for (var field in updateData) {
                    if (updateData.hasOwnProperty(field) && gr.isValidField(field)) {
                        originalValues[field] = gr.getValue(field);
                        gr.setValue(field, updateData[field]);
                    }
                }
                
                // Validate update
                var validationResult = validateRecord(gr, 'update');
                if (!validationResult.valid) {
                    data.success = false;
                    data.error = validationResult.message;
                    return;
                }
                
                gr.update();
                
                data.success = true;
                data.item = buildItemObject(gr);
                
                // Log update
                gs.info('Updated ' + tableName + ' record: ' + itemId);
                
                // Trigger events
                triggerCustomEvent('item.updated', {
                    table: tableName,
                    sys_id: itemId,
                    record: data.item,
                    changes: updateData,
                    original: originalValues
                });
                
            } else {
                data.success = false;
                data.error = 'Record not found';
            }
            
        } catch (e) {
            data.success = false;
            data.error = 'Error updating item: ' + e.message;
            gs.error('Widget update error: ' + e.message);
        }
    }
    
    /* Item Deletion */
    function deleteItem() {
        try {
            var itemId = input.item_id;
            
            if (!itemId) {
                data.success = false;
                data.error = 'Item ID is required';
                return;
            }
            
            var gr = new GlideRecord(tableName);
            if (gr.get(itemId)) {
                
                // Check permissions
                if (!gr.canDelete()) {
                    data.success = false;
                    data.error = 'Insufficient permissions to delete this record';
                    return;
                }
                
                // Store record data for event
                var recordData = buildItemObject(gr);
                
                // Perform deletion
                gr.deleteRecord();
                
                data.success = true;
                
                // Log deletion
                gs.info('Deleted ' + tableName + ' record: ' + itemId);
                
                // Trigger events
                triggerCustomEvent('item.deleted', {
                    table: tableName,
                    sys_id: itemId,
                    record: recordData
                });
                
            } else {
                data.success = false;
                data.error = 'Record not found';
            }
            
        } catch (e) {
            data.success = false;
            data.error = 'Error deleting item: ' + e.message;
            gs.error('Widget delete error: ' + e.message);
        }
    }
    
    /* Helper Functions */
    function buildItemObject(gr) {
        var item = {};
        
        // Get basic fields
        item.sys_id = gr.getUniqueValue();
        item.sys_created_on = gr.getDisplayValue('sys_created_on');
        item.sys_updated_on = gr.getDisplayValue('sys_updated_on');
        
        // Get configured fields
        var fields = options.fields ? options.fields.split(',') : [];
        if (fields.length === 0) {
            // Default fields based on table
            fields = getDefaultFields(tableName);
        }
        
        fields.forEach(function(fieldName) {
            fieldName = fieldName.trim();
            if (gr.isValidField(fieldName)) {
                item[fieldName] = gr.getValue(fieldName);
                item[fieldName + '_display'] = gr.getDisplayValue(fieldName);
            }
        });
        
        // Add calculated fields
        item._canRead = gr.canRead();
        item._canWrite = gr.canWrite();
        item._canDelete = gr.canDelete();
        
        return item;
    }
    
    function buildSearchQuery(searchTerm) {
        var searchFields = options.search_fields ? 
                          options.search_fields.split(',') : 
                          getDefaultSearchFields(tableName);
        
        var queryParts = searchFields.map(function(field) {
            return field.trim() + 'CONTAINS' + searchTerm;
        });
        
        return queryParts.join('^OR');
    }
    
    function applyFilters(gr) {
        // Apply widget-specific filters
        if (options.filter_condition) {
            gr.addEncodedQuery(options.filter_condition);
        }
        
        // Apply user-specific filters
        if (options.user_filter === 'true') {
            gr.addQuery('opened_by', gs.getUserID());
        }
        
        // Apply date filters
        if (options.date_filter && options.date_range) {
            var dateField = options.date_filter;
            var daysAgo = parseInt(options.date_range);
            gr.addQuery(dateField, '>=', gs.daysAgoStart(daysAgo));
        }
    }
    
    function validateRecord(gr, operation) {
        var result = { valid: true, message: '' };
        
        // Basic validation
        if (tableName === 'incident') {
            if (!gr.getValue('short_description')) {
                result.valid = false;
                result.message = 'Short description is required';
                return result;
            }
            
            if (operation === 'create' && !gr.getValue('caller_id')) {
                result.valid = false;
                result.message = 'Caller is required';
                return result;
            }
        }
        
        // Custom validation based on options
        if (options.validation_script) {
            try {
                // Execute custom validation script
                var validationFunc = new Function('gr', 'operation', options.validation_script);
                var customResult = validationFunc(gr, operation);
                if (customResult && !customResult.valid) {
                    result = customResult;
                }
            } catch (e) {
                gs.error('Validation script error: ' + e.message);
            }
        }
        
        return result;
    }
    
    function getDefaultFields(table) {
        var defaultFieldMap = {
            'incident': ['number', 'short_description', 'state', 'priority', 'assigned_to', 'caller_id'],
            'sc_request': ['number', 'short_description', 'state', 'priority', 'requested_for'],
            'change_request': ['number', 'short_description', 'state', 'priority', 'assigned_to'],
            'problem': ['number', 'short_description', 'state', 'priority', 'assigned_to']
        };
        
        return defaultFieldMap[table] || ['number', 'short_description', 'state'];
    }
    
    function getDefaultSearchFields(table) {
        var searchFieldMap = {
            'incident': ['number', 'short_description', 'description'],
            'sc_request': ['number', 'short_description', 'description'],
            'change_request': ['number', 'short_description', 'description'],
            'problem': ['number', 'short_description', 'description']
        };
        
        return searchFieldMap[table] || ['number', 'short_description'];
    }
    
    function triggerCustomEvent(eventName, eventData) {
        // Trigger ServiceNow event
        gs.eventQueue(eventName, null, JSON.stringify(eventData));
        
        // Store for widget communication
        if (!data.events) data.events = [];
        data.events.push({
            name: eventName,
            data: eventData,
            timestamp: gs.nowDateTime()
        });
    }
    
    /* Export Functionality */
    function exportData() {
        try {
            var format = input.format || 'csv';
            var itemIds = input.items || [];
            
            var gr = new GlideRecord(tableName);
            if (itemIds.length > 0) {
                gr.addQuery('sys_id', 'IN', itemIds.join(','));
            } else {
                // Export all visible data
                if (search) {
                    gr.addEncodedQuery(buildSearchQuery(search));
                }
                applyFilters(gr);
            }
            
            gr.query();
            
            var exportContent = '';
            var mimeType = 'text/csv';
            var filename = tableName + '_export_' + gs.nowDateTime() + '.csv';
            
            if (format === 'csv') {
                exportContent = generateCSV(gr);
            } else if (format === 'json') {
                exportContent = generateJSON(gr);
                mimeType = 'application/json';
                filename = tableName + '_export_' + gs.nowDateTime() + '.json';
            }
            
            data.success = true;
            data.content = exportContent;
            data.mimeType = mimeType;
            data.filename = filename;
            
        } catch (e) {
            data.success = false;
            data.error = 'Error exporting data: ' + e.message;
        }
    }
    
    function generateCSV(gr) {
        var fields = options.export_fields ? 
                    options.export_fields.split(',') : 
                    getDefaultFields(tableName);
        
        // Header row
        var csv = fields.map(function(field) {
            return '"' + field.trim() + '"';
        }).join(',') + '\n';
        
        // Data rows
        while (gr.next()) {
            var row = fields.map(function(field) {
                var value = gr.getDisplayValue(field.trim()) || '';
                return '"' + value.replace(/"/g, '""') + '"';
            }).join(',');
            csv += row + '\n';
        }
        
        return csv;
    }
    
    function generateJSON(gr) {
        var items = [];
        while (gr.next()) {
            items.push(buildItemObject(gr));
        }
        return JSON.stringify(items, null, 2);
    }
    
})();