# Portal Pages Documentation

## Overview
This folder contains scripts and documentation for creating and managing portal pages in the ServiceNow Engagement Center.

## File Structure
```
04-pages/
├── create-pages.js          # Automated page creation script
├── page-configurations.json # Page configuration templates
├── navigation-setup.js      # Navigation menu configuration
├── README.md               # This file
└── troubleshooting.md      # Common issues and solutions
```

## Pages Created

### 1. Home Page (`home`)
- **URL**: `?id=home`
- **Purpose**: Portal landing page with overview and quick actions
- **Widgets**: Hero banner, quick actions, case stats, recent cases, knowledge highlights
- **Access**: Requires customer service roles

### 2. Cases Page (`cases`)
- **URL**: `?id=cases`
- **Purpose**: Main case management interface
- **Widgets**: Case management widget with list/grid/kanban views
- **Features**: Search, filter, bulk operations, export
- **Access**: Customer service agents and managers

### 3. Case Detail Page (`case_detail`)
- **URL**: `?id=case_detail&sys_id={case_id}`
- **Purpose**: View and edit individual case details
- **Widgets**: Case detail form, history, attachments
- **Features**: Edit case, add comments, manage attachments
- **Access**: Customer service agents and managers

### 4. Knowledge Base Home (`knowledge`)
- **URL**: `?id=knowledge`
- **Purpose**: Knowledge base browsing and search
- **Widgets**: Knowledge search widget with categories
- **Features**: Search, browse by category, popular articles
- **Access**: Customer service agents and managers

### 5. Knowledge Search Results (`kb_search`)
- **URL**: `?id=kb_search&q={query}`
- **Purpose**: Display knowledge search results
- **Widgets**: Search results with facets and sorting
- **Features**: Advanced search, filtering, pagination
- **Access**: Customer service agents and managers

### 6. Knowledge Article View (`kb_article`)
- **URL**: `?id=kb_article&sys_id={article_id}`
- **Purpose**: Display individual knowledge articles
- **Widgets**: Article content, rating, related articles
- **Features**: Article rating, feedback, related content
- **Access**: Customer service agents and managers

### 7. Create Case Page (`create_case`)
- **URL**: `?id=create_case`
- **Purpose**: Create new customer cases
- **Widgets**: Case creation form
- **Features**: Form validation, file attachments, auto-assignment
- **Access**: Customer service agents and managers

### 8. My Profile Page (`my_profile`)
- **URL**: `?id=my_profile`
- **Purpose**: User profile and preferences management
- **Widgets**: Profile form, user statistics
- **Features**: Edit profile, preferences, view statistics
- **Access**: All authenticated users

### 9. Dashboard Page (`dashboard`)
- **URL**: `?id=dashboard`
- **Purpose**: Analytics and performance metrics
- **Widgets**: Metrics cards, trend charts, top performers
- **Features**: Real-time metrics, historical trends, team performance
- **Access**: Managers and administrators only

### 10. Contact Us Page (`contact`)
- **URL**: `?id=contact`
- **Purpose**: Public contact form
- **Widgets**: Contact form, contact information
- **Features**: Create case from form, file attachments
- **Access**: Public (no authentication required)

## Navigation Structure

The portal includes a hierarchical navigation menu:

```
Home
Cases
├── All Cases
└── Create Case
Knowledge Base
Dashboard (Managers only)
My Profile
```

## Installation

### Automated Installation
Run the `create-pages.js` script in ServiceNow Script Background:

```javascript
// Navigate to: System Definition > Scripts - Background
// Paste the contents of create-pages.js
// Click "Run script"
```

### Manual Installation
1. Navigate to **Service Portal > Pages**
2. Create each page using the configurations provided
3. Set up navigation using **Service Portal > Portals**
4. Configure access permissions and roles

## Configuration Options

### Page Layout Types
- **Fluid Layout**: Full-width responsive layout
- **Grid Layout**: Fixed-width column-based layout
- **Custom Layout**: Custom CSS-based layout

### Widget Configuration
Each page can be customized by modifying widget options:

```json
{
  "widget": "case_management",
  "options": {
    "default_view": "list",
    "page_size": 25,
    "show_dashboard": true,
    "enable_bulk_actions": true
  }
}
```

### Access Control
Pages support role-based access control:

- **Public Pages**: No authentication required
- **Authenticated Pages**: Require login
- **Role-based Pages**: Require specific roles

## Customization

### Adding New Pages
1. Create page record in `sp_page` table
2. Define page layout and widgets
3. Add to navigation menu
4. Set appropriate permissions

### Modifying Existing Pages
1. Update page configuration in `sp_page` table
2. Modify widget options as needed
3. Test functionality and permissions

### Custom Widgets
Pages can use custom widgets by:
1. Creating widget in **Service Portal > Widgets**
2. Adding widget to page configuration
3. Configuring widget options

## URL Parameters

### Standard Parameters
- `id`: Page identifier
- `sys_id`: Record system ID for detail pages
- `table`: Table name for generic pages

### Search Parameters
- `q`: Search query
- `category`: Category filter
- `status`: Status filter

### Pagination Parameters
- `page`: Page number
- `per_page`: Records per page

## SEO and Meta Data

### Page Titles
Each page includes appropriate title tags for SEO:
- Format: "Page Title - Portal Name"
- Dynamic titles for detail pages

### Meta Descriptions
Short descriptions for search engine optimization:
- Concise page purpose description
- Relevant keywords included

### Breadcrumbs
Navigation breadcrumbs for user orientation:
- Hierarchical navigation path
- Clickable navigation links

## Performance Optimization

### Lazy Loading
- Widgets load content asynchronously
- Pagination for large datasets
- Image lazy loading

### Caching
- Page content caching
- Widget output caching
- Static asset caching

### Mobile Optimization
- Responsive design
- Touch-friendly interfaces
- Optimized load times

## Testing

### Functional Testing
Test each page for:
- ✅ Correct content display
- ✅ Widget functionality
- ✅ Navigation links
- ✅ Form submissions
- ✅ Error handling

### Permission Testing
Verify access control:
- ✅ Public page access
- ✅ Authenticated user access
- ✅ Role-based restrictions
- ✅ Unauthorized access blocking

### Performance Testing
Monitor page performance:
- ✅ Page load times
- ✅ Widget rendering speed
- ✅ Database query performance
- ✅ Mobile responsiveness

## Troubleshooting

### Common Issues

**Pages not displaying:**
- Check portal configuration
- Verify page permissions
- Confirm widget availability

**Navigation not working:**
- Verify navigation configuration
- Check URL patterns
- Confirm page IDs match

**Permission errors:**
- Review role assignments
- Check ACL configurations
- Verify user permissions

### Debug Mode
Enable debug mode for troubleshooting:
1. Navigate to **Service Portal > Portals**
2. Edit portal configuration
3. Enable debug mode
4. Check browser console for errors

## Maintenance

### Regular Tasks
- Update page content
- Review analytics
- Monitor performance
- Update permissions

### Version Control
Track page changes:
- Use update sets for deployment
- Document configuration changes
- Test in development environment

### Backup and Recovery
- Export page configurations
- Backup widget customizations
- Document custom CSS/JS

## Support

### Documentation
- ServiceNow Product Documentation
- Service Portal Developer Guide
- Community Forums

### Training Resources
- ServiceNow Learning Plans
- Portal Development Courses
- Best Practices Guides

### Professional Services
- ServiceNow Implementation Services
- Custom Development Services
- Consulting and Advisory Services