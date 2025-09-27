# ServiceNow Reverse Engineering Guide

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Phase 1: Information Gathering](#phase-1-information-gathering)
4. [Phase 2: Network Analysis](#phase-2-network-analysis)
5. [Phase 3: Client-Side Analysis](#phase-3-client-side-analysis)
6. [Phase 4: API Discovery](#phase-4-api-discovery)
7. [Phase 5: Authentication Analysis](#phase-5-authentication-analysis)
8. [Phase 6: Database Schema Analysis](#phase-6-database-schema-analysis)
9. [Phase 7: Business Logic Analysis](#phase-7-business-logic-analysis)
10. [Phase 8: Security Assessment](#phase-8-security-assessment)
11. [Tools and Utilities](#tools-and-utilities)
12. [Common Patterns and Findings](#common-patterns-and-findings)
13. [Legal and Ethical Considerations](#legal-and-ethical-considerations)

## Introduction

This guide provides a comprehensive step-by-step approach to reverse engineering ServiceNow applications. ServiceNow is a cloud-based platform that provides IT service management (ITSM), IT operations management (ITOM), and IT business management (ITBM) capabilities.

**⚠️ IMPORTANT DISCLAIMER: This guide is for educational and authorized security testing purposes only. Always ensure you have proper authorization before testing any system.**

## Prerequisites

### Required Knowledge
- JavaScript/HTML/CSS
- REST APIs and web services
- SQL and database concepts
- Network protocols (HTTP/HTTPS)
- Basic understanding of SAML/OAuth/OIDC
- Browser developer tools usage

### Required Tools
- Web browser with developer tools (Chrome DevTools, Firefox Developer Tools)
- Burp Suite or OWASP ZAP
- Postman or similar API testing tool
- Network packet analyzer (Wireshark)
- Text editor/IDE
- Command line tools (curl, grep, sed, awk)

## Phase 1: Information Gathering

### Step 1.1: Initial Reconnaissance

```bash
# DNS enumeration
nslookup target-instance.service-now.com
dig target-instance.service-now.com

# Subdomain discovery
# Use tools like sublist3r, amass, or subfinder
subfinder -d service-now.com -silent

# Check for exposed directories/files
dirb https://target-instance.service-now.com /usr/share/dirb/wordlists/common.txt
```

### Step 1.2: Technology Stack Identification

1. **Browser Analysis**:
   - Visit the ServiceNow instance
   - Check browser network tab for loaded resources
   - Examine response headers for technology indicators

2. **Wappalyzer Extension**: Install and analyze the technology stack

3. **Manual Source Code Review**:
   ```javascript
   // Look for ServiceNow-specific indicators in source
   // Common patterns found in ServiceNow instances:
   - angular.js framework usage
   - GlideRecord references
   - ServiceNow-specific CSS classes
   - Portal-specific JavaScript files
   ```

### Step 1.3: User Interface Analysis

```javascript
// Analyze the sn_csm_ec.js patterns found in your current file
// Key ServiceNow patterns identified:

// 1. Module Configuration Pattern
var SN_CSM_EC = (function() {
    // Configuration variables
    var CONFIG_ID = "";
    var PORTAL_ID = "";
    var EC_ORIGIN = "";
    
    // API endpoints pattern
    // Format: /api/sn_csm_ec/engagement_center_api/modules/{CONFIG_ID}
});

// 2. Authentication patterns
// - SAML authentication flows
// - OIDC token handling
// - Session management
```

## Phase 2: Network Analysis

### Step 2.1: HTTP Traffic Interception

1. **Configure Proxy**:
   ```bash
   # Burp Suite configuration
   # Set browser proxy to 127.0.0.1:8080
   # Import Burp CA certificate
   ```

2. **Traffic Analysis Checklist**:
   - [ ] Authentication requests
   - [ ] API endpoint discovery
   - [ ] Parameter analysis
   - [ ] Session token handling
   - [ ] Error message analysis

### Step 2.2: API Endpoint Discovery

From the analyzed code, common ServiceNow API patterns:

```javascript
// Engagement Center API endpoints discovered:
var apiEndpoints = {
    modules: "/api/sn_csm_ec/engagement_center_api/modules/{CONFIG_ID}",
    userRoles: "/api/sn_csm_ec/engagement_center_api/checkUserRoles",
    
    // Standard ServiceNow API patterns:
    tableAPI: "/api/now/table/{table_name}",
    attachmentAPI: "/api/now/attachment",
    importAPI: "/api/now/import/{staging_table}",
    
    // Portal-specific endpoints:
    portal: "/{PORTAL_ID}",
    logout: "/logout.do?sysparm_goto_url=",
    
    // Authentication endpoints:
    samlAuth: "/sn_csm_ec_saml_auth_landing_page.do",
    oidcAuth: "/sn_csm_ec_oidc_intermediate_login_page.do"
};
```

### Step 2.3: Request/Response Analysis

```javascript
// Analyze request patterns from the code:

// 1. Standard API request pattern
function fetchRequest(opts) {
    opts.headers = opts.headers || {};
    opts.props = opts.props || {};
    
    return new Promise(function (resolve, reject) {
        var xhr = new XMLHttpRequest();
        xhr.open(opts.method, opts.url);
        // ... implementation details
    });
}

// 2. Authentication token handling
function triggerOIDCLogin(token) {
    var hiddenInput = document.createElement("input");
    hiddenInput.type = "hidden";
    hiddenInput.name = "X_USER_TOKEN";
    hiddenInput.value = token;
    // ... form submission logic
}
```

## Phase 3: Client-Side Analysis

### Step 3.1: JavaScript Analysis

1. **Static Analysis**:
   ```bash
   # Extract and beautify JavaScript
   curl -s "https://target.service-now.com/scripts/sn_csm_ec.js" | js-beautify > sn_csm_ec_beautified.js
   
   # Search for sensitive patterns
   grep -n "password\|token\|secret\|key" sn_csm_ec_beautified.js
   grep -n "api\|endpoint\|url" sn_csm_ec_beautified.js
   ```

2. **Dynamic Analysis**:
   ```javascript
   // Browser console analysis
   // Check global variables
   console.log(window);
   
   // ServiceNow-specific global objects
   console.log(window.g_form);  // Form manipulation
   console.log(window.g_user);  // User context
   console.log(window.NOW);     // ServiceNow namespace
   ```

### Step 3.2: Configuration Analysis

From the analyzed code, key configuration patterns:

```javascript
// Configuration object structure
var CONTEXT_FEATURE_MAP = {
    "CHAT": {
        static: {
            "id": "em_chat",
            "context_load": "chat"
        },
        params: {
            "case_id": "sysparm_case_sys_id",
            "topic_id": "sysparm_default_topic"
        }
    },
    "CASE": {
        static: {
            "id": "ec_case_details"
        },
        params: {
            "table": "table",
            "sys_id": "sys_id"
        }
    }
    // ... more feature mappings
};

// Table and sys_id patterns discovered:
var tablePatterns = {
    cases: "sn_customerservice_case",
    workOrders: "wm_order",
    appointments: "wu_appointment"
};
```

## Phase 4: API Discovery

### Step 4.1: Automated API Discovery

```python
#!/usr/bin/env python3
# api_discovery.py

import requests
import json
import re
from urllib.parse import urljoin

class ServiceNowAPIDiscovery:
    def __init__(self, base_url, session=None):
        self.base_url = base_url
        self.session = session or requests.Session()
        self.discovered_endpoints = []
    
    def discover_table_api(self):
        """Discover table API endpoints"""
        common_tables = [
            'incident', 'change_request', 'problem', 'kb_knowledge',
            'sys_user', 'sys_user_group', 'cmdb_ci', 'task',
            'sn_customerservice_case', 'wm_order', 'wu_appointment'
        ]
        
        for table in common_tables:
            endpoint = f"/api/now/table/{table}"
            if self.test_endpoint(endpoint):
                self.discovered_endpoints.append(endpoint)
                print(f"[+] Found table API: {endpoint}")
    
    def discover_custom_apis(self):
        """Discover custom API endpoints based on patterns"""
        api_patterns = [
            "/api/sn_csm_ec/engagement_center_api/",
            "/api/now/",
            "/api/x_custom_",
            "/xmlapi",
            "/JSONv2"
        ]
        
        for pattern in api_patterns:
            # Test common endpoints under each pattern
            self.test_endpoint_pattern(pattern)
    
    def test_endpoint(self, endpoint):
        """Test if an endpoint exists and is accessible"""
        try:
            url = urljoin(self.base_url, endpoint)
            response = self.session.get(url, timeout=10)
            return response.status_code in [200, 401, 403]
        except:
            return False
    
    def analyze_javascript_for_endpoints(self, js_content):
        """Extract API endpoints from JavaScript content"""
        # Regex patterns for API endpoints
        patterns = [
            r'["\'](/api/[^"\']*)["\']',
            r'["\']([^"\']*\.do[^"\']*)["\']',
            r'url\s*:\s*["\']([^"\']*)["\']'
        ]
        
        endpoints = []
        for pattern in patterns:
            matches = re.findall(pattern, js_content)
            endpoints.extend(matches)
        
        return list(set(endpoints))

# Usage example
if __name__ == "__main__":
    discoverer = ServiceNowAPIDiscovery("https://target.service-now.com")
    discoverer.discover_table_api()
    discoverer.discover_custom_apis()
```

### Step 4.2: API Parameter Analysis

```javascript
// Parameter analysis from the examined code
var parameterPatterns = {
    // System parameters (sysparm_*)
    sysparm_case_sys_id: "Case system ID",
    sysparm_default_topic: "Default chat topic",
    sysparm_requester_session_language: "Session language",
    sysparm_goto_url: "Redirect URL after action",
    sysparm_article: "Knowledge base article reference",
    
    // Context parameters
    context_load: "Context loading flag",
    spa: "Single page application flag",
    called_proactively: "Proactive help trigger flag",
    
    // Standard parameters
    sys_id: "System ID (primary key)",
    table: "Table name",
    q: "Query parameter"
};
```

## Phase 5: Authentication Analysis

### Step 5.1: Authentication Flow Analysis

```javascript
// Authentication patterns discovered in the code:

// 1. SAML Authentication Flow
function authenticateViaSAML() {
    if(!isLoggedInUser){
        var popupFeature = "toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=100, height=100";
        popupObjectReference = !isLoggedInUser ? 
            window.open(EC_ORIGIN + '/sn_csm_ec_saml_auth_landing_page.do', "login", popupFeature) : null;
    }
}

// 2. OIDC Authentication Flow
function authenticateViaOIDC() {
    try {
        fetchTokenCallback().then(function(token) {
            if (token) {
                ID_TOKEN = token;
                // Handle MFA and token processing
            }
        });
    } catch (err) {
        throw new Error("Token fetch failed");
    }
}

// 3. Session Management
var sessionPatterns = {
    storage_keys: {
        launcher_status: "ec.launcher_last_status",
        navigation_data: "ec.last_nav_data"
    },
    token_handling: "X_USER_TOKEN",
    session_validation: "SYC" // Sync message type
};
```

### Step 5.2: Token Analysis

```python
#!/usr/bin/env python3
# token_analysis.py

import base64
import json
import jwt
from datetime import datetime

def analyze_servicenow_token(token):
    """Analyze ServiceNow authentication tokens"""
    try:
        # Try to decode as JWT
        decoded = jwt.decode(token, options={"verify_signature": False})
        print(f"JWT Token found:")
        print(f"Header: {jwt.get_unverified_header(token)}")
        print(f"Payload: {json.dumps(decoded, indent=2)}")
        
        # Check expiration
        if 'exp' in decoded:
            exp_time = datetime.fromtimestamp(decoded['exp'])
            print(f"Expires: {exp_time}")
            
    except jwt.InvalidTokenError:
        # Try base64 decode
        try:
            decoded = base64.b64decode(token).decode('utf-8')
            print(f"Base64 decoded: {decoded}")
        except:
            print("Token format not recognized")

def analyze_session_cookies(cookies):
    """Analyze ServiceNow session cookies"""
    servicenow_cookies = [
        'JSESSIONID', 'glide_session_store', 'glide_user_route',
        'BIGipServer', 'glide_production_v2', 'sysparm_ck'
    ]
    
    for cookie_name in servicenow_cookies:
        if cookie_name in cookies:
            print(f"Found {cookie_name}: {cookies[cookie_name][:50]}...")
```

## Phase 6: Database Schema Analysis

### Step 6.1: Table Discovery

```javascript
// Table patterns discovered from the code analysis:
var discoveredTables = {
    // Customer Service Management
    "sn_customerservice_case": "Customer service cases",
    "wm_order": "Work orders",
    "wu_appointment": "Walk-up appointments",
    
    // Standard ServiceNow tables (common patterns)
    "sys_user": "User accounts",
    "sys_user_group": "User groups",
    "sys_user_role": "User roles",
    "incident": "Incident records",
    "change_request": "Change requests",
    "problem": "Problem records",
    "kb_knowledge": "Knowledge base articles",
    "cmdb_ci": "Configuration items",
    "task": "Generic task table",
    "sc_cat_item": "Service catalog items",
    
    // System tables
    "sys_dictionary": "Table/field definitions",
    "sys_db_object": "Table definitions",
    "sys_choice": "Choice lists",
    "sys_documentation": "Field documentation"
};
```

### Step 6.2: Schema Enumeration Script

```python
#!/usr/bin/env python3
# schema_discovery.py

import requests
import json

class ServiceNowSchemaAnalyzer:
    def __init__(self, instance_url, username, password):
        self.base_url = instance_url
        self.session = requests.Session()
        self.session.auth = (username, password)
        self.session.headers.update({
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        })
    
    def get_table_schema(self, table_name):
        """Get table schema information"""
        try:
            # Get table definition
            url = f"{self.base_url}/api/now/table/sys_db_object"
            params = {'sysparm_query': f'name={table_name}'}
            response = self.session.get(url, params=params)
            
            if response.status_code == 200:
                table_info = response.json()
                print(f"Table: {table_name}")
                print(f"Info: {json.dumps(table_info, indent=2)}")
                
                # Get field definitions
                self.get_table_fields(table_name)
            
        except Exception as e:
            print(f"Error analyzing table {table_name}: {e}")
    
    def get_table_fields(self, table_name):
        """Get field definitions for a table"""
        url = f"{self.base_url}/api/now/table/sys_dictionary"
        params = {
            'sysparm_query': f'name={table_name}',
            'sysparm_fields': 'element,column_label,internal_type,max_length,mandatory'
        }
        
        response = self.session.get(url, params=params)
        if response.status_code == 200:
            fields = response.json().get('result', [])
            print(f"\nFields for {table_name}:")
            for field in fields:
                print(f"  {field.get('element')}: {field.get('column_label')} ({field.get('internal_type')})")
    
    def discover_custom_tables(self):
        """Discover custom tables (starting with x_ or u_)"""
        url = f"{self.base_url}/api/now/table/sys_db_object"
        params = {
            'sysparm_query': 'nameSTARTSWITHx_ORnameSTARTSWITHu_',
            'sysparm_fields': 'name,label,super_class'
        }
        
        response = self.session.get(url, params=params)
        if response.status_code == 200:
            tables = response.json().get('result', [])
            print("\nCustom tables discovered:")
            for table in tables:
                print(f"  {table.get('name')}: {table.get('label')}")

# Usage
if __name__ == "__main__":
    analyzer = ServiceNowSchemaAnalyzer(
        "https://target.service-now.com",
        "username",
        "password"
    )
    
    # Analyze specific tables found in the code
    for table in ["sn_customerservice_case", "wm_order", "wu_appointment"]:
        analyzer.get_table_schema(table)
    
    analyzer.discover_custom_tables()
```

## Phase 7: Business Logic Analysis

### Step 7.1: Workflow Analysis

```javascript
// Business rules and workflow patterns from the analyzed code:

var businessLogicPatterns = {
    // Feature context mapping - shows how different features interact
    featureWorkflows: {
        caseManagement: {
            create: "NEW_CASE",
            view: "CASE",
            list: "CASE_LIST",
            search: "CASE_SEARCH"
        },
        workOrderManagement: {
            create: "NEW_WORK_ORDER",
            view: "WORK_ORDER"
        },
        knowledgeBase: {
            view: "VIEW_ARTICLE",
            search: "SEARCH"
        },
        appointments: {
            create: "NEW_APPOINTMENT",
            walkup: "WALKUP_REG",
            confirm: "WALKUP_CONFIRM"
        }
    },
    
    // User role-based access patterns
    roleBasedFeatures: [
        "NEW_CASE",
        "NEW_WORK_ORDER"
    ],
    
    // Proactive help system logic
    proactiveHelpTypes: [
        "animation",
        "offer_chat", 
        "offer_search",
        "offer_recommendations"
    ]
};
```

### Step 7.2: State Management Analysis

```javascript
// State management patterns discovered:

var stateManagement = {
    // Widget states
    widgetStates: {
        collapsed: "IS_WIDGET_COLLAPSED",
        docked: "isLastDockStateOUT",
        popup: "POPUP_SHOW"
    },
    
    // User activity tracking
    userActivity: {
        initial: "initialUserActivityDetected",
        proactive: "proactiveHelpOpen",
        animation: "isProactiveAnimationRunning"
    },
    
    // Session storage patterns
    sessionStorage: {
        launcherStatus: "ec.launcher_last_status",
        navigationData: "ec.last_nav_data"
    },
    
    // Message types for iframe communication
    messageTypes: [
        "SYC", "UPDATE_LAST_NAV", "IFRAME_DOC_OUT", "IFRAME_DOC_IN",
        "CLOSE_MESSENGER", "OPEN_MESSENGER", "LOGIN_EVENT",
        "USER_STATE_CHANGE", "GLIDE_REFRESH", "LOCATION_CHANGED",
        "SHOW_NOTIFICATION", "UPDATE_NOTIFICATION_COUNT"
    ]
};
```

## Phase 8: Security Assessment

### Step 8.1: Common Vulnerabilities

```python
#!/usr/bin/env python3
# security_assessment.py

import requests
import re
from urllib.parse import urljoin

class ServiceNowSecurityAssessment:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = requests.Session()
        self.vulnerabilities = []
    
    def check_information_disclosure(self):
        """Check for information disclosure vulnerabilities"""
        test_endpoints = [
            "/api/now/table/sys_user",
            "/api/now/table/sys_user_role", 
            "/api/now/table/sys_dictionary",
            "/xmlapi",
            "/stats.do"
        ]
        
        for endpoint in test_endpoints:
            try:
                response = self.session.get(urljoin(self.base_url, endpoint))
                if response.status_code == 200:
                    print(f"[!] Potential information disclosure: {endpoint}")
                    self.vulnerabilities.append({
                        'type': 'Information Disclosure',
                        'endpoint': endpoint,
                        'details': 'Endpoint accessible without authentication'
                    })
            except:
                pass
    
    def check_injection_vulnerabilities(self):
        """Check for injection vulnerabilities in API parameters"""
        test_payloads = [
            "' OR '1'='1",
            "javascript:alert(1)",
            "${7*7}",
            "{{7*7}}",
            "<script>alert(1)</script>"
        ]
        
        test_params = ['q', 'sysparm_query', 'table', 'sys_id']
        
        for payload in test_payloads:
            for param in test_params:
                # Test various endpoints with injection payloads
                self.test_injection_payload(param, payload)
    
    def test_injection_payload(self, param, payload):
        """Test a specific injection payload"""
        test_url = f"{self.base_url}/api/now/table/incident"
        params = {param: payload}
        
        try:
            response = self.session.get(test_url, params=params)
            # Analyze response for injection indicators
            if any(indicator in response.text.lower() for indicator in 
                   ['error', 'exception', 'stack trace', 'sql']):
                print(f"[!] Potential injection vulnerability: {param}={payload}")
        except:
            pass
    
    def check_access_controls(self):
        """Check for broken access controls"""
        # Test direct object references
        test_records = ['1', '2', '3', 'admin']
        
        for record_id in test_records:
            endpoint = f"/api/now/table/sys_user/{record_id}"
            try:
                response = self.session.get(urljoin(self.base_url, endpoint))
                if response.status_code == 200:
                    print(f"[!] Accessible user record: {record_id}")
            except:
                pass
    
    def analyze_client_side_security(self, js_content):
        """Analyze client-side JavaScript for security issues"""
        security_patterns = {
            'hardcoded_secrets': [
                r'password\s*[:=]\s*["\'][^"\']{6,}["\']',
                r'token\s*[:=]\s*["\'][^"\']{10,}["\']',
                r'secret\s*[:=]\s*["\'][^"\']{10,}["\']'
            ],
            'unsafe_practices': [
                r'eval\s*\(',
                r'innerHTML\s*=',
                r'document\.write\s*\(',
                r'window\.location\s*='
            ],
            'api_endpoints': [
                r'["\']https?://[^"\']*api[^"\']*["\']',
                r'["\'][^"\']*\.do[^"\']*["\']'
            ]
        }
        
        findings = {}
        for category, patterns in security_patterns.items():
            findings[category] = []
            for pattern in patterns:
                matches = re.findall(pattern, js_content, re.IGNORECASE)
                findings[category].extend(matches)
        
        return findings

# Usage
if __name__ == "__main__":
    assessor = ServiceNowSecurityAssessment("https://target.service-now.com")
    
    print("Starting security assessment...")
    assessor.check_information_disclosure()
    assessor.check_injection_vulnerabilities()
    assessor.check_access_controls()
    
    # Analyze the provided JavaScript file
    with open("sn_csm_ec.js", "r") as f:
        js_content = f.read()
    
    security_findings = assessor.analyze_client_side_security(js_content)
    print("\nClient-side security analysis:")
    for category, findings in security_findings.items():
        if findings:
            print(f"{category}: {findings}")
```

## Tools and Utilities

### JavaScript Analysis Tool

```python
#!/usr/bin/env python3
# js_analyzer.py

import re
import json
from collections import defaultdict

class ServiceNowJSAnalyzer:
    def __init__(self, js_file_path):
        with open(js_file_path, 'r') as f:
            self.js_content = f.read()
        self.findings = defaultdict(list)
    
    def extract_api_endpoints(self):
        """Extract API endpoints from JavaScript"""
        patterns = [
            r'["\'](/api/[^"\']*)["\']',
            r'["\']([^"\']*\.do[^"\']*)["\']',
            r'url\s*:\s*["\']([^"\']*)["\']'
        ]
        
        endpoints = set()
        for pattern in patterns:
            matches = re.findall(pattern, self.js_content)
            endpoints.update(matches)
        
        self.findings['api_endpoints'] = list(endpoints)
        return list(endpoints)
    
    def extract_configuration_variables(self):
        """Extract configuration variables"""
        var_pattern = r'var\s+([A-Z_]+)\s*=\s*["\']([^"\']*)["\']'
        matches = re.findall(var_pattern, self.js_content)
        
        config_vars = {}
        for var_name, var_value in matches:
            if any(keyword in var_name.lower() for keyword in 
                   ['url', 'endpoint', 'api', 'token', 'key', 'secret']):
                config_vars[var_name] = var_value
        
        self.findings['config_variables'] = config_vars
        return config_vars
    
    def extract_function_definitions(self):
        """Extract function definitions and their purposes"""
        function_pattern = r'function\s+(\w+)\s*\([^)]*\)\s*\{'
        matches = re.findall(function_pattern, self.js_content)
        
        self.findings['functions'] = matches
        return matches
    
    def extract_event_handlers(self):
        """Extract event handlers"""
        event_patterns = [
            r'addEventListener\s*\(\s*["\'](\w+)["\']',
            r'on(\w+)\s*=',
            r'\.on\s*\(\s*["\'](\w+)["\']'
        ]
        
        events = set()
        for pattern in event_patterns:
            matches = re.findall(pattern, self.js_content)
            events.update(matches)
        
        self.findings['event_handlers'] = list(events)
        return list(events)
    
    def generate_report(self):
        """Generate analysis report"""
        print("=== ServiceNow JavaScript Analysis Report ===\n")
        
        for category, findings in self.findings.items():
            print(f"{category.upper().replace('_', ' ')}:")
            if isinstance(findings, dict):
                for key, value in findings.items():
                    print(f"  {key}: {value}")
            else:
                for finding in findings:
                    print(f"  - {finding}")
            print()

# Usage
if __name__ == "__main__":
    analyzer = ServiceNowJSAnalyzer("sn_csm_ec.js")
    
    analyzer.extract_api_endpoints()
    analyzer.extract_configuration_variables()
    analyzer.extract_function_definitions()
    analyzer.extract_event_handlers()
    
    analyzer.generate_report()
```

## Common Patterns and Findings

### Authentication Patterns

1. **Multiple Authentication Methods**:
   - SAML SSO authentication
   - OIDC token-based authentication
   - Guest access support
   - MFA integration

2. **Session Management**:
   - Browser session storage
   - Token-based authentication
   - Cross-origin iframe communication

### API Patterns

1. **REST API Structure**:
   ```
   /api/now/table/{table_name}
   /api/sn_csm_ec/engagement_center_api/
   /api/now/attachment
   /api/now/import
   ```

2. **Parameter Conventions**:
   - `sysparm_*` parameters for system functions
   - `sys_id` for record identification
   - Query parameters for filtering and searching

### Security Considerations

1. **Potential Security Issues**:
   - Client-side token handling
   - Cross-origin communication
   - Direct object references
   - Information disclosure through APIs

2. **Recommended Security Tests**:
   - Authentication bypass testing
   - Authorization testing
   - Input validation testing
   - Information disclosure testing

## Legal and Ethical Considerations

### Important Guidelines

1. **Authorization Required**: Always ensure you have explicit written permission before testing any ServiceNow instance

2. **Scope Limitations**: Only test systems you own or have explicit permission to test

3. **Responsible Disclosure**: If you discover vulnerabilities, follow responsible disclosure practices

4. **Documentation**: Keep detailed records of your testing activities and findings

5. **Legal Compliance**: Ensure your testing activities comply with local laws and regulations

### Best Practices

- Use dedicated test environments when possible
- Avoid testing production systems without proper authorization
- Limit the scope of testing to avoid disruption
- Report findings to appropriate stakeholders
- Respect data privacy and confidentiality

---

**This guide is for educational and authorized testing purposes only. The authors assume no responsibility for any misuse of this information.**