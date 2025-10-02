# ServiceNow Engagement Center - Architecture Documentation

## System Architecture Overview

### Introduction

The ServiceNow Engagement Center is built on a modern, scalable architecture that leverages ServiceNow's platform capabilities while providing a responsive, user-friendly customer service interface. This document outlines the technical architecture, design patterns, and implementation details.

## High-Level Architecture

### Layered Architecture Pattern
```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Service Portal │  │   Widgets       │  │   Themes/CSS   │ │
│  │   (AngularJS)    │  │   (Components)  │  │   (Styling)    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    Business Logic Layer                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Server Scripts │  │   Business Rules│  │   Workflows     │ │
│  │   (Rhino JS)     │  │   (Validation)  │  │   (Automation)  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    Data Access Layer                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   GlideRecord    │  │   REST APIs     │  │   ACLs/Security │ │
│  │   (ORM)          │  │   (Integration) │  │   (Authorization)│ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                    Data Storage Layer                       │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   ServiceNow     │  │   Attachments   │  │   Audit Logs   │ │
│  │   Database       │  │   Storage       │  │   (Compliance)  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Component Architecture

#### Frontend Architecture
```
Portal Framework (AngularJS 1.x)
├── Service Portal Engine
│   ├── Page Rendering Engine
│   ├── Widget Loading System
│   ├── Navigation Controller
│   └── Theme Management
├── Custom Widgets
│   ├── Case Management Widget
│   ├── Knowledge Search Widget
│   ├── Quick Actions Widget
│   └── Dashboard Widgets
└── Shared Services
    ├── Data Services
    ├── Utility Functions
    ├── Authentication Services
    └── Error Handling
```

#### Backend Architecture
```
ServiceNow Platform
├── Application Layer
│   ├── Customer Service Management (CSM)
│   ├── Knowledge Management
│   ├── Service Portal Framework
│   └── Identity Management
├── Platform Services
│   ├── Database Services (GlideRecord)
│   ├── Security Services (ACLs, Roles)
│   ├── Integration Services (REST/SOAP)
│   └── Workflow Engine
└── Infrastructure Layer
    ├── Application Server (Tomcat)
    ├── Database (MySQL/MariaDB)
    ├── File Storage
    └── Caching Layer
```

## Detailed Component Design

### 1. Presentation Layer Components

#### Service Portal Framework
**Technology**: AngularJS 1.6+, Bootstrap 4, HTML5, CSS3

**Key Components**:
- **Portal Container**: Main application shell
- **Page Router**: Client-side navigation
- **Widget Loader**: Dynamic widget instantiation
- **Theme Engine**: CSS/SCSS compilation and management

**Architecture Pattern**: Model-View-Controller (MVC)
```javascript
// Widget Architecture Example
function WidgetController($scope, $http, spUtil) {
    var c = this;
    
    // Controller (Business Logic)
    c.init = function() {
        c.loadData();
    };
    
    // Model (Data Management)
    c.loadData = function() {
        c.server.get().then(function(response) {
            c.data = response.data;
        });
    };
    
    // View (Template Binding)
    // Handled by HTML template with Angular directives
}
```

#### Widget Component System
**Design Pattern**: Component-based architecture with reusable widgets

**Widget Structure**:
```
Widget Component
├── HTML Template (View)
├── Client Controller (AngularJS Controller)
├── Server Script (ServiceNow Server-side Logic)
├── CSS/SCSS (Styling)
└── Widget Options (Configuration)
```

**Communication Patterns**:
- **Server-Client**: AJAX calls through widget framework
- **Widget-to-Widget**: Event broadcasting and service injection
- **Client-Server**: RESTful API calls and GlideAjax

### 2. Business Logic Layer

#### Server-Side Architecture
**Technology**: ServiceNow Rhino JavaScript Engine, GlideRecord API

**Key Patterns**:

**Data Access Pattern**:
```javascript
// Repository Pattern Implementation
var CaseRepository = {
    getCases: function(filters, limit, offset) {
        var gr = new GlideRecord('sn_customerservice_case');
        this._applyFilters(gr, filters);
        gr.setLimit(limit);
        gr.query();
        
        var results = [];
        while(gr.next()) {
            results.push(this._mapToDTO(gr));
        }
        return results;
    },
    
    _applyFilters: function(gr, filters) {
        if (filters.state) {
            gr.addQuery('state', filters.state);
        }
        if (filters.priority) {
            gr.addQuery('priority', filters.priority);
        }
        // Additional filters...
    },
    
    _mapToDTO: function(gr) {
        return {
            sys_id: gr.sys_id.toString(),
            number: gr.number.toString(),
            short_description: gr.short_description.toString(),
            state: gr.state.toString(),
            priority: gr.priority.toString()
        };
    }
};
```

**Service Layer Pattern**:
```javascript
// Business Logic Service
var CaseService = {
    createCase: function(caseData) {
        // Validation
        if (!this._validateCaseData(caseData)) {
            throw new Error('Invalid case data');
        }
        
        // Business Logic
        var caseNumber = this._generateCaseNumber();
        caseData.number = caseNumber;
        caseData.state = 'New';
        
        // Persistence
        return CaseRepository.createCase(caseData);
    },
    
    _validateCaseData: function(data) {
        return data.short_description && data.caller_id;
    },
    
    _generateCaseNumber: function() {
        // Auto-number generation logic
        return 'CS' + new GlideDateTime().getNumericValue();
    }
};
```

#### Security Architecture
**Pattern**: Role-Based Access Control (RBAC) with Defense in Depth

**Security Layers**:
1. **Authentication Layer**: ServiceNow Identity Management
2. **Authorization Layer**: Role-based permissions
3. **Data Security Layer**: Access Control Lists (ACLs)
4. **Field Security Layer**: Field-level ACLs
5. **Row Security Layer**: Domain separation and data policies

**ACL Architecture**:
```javascript
// Table ACL Example
function canRead(current, previous) {
    // Check if user has customer service role
    if (gs.hasRole('sn_customerservice_agent')) {
        return true;
    }
    
    // Check if user is the caller
    if (current.caller_id == gs.getUserID()) {
        return true;
    }
    
    return false;
}
```

### 3. Data Layer Architecture

#### Database Design

**Core Tables**:
```sql
-- Customer Service Case (Extended from Task)
sn_customerservice_case
├── sys_id (Primary Key)
├── number (Auto-generated)
├── caller_id (Reference: sys_user)
├── short_description (String)
├── description (Journal Input)
├── state (Choice)
├── priority (Choice)
├── assigned_to (Reference: sys_user)
├── assignment_group (Reference: sys_user_group)
├── opened_at (Date/Time)
├── resolved_at (Date/Time)
└── ... (inherited from task table)

-- Knowledge Base Articles
kb_knowledge
├── sys_id (Primary Key)
├── number (Auto-generated)
├── short_description (String)
├── text (HTML)
├── topic (Reference: kb_topic)
├── kb_knowledge_base (Reference: kb_knowledge_base)
├── workflow_state (Choice)
├── valid_to (Date)
└── ... (additional metadata fields)
```

**Indexing Strategy**:
```sql
-- Performance Indexes
CREATE INDEX idx_case_state ON sn_customerservice_case (state);
CREATE INDEX idx_case_caller ON sn_customerservice_case (caller_id);
CREATE INDEX idx_case_assigned ON sn_customerservice_case (assigned_to);
CREATE INDEX idx_kb_topic ON kb_knowledge (topic);
CREATE INDEX idx_kb_workflow_state ON kb_knowledge (workflow_state);
```

#### Data Access Patterns

**Repository Pattern Implementation**:
```javascript
// Generic Repository Base Class
var BaseRepository = Class.create();
BaseRepository.prototype = {
    initialize: function(tableName) {
        this.tableName = tableName;
    },
    
    findById: function(sysId) {
        var gr = new GlideRecord(this.tableName);
        if (gr.get(sysId)) {
            return this._mapToDTO(gr);
        }
        return null;
    },
    
    findByQuery: function(query, orderBy, limit) {
        var gr = new GlideRecord(this.tableName);
        gr.addEncodedQuery(query);
        if (orderBy) gr.orderBy(orderBy);
        if (limit) gr.setLimit(limit);
        gr.query();
        
        var results = [];
        while(gr.next()) {
            results.push(this._mapToDTO(gr));
        }
        return results;
    },
    
    _mapToDTO: function(gr) {
        // Override in specific repository implementations
        throw new Error('_mapToDTO must be implemented by subclass');
    }
};
```

### 4. Integration Architecture

#### API Design

**RESTful API Structure**:
```
/api/now/table/sn_customerservice_case
├── GET    /api/now/table/sn_customerservice_case           # List cases
├── POST   /api/now/table/sn_customerservice_case           # Create case
├── GET    /api/now/table/sn_customerservice_case/{id}      # Get case
├── PUT    /api/now/table/sn_customerservice_case/{id}      # Update case
└── DELETE /api/now/table/sn_customerservice_case/{id}      # Delete case

/api/sn_customerservice/portal
├── GET    /api/sn_customerservice/portal/cases             # Portal case list
├── POST   /api/sn_customerservice/portal/cases             # Create case via portal
├── GET    /api/sn_customerservice/portal/knowledge/search  # Knowledge search
└── GET    /api/sn_customerservice/portal/dashboard         # Dashboard data
```

**API Response Format**:
```json
{
  "result": {
    "data": [...],
    "meta": {
      "total": 150,
      "limit": 25,
      "offset": 0,
      "has_more": true
    }
  },
  "status": "success",
  "error": null
}
```

#### Integration Patterns

**Event-Driven Architecture**:
```javascript
// Business Rule for Case Events
function onCaseUpdate(current, previous) {
    // Trigger events for state changes
    if (current.state != previous.state) {
        gs.eventQueue('case.state.changed', current, previous.state, current.state);
    }
    
    // Trigger notifications
    if (current.priority == '1' && previous.priority != '1') {
        gs.eventQueue('case.priority.critical', current);
    }
}
```

## Performance Architecture

### Caching Strategy

**Multi-Level Caching**:
```
Browser Cache (Static Assets)
├── CSS/JS Files (24 hours)
├── Images (7 days)
└── Fonts (30 days)

ServiceNow Cache
├── Database Query Cache
├── Rendered Page Cache
├── Widget Output Cache
└── Knowledge Article Cache
```

**Caching Implementation**:
```javascript
// Server-side caching example
var CacheService = {
    get: function(key) {
        var cache = GlideCache.get('portal_cache');
        return cache.get(key);
    },
    
    set: function(key, value, ttl) {
        var cache = GlideCache.get('portal_cache');
        cache.put(key, value, ttl || 300); // 5 minutes default
    },
    
    invalidate: function(pattern) {
        var cache = GlideCache.get('portal_cache');
        cache.invalidatePattern(pattern);
    }
};
```

### Database Optimization

**Query Optimization Strategies**:

1. **Efficient Querying**:
```javascript
// Optimized query with proper indexing
var gr = new GlideRecord('sn_customerservice_case');
gr.addQuery('state', 'IN', 'New,In Progress'); // Use indexed field
gr.addQuery('assigned_to', gs.getUserID());     // Use indexed field
gr.orderByDesc('sys_updated_on');              // Efficient ordering
gr.setLimit(25);                               // Limit result set
gr.query();
```

2. **Bulk Operations**:
```javascript
// Bulk update optimization
var cases = ['sys_id1', 'sys_id2', 'sys_id3'];
var gr = new GlideRecord('sn_customerservice_case');
gr.addQuery('sys_id', 'IN', cases.join(','));
gr.query();
while(gr.next()) {
    gr.state = 'Resolved';
    gr.update();
}
```

## Security Architecture

### Authentication Architecture

**Multi-Factor Authentication Flow**:
```
User Login Request
├── Primary Authentication (Username/Password)
├── Secondary Authentication (MFA Token)
├── Session Creation
├── Role Assignment
└── Portal Access Granted
```

### Authorization Model

**Hierarchical Role Structure**:
```
Customer Service Admin
├── Can manage all cases and users
├── Can configure portal settings
└── Full knowledge base access

Customer Service Manager
├── Can manage team cases
├── Can view team performance
└── Can approve knowledge articles

Customer Service Agent
├── Can manage assigned cases
├── Can create knowledge articles
└── Can view approved articles

Portal Customer
├── Can view own cases
├── Can create new cases
└── Can search knowledge base
```

### Data Privacy and Compliance

**Privacy by Design**:
- **Data Minimization**: Collect only necessary data
- **Purpose Limitation**: Use data only for stated purposes
- **Storage Limitation**: Retain data only as long as necessary
- **Accuracy**: Ensure data accuracy and completeness
- **Security**: Implement appropriate technical safeguards

**Audit Trail Architecture**:
```javascript
// Audit logging implementation
var AuditService = {
    logAccess: function(table, recordId, action) {
        var audit = new GlideRecord('sys_audit');
        audit.initialize();
        audit.tablename = table;
        audit.documentkey = recordId;
        audit.fieldname = 'access';
        audit.newvalue = action;
        audit.user = gs.getUserID();
        audit.insert();
    }
};
```

## Scalability Architecture

### Horizontal Scaling Patterns

**Load Balancing Strategy**:
```
Load Balancer
├── Portal Node 1 (Active)
├── Portal Node 2 (Active)
├── Portal Node 3 (Standby)
└── Database Cluster
    ├── Primary Database
    └── Read Replicas (2x)
```

### Vertical Scaling Considerations

**Resource Optimization**:
- **Memory Management**: Efficient object lifecycle management
- **CPU Optimization**: Algorithmic efficiency in business logic
- **I/O Optimization**: Minimized database round trips
- **Network Optimization**: Compressed responses and CDN usage

## Monitoring and Observability

### Application Performance Monitoring

**Key Metrics**:
- **Response Time**: Page load times, API response times
- **Throughput**: Requests per second, concurrent users
- **Error Rate**: Application errors, failed requests
- **Resource Utilization**: CPU, memory, database connections

**Monitoring Implementation**:
```javascript
// Performance monitoring wrapper
var PerformanceMonitor = {
    trackPageLoad: function(pageName, loadTime) {
        var metric = new GlideRecord('u_performance_metrics');
        metric.initialize();
        metric.metric_name = 'page_load_time';
        metric.page_name = pageName;
        metric.value = loadTime;
        metric.timestamp = new GlideDateTime();
        metric.insert();
    }
};
```

### Logging Strategy

**Structured Logging**:
```javascript
// Logging service with different levels
var LogService = {
    debug: function(message, data) {
        if (gs.getProperty('log.level') == 'DEBUG') {
            gs.debug('[PORTAL] ' + message + ': ' + JSON.stringify(data));
        }
    },
    
    info: function(message, data) {
        gs.info('[PORTAL] ' + message + ': ' + JSON.stringify(data));
    },
    
    error: function(message, error) {
        gs.error('[PORTAL] ' + message + ': ' + error.toString());
        // Could trigger alerts/notifications here
    }
};
```

## Disaster Recovery Architecture

### Backup Strategy

**Multi-Tier Backup Approach**:
```
Production Environment
├── Real-time Replication (Hot Standby)
├── Daily Full Backups (Warm Backup)
├── Incremental Backups (Every 4 hours)
└── Off-site Archive (Weekly)
```

### Recovery Procedures

**Recovery Time Objectives (RTO)**:
- **Critical Systems**: 1 hour
- **Standard Systems**: 4 hours
- **Non-critical Systems**: 24 hours

**Recovery Point Objectives (RPO)**:
- **Critical Data**: 15 minutes
- **Standard Data**: 1 hour
- **Archive Data**: 24 hours

## Technology Stack Summary

### Frontend Technologies
- **Framework**: AngularJS 1.6.10
- **CSS Framework**: Bootstrap 4.6
- **Build Tools**: ServiceNow UI Builder
- **Browser Support**: Modern browsers (ES6+)

### Backend Technologies
- **Platform**: ServiceNow (New York+)
- **Language**: JavaScript (Rhino Engine)
- **Database**: MySQL 8.0 / MariaDB 10.3+
- **Web Server**: Apache Tomcat 9.x

### Development Tools
- **IDE**: ServiceNow Studio
- **Version Control**: ServiceNow Source Control
- **Testing**: ServiceNow Automated Test Framework
- **Deployment**: Update Sets / CI/CD Pipeline

### Integration Technologies
- **APIs**: REST/SOAP Web Services
- **Authentication**: SAML 2.0, OAuth 2.0, LDAP
- **Message Queuing**: ServiceNow Event Management
- **File Storage**: ServiceNow Attachment API

## Future Architecture Considerations

### Planned Enhancements

1. **Microservices Migration**: Gradual migration to microservices architecture
2. **API Gateway**: Implementation of API gateway for better service management
3. **Container Orchestration**: Docker and Kubernetes deployment
4. **Event Streaming**: Implementation of event streaming architecture
5. **Machine Learning Integration**: AI/ML capabilities for predictive analytics

### Technology Roadmap

**Short Term (6 months)**:
- Performance optimization
- Enhanced monitoring
- Mobile app development

**Medium Term (12 months)**:
- Microservices adoption
- Advanced analytics
- API gateway implementation

**Long Term (24 months)**:
- Cloud-native architecture
- AI/ML integration
- Next-generation UI framework

---

**Document Version**: 1.0  
**Last Updated**: [Current Date]  
**Authors**: Architecture Team  
**Review Cycle**: Quarterly  
**Classification**: Internal Technical Documentation