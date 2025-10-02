# ServiceNow Engagement Center - Installation Guide

## Overview

This installation guide provides step-by-step instructions for deploying the ServiceNow Engagement Center portal. The guide covers three installation methods: automated, manual, and update set deployment.

## Pre-Installation Requirements

### System Requirements

#### ServiceNow Instance Requirements
- **ServiceNow Version**: New York (or later) recommended
- **Instance Type**: Developer, Test, or Production instance
- **Database**: MySQL 8.0+ or MariaDB 10.3+
- **Performance**: Minimum 4GB RAM, recommended 8GB+

#### Required Plugins
Before installation, ensure the following plugins are activated:

1. **Customer Service Management (CSM)**
   - Plugin ID: `com.sn_customerservice`
   - Version: Latest available
   - Dependencies: ITSM, Service Portal

2. **Service Portal** 
   - Plugin ID: `com.glideapp.servicecatalog.service-portal`
   - Version: Latest available
   - Dependencies: None

3. **Knowledge Management**
   - Plugin ID: `com.snc.knowledge_serviceportal`
   - Version: Latest available
   - Dependencies: Knowledge Management base

#### User Permissions
The installing user must have the following roles:
- `admin` (System Administrator)
- `portal_admin` (Service Portal Administrator)
- `knowledge_admin` (Knowledge Administrator)

#### Browser Compatibility
- **Chrome**: Version 80 or later
- **Firefox**: Version 75 or later
- **Safari**: Version 13 or later
- **Edge**: Version 80 or later (Chromium-based)

### Pre-Installation Checklist

Before beginning installation, verify:

- [ ] ServiceNow instance is accessible and running
- [ ] Required plugins are activated and functioning
- [ ] User has administrative privileges
- [ ] Database backup is available (production environments)
- [ ] Development/test environment available for testing
- [ ] Network connectivity is stable
- [ ] Browser meets compatibility requirements

## Installation Methods

### Method 1: Automated Installation (Recommended)

The automated installation method uses the master setup script to install and configure all components in a single operation.

#### Step 1: Access Background Scripts
1. Login to your ServiceNow instance as an administrator
2. Navigate to **System Definition > Scripts - Background**
3. This opens the background script execution interface

#### Step 2: Prepare Installation Script
1. Open the file `01-setup-scripts/MASTER-SETUP-SCRIPT.js` from the project folder
2. Copy the entire script content to clipboard
3. Paste the script into the "Run script" field in ServiceNow

#### Step 3: Execute Installation
1. Click **Run script** button
2. Monitor the progress in the output window
3. Installation typically takes 5-10 minutes
4. Do not navigate away from the page during installation

#### Step 4: Review Installation Results
The script will output detailed information about:
- Components installed successfully
- Any warnings or issues encountered
- Configuration settings applied
- Next steps for post-installation setup

#### Example Output
```
=== ServiceNow Engagement Center Installation ===
Started: 2024-12-19 10:30:00

✓ Creating portal record...
✓ Installing widgets (3/3)...
✓ Creating portal pages (5/5)...
✓ Applying theme and CSS...
✓ Configuring security roles...
✓ Setting up test data...
✓ Configuring navigation...

Installation completed successfully!
Total time: 7 minutes 32 seconds

Portal URL: https://yourinstance.service-now.com/customer_engagement_portal
Admin access: https://yourinstance.service-now.com/sp_config/?id=customer_engagement_portal
```

#### Step 5: Verify Installation
1. Navigate to the portal URL provided in the output
2. Login with a test account
3. Verify all components load correctly
4. Test basic functionality (case creation, knowledge search)

### Method 2: Manual Component Installation

Manual installation allows for step-by-step component installation and customization.

#### Phase 1: Portal Setup (01-setup-scripts/)

**Step 1: Create Portal Record**
1. Navigate to **Service Portal > Portals**
2. Click **New** to create a new portal
3. Configure the portal settings:
   ```
   Title: Customer Engagement Portal
   URL suffix: customer_engagement_portal
   Theme: Stock (will be customized later)
   Home page: index (will be customized)
   Login page: login
   ```
4. Save the portal record

**Step 2: Enable Required System Properties**
1. Navigate to **System Properties > System Properties**
2. Search for and configure:
   ```
   glide.service_portal.enabled = true
   glide.knowman.enabled = true
   com.snc.sn_customerservice.enabled = true
   ```

#### Phase 2: Widget Installation (03-widgets/)

**Step 1: Install Knowledge Search Widget**
1. Navigate to **Service Portal > Widgets**
2. Click **New** to create a widget
3. Configure widget properties:
   ```
   Widget Name: Knowledge Search
   Widget ID: knowledge_search_cs
   Description: Advanced knowledge base search widget
   ```
4. Copy content from `03-widgets/knowledge-search/html.html` to HTML field
5. Copy content from `03-widgets/knowledge-search/client-controller.js` to Client controller field
6. Copy content from `03-widgets/knowledge-search/server-script.js` to Server script field
7. Copy content from `03-widgets/knowledge-search/styles.scss` to CSS field
8. Test the widget in Widget Editor

**Step 2: Install Case Management Widget**
Follow similar process for case management widget:
1. Create new widget with ID: `case_management_cs`
2. Copy all component files from `03-widgets/case-management/`
3. Configure widget dependencies and options
4. Test functionality

**Step 3: Install Quick Actions Widget**
1. Create widget with ID: `quick_actions_cs`
2. Copy content from `03-widgets/quick-actions/html.html`
3. Configure action items and permissions
4. Test widget functionality

#### Phase 3: Page Configuration (04-pages/)

**Step 1: Create Portal Pages**
Run the automated page creation script:
1. Navigate to **System Definition > Scripts - Background**
2. Copy and execute `04-pages/create-pages.js`
3. This creates all required portal pages with proper navigation

**Alternative Manual Method:**
1. Navigate to **Service Portal > Pages**
2. Create each page individually:
   - Home page (`index`)
   - Cases page (`cases`)
   - Knowledge page (`knowledge`)
   - Dashboard page (`dashboard`)
   - Profile page (`profile`)

#### Phase 4: Theme and Styling (05-themes-css/)

**Step 1: Create Custom Theme**
1. Navigate to **Service Portal > Themes**
2. Clone the "Stock" theme
3. Name it "Customer Service Theme"
4. Modify theme CSS with content from `05-themes-css/main-theme.css`

**Step 2: Apply Theme to Portal**
1. Navigate to **Service Portal > Portals**
2. Edit the Customer Engagement Portal
3. Change theme to "Customer Service Theme"
4. Save and activate

#### Phase 5: Security Configuration (06-security-roles/)

**Step 1: Create Security Roles**
Execute the security setup script:
1. Run `06-security-roles/create-security-roles.js`
2. This creates all required roles and ACLs

**Manual Alternative:**
1. Navigate to **User Administration > Roles**
2. Create each role individually with proper permissions
3. Configure ACLs for tables and fields
4. Set up role hierarchy

#### Phase 6: Testing Setup (07-testing-validation/)

**Step 1: Install Test Suite**
1. Import test data using provided scripts
2. Configure test user accounts
3. Set up automated testing framework
4. Execute initial validation tests

#### Phase 7: Deployment Configuration (08-deployment/)

**Step 1: Configure Deployment Settings**
1. Set up update sets for component tracking
2. Configure deployment automation
3. Test deployment procedures in development environment

### Method 3: Update Set Installation

For environments that require formal change management, use update sets.

#### Step 1: Generate Update Sets
1. In development instance, capture all changes in update sets
2. Export update sets for each component:
   - Portal configuration update set
   - Widgets update set
   - Pages and navigation update set
   - Theme and CSS update set
   - Security roles update set

#### Step 2: Import Update Sets
1. Login to target instance as administrator
2. Navigate to **System Update Sets > Retrieved Update Sets**
3. Import each update set in order
4. Preview update sets to check for conflicts
5. Commit update sets when ready

#### Step 3: Post-Import Configuration
1. Run post-installation validation scripts
2. Configure instance-specific settings
3. Test all functionality
4. Apply any environment-specific customizations

## Post-Installation Configuration

### Initial Configuration Tasks

#### 1. Portal Access Configuration
```javascript
// Configure portal access
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'customer_engagement_portal');
portal.query();
if (portal.next()) {
    portal.login_page = 'login';
    portal.title = 'Customer Engagement Portal';
    portal.update();
}
```

#### 2. Default User Setup
Create default test users for each role:
```javascript
// Create test users
var users = [
    {user_id: 'cs_agent_test', roles: ['sn_customerservice_agent']},
    {user_id: 'cs_manager_test', roles: ['sn_customerservice_manager']},
    {user_id: 'portal_user_test', roles: ['sn_customerservice_customer']}
];
```

#### 3. Sample Data Creation
```javascript
// Create sample cases and knowledge articles
// Run sample data scripts from testing folder
```

### Navigation Menu Configuration

#### Configure Portal Menu
1. Navigate to **Service Portal > Portals**
2. Edit Customer Engagement Portal
3. Configure header menu:
   ```
   - Home
   - My Cases  
   - Knowledge Base
   - Create Case
   - Dashboard (managers only)
   ```

#### Configure Widget Placement
1. Edit each portal page
2. Add appropriate widgets to containers
3. Configure widget options and properties
4. Test responsive behavior

### Security Configuration

#### Role Assignment
Assign users to appropriate roles:
- **Customer Service Agents**: `sn_customerservice_agent`
- **Customer Service Managers**: `sn_customerservice_manager` 
- **Portal Customers**: `sn_customerservice_customer`
- **Knowledge Managers**: `knowledge_manager_cs`

#### ACL Validation
Verify Access Control Lists are functioning:
1. Test table access with different roles
2. Verify field-level security
3. Test row-level security rules
4. Validate UI action permissions

## Validation and Testing

### Functional Testing

#### Portal Access Test
1. **Test Portal URL**: Navigate to portal URL
2. **Test Authentication**: Login with different user types
3. **Test Navigation**: Verify all menu items work
4. **Test Responsive Design**: Test on different screen sizes

#### Widget Functionality Test
1. **Knowledge Search Widget**:
   - Search for articles
   - Test filters and sorting
   - Verify article display
   - Test rating functionality

2. **Case Management Widget**:
   - Create new cases
   - Search and filter cases
   - Update case details
   - Test bulk operations

3. **Quick Actions Widget**:
   - Test all action buttons
   - Verify security restrictions
   - Test modal interactions

#### Page Functionality Test
1. **Home Page**: Verify dashboard widgets and navigation
2. **Cases Page**: Test case management features
3. **Knowledge Page**: Test knowledge base functionality
4. **User Profile**: Test profile management

### Performance Testing

#### Load Testing
1. **Concurrent Users**: Test with multiple simultaneous users
2. **Large Datasets**: Test with large numbers of cases/articles
3. **Complex Queries**: Test advanced search and filtering
4. **Response Times**: Measure page load and action response times

#### Browser Compatibility Testing
Test portal functionality across supported browsers:
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

### Security Testing

#### Authentication Testing
1. Test login/logout functionality
2. Verify session management
3. Test password reset functionality
4. Verify role-based access

#### Authorization Testing
1. Test role-based menu visibility
2. Verify data access restrictions
3. Test field-level security
4. Validate UI action permissions

## Troubleshooting Common Issues

### Portal Not Loading

**Issue**: Portal displays blank page or error
**Solutions**:
1. Check portal active status
2. Verify theme configuration
3. Check JavaScript console for errors
4. Validate user permissions

### Widgets Not Displaying

**Issue**: Widget containers empty or showing errors
**Solutions**:
1. Check widget configuration
2. Verify server script syntax
3. Check ACL permissions
4. Review dependency configuration

### Performance Issues

**Issue**: Slow page loading or timeouts
**Solutions**:
1. Optimize database queries
2. Enable appropriate caching
3. Check system resources
4. Review code efficiency

### Authentication Problems

**Issue**: Users cannot login or access features
**Solutions**:
1. Verify user role assignments
2. Check ACL configurations
3. Review authentication settings
4. Validate group memberships

## Rollback Procedures

### Automated Rollback
If using the automated installation:
1. Navigate to **System Definition > Scripts - Background**
2. Run the rollback script (included in deployment package)
3. This removes all components and restores original configuration

### Manual Rollback
For manual installations:
1. **Remove Portal**: Delete portal record and associated pages
2. **Remove Widgets**: Delete custom widgets
3. **Remove Roles**: Delete custom roles (carefully - check dependencies)
4. **Restore Theme**: Revert to original theme
5. **Remove Test Data**: Clean up any test data created

### Update Set Rollback
For update set installations:
1. Navigate to **System Update Sets > Committed Update Sets**
2. Find the committed update sets for this installation
3. Use "Back out" functionality to reverse changes
4. This may require backing out in reverse order

## Support and Maintenance

### Regular Maintenance Tasks
- **Weekly**: Review system performance and error logs
- **Monthly**: Update knowledge base content and validate security settings
- **Quarterly**: Review user access and permissions, apply platform updates
- **Annually**: Comprehensive security audit and performance optimization

### Monitoring and Alerting
Set up monitoring for:
- Portal availability and response times
- User login and access patterns
- System errors and exceptions
- Performance metrics and trends

### Support Contacts
- **Technical Issues**: ServiceNow System Administrator
- **Business Issues**: Customer Service Manager
- **Training**: User Training Team
- **Emergency**: IT Service Desk

## Next Steps

After successful installation:

1. **User Training**: Provide training for end users on portal functionality
2. **Content Population**: Populate knowledge base with relevant articles
3. **Process Integration**: Integrate with existing business processes
4. **Customization**: Implement organization-specific customizations
5. **Go-Live Planning**: Plan production deployment and go-live activities

## Appendices

### Appendix A: Configuration Reference
Complete list of configuration options and their default values.

### Appendix B: API Reference
Documentation for available REST APIs and integration points.

### Appendix C: Troubleshooting Scripts
Collection of diagnostic and troubleshooting scripts.

### Appendix D: Performance Tuning Guide
Detailed performance optimization recommendations.

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Next Review**: [Date + 3 months]  
**Owner**: ServiceNow Development Team