# ServiceNow Reverse Engineering Tools

This directory contains automated tools for reverse engineering and security assessment of ServiceNow instances.

## Available Tools

### 1. API Discovery Tool (`api_discovery.py`)
Automated discovery of ServiceNow API endpoints and capabilities.

**Features:**
- Table API endpoint discovery
- Custom API endpoint enumeration
- .do page discovery
- Information disclosure checking
- Injection vulnerability testing
- User enumeration

**Usage:**
```bash
python api_discovery.py https://target.service-now.com -u username -p password -o results.json
```

### 2. JavaScript Analyzer (`js_analyzer.py`)
Analyzes ServiceNow JavaScript files for security issues, API endpoints, and patterns.

**Features:**
- API endpoint extraction
- Configuration variable discovery
- Security issue identification
- Function analysis
- Authentication flow analysis

**Usage:**
```bash
python js_analyzer.py sn_csm_ec.js -o analysis_report.json --summary
```

### 3. Schema Extractor (`schema_extractor.py`)
Extracts database schema information from ServiceNow instances.

**Features:**
- Table definition extraction
- Field documentation
- Relationship mapping
- Choice list enumeration
- DDL generation

**Usage:**
```bash
python schema_extractor.py https://target.service-now.com -u username -p password -o schema_output
```

### 4. Security Assessment Tool (`security_assessment.py`)
Comprehensive security testing for ServiceNow instances.

**Features:**
- Information disclosure testing
- Injection vulnerability scanning
- Authentication bypass testing
- Access control testing
- File upload vulnerability testing

**Usage:**
```bash
python security_assessment.py https://target.service-now.com --test-type all -o security_report.json
```

## Installation Requirements

```bash
pip install requests argparse pathlib xml
```

## Common Usage Patterns

### Quick Security Assessment
```bash
# Run all security tests
python security_assessment.py https://target.service-now.com --test-type all

# Test only for information disclosure
python security_assessment.py https://target.service-now.com --test-type disclosure
```

### Comprehensive Discovery
```bash
# Discover APIs and extract schema
python api_discovery.py https://target.service-now.com -u admin -p password
python schema_extractor.py https://target.service-now.com -u admin -p password

# Analyze JavaScript files
python js_analyzer.py path/to/servicenow.js --summary
```

### Targeted Analysis
```bash
# Extract specific tables
python schema_extractor.py https://target.service-now.com -u admin -p password --tables incident sys_user

# Test specific security issues
python security_assessment.py https://target.service-now.com --test-type injection
```

## Tool Options

### Authentication Options
All tools support multiple authentication methods:
- Username/password: `-u username -p password`
- Session token: `-t session_token`
- Unauthenticated testing (where applicable)

### Output Options
- JSON output: `-o filename.json`
- Console output: Default behavior
- Summary mode: `--summary` (where applicable)

### Rate Limiting
- Adjustable delays: `--delay 1.0` (seconds between requests)
- Built-in jitter to avoid detection

## Security Considerations

### Rate Limiting
All tools implement rate limiting to avoid overwhelming target systems:
- Default delays between requests
- Randomized jitter
- Configurable timing

### Error Handling
- Graceful handling of network errors
- Timeout protection
- Detailed logging

### Legal Compliance
⚠️ **Important**: Only use these tools on systems you own or have explicit permission to test.

## Tool Development

### Adding New Tools
1. Follow the existing code structure
2. Implement proper error handling
3. Add rate limiting
4. Include comprehensive documentation
5. Add usage examples

### Code Standards
- Use Python 3.6+
- Follow PEP 8 style guidelines
- Include docstrings
- Add type hints where applicable
- Implement logging

## Troubleshooting

### Common Issues

**Connection Errors:**
- Check network connectivity
- Verify SSL certificates
- Ensure correct URL format

**Authentication Failures:**
- Verify credentials
- Check account permissions
- Try different authentication methods

**Rate Limiting:**
- Increase delay between requests
- Implement exponential backoff
- Monitor target system load

### Debug Mode
Enable verbose logging in all tools:
```bash
python tool_name.py --verbose
```

## Contributing

To contribute new tools or improvements:
1. Fork the repository
2. Create a feature branch
3. Follow existing code patterns
4. Add comprehensive tests
5. Update documentation
6. Submit a pull request

## License and Disclaimer

These tools are provided for educational and authorized security testing purposes only. Users are responsible for ensuring they have proper authorization before testing any systems.

The authors assume no responsibility for any misuse of these tools or any damages resulting from their use.