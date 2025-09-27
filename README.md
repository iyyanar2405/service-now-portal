# ServiceNow Reverse Engineering Project

## Overview
This project provides a comprehensive guide and toolkit for reverse engineering ServiceNow applications. It includes step-by-step methodologies, automated tools, and practical examples for security research and authorized testing.

## Project Structure

```
service-now-portal/
├── README.md                          # This file
├── REVERSE_ENGINEERING_GUIDE.md       # Comprehensive step-by-step guide
├── CODE_ANALYSIS_REPORT.md            # Detailed analysis of sn_csm_ec.js
├── PATTERNS_AND_FINDINGS.md           # Documented patterns and vulnerabilities
├── sn_csm_ec.js                      # Original ServiceNow portal JavaScript
├── tools/                            # Automated analysis tools
│   ├── README.md
│   ├── api_discovery.py              # API endpoint discovery
│   ├── js_analyzer.py                # JavaScript analysis tool
│   ├── schema_extractor.py           # Database schema extraction
│   └── security_assessment.py        # Security vulnerability scanner
└── examples/                         # Practical examples and code
    └── README.md
```

## Key Features

### 📖 Comprehensive Documentation
- **Step-by-step reverse engineering guide** with 8 detailed phases
- **Code analysis report** of ServiceNow portal implementation
- **Patterns and findings** documentation with security implications

### 🔧 Automated Tools
- **API Discovery Tool**: Automatically discover ServiceNow API endpoints
- **JavaScript Analyzer**: Extract patterns and security issues from JS files  
- **Schema Extractor**: Document database schemas and relationships
- **Security Assessment Tool**: Comprehensive vulnerability scanner

### 🎯 Real-World Analysis
- Analysis of actual ServiceNow Customer Service Management portal
- Discovered authentication flows (SAML, OIDC)
- Identified API endpoints and patterns
- Documented security vulnerabilities and recommendations

## Quick Start

### 1. Read the Documentation
Start with the [Reverse Engineering Guide](REVERSE_ENGINEERING_GUIDE.md) for methodology and techniques.

### 2. Analyze the Code
Review the [Code Analysis Report](CODE_ANALYSIS_REPORT.md) to understand ServiceNow patterns.

### 3. Use the Tools
```bash
# Install dependencies
pip install requests argparse pathlib

# Discover APIs
python tools/api_discovery.py https://target.service-now.com -u username -p password

# Analyze JavaScript
python tools/js_analyzer.py sn_csm_ec.js --summary

# Extract schema
python tools/schema_extractor.py https://target.service-now.com -u username -p password

# Security assessment
python tools/security_assessment.py https://target.service-now.com --test-type all
```

## Key Discoveries

### Authentication Mechanisms
- **SAML SSO**: Popup-based authentication flow
- **OIDC**: Token-based authentication with MFA support
- **Session Management**: Browser storage and cross-origin communication

### API Patterns
```
/api/now/table/{table_name}                    # Standard REST API
/api/sn_csm_ec/engagement_center_api/{endpoint} # Custom APIs
/xmlapi                                        # Legacy XML API
```

### Discovered Tables
- `sn_customerservice_case` - Customer service cases
- `wm_order` - Work orders
- `wu_appointment` - Walk-up appointments
- Standard ITSM tables (incident, change_request, problem, etc.)

### Security Findings
- Information disclosure through API endpoints
- Client-side token handling vulnerabilities
- Cross-origin communication security considerations
- Potential injection vulnerabilities in parameters

## Legal and Ethical Use

⚠️ **IMPORTANT DISCLAIMER**: This project is for educational and authorized security testing purposes only.

### Requirements
- ✅ Explicit written permission for any testing
- ✅ Testing only on systems you own or are authorized to test
- ✅ Compliance with applicable laws and regulations
- ✅ Responsible disclosure of any vulnerabilities found

### Prohibited Uses
- ❌ Testing production systems without authorization
- ❌ Unauthorized access to ServiceNow instances
- ❌ Malicious use of discovered vulnerabilities
- ❌ Violation of terms of service or applicable laws

## Contributing

We welcome contributions to improve this project:

1. **Documentation**: Improve guides, add new patterns, fix errors
2. **Tools**: Add new analysis tools, improve existing ones
3. **Examples**: Provide practical use cases and scenarios
4. **Security Research**: Document new vulnerabilities or techniques

### Guidelines
- Follow existing code and documentation standards
- Test thoroughly before submitting
- Include proper documentation
- Respect ethical guidelines

## Dependencies

### Python Requirements
```
requests>=2.25.0
argparse (built-in)
pathlib (built-in)
json (built-in)
re (built-in)
```

### Optional Tools
- Burp Suite or OWASP ZAP (for proxy testing)
- Browser developer tools
- Network packet analyzers

## Support and Community

### Getting Help
- Review the documentation thoroughly
- Check tool README files for specific usage
- Examine example code for implementation patterns

### Reporting Issues
- Security vulnerabilities: Follow responsible disclosure
- Tool bugs: Document steps to reproduce
- Documentation errors: Provide corrections

## License

This project is provided for educational purposes. Users are responsible for ensuring compliance with applicable laws and obtaining proper authorization before testing any systems.

## Acknowledgments

- ServiceNow for providing a comprehensive platform for analysis
- Security research community for methodologies and best practices
- Open source tools and libraries that make this analysis possible

---

**Remember**: Always obtain proper authorization before testing any ServiceNow instance. This project is for educational and authorized security testing purposes only.