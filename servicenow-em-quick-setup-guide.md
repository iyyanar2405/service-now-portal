# ServiceNow Engagement Center (EM) - Quick Setup Guide

## 🚀 **Fast Track Implementation - 10 Steps to Success**

This is a condensed, practical guide to get your ServiceNow Engagement Center up and running quickly.

---

## **Step 1: Prerequisites Check** ✅

### Required Access
- ServiceNow instance (Developer/Demo/Production)
- System Administrator role
- Customer Service Management application access

### Required Plugins (Auto-activate these)
```javascript
// Navigate to: System Definition > Plugins
// Search and activate:
1. Customer Service Management (com.sn_customerservice)
2. Service Portal (com.glideapp.servicecatalog.service_portal) 
3. Engagement Center (com.sn_csm_ec)
4. Knowledge Management (com.snc.knowledge_management)
```

---

## **Step 2: Activate Engagement Center** ⚙️

### Quick Activation
1. **Navigate to CSM Application**
   ```
   All Applications > Customer Service Management
   ```

2. **Enable EM Features**
   ```
   Customer Service Management > Engagement Center > Setup
   Click "Activate Engagement Center"
   Wait 5-10 minutes for activation
   ```

3. **Verify Activation**
   ```
   Check: System Definition > Plugins
   Confirm: com.sn_csm_ec is "Active"
   ```

---

## **Step 3: Create Customer Portal** 🏗️

### Portal Creation Script
Run this in **Scripts - Background**:

```javascript
// Create Customer Service Portal
var portal = new GlideRecord('sp_portal');
portal.initialize();
portal.setValue('title', 'Customer Service Portal');
portal.setValue('url_suffix', 'customer_service');
portal.setValue('homepage', createHomePage());
portal.setValue('login_page', createLoginPage());
portal.setValue('theme', getBootstrapTheme());
portal.setValue('active', true);

var portalId = portal.insert();
gs.info('Portal created: ' + portalId);

// Helper functions
function createHomePage() {
    var page = new GlideRecord('sp_page');
    page.addQuery('id', 'home');
    page.query();
    if (page.next()) return page.getUniqueValue();
    
    page.initialize();
    page.setValue('id', 'home');
    page.setValue('title', 'Home');
    return page.insert();
}

function createLoginPage() {
    var page = new GlideRecord('sp_page');
    page.addQuery('id', 'login');
    page.query();
    if (page.next()) return page.getUniqueValue();
    
    page.initialize();
    page.setValue('id', 'login');
    page.setValue('title', 'Login');
    return page.insert();
}

function getBootstrapTheme() {
    var theme = new GlideRecord('sp_theme');
    theme.addQuery('name', 'Service Portal Bootstrap Theme');
    theme.query();
    if (theme.next()) return theme.getUniqueValue();
    return null;
}
```

---

## **Step 4: Create Essential Pages** 📄

### Page Creation Script
```javascript
// Create required pages
var pages = [
    { id: 'home', title: 'Home', desc: 'Portal home page' },
    { id: 'kb_search', title: 'Knowledge Base', desc: 'Search articles' },
    { id: 'case_list', title: 'My Cases', desc: 'View customer cases' },
    { id: 'new_case', title: 'Create Case', desc: 'Submit new case' },
    { id: 'contact', title: 'Contact Us', desc: 'Contact information' }
];

pages.forEach(function(pageData) {
    var page = new GlideRecord('sp_page');
    page.addQuery('id', pageData.id);
    page.query();
    
    if (!page.hasNext()) {
        page.initialize();
        page.setValue('id', pageData.id);
        page.setValue('title', pageData.title);
        page.setValue('short_description', pageData.desc);
        page.insert();
        gs.info('Page created: ' + pageData.id);
    }
});
```

---

## **Step 5: Create Knowledge Search Widget** 🔍

### Widget Creation Steps

1. **Navigate to Widgets**
   ```
   Service Portal > Widgets > New
   ```

2. **Widget Configuration**
   ```
   ID: em_knowledge_search
   Name: Knowledge Search
   Description: Search knowledge base articles
   ```

3. **HTML Template**
   ```html
   <div class="panel panel-default">
     <div class="panel-heading">
       <h3><i class="fa fa-search"></i> Search Knowledge Base</h3>
     </div>
     <div class="panel-body">
       <form ng-submit="c.search()">
         <div class="input-group">
           <input type="text" class="form-control" 
                  ng-model="c.searchTerm" 
                  placeholder="Search articles...">
           <span class="input-group-btn">
             <button class="btn btn-primary" type="submit">
               <i class="fa fa-search"></i>
             </button>
           </span>
         </div>
       </form>
       
       <div ng-if="c.articles.length > 0" class="search-results">
         <h4>Results ({{c.articles.length}})</h4>
         <div ng-repeat="article in c.articles" class="article-item">
           <h5><a href="?id=kb_article&sys_id={{article.sys_id}}">
             {{article.short_description}}
           </a></h5>
           <p>{{article.text | limitTo:200}}...</p>
           <small>Category: {{article.category}}</small>
         </div>
       </div>
       
       <div ng-if="c.searched && c.articles.length === 0">
         <p>No articles found.</p>
       </div>
     </div>
   </div>
   ```

4. **Client Script**
   ```javascript
   function() {
     var c = this;
     c.articles = [];
     c.searchTerm = '';
     c.searched = false;
     
     c.search = function() {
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
     if (input.searchTerm) {
       var gr = new GlideRecord('kb_knowledge');
       gr.addQuery('workflow_state', 'published');
       gr.addQuery('short_description', 'CONTAINS', input.searchTerm);
       gr.orderByDesc('sys_updated_on');
       gr.setLimit(10);
       gr.query();
       
       var articles = [];
       while (gr.next()) {
         articles.push({
           sys_id: gr.getUniqueValue(),
           short_description: gr.getDisplayValue('short_description'),
           text: gr.getDisplayValue('text'),
           category: gr.getDisplayValue('kb_category')
         });
       }
       data.articles = articles;
     }
   })();
   ```

---

## **Step 6: Create Case Management Widget** 🎫

### Widget Configuration
```
ID: em_case_list
Name: My Cases  
Description: Display customer cases
```

### HTML Template
```html
<div class="panel panel-default">
  <div class="panel-heading">
    <h3><i class="fa fa-ticket"></i> My Cases</h3>
  </div>
  <div class="panel-body">
    <table class="table table-striped" ng-if="c.cases.length > 0">
      <thead>
        <tr>
          <th>Case #</th>
          <th>Subject</th>
          <th>Status</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        <tr ng-repeat="case in c.cases">
          <td><a href="?id=case_detail&sys_id={{case.sys_id}}">
            {{case.number}}
          </a></td>
          <td>{{case.short_description}}</td>
          <td><span class="label label-info">{{case.state}}</span></td>
          <td>{{case.opened_at | date:'shortDate'}}</td>
        </tr>
      </tbody>
    </table>
    
    <div ng-if="c.cases.length === 0" class="text-center">
      <p>No cases found.</p>
      <a href="?id=new_case" class="btn btn-primary">Create New Case</a>
    </div>
  </div>
</div>
```

### Server Script
```javascript
(function() {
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
      opened_at: gr.getDisplayValue('opened_at')
    });
  }
  data.cases = cases;
})();
```

---

## **Step 7: Set Up User Roles** 👥

### Create Customer Role Script
```javascript
// Create customer role
var role = new GlideRecord('sys_user_role');
role.addQuery('name', 'customer');
role.query();

if (!role.hasNext()) {
  role.initialize();
  role.setValue('name', 'customer');
  role.setValue('description', 'Customer portal access');
  var roleId = role.insert();
  gs.info('Customer role created: ' + roleId);
}

// Create ACL for case access
var acl = new GlideRecord('sys_security_acl');
acl.initialize();
acl.setValue('name', 'sn_customerservice_case.read');
acl.setValue('type', 'record');
acl.setValue('operation', 'read');
acl.setValue('active', true);
acl.setValue('condition', 'contact=' + gs.getUserID());
var aclId = acl.insert();

// Link role to ACL
var roleAcl = new GlideRecord('sys_security_acl_role');
roleAcl.initialize();
roleAcl.setValue('sys_security_acl', aclId);
roleAcl.setValue('sys_user_role', roleId);
roleAcl.insert();
```

---

## **Step 8: Configure Portal Layout** 🎨

### Home Page Layout
1. **Navigate to Portal Designer**
   ```
   Service Portal > Portal Designer
   Select: Customer Service Portal
   ```

2. **Edit Home Page**
   - Add Knowledge Search widget to main area
   - Add Case List widget to sidebar
   - Configure 2-column layout

3. **Page Structure**
   ```
   Header (12 columns)
   ├── Logo and Navigation
   
   Main Content (8 columns)
   ├── Knowledge Search Widget
   └── Popular Articles
   
   Sidebar (4 columns)
   ├── My Cases Widget
   └── Quick Actions
   ```

---

## **Step 9: Test Portal** 🧪

### Testing Checklist
- [ ] Portal loads at `https://instance.service-now.com/customer_service`
- [ ] Knowledge search returns results
- [ ] Case list displays (create test case if needed)
- [ ] Navigation works between pages
- [ ] Mobile view is responsive

### Quick Test Script
```javascript
// Test knowledge base search
var gr = new GlideRecord('kb_knowledge');
gr.addQuery('workflow_state', 'published');
gr.setLimit(1);
gr.query();

if (gr.hasNext()) {
  gs.info('Knowledge base has published articles');
} else {
  gs.warn('No published articles found - create test content');
}

// Test customer service cases
var caseGr = new GlideRecord('sn_customerservice_case');
caseGr.setLimit(1);
caseGr.query();

if (caseGr.hasNext()) {
  gs.info('Customer service cases exist');
} else {
  gs.warn('No cases found - create test data');
}
```

---

## **Step 10: Go Live** 🚀

### Final Steps
1. **Create Test User**
   ```
   User Administration > Users > New
   - Create contact record
   - Link to user
   - Assign 'customer' role
   ```

2. **Configure Portal URL**
   ```
   System Properties > Web Service
   Set: glide.servlet.uri = https://your-instance.service-now.com
   ```

3. **Enable Portal**
   ```
   Service Portal > Portals
   Edit: Customer Service Portal
   Check: Active
   ```

### Access Portal
```
URL: https://your-instance.service-now.com/customer_service
Login with test customer credentials
```

---

## **🔧 Quick Troubleshooting**

### Common Issues

**Portal Not Loading**
- Check portal is active
- Verify URL suffix is correct
- Ensure user has customer role

**No Search Results**
- Publish knowledge articles
- Check article workflow state
- Verify kb_knowledge table permissions

**Cases Not Showing**
- Create test case linked to user
- Check contact field on case
- Verify case table ACLs

### Debug Mode
```javascript
// Enable debug in URL
?debug=true

// Or set system property
glide.service_portal.debug = true
```

---

## **📚 Next Steps**

### Enhancements
1. **Customize Theme** - Brand colors, fonts, layout
2. **Add Widgets** - Chat, announcements, feedback
3. **Configure SSO** - SAML/OIDC integration
4. **Mobile App** - ServiceNow mobile app configuration
5. **Analytics** - Track usage and performance

### Resources
- [ServiceNow Documentation](https://docs.servicenow.com)
- [Developer Portal](https://developer.servicenow.com)
- [Community Forums](https://community.servicenow.com)

---

## **✅ Implementation Checklist**

- [ ] Prerequisites verified
- [ ] Plugins activated
- [ ] Portal created
- [ ] Pages configured
- [ ] Widgets developed
- [ ] Roles and permissions set
- [ ] Layout configured
- [ ] Testing completed
- [ ] Go-live successful

**Congratulations! Your ServiceNow Engagement Center is now live! 🎉**