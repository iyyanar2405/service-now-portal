#!/usr/bin/env python3
"""
ServiceNow API Discovery Tool
Automated discovery of ServiceNow API endpoints and capabilities
"""

import requests
import json
import re
import argparse
import sys
from urllib.parse import urljoin, urlparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import time
from datetime import datetime

class ServiceNowAPIDiscovery:
    def __init__(self, base_url, username=None, password=None, session_token=None):
        """
        Initialize the API discovery tool
        
        Args:
            base_url (str): ServiceNow instance URL
            username (str): Username for authentication
            password (str): Password for authentication
            session_token (str): Session token for authentication
        """
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        self.discovered_endpoints = []
        self.vulnerable_endpoints = []
        self.accessible_tables = []
        
        # Set up authentication
        if username and password:
            self.session.auth = (username, password)
        elif session_token:
            self.session.headers.update({'Authorization': f'Bearer {session_token}'})
        
        # Common headers
        self.session.headers.update({
            'User-Agent': 'ServiceNow-API-Discovery/1.0',
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        })
        
        # Rate limiting
        self.request_delay = 0.5  # Delay between requests in seconds
        
    def log(self, message, level="INFO"):
        """Log messages with timestamp"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def make_request(self, endpoint, method="GET", params=None, data=None):
        """
        Make a request with rate limiting and error handling
        
        Args:
            endpoint (str): API endpoint
            method (str): HTTP method
            params (dict): Query parameters
            data (dict): Request body data
            
        Returns:
            requests.Response: Response object or None if failed
        """
        try:
            time.sleep(self.request_delay)  # Rate limiting
            
            url = urljoin(self.base_url, endpoint)
            response = self.session.request(
                method=method,
                url=url,
                params=params,
                json=data,
                timeout=10
            )
            
            return response
            
        except requests.RequestException as e:
            self.log(f"Request failed for {endpoint}: {e}", "ERROR")
            return None
    
    def discover_table_api(self):
        """Discover accessible ServiceNow table API endpoints"""
        self.log("Starting table API discovery...")
        
        # Common ServiceNow tables
        common_tables = [
            # Core tables
            'incident', 'change_request', 'problem', 'task',
            'sys_user', 'sys_user_group', 'sys_user_role',
            
            # ITSM tables
            'kb_knowledge', 'kb_knowledge_base', 'cmdb_ci',
            'cmdb_ci_computer', 'cmdb_ci_server',
            
            # Service Catalog
            'sc_catalog', 'sc_cat_item', 'sc_category',
            'sc_request', 'sc_req_item',
            
            # Customer Service (from analyzed code)
            'sn_customerservice_case', 'wm_order', 'wu_appointment',
            
            # HR Service Delivery
            'sn_hr_core_case', 'sn_hr_core_task',
            
            # Custom table patterns
            'x_custom_table', 'u_custom_table'
        ]
        
        accessible_tables = []
        
        for table in common_tables:
            endpoint = f"/api/now/table/{table}"
            response = self.make_request(endpoint, params={'sysparm_limit': 1})
            
            if response and response.status_code in [200, 400]:  # 400 might indicate table exists but query issue
                status = "ACCESSIBLE" if response.status_code == 200 else "EXISTS"
                self.log(f"Table {table}: {status}")
                accessible_tables.append({
                    'table': table,
                    'endpoint': endpoint,
                    'status_code': response.status_code,
                    'accessible': response.status_code == 200
                })
                
                if response.status_code == 200:
                    self.accessible_tables.append(table)
                    
        return accessible_tables
    
    def discover_custom_apis(self):
        """Discover custom API endpoints"""
        self.log("Starting custom API discovery...")
        
        # API patterns found in analysis
        api_patterns = [
            # Engagement Center APIs (from code analysis)
            "/api/sn_csm_ec/engagement_center_api/modules",
            "/api/sn_csm_ec/engagement_center_api/checkUserRoles",
            
            # Standard ServiceNow APIs
            "/api/now/table",
            "/api/now/attachment",
            "/api/now/import",
            "/api/now/ui",
            "/api/global",
            
            # Legacy APIs
            "/xmlapi",
            "/JSONv2",
            
            # Custom namespace patterns
            "/api/x_custom",
            "/api/sn_",
            "/api/u_"
        ]
        
        discovered_apis = []
        
        for pattern in api_patterns:
            # Test the pattern directly
            response = self.make_request(pattern)
            if response and response.status_code in [200, 401, 403]:
                discovered_apis.append({
                    'endpoint': pattern,
                    'status_code': response.status_code,
                    'accessible': response.status_code == 200
                })
                self.log(f"API endpoint {pattern}: Status {response.status_code}")
        
        return discovered_apis
    
    def discover_do_pages(self):
        """Discover .do pages (ServiceNow processors)"""
        self.log("Starting .do page discovery...")
        
        # Common .do pages from code analysis and common patterns
        do_pages = [
            # Authentication pages (from code analysis)
            "sn_csm_ec_saml_auth_landing_page.do",
            "sn_csm_ec_oidc_intermediate_login_page.do",
            
            # Standard ServiceNow pages
            "login.do",
            "logout.do",
            "sys_user.do",
            "welcome.do",
            "nav_to.do",
            "xmlhttp.do",
            "sys_dictionary.do",
            "sys_db_object.do",
            "stats.do",
            "cache.do",
            "kb_knowledge.do"
        ]
        
        discovered_pages = []
        
        for page in do_pages:
            response = self.make_request(f"/{page}")
            if response and response.status_code in [200, 302, 401, 403]:
                discovered_pages.append({
                    'page': page,
                    'status_code': response.status_code,
                    'accessible': response.status_code in [200, 302]
                })
                self.log(f".do page {page}: Status {response.status_code}")
        
        return discovered_pages
    
    def check_information_disclosure(self):
        """Check for potential information disclosure"""
        self.log("Checking for information disclosure...")
        
        disclosure_tests = [
            # System information
            {"endpoint": "/api/now/table/sys_properties", "description": "System properties"},
            {"endpoint": "/api/now/table/sys_user", "description": "User information"},
            {"endpoint": "/api/now/table/sys_user_role", "description": "User roles"},
            {"endpoint": "/api/now/table/sys_dictionary", "description": "Table schema"},
            {"endpoint": "/stats.do", "description": "System statistics"},
            {"endpoint": "/cache.do", "description": "Cache information"},
            
            # Configuration information
            {"endpoint": "/api/now/table/sys_db_object", "description": "Database schema"},
            {"endpoint": "/api/now/table/sys_choice", "description": "Choice lists"},
        ]
        
        vulnerable_endpoints = []
        
        for test in disclosure_tests:
            response = self.make_request(test["endpoint"])
            if response and response.status_code == 200:
                self.log(f"POTENTIAL DISCLOSURE: {test['description']} at {test['endpoint']}", "WARNING")
                vulnerable_endpoints.append({
                    'endpoint': test['endpoint'],
                    'description': test['description'],
                    'status_code': response.status_code
                })
        
        return vulnerable_endpoints
    
    def test_injection_vulnerabilities(self):
        """Test for injection vulnerabilities"""
        self.log("Testing for injection vulnerabilities...")
        
        # Only test if we have accessible tables
        if not self.accessible_tables:
            self.log("No accessible tables found for injection testing")
            return []
        
        injection_payloads = [
            # SQL injection payloads
            "' OR '1'='1",
            "' UNION SELECT 1,2,3--",
            "'; DROP TABLE test;--",
            
            # NoSQL injection
            "{'$ne': null}",
            
            # XSS payloads
            "<script>alert('XSS')</script>",
            "javascript:alert(1)",
            
            # Template injection
            "${7*7}",
            "{{7*7}}",
            
            # Command injection
            "; ls -la",
            "| whoami"
        ]
        
        vulnerable_params = []
        test_table = self.accessible_tables[0]  # Use first accessible table
        
        for payload in injection_payloads:
            # Test query parameter
            params = {'sysparm_query': payload}
            response = self.make_request(f"/api/now/table/{test_table}", params=params)
            
            if response and self.analyze_injection_response(response, payload):
                vulnerable_params.append({
                    'endpoint': f"/api/now/table/{test_table}",
                    'parameter': 'sysparm_query',
                    'payload': payload,
                    'status_code': response.status_code
                })
                self.log(f"POTENTIAL INJECTION: {payload} in sysparm_query", "WARNING")
        
        return vulnerable_params
    
    def analyze_injection_response(self, response, payload):
        """Analyze response for injection vulnerability indicators"""
        indicators = [
            'error', 'exception', 'stack trace', 'sql', 'mysql', 'oracle',
            'invalid column', 'syntax error', 'unexpected token',
            'evalute', 'undefined variable'
        ]
        
        response_text = response.text.lower()
        return any(indicator in response_text for indicator in indicators)
    
    def enumerate_users(self):
        """Enumerate users if possible"""
        self.log("Attempting user enumeration...")
        
        if 'sys_user' not in self.accessible_tables:
            self.log("sys_user table not accessible")
            return []
        
        # Try to get user information
        params = {
            'sysparm_fields': 'sys_id,user_name,first_name,last_name,email,active',
            'sysparm_limit': 10
        }
        
        response = self.make_request("/api/now/table/sys_user", params=params)
        
        if response and response.status_code == 200:
            try:
                users_data = response.json()
                users = users_data.get('result', [])
                self.log(f"Found {len(users)} users")
                return users
            except json.JSONDecodeError:
                self.log("Failed to parse user data")
        
        return []
    
    def generate_report(self):
        """Generate comprehensive discovery report"""
        report = {
            'target': self.base_url,
            'timestamp': datetime.now().isoformat(),
            'discovered_endpoints': self.discovered_endpoints,
            'accessible_tables': self.accessible_tables,
            'vulnerable_endpoints': self.vulnerable_endpoints,
            'summary': {
                'total_endpoints': len(self.discovered_endpoints),
                'accessible_tables': len(self.accessible_tables),
                'potential_vulnerabilities': len(self.vulnerable_endpoints)
            }
        }
        
        return report
    
    def run_full_discovery(self):
        """Run complete discovery process"""
        self.log(f"Starting full discovery for {self.base_url}")
        
        # Phase 1: Table API Discovery
        table_results = self.discover_table_api()
        self.discovered_endpoints.extend(table_results)
        
        # Phase 2: Custom API Discovery
        api_results = self.discover_custom_apis()
        self.discovered_endpoints.extend(api_results)
        
        # Phase 3: .do Page Discovery
        page_results = self.discover_do_pages()
        self.discovered_endpoints.extend(page_results)
        
        # Phase 4: Security Testing
        disclosure_results = self.check_information_disclosure()
        self.vulnerable_endpoints.extend(disclosure_results)
        
        injection_results = self.test_injection_vulnerabilities()
        self.vulnerable_endpoints.extend(injection_results)
        
        # Phase 5: User Enumeration
        user_results = self.enumerate_users()
        
        # Generate final report
        report = self.generate_report()
        self.log("Discovery complete!")
        
        return report

def main():
    parser = argparse.ArgumentParser(description='ServiceNow API Discovery Tool')
    parser.add_argument('url', help='ServiceNow instance URL')
    parser.add_argument('-u', '--username', help='Username for authentication')
    parser.add_argument('-p', '--password', help='Password for authentication')
    parser.add_argument('-t', '--token', help='Session token for authentication')
    parser.add_argument('-o', '--output', help='Output file for results (JSON)')
    parser.add_argument('--delay', type=float, default=0.5, help='Delay between requests (seconds)')
    
    args = parser.parse_args()
    
    # Initialize discovery tool
    discoverer = ServiceNowAPIDiscovery(
        base_url=args.url,
        username=args.username,
        password=args.password,
        session_token=args.token
    )
    
    discoverer.request_delay = args.delay
    
    try:
        # Run discovery
        report = discoverer.run_full_discovery()
        
        # Output results
        if args.output:
            with open(args.output, 'w') as f:
                json.dump(report, f, indent=2)
            print(f"\nResults saved to {args.output}")
        else:
            print("\n" + "="*50)
            print("DISCOVERY REPORT")
            print("="*50)
            print(json.dumps(report, indent=2))
            
    except KeyboardInterrupt:
        print("\nDiscovery interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"Error during discovery: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()