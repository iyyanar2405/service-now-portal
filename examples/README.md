# ServiceNow Reverse Engineering - Examples and Code

This directory contains practical examples and code snippets for reverse engineering ServiceNow applications.

## Examples Included

### 1. Authentication Examples
- SAML authentication flow analysis
- OIDC token handling
- Session management techniques

### 2. API Discovery Examples  
- REST API endpoint enumeration
- Parameter analysis
- Response analysis

### 3. Client-Side Analysis Examples
- JavaScript pattern extraction
- Cross-origin communication analysis
- Configuration discovery

### 4. Security Testing Examples
- Injection vulnerability testing
- Access control testing
- Information disclosure testing

## Usage

Each example includes:
- **Description**: What the example demonstrates
- **Code**: Practical implementation
- **Expected Output**: Sample results
- **Security Implications**: What to look for

## File Structure

```
examples/
├── authentication/
│   ├── saml_flow_analysis.py
│   ├── oidc_token_analysis.py
│   └── session_analysis.py
├── api_discovery/
│   ├── endpoint_enumeration.py
│   ├── parameter_fuzzing.py
│   └── response_analysis.py
├── client_side/
│   ├── js_pattern_extraction.py
│   ├── iframe_communication.py
│   └── config_discovery.py
└── security_testing/
    ├── injection_testing.py
    ├── access_control_testing.py
    └── info_disclosure_testing.py
```

## Getting Started

1. Review the main reverse engineering guide
2. Choose an example relevant to your analysis goals
3. Modify the code for your target ServiceNow instance
4. Run with appropriate permissions and authorization

## Important Notes

⚠️ **Legal and Ethical Use Only**
- Only test systems you own or have explicit permission to test
- Follow responsible disclosure practices
- Respect data privacy and confidentiality
- Comply with applicable laws and regulations

## Contributing

To add new examples:
1. Follow the existing structure and naming conventions
2. Include comprehensive documentation
3. Add security implications and recommendations
4. Test thoroughly before submitting