# Case Management Widget - README

## Overview
Complete case lifecycle management widget for ServiceNow Service Portal, providing comprehensive case management capabilities with multiple view modes and advanced features.

## Features
- **Multiple View Modes**: List view, Grid view, and Kanban board
- **Advanced Filtering**: Search, status, priority, assignment, and date filters
- **Dashboard Summary**: Real-time case statistics and metrics
- **Bulk Operations**: Select multiple cases for bulk actions
- **Responsive Design**: Works perfectly on all devices
- **Real-time Updates**: Live data refresh and notifications
- **Export Capabilities**: CSV export functionality
- **Drag & Drop**: Kanban board with case status updates
- **Security**: Role-based access control and permissions

## Components

### 1. HTML Template (`html.html`)
- Modern responsive layout with multiple view modes
- Advanced filtering and search interface
- Dashboard summary cards with key metrics
- Interactive tables, grid cards, and kanban boards
- Bulk action controls and pagination

### 2. Client Controller (`client-controller.js`)
- AngularJS controller with comprehensive functionality
- View management (list, grid, kanban)
- Search and filtering logic
- Bulk operations and case actions
- Real-time data updates
- Export and print capabilities

### 3. Server Script (`server-script.js`)
- Complete backend data operations
- Database queries with GlideRecord
- Security and permission checking
- Case CRUD operations
- Bulk update functionality
- CSV export generation

### 4. Styles (`styles.scss`)
- Complete responsive CSS framework
- Modern design with gradients and shadows
- Multiple view mode styling
- Mobile-responsive breakpoints
- Print styles and accessibility features

## Installation

### Method 1: Manual Installation
1. Navigate to **Service Portal > Widgets**
2. Click **New** to create a new widget
3. Set the following properties:
   - **Widget ID**: `case_management`
   - **Widget Name**: `Case Management`
   - **Widget Description**: `Complete case lifecycle management with multiple views`
4. Copy and paste each component:
   - **Template**: Copy content from `html.html`
   - **Client Controller**: Copy content from `client-controller.js`
   - **Server Script**: Copy content from `server-script.js`
   - **CSS - SCSS**: Copy content from `styles.scss`
5. Click **Submit** to save the widget

### Method 2: Automated Installation
Run the master setup script which will automatically create this widget along with the complete portal infrastructure.

## Configuration

### Widget Options
The widget supports several configuration options that can be set when adding it to a page:

```javascript
{
  "default_view": "list",           // Default view mode: "list", "grid", "kanban"
  "page_size": 20,                  // Number of cases per page
  "show_dashboard": true,           // Show summary dashboard
  "enable_bulk_actions": true,      // Enable bulk operations
  "enable_export": true,            // Enable CSV export
  "refresh_interval": 30000,        // Auto-refresh interval (ms)
  "allowed_priorities": [1,2,3,4],  // Allowed priority values
  "allowed_statuses": [1,2,3,6,7],  // Allowed status values
  "default_sort": "opened_at",      // Default sort field
  "default_order": "desc"           // Default sort order
}
```

### Permissions
The widget respects ServiceNow's built-in security model:
- **Read Access**: `sn_customerservice_case.read`
- **Write Access**: `sn_customerservice_case.write`
- **Admin Access**: `sn_customerservice_case.admin`

## Usage Examples

### Basic Usage on Portal Page
```html
<div class="row">
  <div class="col-md-12">
    <widget id="case_management"></widget>
  </div>
</div>
```

### Custom Configuration
```html
<widget id="case_management" options='{
  "default_view": "kanban",
  "page_size": 10,
  "show_dashboard": false,
  "enable_bulk_actions": false
}'></widget>
```

### Advanced Integration
```javascript
// Access widget from parent page
$scope.$on('case.selected', function(event, caseData) {
  // Handle case selection
  console.log('Selected case:', caseData);
});

$scope.$on('case.updated', function(event, caseData) {
  // Handle case updates
  console.log('Updated case:', caseData);
});
```

## API Reference

### Client-Side Methods
```javascript
// Refresh case data
$scope.refreshCases();

// Change view mode
$scope.setView('kanban');

// Apply filters
$scope.applyFilters({
  status: '2',
  priority: '1',
  assigned_to: 'user_sys_id'
});

// Export cases
$scope.exportCases('csv');

// Bulk update
$scope.bulkUpdateCases(['case1_id', 'case2_id'], {
  status: '3',
  assigned_to: 'new_user_id'
});
```

### Server-Side Functions
```javascript
// Get filtered cases
getCases(filters, sort, limit, offset)

// Update case status
updateCaseStatus(caseId, newStatus)

// Bulk update cases
bulkUpdateCases(caseIds, updateData)

// Export cases to CSV
exportCasesToCSV(filters)

// Get case statistics
getCaseStatistics(filters)
```

## Customization

### Adding Custom Fields
1. Update the server script to include additional fields in queries
2. Modify the HTML template to display new fields
3. Update the client controller for any new functionality
4. Add CSS styling for new elements

### Custom Actions
Add new case actions by extending the client controller:

```javascript
$scope.customAction = function(caseObj) {
  // Custom action logic
  var action = {
    action: 'custom_action',
    case_id: caseObj.sys_id,
    data: {
      // Custom data
    }
  };
  
  $scope.server.update().then(function(response) {
    // Handle response
  });
};
```

### Styling Customization
The SCSS file uses CSS custom properties for easy theming:

```scss
.case-management-widget {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #28a745;
  --warning-color: #ffc107;
  --danger-color: #dc3545;
  --info-color: #17a2b8;
}
```

## Browser Support
- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+
- Internet Explorer 11 (limited support)

## Performance Notes
- Uses server-side pagination for large datasets
- Implements lazy loading for improved performance
- Optimized database queries with proper indexing
- Client-side caching for frequently accessed data

## Troubleshooting

### Common Issues

**Widget not loading:**
- Check console for JavaScript errors
- Verify all dependencies are available
- Ensure proper permissions are set

**Data not displaying:**
- Verify table access permissions
- Check server script for errors
- Confirm proper ACL configuration

**Styling issues:**
- Clear browser cache
- Check for CSS conflicts
- Verify SCSS compilation

**Performance issues:**
- Enable database indexing on frequently queried fields
- Implement proper pagination
- Consider data archiving for old cases

### Debug Mode
Enable debug mode by setting the widget option:
```json
{
  "debug_mode": true
}
```

This will enable console logging and additional error information.

## Version History
- **v1.0** - Initial release with basic functionality
- **v1.1** - Added kanban view and drag-and-drop
- **v1.2** - Enhanced filtering and search capabilities
- **v1.3** - Added bulk operations and export functionality
- **v1.4** - Mobile responsiveness and accessibility improvements
- **v1.5** - Performance optimizations and caching

## Support
For technical support and feature requests, please contact your ServiceNow administrator or development team.

## License
This widget is provided as-is for internal organizational use. Modify and distribute according to your organization's policies.