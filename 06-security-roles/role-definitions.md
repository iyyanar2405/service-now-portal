# Security Role Definitions

## Role Hierarchy and Detailed Specifications

This document provides comprehensive definitions for all security roles in the ServiceNow Engagement Center portal, including detailed permissions, responsibilities, and implementation guidelines.

## Role Architecture

### Role Inheritance Model
```
┌─────────────────────────────────────────────────────────────┐
│                         admin                                │
│  (ServiceNow System Administrator - Inherits All)          │
└─────────────┬───────────────────────────────────────────────┘
              │
              ├── sn_customerservice_admin
              │   │ (Customer Service System Administrator)
              │   │
              │   ├── sn_customerservice_manager  
              │   │   │ (Customer Service Manager/Supervisor)
              │   │   │
              │   │   └── sn_customerservice_agent
              │   │       (Customer Service Agent/Representative)
              │   │
              │   └── knowledge_manager_cs
              │       (Knowledge Base Content Manager)
              │
              ├── portal_admin_cs
              │   (Portal Configuration Administrator)
              │
              └── portal_user_cs
                  (External Portal User/Customer)
```

## Detailed Role Specifications

### 1. Customer Service Agent (`sn_customerservice_agent`)

#### **Role Overview**
- **Primary Function**: Front-line customer service support
- **Target Users**: Customer service representatives, support agents
- **Business Purpose**: Handle day-to-day customer inquiries and case management
- **Security Level**: Standard user with case-specific access

#### **Detailed Permissions**

##### Case Management
```javascript
// Cases - Read/Write Access
Table: sn_customerservice_case
Operations: read, write, create
Conditions: 
- assigned_to == gs.getUserID() OR
- assignment_group.isMember(gs.getUserID()) OR
- gs.hasRole("sn_customerservice_manager")

Fields Accessible:
✅ number, short_description, description
✅ priority, urgency, impact  
✅ state, assignment_group, assigned_to
✅ customer, contact_type, category
✅ resolution_notes, close_notes
❌ sys_created_by, sys_updated_by (read-only)
❌ escalation_level (restricted)
```

##### Knowledge Base Access
```javascript
// Knowledge Articles - Read Only (Published)
Table: kb_knowledge
Operations: read
Conditions: workflow_state == "published"

Fields Accessible:
✅ short_description, text, article_body
✅ category, keywords, tags
✅ rating, helpful_count
❌ workflow_state, author information
❌ unpublished content
```

##### Customer Information
```javascript
// Customer Records - Limited Read
Table: customer_account, sys_user
Operations: read
Conditions: 
- Referenced in assigned cases only
- Contact information for communication

Fields Accessible:
✅ name, email, phone
✅ company, location
❌ internal notes, financial data
❌ system/admin fields
```

#### **Portal Interface Access**
- ✅ Customer Service Portal homepage
- ✅ Case list view (assigned cases only)
- ✅ Case detail view and editing
- ✅ Knowledge base search interface
- ✅ Quick actions for common tasks
- ❌ Administrative dashboards
- ❌ System configuration pages
- ❌ User management interfaces

#### **Functional Capabilities**
1. **Case Handling**
   - Create new cases for customers
   - Update case status and resolution progress
   - Add comments and work notes
   - Attach files and documentation
   - Escalate cases to supervisor/manager
   - Close resolved cases

2. **Knowledge Management**
   - Search published knowledge articles
   - Use articles to resolve customer issues
   - Suggest knowledge article improvements
   - Rate article helpfulness

3. **Customer Communication**
   - Send case updates to customers
   - Schedule follow-up activities
   - Document customer interactions
   - Access customer contact information

4. **Reporting (Limited)**
   - View personal case statistics
   - Generate basic performance reports
   - Track resolution times
   - View assigned case queue

#### **Restrictions**
- ❌ Cannot delete cases
- ❌ Cannot reassign cases to other groups
- ❌ Cannot access cases outside assignment
- ❌ Cannot modify system configuration
- ❌ Cannot create/edit knowledge articles
- ❌ Cannot access admin functions

### 2. Customer Service Manager (`sn_customerservice_manager`)

#### **Role Overview**
- **Primary Function**: Team leadership and case oversight
- **Target Users**: Team leads, supervisors, department managers
- **Business Purpose**: Manage team performance and handle escalations
- **Security Level**: Enhanced access with team-wide visibility

#### **Inherited Permissions**
- All permissions from `sn_customerservice_agent`
- Enhanced with management-level access

#### **Additional Permissions**

##### Extended Case Management
```javascript
// Cases - Full Team Access
Table: sn_customerservice_case
Operations: read, write, create, delete
Conditions:
- All cases assigned to managed teams
- Cross-team visibility for escalations
- Historical case access for analysis

Additional Fields:
✅ escalation_level, escalation_reason
✅ manager_notes (private)
✅ team_performance_metrics
✅ case_reassignment capabilities
```

##### Knowledge Article Management
```javascript
// Knowledge Articles - Create/Edit Access
Table: kb_knowledge
Operations: read, write, create
Conditions: 
- Can create new articles
- Edit team-contributed content
- Approve submitted articles

Additional Capabilities:
✅ Draft article creation
✅ Article workflow management
✅ Content review and approval
✅ Category management (team scope)
```

##### Team Management
```javascript
// User Management - Limited Team Scope
Table: sys_user, sys_user_has_role
Operations: read, write (limited)
Conditions:
- Team members only
- Role assignment within CS scope
- Performance tracking

Team Functions:
✅ View team member information
✅ Assign cases within team
✅ Monitor team performance
✅ Manage team schedules
```

#### **Management Interface Access**
- ✅ Team dashboard with performance metrics
- ✅ Case assignment and workload management
- ✅ Knowledge article approval workflow
- ✅ Team performance reports and analytics
- ✅ Escalation management interface
- ✅ Customer satisfaction monitoring

#### **Advanced Capabilities**
1. **Team Leadership**
   - Assign and reassign cases within team
   - Monitor team performance metrics
   - Handle escalated cases
   - Conduct case reviews and coaching
   - Approve overtime and schedule changes

2. **Knowledge Management**
   - Create and edit knowledge articles
   - Review and approve team submissions
   - Organize knowledge categories
   - Analyze article effectiveness
   - Coordinate with knowledge managers

3. **Analytics and Reporting**
   - Generate team performance reports
   - Monitor SLA compliance
   - Track resolution trends
   - Analyze customer satisfaction
   - Create management dashboards

4. **Quality Assurance**
   - Review case handling quality
   - Provide feedback to agents
   - Implement process improvements
   - Monitor compliance with procedures
   - Handle customer complaints

### 3. Customer Service Administrator (`sn_customerservice_admin`)

#### **Role Overview**
- **Primary Function**: System administration and configuration
- **Target Users**: CS system administrators, technical leads
- **Business Purpose**: Configure and maintain CS systems
- **Security Level**: Administrative access within CS scope

#### **Comprehensive Permissions**

##### System Configuration
```javascript
// System Tables - Full Access (CS Scope)
Tables: sn_customerservice_*, sp_*, kb_*
Operations: read, write, create, delete
Conditions: Customer service related tables only

Configuration Access:
✅ Workflow configuration
✅ Business rules and scripts
✅ Portal page management
✅ Widget development
✅ Integration setup
✅ System properties (CS scope)
```

##### User and Role Management
```javascript
// User Administration - CS Domain
Table: sys_user, sys_user_has_role, sys_user_group
Operations: read, write, create, delete
Conditions: Customer service users only

Administrative Functions:
✅ Create/modify CS user accounts
✅ Assign CS roles and permissions
✅ Manage CS groups and teams
✅ Configure authentication settings
✅ Set up user provisioning
```

##### Portal Administration
```javascript
// Portal Configuration - Full Access
Tables: sp_*, cms_*
Operations: read, write, create, delete

Portal Functions:
✅ Page layout and design
✅ Navigation configuration
✅ Theme and branding
✅ Widget configuration
✅ Content management
✅ Performance optimization
```

#### **Administrative Interface Access**
- ✅ Full ServiceNow platform access (CS scope)
- ✅ System administration console
- ✅ Configuration management
- ✅ Integration management
- ✅ Security configuration
- ✅ Performance monitoring tools

#### **Technical Capabilities**
1. **System Configuration**
   - Configure workflows and business rules
   - Set up integrations and APIs
   - Manage system properties
   - Configure notifications
   - Set up automation

2. **User Management**
   - Create and manage user accounts
   - Configure role assignments
   - Set up authentication methods
   - Manage group memberships
   - Configure access permissions

3. **Portal Development**
   - Create and modify portal pages
   - Develop custom widgets
   - Configure themes and styling
   - Set up navigation menus
   - Optimize portal performance

4. **Security Management**
   - Configure access controls
   - Set up audit logging
   - Manage encryption settings
   - Configure security policies
   - Monitor security events

### 4. Knowledge Manager (`knowledge_manager_cs`)

#### **Role Overview**
- **Primary Function**: Knowledge base content management
- **Target Users**: Content managers, technical writers, subject matter experts
- **Business Purpose**: Maintain high-quality knowledge repository
- **Security Level**: Content-focused administrative access

#### **Specialized Permissions**

##### Knowledge Lifecycle Management
```javascript
// Knowledge Articles - Complete Lifecycle
Table: kb_knowledge, kb_*
Operations: read, write, create, delete
Conditions: Full knowledge base access

Content Management:
✅ Article creation and editing
✅ Workflow state management
✅ Publication and retirement
✅ Version control
✅ Category and taxonomy management
✅ Content migration and import
```

##### Content Analytics
```javascript
// Knowledge Analytics - Full Access
Tables: kb_feedback, kb_social_qa_*
Operations: read, write

Analytics Functions:
✅ Article performance metrics
✅ User feedback analysis
✅ Search analytics
✅ Content gap identification
✅ ROI measurement
```

#### **Content Management Interface**
- ✅ Knowledge authoring tools
- ✅ Content workflow dashboard
- ✅ Analytics and reporting
- ✅ Category management
- ✅ Content migration tools
- ✅ Feedback management system

#### **Content Capabilities**
1. **Article Management**
   - Create comprehensive articles
   - Manage article lifecycle
   - Control publication workflow
   - Version control and history
   - Content retirement process

2. **Organization and Structure**
   - Design category hierarchy
   - Manage tags and keywords
   - Create content templates
   - Establish style guidelines
   - Organize content libraries

3. **Quality Control**
   - Review and edit content
   - Fact-check information
   - Ensure consistency
   - Update outdated content
   - Monitor accuracy

4. **Analytics and Optimization**
   - Analyze content performance
   - Identify content gaps
   - Monitor user feedback
   - Optimize search results
   - Measure content ROI

### 5. Portal User (`portal_user_cs`)

#### **Role Overview**
- **Primary Function**: External customer access
- **Target Users**: Customers, external users
- **Business Purpose**: Self-service portal access
- **Security Level**: Minimal access with strict data isolation

#### **Limited Permissions**

##### Self-Service Access
```javascript
// Personal Cases Only
Table: sn_customerservice_case
Operations: read, write, create
Conditions: 
- caller == gs.getUserID() OR
- customer_account == gs.getUser().customer_account

Restricted Fields:
✅ Basic case information
✅ Status and updates
✅ Communication history
❌ Internal notes and comments
❌ Assignment details
❌ System fields
```

##### Knowledge Access
```javascript
// Published Knowledge - Read Only
Table: kb_knowledge
Operations: read
Conditions: 
- workflow_state == "published"
- public_access == true

Content Access:
✅ Article content and solutions
✅ FAQ and help documentation
✅ Self-service guides
❌ Internal documentation
❌ Draft or unpublished content
```

#### **Customer Portal Interface**
- ✅ Case submission form
- ✅ Case tracking and status
- ✅ Knowledge base search
- ✅ Profile management
- ✅ Communication history
- ❌ Administrative functions
- ❌ Other customer data
- ❌ Internal systems

#### **Self-Service Capabilities**
1. **Case Management**
   - Submit new support requests
   - Track case progress
   - Add comments and attachments
   - View resolution updates
   - Close resolved cases

2. **Knowledge Access**
   - Search help documentation
   - Browse FAQ sections
   - Access self-service guides
   - Rate article helpfulness
   - Suggest content improvements

3. **Profile Management**
   - Update contact information
   - Manage communication preferences
   - View service history
   - Update security settings

### 6. Portal Administrator (`portal_admin_cs`)

#### **Role Overview**
- **Primary Function**: Portal technical administration
- **Target Users**: Web developers, portal specialists
- **Business Purpose**: Portal user experience and functionality
- **Security Level**: Technical access without business data

#### **Portal-Specific Permissions**

##### Portal Configuration
```javascript
// Portal Tables - Full Access
Tables: sp_*, cms_*, sys_ui_*
Operations: read, write, create, delete
Conditions: Portal-related configuration only

Technical Access:
✅ Page and widget development
✅ Theme and CSS management
✅ Navigation configuration
✅ Portal security settings
✅ Performance optimization
❌ Business data access
❌ User personal information
```

#### **Technical Interface Access**
- ✅ Portal designer and editor
- ✅ Widget development studio
- ✅ Theme and CSS editor
- ✅ Page configuration tools
- ✅ Performance monitoring
- ✅ Security configuration

#### **Technical Capabilities**
1. **Portal Development**
   - Create and modify portal pages
   - Develop custom widgets
   - Configure page layouts
   - Set up responsive design
   - Implement accessibility features

2. **User Experience**
   - Design navigation menus
   - Configure search functionality
   - Optimize page performance
   - Implement user feedback
   - A/B test interface changes

3. **Integration Management**
   - Set up external integrations
   - Configure API connections
   - Manage data feeds
   - Implement authentication
   - Monitor integration health

## Role Assignment Guidelines

### Assignment Criteria

#### Customer Service Agent
**Prerequisites:**
- Customer service training completion
- Basic ServiceNow platform familiarity
- Communication skills certification

**Assignment Process:**
1. Complete new employee orientation
2. Pass customer service skills assessment
3. Complete ServiceNow basic training
4. Shadow experienced agent for 1 week
5. Supervisor approval required

#### Customer Service Manager
**Prerequisites:**
- 2+ years customer service experience
- Leadership training completion
- Advanced ServiceNow certification
- Team management experience

**Assignment Process:**
1. Demonstrate leadership capabilities
2. Pass advanced ServiceNow exam
3. Complete management training
4. Department head approval
5. Probationary period with mentor

#### Customer Service Administrator
**Prerequisites:**
- ServiceNow system admin certification
- 3+ years platform experience
- Security training completion
- Technical documentation skills

**Assignment Process:**
1. Pass technical assessment
2. Security clearance verification
3. Complete admin training program
4. IT security approval
5. Ongoing certification maintenance

### Role Transition Procedures

#### Promotion Process
1. **Performance Evaluation**
   - Meet role-specific KPIs
   - Demonstrate required competencies
   - Supervisor recommendation

2. **Training Requirements**
   - Complete role-specific training
   - Pass certification exams
   - Shadow current role holder

3. **Approval Workflow**
   - Supervisor approval
   - HR verification
   - Security review
   - Final authorization

#### Role Change Process
1. **Request Submission**
   - Business justification
   - Supervisor approval
   - Timeline specification

2. **Impact Assessment**
   - Security implications
   - System access changes
   - Training requirements

3. **Implementation**
   - Role assignment
   - Access verification
   - Training completion
   - Documentation update

## Security Considerations

### Access Control Principles

#### Principle of Least Privilege
- Grant minimum required permissions
- Regular access reviews
- Time-limited special access
- Justification for exceptions

#### Separation of Duties
- No single person controls entire process
- Multiple approval levels
- Independent verification
- Audit trail maintenance

#### Defense in Depth
- Multiple security layers
- Technical and procedural controls
- Monitoring and alerting
- Incident response procedures

### Risk Mitigation

#### Data Protection
- Field-level encryption for sensitive data
- Access logging for audit trails
- Regular permission reviews
- Automated compliance monitoring

#### Privilege Escalation Prevention
- Role hierarchy enforcement
- Regular security assessments
- Monitoring unusual access patterns
- Immediate response to violations

#### Business Continuity
- Cross-trained personnel
- Documented procedures
- Emergency access protocols
- Disaster recovery plans

## Compliance Requirements

### Regulatory Compliance
- **GDPR**: Data privacy and protection
- **SOX**: Financial data controls
- **HIPAA**: Healthcare information (if applicable)
- **PCI DSS**: Payment card security (if applicable)

### Audit Requirements
- **Access Reviews**: Quarterly
- **Permission Changes**: Real-time logging
- **Role Assignments**: Monthly reporting
- **Compliance Training**: Annual certification

### Documentation Standards
- **Role Definitions**: Current and complete
- **Access Justifications**: Business need documented
- **Change Records**: All modifications tracked
- **Training Records**: Certification maintenance

## Maintenance and Updates

### Regular Reviews
- **Monthly**: New user access validation
- **Quarterly**: Role assignment audit
- **Semi-annually**: Permission matrix update
- **Annually**: Complete security review

### Change Management
- **Role Changes**: Formal approval process
- **Permission Updates**: Impact assessment required
- **System Changes**: Security review mandatory
- **Training Updates**: Regular content refresh

### Continuous Improvement
- **User Feedback**: Regular collection and review
- **Security Metrics**: Ongoing monitoring
- **Best Practices**: Industry standard adoption
- **Technology Updates**: Platform enhancement integration