#!/usr/bin/env python3
"""
ServiceNow Schema Extractor
Extracts database schema information from ServiceNow instances
"""

import requests
import json
import argparse
import sys
from datetime import datetime
import csv
from pathlib import Path

class ServiceNowSchemaExtractor:
    def __init__(self, instance_url, username=None, password=None, session_token=None):
        """
        Initialize the schema extractor
        
        Args:
            instance_url (str): ServiceNow instance URL
            username (str): Username for authentication
            password (str): Password for authentication
            session_token (str): Session token for authentication
        """
        self.base_url = instance_url.rstrip('/')
        self.session = requests.Session()
        
        # Set up authentication
        if username and password:
            self.session.auth = (username, password)
        elif session_token:
            self.session.headers.update({'Authorization': f'Bearer {session_token}'})
        
        # Common headers
        self.session.headers.update({
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'User-Agent': 'ServiceNow-Schema-Extractor/1.0'
        })
        
        self.extracted_data = {
            'tables': [],
            'fields': {},
            'choices': {},
            'relationships': []
        }
    
    def log(self, message, level="INFO"):
        """Log messages with timestamp"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
    
    def make_request(self, endpoint, params=None):
        """Make API request with error handling"""
        try:
            url = f"{self.base_url}{endpoint}"
            response = self.session.get(url, params=params, timeout=30)
            
            if response.status_code == 200:
                return response.json()
            else:
                self.log(f"Request failed: {endpoint} - Status: {response.status_code}", "ERROR")
                return None
                
        except requests.RequestException as e:
            self.log(f"Request error for {endpoint}: {e}", "ERROR")
            return None
    
    def get_all_tables(self):
        """Get all table definitions from sys_db_object"""
        self.log("Extracting table definitions...")
        
        params = {
            'sysparm_fields': 'name,label,super_class,number_ref,is_extendable,access',
            'sysparm_limit': 1000,
            'sysparm_query': 'nameNOTLIKEts_'  # Exclude timestamp tables
        }
        
        response = self.make_request('/api/now/table/sys_db_object', params)
        
        if response and 'result' in response:
            tables = response['result']
            self.log(f"Found {len(tables)} tables")
            
            # Process and categorize tables
            for table in tables:
                table_info = {
                    'name': table.get('name', ''),
                    'label': table.get('label', ''),
                    'super_class': table.get('super_class', ''),
                    'is_extendable': table.get('is_extendable', ''),
                    'access': table.get('access', ''),
                    'category': self._categorize_table(table.get('name', ''))
                }
                self.extracted_data['tables'].append(table_info)
            
            return tables
        
        return []
    
    def _categorize_table(self, table_name):
        """Categorize table based on naming conventions"""
        if table_name.startswith('sys_'):
            return 'system'
        elif table_name.startswith('sn_'):
            return 'servicenow_application'
        elif table_name.startswith('x_'):
            return 'custom_scoped'
        elif table_name.startswith('u_'):
            return 'custom_global'
        elif table_name in ['incident', 'change_request', 'problem', 'task']:
            return 'itsm_core'
        elif table_name.startswith('sc_'):
            return 'service_catalog'
        elif table_name.startswith('kb_'):
            return 'knowledge_base'
        elif table_name.startswith('cmdb_'):
            return 'cmdb'
        else:
            return 'other'
    
    def get_table_fields(self, table_name):
        """Get field definitions for a specific table"""
        self.log(f"Extracting fields for table: {table_name}")
        
        params = {
            'sysparm_query': f'name={table_name}',
            'sysparm_fields': 'element,column_label,internal_type,max_length,mandatory,read_only,default_value,reference,choice',
            'sysparm_limit': 1000
        }
        
        response = self.make_request('/api/now/table/sys_dictionary', params)
        
        if response and 'result' in response:
            fields = response['result']
            self.log(f"Found {len(fields)} fields for {table_name}")
            
            processed_fields = []
            for field in fields:
                field_info = {
                    'element': field.get('element', ''),
                    'label': field.get('column_label', ''),
                    'type': field.get('internal_type', ''),
                    'max_length': field.get('max_length', ''),
                    'mandatory': field.get('mandatory', 'false') == 'true',
                    'read_only': field.get('read_only', 'false') == 'true',
                    'default_value': field.get('default_value', ''),
                    'reference': field.get('reference', ''),
                    'has_choices': field.get('choice', 'false') == 'true'
                }
                processed_fields.append(field_info)
            
            self.extracted_data['fields'][table_name] = processed_fields
            return processed_fields
        
        return []
    
    def get_choice_lists(self, table_name, field_name):
        """Get choice list values for a field"""
        params = {
            'sysparm_query': f'name={table_name}^element={field_name}',
            'sysparm_fields': 'label,value,sequence,inactive',
            'sysparm_order_by': 'sequence'
        }
        
        response = self.make_request('/api/now/table/sys_choice', params)
        
        if response and 'result' in response:
            choices = response['result']
            
            if choices:
                choice_key = f"{table_name}.{field_name}"
                self.extracted_data['choices'][choice_key] = choices
                self.log(f"Found {len(choices)} choices for {table_name}.{field_name}")
            
            return choices
        
        return []
    
    def extract_relationships(self):
        """Extract table relationships from reference fields"""
        self.log("Analyzing table relationships...")
        
        relationships = []
        
        for table_name, fields in self.extracted_data['fields'].items():
            for field in fields:
                if field['reference'] and field['reference'] != table_name:
                    relationship = {
                        'from_table': table_name,
                        'from_field': field['element'],
                        'to_table': field['reference'],
                        'relationship_type': 'reference'
                    }
                    relationships.append(relationship)
        
        self.extracted_data['relationships'] = relationships
        self.log(f"Found {len(relationships)} table relationships")
        
        return relationships
    
    def extract_custom_tables(self):
        """Extract custom tables (x_ and u_ prefixed)"""
        self.log("Extracting custom tables...")
        
        custom_tables = [
            table for table in self.extracted_data['tables']
            if table['category'] in ['custom_scoped', 'custom_global']
        ]
        
        self.log(f"Found {len(custom_tables)} custom tables")
        
        # Get detailed field information for custom tables
        for table in custom_tables:
            self.get_table_fields(table['name'])
        
        return custom_tables
    
    def extract_core_tables(self):
        """Extract core ServiceNow tables with detailed field information"""
        self.log("Extracting core table schemas...")
        
        core_tables = [
            'incident', 'change_request', 'problem', 'task',
            'sys_user', 'sys_user_group', 'sys_user_role',
            'kb_knowledge', 'cmdb_ci', 'sc_catalog', 'sc_cat_item'
        ]
        
        # Add tables discovered from code analysis
        discovered_tables = [
            'sn_customerservice_case', 'wm_order', 'wu_appointment'
        ]
        
        core_tables.extend(discovered_tables)
        
        for table_name in core_tables:
            fields = self.get_table_fields(table_name)
            
            # Get choice lists for fields that have them
            for field in fields:
                if field['has_choices']:
                    self.get_choice_lists(table_name, field['element'])
        
        return core_tables
    
    def generate_schema_documentation(self, output_dir):
        """Generate comprehensive schema documentation"""
        output_path = Path(output_dir)
        output_path.mkdir(exist_ok=True)
        
        # Generate table summary
        self._generate_table_summary(output_path)
        
        # Generate detailed field documentation
        self._generate_field_documentation(output_path)
        
        # Generate relationship documentation
        self._generate_relationship_documentation(output_path)
        
        # Generate choice list documentation
        self._generate_choice_documentation(output_path)
        
        # Generate SQL DDL-like scripts
        self._generate_ddl_scripts(output_path)
    
    def _generate_table_summary(self, output_path):
        """Generate table summary CSV"""
        csv_file = output_path / 'tables_summary.csv'
        
        with open(csv_file, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(['Table Name', 'Label', 'Category', 'Super Class', 'Extendable', 'Field Count'])
            
            for table in self.extracted_data['tables']:
                field_count = len(self.extracted_data['fields'].get(table['name'], []))
                writer.writerow([
                    table['name'],
                    table['label'],
                    table['category'],
                    table['super_class'],
                    table['is_extendable'],
                    field_count
                ])
        
        self.log(f"Table summary saved to {csv_file}")
    
    def _generate_field_documentation(self, output_path):
        """Generate detailed field documentation"""
        for table_name, fields in self.extracted_data['fields'].items():
            if fields:  # Only create files for tables with field data
                csv_file = output_path / f'{table_name}_fields.csv'
                
                with open(csv_file, 'w', newline='', encoding='utf-8') as f:
                    writer = csv.writer(f)
                    writer.writerow([
                        'Field Name', 'Label', 'Type', 'Max Length', 
                        'Mandatory', 'Read Only', 'Default Value', 'Reference Table', 'Has Choices'
                    ])
                    
                    for field in fields:
                        writer.writerow([
                            field['element'],
                            field['label'],
                            field['type'],
                            field['max_length'],
                            field['mandatory'],
                            field['read_only'],
                            field['default_value'],
                            field['reference'],
                            field['has_choices']
                        ])
        
        self.log(f"Field documentation saved to {output_path}")
    
    def _generate_relationship_documentation(self, output_path):
        """Generate relationship documentation"""
        csv_file = output_path / 'table_relationships.csv'
        
        with open(csv_file, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(['From Table', 'From Field', 'To Table', 'Relationship Type'])
            
            for rel in self.extracted_data['relationships']:
                writer.writerow([
                    rel['from_table'],
                    rel['from_field'],
                    rel['to_table'],
                    rel['relationship_type']
                ])
        
        self.log(f"Relationship documentation saved to {csv_file}")
    
    def _generate_choice_documentation(self, output_path):
        """Generate choice list documentation"""
        if self.extracted_data['choices']:
            csv_file = output_path / 'choice_lists.csv'
            
            with open(csv_file, 'w', newline='', encoding='utf-8') as f:
                writer = csv.writer(f)
                writer.writerow(['Table.Field', 'Label', 'Value', 'Sequence', 'Inactive'])
                
                for choice_key, choices in self.extracted_data['choices'].items():
                    for choice in choices:
                        writer.writerow([
                            choice_key,
                            choice.get('label', ''),
                            choice.get('value', ''),
                            choice.get('sequence', ''),
                            choice.get('inactive', 'false') == 'true'
                        ])
            
            self.log(f"Choice list documentation saved to {csv_file}")
    
    def _generate_ddl_scripts(self, output_path):
        """Generate pseudo-DDL scripts for documentation"""
        ddl_file = output_path / 'schema_ddl.sql'
        
        with open(ddl_file, 'w', encoding='utf-8') as f:
            f.write("-- ServiceNow Schema Documentation (Pseudo-DDL)\n")
            f.write(f"-- Generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n")
            
            for table_name, fields in self.extracted_data['fields'].items():
                if fields:
                    f.write(f"-- Table: {table_name}\n")
                    f.write(f"CREATE TABLE {table_name} (\n")
                    
                    field_definitions = []
                    for field in fields:
                        field_def = f"    {field['element']} {self._map_servicenow_type(field['type'])}"
                        
                        if field['max_length']:
                            field_def += f"({field['max_length']})"
                        
                        if field['mandatory']:
                            field_def += " NOT NULL"
                        
                        if field['default_value']:
                            field_def += f" DEFAULT '{field['default_value']}'"
                        
                        field_definitions.append(field_def)
                    
                    f.write(",\n".join(field_definitions))
                    f.write("\n);\n\n")
                    
                    # Add foreign key constraints
                    for field in fields:
                        if field['reference']:
                            f.write(f"ALTER TABLE {table_name} ADD CONSTRAINT fk_{table_name}_{field['element']} ")
                            f.write(f"FOREIGN KEY ({field['element']}) REFERENCES {field['reference']}(sys_id);\n")
                    
                    f.write("\n")
        
        self.log(f"DDL documentation saved to {ddl_file}")
    
    def _map_servicenow_type(self, sn_type):
        """Map ServiceNow field types to SQL types"""
        type_mapping = {
            'string': 'VARCHAR',
            'integer': 'INT',
            'boolean': 'BOOLEAN',
            'glide_date': 'DATE',
            'glide_date_time': 'DATETIME',
            'reference': 'VARCHAR(32)',
            'choice': 'VARCHAR',
            'email': 'VARCHAR',
            'url': 'VARCHAR',
            'phone_number': 'VARCHAR',
            'currency': 'DECIMAL',
            'percent_complete': 'INT',
            'journal': 'TEXT',
            'journal_input': 'TEXT',
            'html': 'TEXT'
        }
        
        return type_mapping.get(sn_type, 'VARCHAR')
    
    def extract_full_schema(self):
        """Extract complete schema information"""
        self.log("Starting full schema extraction...")
        
        # Step 1: Get all tables
        self.get_all_tables()
        
        # Step 2: Extract core tables with detailed information
        self.extract_core_tables()
        
        # Step 3: Extract custom tables
        self.extract_custom_tables()
        
        # Step 4: Analyze relationships
        self.extract_relationships()
        
        self.log("Schema extraction complete!")
        
        return self.extracted_data

def main():
    parser = argparse.ArgumentParser(description='ServiceNow Schema Extractor')
    parser.add_argument('url', help='ServiceNow instance URL')
    parser.add_argument('-u', '--username', help='Username for authentication')
    parser.add_argument('-p', '--password', help='Password for authentication')
    parser.add_argument('-t', '--token', help='Session token for authentication')
    parser.add_argument('-o', '--output', default='schema_output', help='Output directory for documentation')
    parser.add_argument('--tables', nargs='+', help='Specific tables to extract (default: extract all)')
    parser.add_argument('--core-only', action='store_true', help='Extract only core ServiceNow tables')
    parser.add_argument('--custom-only', action='store_true', help='Extract only custom tables')
    
    args = parser.parse_args()
    
    if not (args.username and args.password) and not args.token:
        print("Error: Must provide either username/password or session token")
        sys.exit(1)
    
    try:
        # Initialize extractor
        extractor = ServiceNowSchemaExtractor(
            instance_url=args.url,
            username=args.username,
            password=args.password,
            session_token=args.token
        )
        
        if args.tables:
            # Extract specific tables
            for table_name in args.tables:
                extractor.get_table_fields(table_name)
        elif args.core_only:
            # Extract only core tables
            extractor.extract_core_tables()
        elif args.custom_only:
            # Extract only custom tables
            extractor.get_all_tables()
            extractor.extract_custom_tables()
        else:
            # Extract full schema
            extractor.extract_full_schema()
        
        # Generate documentation
        extractor.generate_schema_documentation(args.output)
        
        # Print summary
        total_tables = len(extractor.extracted_data['tables'])
        total_fields = sum(len(fields) for fields in extractor.extracted_data['fields'].values())
        total_relationships = len(extractor.extracted_data['relationships'])
        
        print(f"\n{'='*50}")
        print("SCHEMA EXTRACTION SUMMARY")
        print(f"{'='*50}")
        print(f"Tables extracted: {total_tables}")
        print(f"Fields documented: {total_fields}")
        print(f"Relationships found: {total_relationships}")
        print(f"Documentation saved to: {args.output}")
        print(f"{'='*50}")
        
    except KeyboardInterrupt:
        print("\nExtraction interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"Error during extraction: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()