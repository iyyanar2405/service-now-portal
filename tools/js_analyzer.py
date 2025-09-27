#!/usr/bin/env python3
"""
ServiceNow JavaScript Analyzer
Analyzes ServiceNow JavaScript files for security issues, API endpoints, and patterns
"""

import re
import json
import argparse
import sys
from collections import defaultdict
from pathlib import Path

class ServiceNowJSAnalyzer:
    def __init__(self, js_file_path):
        """
        Initialize the JavaScript analyzer
        
        Args:
            js_file_path (str): Path to JavaScript file to analyze
        """
        self.js_file_path = Path(js_file_path)
        
        try:
            with open(self.js_file_path, 'r', encoding='utf-8') as f:
                self.js_content = f.read()
        except Exception as e:
            raise Exception(f"Failed to read JavaScript file: {e}")
        
        self.findings = defaultdict(list)
        self.security_issues = []
        self.api_endpoints = set()
        self.config_variables = {}
        
    def extract_api_endpoints(self):
        """Extract API endpoints from JavaScript code"""
        patterns = [
            # Direct API endpoint patterns
            r'["\'](/api/[^"\']*)["\']',
            r'["\']([^"\']*\.do[^"\']*)["\']',
            r'url\s*:\s*["\']([^"\']*)["\']',
            r'endpoint\s*:\s*["\']([^"\']*)["\']',
            
            # ServiceNow specific patterns from analyzed code
            r'EC_ORIGIN\s*\+\s*["\']([^"\']*)["\']',
            r'baseUrl\s*\+\s*["\']([^"\']*)["\']',
            
            # Concatenated URLs
            r'["\']([^"\']*engagement_center_api[^"\']*)["\']',
            r'["\']([^"\']*checkUserRoles[^"\']*)["\']'
        ]
        
        endpoints = set()
        
        for pattern in patterns:
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            for match in matches:
                # Clean up the endpoint
                endpoint = match.strip()
                if endpoint and (endpoint.startswith('/') or endpoint.startswith('http')):
                    endpoints.add(endpoint)
        
        self.api_endpoints = endpoints
        self.findings['api_endpoints'] = list(endpoints)
        
        return list(endpoints)
    
    def extract_configuration_variables(self):
        """Extract configuration variables and sensitive data"""
        patterns = {
            'variables': r'var\s+([A-Z_][A-Z0-9_]*)\s*=\s*["\']([^"\']*)["\']',
            'properties': r'([A-Z_][A-Z0-9_]*)\s*:\s*["\']([^"\']*)["\']',
            'constants': r'const\s+([A-Z_][A-Z0-9_]*)\s*=\s*["\']([^"\']*)["\']'
        }
        
        config_vars = {}
        sensitive_keywords = [
            'url', 'endpoint', 'api', 'token', 'key', 'secret', 'password',
            'auth', 'login', 'session', 'config', 'origin', 'host', 'domain'
        ]
        
        for pattern_name, pattern in patterns.items():
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            
            for var_name, var_value in matches:
                # Check if variable name contains sensitive keywords
                if any(keyword in var_name.lower() for keyword in sensitive_keywords):
                    config_vars[var_name] = {
                        'value': var_value,
                        'type': pattern_name,
                        'sensitive': True
                    }
                elif var_value and len(var_value) > 5:  # Capture non-empty values
                    config_vars[var_name] = {
                        'value': var_value,
                        'type': pattern_name,
                        'sensitive': False
                    }
        
        self.config_variables = config_vars
        self.findings['config_variables'] = config_vars
        
        return config_vars
    
    def extract_table_names(self):
        """Extract ServiceNow table names from the code"""
        patterns = [
            # Direct table name patterns
            r'["\']([a-z_]+_[a-z_]+)["\']',  # Snake case table names
            r'table\s*:\s*["\']([^"\']+)["\']',
            r'tableName\s*:\s*["\']([^"\']+)["\']',
            
            # Specific patterns from analyzed code
            r'sn_customerservice_case',
            r'wm_order',
            r'wu_appointment'
        ]
        
        tables = set()
        
        for pattern in patterns:
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            for match in matches:
                # Validate table name format (ServiceNow tables typically use snake_case)
                if re.match(r'^[a-z][a-z0-9_]*[a-z0-9]$', match) and '_' in match:
                    tables.add(match)
        
        # Add known ServiceNow tables found in the code
        known_tables = [
            'sn_customerservice_case', 'wm_order', 'wu_appointment',
            'sys_user', 'sys_user_group', 'sys_user_role', 'incident',
            'change_request', 'problem', 'task', 'kb_knowledge'
        ]
        
        for table in known_tables:
            if table in self.js_content:
                tables.add(table)
        
        self.findings['table_names'] = list(tables)
        return list(tables)
    
    def extract_system_ids(self):
        """Extract ServiceNow system IDs (32-character hex strings)"""
        # ServiceNow sys_ids are 32-character hexadecimal strings
        sys_id_pattern = r'["\']([a-f0-9]{32})["\']'
        
        sys_ids = re.findall(sys_id_pattern, self.js_content, re.IGNORECASE)
        unique_sys_ids = list(set(sys_ids))
        
        self.findings['system_ids'] = unique_sys_ids
        return unique_sys_ids
    
    def extract_function_definitions(self):
        """Extract function definitions and analyze their purposes"""
        patterns = [
            r'function\s+(\w+)\s*\([^)]*\)\s*\{',
            r'(\w+)\s*:\s*function\s*\([^)]*\)\s*\{',
            r'var\s+(\w+)\s*=\s*function\s*\([^)]*\)\s*\{'
        ]
        
        functions = set()
        
        for pattern in patterns:
            matches = re.findall(pattern, self.js_content)
            functions.update(matches)
        
        # Categorize functions by purpose
        function_categories = {
            'authentication': [],
            'api': [],
            'ui': [],
            'security': [],
            'configuration': [],
            'utility': []
        }
        
        auth_keywords = ['auth', 'login', 'logout', 'token', 'saml', 'oidc', 'session']
        api_keywords = ['fetch', 'request', 'api', 'ajax', 'xhr']
        ui_keywords = ['show', 'hide', 'toggle', 'display', 'widget', 'popup']
        security_keywords = ['validate', 'sanitize', 'escape', 'security', 'check']
        config_keywords = ['config', 'setup', 'init', 'load', 'set']
        
        for func in functions:
            func_lower = func.lower()
            if any(keyword in func_lower for keyword in auth_keywords):
                function_categories['authentication'].append(func)
            elif any(keyword in func_lower for keyword in api_keywords):
                function_categories['api'].append(func)
            elif any(keyword in func_lower for keyword in ui_keywords):
                function_categories['ui'].append(func)
            elif any(keyword in func_lower for keyword in security_keywords):
                function_categories['security'].append(func)
            elif any(keyword in func_lower for keyword in config_keywords):
                function_categories['configuration'].append(func)
            else:
                function_categories['utility'].append(func)
        
        self.findings['functions'] = function_categories
        return function_categories
    
    def analyze_security_issues(self):
        """Analyze code for potential security issues"""
        security_patterns = {
            'hardcoded_secrets': [
                r'password\s*[:=]\s*["\'][^"\']{6,}["\']',
                r'token\s*[:=]\s*["\'][^"\']{10,}["\']',
                r'secret\s*[:=]\s*["\'][^"\']{10,}["\']',
                r'key\s*[:=]\s*["\'][^"\']{10,}["\']'
            ],
            'unsafe_practices': [
                r'eval\s*\(',
                r'innerHTML\s*=',
                r'document\.write\s*\(',
                r'window\.location\s*=',
                r'location\.href\s*=',
                r'window\.open\s*\('
            ],
            'injection_risks': [
                r'url\s*\+\s*[^;]+',
                r'["\'][^"\']*\+[^"\']*["\']',
                r'params\[["\'][^"\']*["\'][^]]*\]'
            ],
            'authentication_issues': [
                r'token\s*=\s*[^;]+',
                r'localStorage\s*\.\s*setItem',
                r'sessionStorage\s*\.\s*setItem',
                r'document\.cookie\s*='
            ],
            'cross_origin_risks': [
                r'postMessage\s*\(',
                r'window\.addEventListener\s*\(\s*["\']message["\']',
                r'origin\s*!==',
                r'e\.origin'
            ]
        }
        
        security_findings = {}
        
        for category, patterns in security_patterns.items():
            findings = []
            for pattern in patterns:
                matches = re.finditer(pattern, self.js_content, re.IGNORECASE)
                for match in matches:
                    # Get line number
                    line_num = self.js_content[:match.start()].count('\n') + 1
                    findings.append({
                        'pattern': pattern,
                        'match': match.group(),
                        'line': line_num,
                        'context': self._get_context(match.start(), match.end())
                    })
            
            if findings:
                security_findings[category] = findings
        
        self.security_issues = security_findings
        self.findings['security_issues'] = security_findings
        
        return security_findings
    
    def _get_context(self, start, end, context_lines=2):
        """Get context around a match for better understanding"""
        lines = self.js_content.split('\n')
        start_line = self.js_content[:start].count('\n')
        end_line = self.js_content[:end].count('\n')
        
        context_start = max(0, start_line - context_lines)
        context_end = min(len(lines), end_line + context_lines + 1)
        
        context = lines[context_start:context_end]
        return '\n'.join(f"{i+context_start+1:4d}: {line}" for i, line in enumerate(context))
    
    def extract_event_handlers(self):
        """Extract event handlers and DOM manipulation"""
        event_patterns = [
            r'addEventListener\s*\(\s*["\'](\w+)["\']',
            r'on(\w+)\s*=',
            r'\.on\s*\(\s*["\'](\w+)["\']',
            r'trigger\s*\(\s*["\'](\w+)["\']'
        ]
        
        events = set()
        
        for pattern in event_patterns:
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            events.update(matches)
        
        self.findings['event_handlers'] = list(events)
        return list(events)
    
    def extract_message_types(self):
        """Extract postMessage communication types (important for ServiceNow portals)"""
        # Look for message type patterns from the analyzed code
        message_patterns = [
            r'type\s*:\s*["\']([^"\']+)["\']',
            r'case\s+["\']([^"\']+)["\']:',
            r'e\.data\.type\s*===?\s*["\']([^"\']+)["\']',
            r'postMessage\s*\(\s*["\']([^"\']+)["\']'
        ]
        
        message_types = set()
        
        for pattern in message_patterns:
            matches = re.findall(pattern, self.js_content)
            message_types.update(matches)
        
        self.findings['message_types'] = list(message_types)
        return list(message_types)
    
    def analyze_authentication_flows(self):
        """Analyze authentication-related code"""
        auth_functions = []
        auth_variables = []
        auth_endpoints = []
        
        # Look for authentication functions
        auth_func_patterns = [
            r'function\s+(\w*auth\w*)\s*\(',
            r'function\s+(\w*login\w*)\s*\(',
            r'function\s+(\w*logout\w*)\s*\(',
            r'function\s+(\w*saml\w*)\s*\(',
            r'function\s+(\w*oidc\w*)\s*\('
        ]
        
        for pattern in auth_func_patterns:
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            auth_functions.extend(matches)
        
        # Look for authentication variables
        auth_var_patterns = [
            r'(ID_TOKEN|SESSION_TOKEN|AUTH_TOKEN|ACCESS_TOKEN)',
            r'(isLoggedInUser|isAuthenticatedUser)',
            r'(SAML_|OIDC_|AUTH_)'
        ]
        
        for pattern in auth_var_patterns:
            matches = re.findall(pattern, self.js_content)
            auth_variables.extend(matches)
        
        # Look for authentication endpoints
        auth_endpoint_patterns = [
            r'["\']([^"\']*auth[^"\']*\.do)["\']',
            r'["\']([^"\']*login[^"\']*\.do)["\']',
            r'["\']([^"\']*saml[^"\']*\.do)["\']',
            r'["\']([^"\']*oidc[^"\']*\.do)["\']'
        ]
        
        for pattern in auth_endpoint_patterns:
            matches = re.findall(pattern, self.js_content, re.IGNORECASE)
            auth_endpoints.extend(matches)
        
        auth_analysis = {
            'functions': list(set(auth_functions)),
            'variables': list(set(auth_variables)),
            'endpoints': list(set(auth_endpoints))
        }
        
        self.findings['authentication_analysis'] = auth_analysis
        return auth_analysis
    
    def generate_report(self):
        """Generate comprehensive analysis report"""
        # Run all analysis methods
        self.extract_api_endpoints()
        self.extract_configuration_variables()
        self.extract_table_names()
        self.extract_system_ids()
        self.extract_function_definitions()
        self.analyze_security_issues()
        self.extract_event_handlers()
        self.extract_message_types()
        self.analyze_authentication_flows()
        
        report = {
            'file_analyzed': str(self.js_file_path),
            'file_size': len(self.js_content),
            'analysis_timestamp': str(Path().resolve()),
            'findings': dict(self.findings),
            'summary': {
                'api_endpoints_found': len(self.api_endpoints),
                'config_variables_found': len(self.config_variables),
                'security_issues_found': len(self.security_issues),
                'functions_analyzed': sum(len(funcs) for funcs in self.findings.get('functions', {}).values())
            }
        }
        
        return report
    
    def print_summary(self):
        """Print a summary of findings"""
        print(f"\n{'='*60}")
        print(f"SERVICENOW JAVASCRIPT ANALYSIS SUMMARY")
        print(f"{'='*60}")
        print(f"File: {self.js_file_path}")
        print(f"Size: {len(self.js_content):,} characters")
        
        if self.api_endpoints:
            print(f"\n🔗 API ENDPOINTS FOUND ({len(self.api_endpoints)}):")
            for endpoint in sorted(self.api_endpoints):
                print(f"  • {endpoint}")
        
        if self.config_variables:
            print(f"\n⚙️ CONFIGURATION VARIABLES ({len(self.config_variables)}):")
            for var_name, var_info in self.config_variables.items():
                sensitive = "🔴" if var_info['sensitive'] else "🟢"
                print(f"  {sensitive} {var_name}: {var_info['value'][:50]}...")
        
        if self.security_issues:
            print(f"\n🚨 SECURITY ISSUES FOUND:")
            for category, issues in self.security_issues.items():
                print(f"  • {category.replace('_', ' ').title()}: {len(issues)} issues")
        
        if 'table_names' in self.findings:
            tables = self.findings['table_names']
            if tables:
                print(f"\n📊 SERVICENOW TABLES FOUND ({len(tables)}):")
                for table in sorted(tables):
                    print(f"  • {table}")
        
        if 'system_ids' in self.findings:
            sys_ids = self.findings['system_ids']
            if sys_ids:
                print(f"\n🆔 SYSTEM IDs FOUND: {len(sys_ids)}")
        
        print(f"\n{'='*60}")

def main():
    parser = argparse.ArgumentParser(description='ServiceNow JavaScript Analyzer')
    parser.add_argument('file', help='JavaScript file to analyze')
    parser.add_argument('-o', '--output', help='Output file for results (JSON)')
    parser.add_argument('-s', '--summary', action='store_true', help='Print summary to console')
    parser.add_argument('--security-only', action='store_true', help='Show only security issues')
    
    args = parser.parse_args()
    
    try:
        # Initialize analyzer
        analyzer = ServiceNowJSAnalyzer(args.file)
        
        # Generate report
        report = analyzer.generate_report()
        
        # Output results
        if args.summary or not args.output:
            analyzer.print_summary()
            
            if args.security_only and analyzer.security_issues:
                print(f"\n🚨 DETAILED SECURITY ANALYSIS:")
                for category, issues in analyzer.security_issues.items():
                    print(f"\n{category.replace('_', ' ').title()}:")
                    for issue in issues:
                        print(f"  Line {issue['line']}: {issue['match']}")
                        print(f"  Context:\n{issue['context']}\n")
        
        if args.output:
            with open(args.output, 'w') as f:
                json.dump(report, f, indent=2)
            print(f"\nDetailed report saved to {args.output}")
            
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()