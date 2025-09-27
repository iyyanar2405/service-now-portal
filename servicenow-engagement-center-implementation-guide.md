# ServiceNow Engagement Center (EM) - Complete Implementation Guide

## 📋 **Table of Contents**
1. [Overview and Prerequisites](#overview)
2. [Initial Setup and Configuration](#setup)
3. [Portal Creation](#portal-creation)
4. [Widget Development](#widget-development)
5. [Theme Customization](#theme-customization)
6. [User Access and Permissions](#permissions)
7. [Testing and Deployment](#testing)
8. [Troubleshooting](#troubleshooting)

---

## 📖 **1. Overview and Prerequisites** {#overview}

### What is ServiceNow Engagement Center (EM)?
The Engagement Center is ServiceNow's customer-facing portal that provides:
- Self-service capabilities for customers
- Knowledge base access
- Case management
- Chat and collaboration tools
- Mobile-responsive design

### Prerequisites
- [ ] ServiceNow instance (Demo/Developer/Production)
- [ ] Customer Service Management (CSM) plugin activated
- [ ] System Administrator or Portal Developer role
- [ ] Basic knowledge of ServiceNow platform

### Required Plugins
```javascript
// Navigate to: System Definition > Plugins
// Activate these plugins:
1. Customer Service Management (com.sn_customerservice)
2. Service Portal (com.glideapp.servicecatalog.service_portal)
3. Engagement Center (com.sn_csm_ec)
4. Knowledge Management (com.snc.knowledge_management)
```

---

## ⚙️ **2. Initial Setup and Configuration** {#setup}

### Step 2.1: Access ServiceNow Instance
1. **Login to ServiceNow**
   ```
   URL: https://[your-instance].service-now.com
   Username: admin (or your assigned username)
   Password: [your-password]
   ```

2. **Switch to Customer Service Management Application**
   - Navigate to: **All Applications > Customer Service Management**
   - Or search for "Customer Service" in the Application Navigator

### Step 2.2: Enable Engagement Center
1. **Navigate to Engagement Center Setup**
   ```
   Path: Customer Service Management > Engagement Center > Setup
   ```

2. **Click "Activate Engagement Center"**
   - This will enable the EM features on your instance
   - Wait for the activation to complete (may take 5-10 minutes)

3. **Verify Activation**
   ```sql
   -- Check if plugin is active
   SELECT * FROM sys_plugins WHERE source = 'com.sn_csm_ec' AND state = 'active';
   ```

### Step 2.3: Configure Basic Settings
1. **Access EM Configuration**
   ```
   Navigate to: Customer Service Management > Engagement Center > Configuration
   ```

2. **Set Global Properties**
   ```javascript
   // Key properties to configure:
   - glide.cs.enable_engagement_center = true
   - glide.cs.ec.default_portal = customer_service
   - glide.cs.ec.enable_chat = true
   - glide.cs.ec.enable_knowledge = true
   ```

---

## 🏗️ **3. Portal Creation** {#portal-creation}

### Step 3.1: Create New Portal
1. **Navigate to Service Portal Designer**
   ```
   Path: Service Portal > Portals
   ```

2. **Create New Portal**
   - Click **"New"** button
   - Fill in portal details:

   ```javascript
   Portal Details:
   - Name: Customer Service Portal
   - URL Suffix: customer_service
   - Title: Customer Support
   - Description: Self-service portal for customers
   - Theme: Service Portal Bootstrap Theme
   - Default Page: home
   ```

3. **Configure Portal Properties**
   ```javascript
   Portal Properties:
   {
     "title": "Customer Service Portal",
     "logo": "/attachment_link/logo.png",
     "favicon": "/favicon.ico",
     "enable_rtl": false,
     "enable_debug": false,
     "login_page": "login",
     "search_landing_page": "search"
   }
   ```

### Step 3.2: Set Up Portal Pages
1. **Create Home Page**
   ```
   Page Details:
   - ID: home
   - Title: Home
   - Short Description: Portal home page
   - Template: Landing Page
   ```

2. **Add Essential Pages**
   ```javascript
   Required Pages:
   - home (Landing page)
   - kb_search (Knowledge base search)
   - case_list (Customer cases)
   - case_detail (Case details)
   - new_case (Create new case)
   - contact (Contact information)
   - login (Login page)
   ```

### Step 3.3: Configure Page Layouts
1. **Home Page Layout**
   ```html
   <!-- 12-column Bootstrap layout -->
   <div class="container-fluid">
     <div class="row">
       <!-- Header Section -->
       <div class="col-md-12">
         <widget id="em-header"></widget>
       </div>
       
       <!-- Main Content -->
       <div class="col-md-8">
         <widget id="em-knowledge-search"></widget>
         <widget id="em-popular-articles"></widget>
       </div>
       
       <!-- Sidebar -->
       <div class="col-md-4">
         <widget id="em-quick-actions"></widget>
         <widget id="em-recent-cases"></widget>
       </div>
       
       <!-- Footer -->
       <div class="col-md-12">
         <widget id="em-footer"></widget>
       </div>
     </div>
   </div>
   ```

---

## 🧩 **4. Widget Development** {#widget-development}

### Step 4.1: Create Essential Widgets

#### Widget 1: Knowledge Search Widget
1. **Create Widget**
   ```
   Navigate to: Service Portal > Widgets
   Click: New
   ```

2. **Widget Configuration**
   ```javascript
   Widget Details:
   - ID: em_knowledge_search
   - Name: Knowledge Search
   - Description: Search knowledge base articles
   - Data Table: kb_knowledge
   ```

3. **HTML Template**
   ```html
   <div class="panel panel-default">
     <div class="panel-heading">
       <h3 class="panel-title">
         <i class="fa fa-search"></i> Search Knowledge Base
       </h3>
     </div>
     <div class="panel-body">
       <form ng-submit="c.performSearch()">
         <div class="input-group">
           <input type="text" 
                  class="form-control" 
                  ng-model="c.searchTerm"
                  placeholder="Search for articles..."
                  required>
           <span class="input-group-btn">
             <button class="btn btn-primary" type="submit">
               <i class="fa fa-search"></i>
             </button>
           </span>
         </div>
       </form>
       
       <!-- Search Results -->
       <div ng-if="c.articles.length > 0" class="search-results">
         <h4>Search Results ({{c.articles.length}})</h4>
         <div class="article-item" ng-repeat="article in c.articles">
           <h5>
             <a href="?id=kb_article&sys_id={{article.sys_id}}" 
                target="_blank">
               {{article.short_description}}
             </a>
           </h5>
           <p class="text-muted">{{article.text | limitTo:200}}...</p>
           <div class="article-meta">
             <span class="label label-info">{{article.category}}</span>
             <span class="text-muted">
               Updated: {{article.sys_updated_on | date:'shortDate'}}
             </span>
           </div>
         </div>
       </div>
       
       <!-- No Results -->
       <div ng-if="c.searched && c.articles.length === 0" 
            class="alert alert-info">
         <i class="fa fa-info-circle"></i>
         No articles found for "{{c.searchTerm}}"
       </div>
     </div>
   </div>
   ```

4. **Client Script**
   ```javascript
   function($scope, spUtil) {
     var c = this;
     
     // Initialize
     c.articles = [];
     c.searchTerm = '';
     c.searched = false;
     
     // Perform search
     c.performSearch = function() {
       if (!c.searchTerm) return;
       
       c.server.update().then(function(response) {
         c.articles = response.articles || [];
         c.searched = true;
       });
     };
   }
   ```

5. **Server Script**
   ```javascript
   (function() {
     var searchTerm = input.searchTerm || '';
     
     if (searchTerm) {
       var gr = new GlideRecord('kb_knowledge');
       gr.addQuery('workflow_state', 'published');
       gr.addQuery('short_description', 'CONTAINS', searchTerm);
       gr.orderByDesc('sys_updated_on');
       gr.setLimit(10);
       gr.query();
       
       var articles = [];
       while (gr.next()) {
         articles.push({
           sys_id: gr.getUniqueValue(),
           short_description: gr.getDisplayValue('short_description'),
           text: gr.getDisplayValue('text'),
           category: gr.getDisplayValue('kb_category'),
           sys_updated_on: gr.getDisplayValue('sys_updated_on')
         });
       }
       
       data.articles = articles;
     }
   })();
   ```

#### Widget 2: Case Management Widget
1. **Widget Configuration**
   ```javascript
   Widget Details:
   - ID: em_case_list
   - Name: My Cases
   - Description: Display customer cases
   - Data Table: sn_customerservice_case
   ```

2. **HTML Template**
   ```html
   <div class="panel panel-default">
     <div class="panel-heading">
       <h3 class="panel-title">
         <i class="fa fa-ticket"></i> My Cases
         <span class="badge pull-right">{{c.cases.length}}</span>
       </h3>
     </div>
     <div class="panel-body">
       <!-- Case Filters -->
       <div class="form-group">
         <label>Filter by Status:</label>
         <select class="form-control" ng-model="c.statusFilter" 
                 ng-change="c.filterCases()">
           <option value="">All Cases</option>
           <option value="New">New</option>
           <option value="In Progress">In Progress</option>
           <option value="Resolved">Resolved</option>
           <option value="Closed">Closed</option>
         </select>
       </div>
       
       <!-- Cases Table -->
       <div class="table-responsive">
         <table class="table table-striped">
           <thead>
             <tr>
               <th>Case Number</th>
               <th>Subject</th>
               <th>Status</th>
               <th>Priority</th>
               <th>Created</th>
               <th>Actions</th>
             </tr>
           </thead>
           <tbody>
             <tr ng-repeat="case in c.filteredCases">
               <td>
                 <a href="?id=case_detail&sys_id={{case.sys_id}}">
                   {{case.number}}
                 </a>
               </td>
               <td>{{case.short_description}}</td>
               <td>
                 <span class="label" 
                       ng-class="c.getStatusClass(case.state)">
                   {{case.state}}
                 </span>
               </td>
               <td>
                 <span class="priority-{{case.priority}}">
                   {{case.priority_label}}
                 </span>
               </td>
               <td>{{case.opened_at | date:'shortDate'}}</td>
               <td>
                 <div class="btn-group" uib-dropdown>
                   <button class="btn btn-sm btn-default" 
                           uib-dropdown-toggle>
                     Actions <span class="caret"></span>
                   </button>
                   <ul class="dropdown-menu">
                     <li>
                       <a href="?id=case_detail&sys_id={{case.sys_id}}">
                         View Details
                       </a>
                     </li>
                     <li ng-if="case.state != 'Closed'">
                       <a href="#" ng-click="c.addComment(case)">
                         Add Comment
                       </a>
                     </li>
                   </ul>
                 </div>
               </td>
             </tr>
           </tbody>
         </table>
       </div>
       
       <!-- Empty State -->
       <div ng-if="c.cases.length === 0" class="text-center">
         <i class="fa fa-ticket fa-3x text-muted"></i>
         <h4>No Cases Found</h4>
         <p class="text-muted">You don't have any cases yet.</p>
         <a href="?id=new_case" class="btn btn-primary">
           Create New Case
         </a>
       </div>
       
       <!-- Create Case Button -->
       <div ng-if="c.cases.length > 0" class="text-center">
         <a href="?id=new_case" class="btn btn-success">
           <i class="fa fa-plus"></i> Create New Case
         </a>
       </div>
     </div>
   </div>
   ```

3. **Client Script**
   ```javascript
   function($scope, spUtil, spModal) {
     var c = this;
     
     // Initialize
     c.cases = data.cases || [];
     c.filteredCases = c.cases;
     c.statusFilter = '';
     
     // Filter cases by status
     c.filterCases = function() {
       if (!c.statusFilter) {
         c.filteredCases = c.cases;
       } else {
         c.filteredCases = c.cases.filter(function(case) {
           return case.state === c.statusFilter;
         });
       }
     };
     
     // Get status CSS class
     c.getStatusClass = function(status) {
       var statusClasses = {
         'New': 'label-info',
         'In Progress': 'label-warning', 
         'Resolved': 'label-success',
         'Closed': 'label-default'
       };
       return statusClasses[status] || 'label-default';
     };
     
     // Add comment to case
     c.addComment = function(caseRecord) {
       spModal.open({
         title: 'Add Comment',
         widget: 'case_comment_modal',
         widgetInput: {
           caseId: caseRecord.sys_id,
           caseNumber: caseRecord.number
         }
       }).then(function() {
         // Refresh cases after comment added
         c.server.refresh();
       });
     };
   }
   ```

4. **Server Script**
   ```javascript
   (function() {
     // Get current user's cases
     var userId = gs.getUserID();
     
     var gr = new GlideRecord('sn_customerservice_case');
     gr.addQuery('contact', userId);
     gr.orderByDesc('opened_at');
     gr.query();
     
     var cases = [];
     while (gr.next()) {
       cases.push({
         sys_id: gr.getUniqueValue(),
         number: gr.getDisplayValue('number'),
         short_description: gr.getDisplayValue('short_description'),
         state: gr.getDisplayValue('state'),
         priority: gr.getValue('priority'),
         priority_label: gr.getDisplayValue('priority'),
         opened_at: gr.getDisplayValue('opened_at'),
         resolved_at: gr.getDisplayValue('resolved_at')
       });
     }
     
     data.cases = cases;
   })();
   ```

### Step 4.2: Create Additional Widgets

#### Quick Actions Widget
```javascript
Widget ID: em_quick_actions
Purpose: Provide quick access to common actions
Features:
- Create new case
- Search knowledge base
- Contact support
- Download mobile app
```

#### Recent Articles Widget
```javascript
Widget ID: em_recent_articles
Purpose: Display recently published articles
Features:
- Show latest 5 articles
- Category filtering
- View count display
- Quick preview
```

---

## 🎨 **5. Theme Customization** {#theme-customization}

### Step 5.1: Create Custom Theme
1. **Navigate to Themes**
   ```
   Path: Service Portal > Themes
   ```

2. **Create New Theme**
   ```javascript
   Theme Details:
   - Name: Customer Service Theme
   - CSS Framework: Bootstrap 3.3.7
   - Parent Theme: Service Portal Bootstrap Theme
   ```

3. **Custom CSS Variables**
   ```scss
   // Brand Colors
   $primary-color: #0066cc;
   $secondary-color: #004d99;
   $accent-color: #ff6b35;
   
   // Typography
   $font-family-base: 'Roboto', Arial, sans-serif;
   $font-size-base: 14px;
   $line-height-base: 1.6;
   
   // Layout
   $container-max-width: 1200px;
   $sidebar-width: 300px;
   $header-height: 80px;
   
   // Components
   $border-radius-base: 4px;
   $box-shadow-base: 0 2px 4px rgba(0,0,0,0.1);
   ```

### Step 5.2: Custom CSS Implementation
```css
/* Custom Theme Styles */
.navbar-default {
  background-color: var(--primary-color);
  border: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.navbar-default .navbar-brand {
  color: white;
  font-weight: 600;
}

.panel {
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.panel-heading {
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  color: white;
  border-radius: 8px 8px 0 0;
}

.btn-primary {
  background-color: var(--primary-color);
  border-color: var(--primary-color);
}

.btn-primary:hover {
  background-color: var(--secondary-color);
  border-color: var(--secondary-color);
}

/* Responsive Design */
@media (max-width: 768px) {
  .container-fluid {
    padding: 10px;
  }
  
  .panel {
    margin-bottom: 15px;
  }
}
```

---

## 👥 **6. User Access and Permissions** {#permissions}

### Step 6.1: Create User Roles
1. **Customer Role**
   ```
   Navigate to: User Administration > Roles
   Create Role: customer
   Description: External customer portal access
   ```

2. **Role Permissions**
   ```javascript
   Tables Access:
   - sn_customerservice_case (read, write for own records)
   - kb_knowledge (read published articles)
   - sys_attachment (read own attachments)
   - sys_user (read own profile)
   
   Portal Access:
   - customer_service portal
   ```

### Step 6.2: Configure ACLs (Access Control Lists)
1. **Case Access Control**
   ```javascript
   Table: sn_customerservice_case
   Operation: read
   Condition: contact = current.user
   Script: (function() {
     return current.contact == gs.getUserID();
   })();
   ```

2. **Knowledge Base Access**
   ```javascript
   Table: kb_knowledge
   Operation: read
   Condition: workflow_state = published
   ```

### Step 6.3: Set Up External Users
1. **Create Contact Records**
   ```
   Navigate to: Customer Service > Contacts
   Create new contact for each customer
   ```

2. **Create User Accounts**
   ```
   Navigate to: User Administration > Users
   Create user linked to contact
   Assign 'customer' role
   ```

---

## 🧪 **7. Testing and Deployment** {#testing}

### Step 7.1: Unit Testing
1. **Widget Testing**
   ```javascript
   // Test each widget individually
   - Load widget in designer
   - Test all functions
   - Verify data retrieval
   - Check responsive design
   ```

2. **Portal Testing**
   ```javascript
   Test Scenarios:
   - User login/logout
   - Case creation and management
   - Knowledge base search
   - Mobile responsiveness
   - Cross-browser compatibility
   ```

### Step 7.2: User Acceptance Testing
1. **Create Test Plan**
   ```markdown
   # Test Cases
   
   ## TC001: User Login
   - User can login with valid credentials
   - Invalid credentials show error message
   - Password reset functionality works
   
   ## TC002: Case Management
   - User can create new case
   - User can view case list
   - User can add comments to cases
   - Status updates are reflected
   
   ## TC003: Knowledge Base
   - Search returns relevant results
   - Articles display correctly
   - Categories filter properly
   - Mobile view is functional
   ```

### Step 7.3: Performance Testing
1. **Load Testing**
   ```javascript
   // Use ServiceNow's built-in performance tools
   Navigate to: System Diagnostics > Performance
   
   Test Metrics:
   - Page load time < 3 seconds
   - Widget render time < 1 second
   - Database query performance
   - Concurrent user handling
   ```

### Step 7.4: Deployment Process
1. **Pre-Production Setup**
   ```bash
   # Export Update Set
   Navigate to: System Update Sets > Local Update Sets
   Mark complete and export
   ```

2. **Production Deployment**
   ```bash
   # Import to Production
   Navigate to: System Update Sets > Retrieved Update Sets
   Import and commit update set
   ```

---

## 🔧 **8. Troubleshooting** {#troubleshooting}

### Common Issues and Solutions

#### Issue 1: Portal Not Loading
**Symptoms:** Blank page or error messages
**Solutions:**
```javascript
1. Check portal configuration:
   - Verify URL suffix is correct
   - Ensure default page exists
   - Check theme assignment

2. Verify user permissions:
   - User has portal role
   - ACLs are properly configured
   - User is not locked out

3. Check browser console:
   - JavaScript errors
   - Network connectivity issues
   - CORS policies
```

#### Issue 2: Widgets Not Displaying Data
**Symptoms:** Empty widgets or loading indefinitely
**Solutions:**
```javascript
1. Server Script Issues:
   - Check for script errors in logs
   - Verify table permissions
   - Validate GlideRecord queries

2. Client Script Issues:
   - Check browser console for errors
   - Verify API calls
   - Debug scope variables

3. Data Issues:
   - Ensure test data exists
   - Check table relationships
   - Verify field permissions
```

#### Issue 3: Authentication Problems
**Symptoms:** Users cannot login or access restricted content
**Solutions:**
```javascript
1. User Configuration:
   - Verify user exists and is active
   - Check role assignments
   - Ensure contact linkage

2. Portal Security:
   - Review authentication settings
   - Check SSO configuration
   - Verify session management
```

### Debug Tools and Techniques

#### Enable Debug Mode
```javascript
// Add to portal URL
?debug=true

// Or set system property
glide.service_portal.debug = true
```

#### Log Analysis
```javascript
// Check system logs
Navigate to: System Logs > System Log > All

// Common log sources:
- Service Portal
- REST API
- Authentication
- Performance
```

#### Performance Monitoring
```javascript
// Monitor widget performance
Navigate to: Service Portal > Performance Analytics

// Key metrics:
- Widget load time
- Database query count
- Memory usage
- User session data
```

---

## 📚 **Additional Resources**

### Documentation Links
- [ServiceNow Product Documentation](https://docs.servicenow.com)
- [Service Portal Developer Guide](https://developer.servicenow.com/dev.do#!/learn/courses/quebec/app_store_learnv2_serviceportal_quebec_service_portal_development)
- [Customer Service Management Guide](https://docs.servicenow.com/bundle/sandiego-customer-service-management/page/product/customer-service-management/concept/customer-service-management.html)

### Training Resources
- ServiceNow Learning Portal
- Community Forums
- Developer Blog
- YouTube Training Videos

### Support Contacts
- ServiceNow Support Portal
- Customer Success Manager
- Technical Account Manager
- Community Forums

---

## ✅ **Implementation Checklist**

### Setup Phase
- [ ] ServiceNow instance accessible
- [ ] Required plugins activated
- [ ] User roles configured
- [ ] Basic portal created

### Development Phase
- [ ] Essential widgets developed
- [ ] Pages created and configured
- [ ] Theme customized
- [ ] Navigation implemented

### Testing Phase
- [ ] Unit tests completed
- [ ] User acceptance testing done
- [ ] Performance testing passed
- [ ] Security review completed

### Deployment Phase
- [ ] Update set created
- [ ] Production deployment planned
- [ ] User training completed
- [ ] Go-live support arranged

---

This completes the comprehensive guide for creating an Engagement Center in ServiceNow. Follow each step carefully and refer to the troubleshooting section if you encounter any issues.