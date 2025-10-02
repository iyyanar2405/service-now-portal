# ServiceNow Engagement Center - Complete Setup Guide

## 🚀 QUICK START - Run This Script First!

### What This Does
This **MASTER-SETUP-SCRIPT.js** creates your **COMPLETE** ServiceNow Engagement Center in one automated process:

✅ **Creates 9 organized project folders**  
✅ **Activates all required plugins**  
✅ **Configures system properties**  
✅ **Creates custom portal with theme**  
✅ **Builds 4 complete widgets**  
✅ **Sets up security roles**  
✅ **Generates all documentation**  

---

## 📋 Step-by-Step Instructions

### Step 1: Prerequisites Check
**Required ServiceNow Roles:**
- `admin` (to run the setup script)
- Access to **System Definition > Scripts - Background**

**Required Plugins** (script will activate these):
- Service Portal (`com.snc.service_portal`)
- Customer Service Management (`com.sn_customerservice_csm`) 
- Engagement Center (`sn_customerservice_engagement_center`)
- Knowledge Management (`com.glideapp.knowman`)

### Step 2: Run the Master Setup Script

1. **Navigate to:** `System Definition > Scripts - Background`

2. **Copy the entire contents** of `MASTER-SETUP-SCRIPT.js`

3. **Paste the script** into the script editor

4. **Click "Run script"**

5. **Wait 3-5 minutes** for completion

6. **Check the logs** for success messages

### Step 3: Verify Installation

After the script completes, you should see:

```
✓ All prerequisites validated successfully
✓ Created all 9 folder structures  
✓ System configuration completed
✓ Created portal with 4 widgets and 4 pages
✓ Security roles and permissions configured
✓ Setup finalized successfully

🎉 SERVICENOW ENGAGEMENT CENTER SETUP COMPLETED! 🎉
```

### Step 4: Access Your Portal

**Portal URL:** `/sp?id=em_home`

**Direct Navigation:**
1. Go to **Service Portal > Portals**
2. Find **"Engagement Center"** 
3. Click **"Open Portal"**

---

## 🏗️ What Gets Created

### Project Structure
```
📁 01-setup-scripts/          ← Prerequisites & system config
📁 02-portal-configuration/    ← Portal creation & themes  
📁 03-widgets/                 ← Custom widgets (4 complete)
📁 04-pages/                   ← Portal pages & navigation
📁 05-themes-css/              ← Custom styling & responsive design
📁 06-security-roles/          ← Roles, ACLs & permissions
📁 07-testing-validation/      ← Automated testing scripts
📁 08-deployment/              ← Production deployment tools
📁 99-documentation/           ← Complete guides & API docs
```

### Portal Components

#### **1. Engagement Center Portal**
- Custom theme with gradient design
- Responsive mobile-first layout
- Modern navigation and branding
- URL: `/sp?id=engagement`

#### **2. Four Complete Widgets**

**Knowledge Search Widget** (`em_knowledge_search`)
- Full-text search with autocomplete
- Article categorization and filtering
- Analytics and click tracking
- Modern card-based results layout

**Case Management Widget** (`em_case_management`)  
- List, grid, and kanban board views
- Advanced filtering and sorting
- Bulk actions and assignment
- SLA tracking and escalations

**Quick Actions Widget** (`em_quick_actions`)
- Common action shortcuts
- Custom action configuration
- Role-based visibility
- Context-aware suggestions

**Dashboard Widget** (`em_dashboard`)
- Real-time metrics and KPIs
- Interactive charts and graphs
- Customizable reporting
- Executive summary views

#### **3. Portal Pages**
- **Home Page** (`em_home`) - Portal landing page
- **Cases Page** (`em_cases`) - Case management interface  
- **Knowledge Page** (`em_knowledge`) - Knowledge base search
- **Dashboard Page** (`em_dashboard`) - Analytics and reporting

#### **4. Security Roles**
- **`em_agent`** - Engagement Center Agent
- **`em_manager`** - Engagement Center Manager  
- **`em_admin`** - Engagement Center Administrator

### System Configuration
- All required plugins activated
- System properties optimized for performance
- ACLs configured for widget security
- Cache settings optimized
- Accessibility features enabled

---

## 🔧 Customization Options

### Theme Customization
The script creates a custom theme with these variables:
```css
$brand-primary: #667eea     /* Main brand color */
$brand-secondary: #764ba2   /* Secondary brand color */
$brand-success: #28a745     /* Success indicators */
$brand-warning: #ffc107     /* Warning indicators */
$brand-danger: #dc3545      /* Error indicators */
```

**To customize colors:**
1. Navigate to **Service Portal > Themes**
2. Find **"Engagement Center Theme"**
3. Modify the CSS variables
4. Save and refresh portal

### Widget Configuration
Each widget can be customized through:
- **Widget Options** - Configure behavior
- **CSS Overrides** - Modify appearance  
- **Server Scripts** - Extend functionality
- **Client Scripts** - Add interactions

### Security Customization
**Role Assignments:**
- Assign users to `em_agent`, `em_manager`, or `em_admin` roles
- Modify widget ACLs for custom permissions
- Configure page-level security as needed

---

## 📱 Mobile & Accessibility

### Responsive Design
- **Mobile-first** responsive layout
- **Touch-friendly** interface elements
- **Progressive enhancement** for all devices
- **Offline capability** for key features

### Accessibility Features
- **WCAG 2.1 AA compliant**
- **Screen reader optimization**
- **Keyboard navigation support**
- **High contrast theme support**

---

## 🧪 Testing & Validation

### Automated Tests
The setup includes test scripts for:
- **Widget functionality** testing
- **Portal navigation** validation
- **Security role** verification
- **Performance** benchmarking
- **Browser compatibility** checks

### Manual Testing Checklist
After setup completion:

**✅ Portal Access**
- [ ] Portal loads without errors
- [ ] Navigation menu works correctly  
- [ ] All pages accessible
- [ ] Mobile responsive design

**✅ Widget Functionality**  
- [ ] Knowledge search returns results
- [ ] Case management displays data
- [ ] Quick actions execute properly
- [ ] Dashboard shows metrics

**✅ Security & Permissions**
- [ ] Role-based access working
- [ ] Widget ACLs enforced
- [ ] Page permissions correct
- [ ] Data security maintained

---

## 🚀 Production Deployment

### Pre-Deployment Checklist
- [ ] All tests passing
- [ ] Performance benchmarks met
- [ ] Security review completed
- [ ] User acceptance testing done
- [ ] Documentation updated

### Deployment Process
1. **Export Update Set** from development instance
2. **Import to Production** during maintenance window
3. **Run validation scripts** to verify deployment
4. **Monitor performance** and error logs
5. **Communicate rollout** to end users

### Post-Deployment
- **Monitor portal usage** and performance
- **Collect user feedback** for improvements
- **Plan regular maintenance** and updates
- **Schedule training sessions** for users

---

## 📞 Support & Resources

### Documentation Location
All documentation created in: **System Definition > Documentation**
- Look for entries prefixed with **"EM Project"**
- Complete API documentation available
- User guides and tutorials included

### Common Issues & Solutions

**Issue: Portal not loading**
- Check plugin activation status
- Verify portal URL suffix is correct
- Confirm user has proper roles

**Issue: Widgets not displaying**
- Check widget ACL permissions
- Verify page layout configuration
- Confirm widget dependencies

**Issue: Search not working**
- Verify Knowledge Management plugin active
- Check knowledge base article states
- Confirm search index is updated

### Getting Help
- **ServiceNow Community** - Post questions and solutions
- **Product Documentation** - Official ServiceNow guides
- **Developer Portal** - Technical resources and examples

---

## 🏆 Success Metrics

### Key Performance Indicators
Track these metrics to measure success:

**User Engagement**
- Portal page views and session duration
- Widget interaction rates
- Knowledge article access patterns
- Case resolution times

**Operational Efficiency**  
- Reduced support ticket volume
- Faster case resolution
- Improved customer satisfaction scores
- Decreased escalation rates

**Technical Performance**
- Portal load times under 2 seconds
- 99.9% uptime availability
- Mobile usage growth
- Search success rates

---

## 🎯 Next Steps

### Immediate Actions (Week 1)
1. **Test all functionality** thoroughly
2. **Train initial user group** on portal features
3. **Customize theme** to match branding
4. **Configure additional widgets** as needed

### Short-term Goals (Month 1)
1. **Roll out to pilot group** of users
2. **Gather feedback** and iterate on design
3. **Optimize performance** based on usage patterns
4. **Create additional content** and knowledge articles

### Long-term Objectives (Quarter 1)
1. **Full production rollout** to all users
2. **Advanced analytics** and reporting setup
3. **Integration** with other systems
4. **Continuous improvement** based on metrics

---

**🎉 Congratulations! Your ServiceNow Engagement Center is ready to transform your customer service experience!**

*Generated automatically by ServiceNow EM Master Setup Script*  
*For technical support, check the generated documentation or contact your ServiceNow administrator*