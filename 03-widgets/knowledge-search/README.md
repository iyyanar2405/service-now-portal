# Knowledge Search Widget - Complete Implementation Guide

## Widget Overview
The Knowledge Search Widget provides a comprehensive search interface for ServiceNow Knowledge Base articles with advanced features including:

- **Full-text search** with relevance scoring
- **Auto-suggestions** with search history
- **Category browsing** with article counts  
- **Advanced filtering** and sorting options
- **Popular articles** display
- **Click tracking** and analytics
- **Responsive design** with modern UI
- **Accessibility features** and keyboard shortcuts

---

## Installation Instructions

### Step 1: Create the Widget
1. Navigate to **Service Portal > Widgets**
2. Click **New** to create a new widget
3. Fill in the basic information:
   - **Widget ID**: `knowledge_search`
   - **Name**: `Knowledge Search`
   - **Description**: `Advanced knowledge base search widget with suggestions and analytics`

### Step 2: Add Widget Code

#### HTML Template
- Copy the entire content from `html-template.html`
- Paste it into the **HTML template** field
- The template includes:
  - Modern search interface with gradient header
  - Auto-suggestion dropdown
  - Search results with article cards
  - Popular articles and category sections
  - Loading indicators and error states

#### Client Controller
- Copy the entire content from `client-controller.js`
- Paste it into the **Client controller** field
- The controller handles:
  - Search functionality with debouncing
  - AJAX communication with server
  - UI state management
  - Keyboard shortcuts and navigation
  - Analytics tracking

#### Server Script
- Copy the entire content from `server-script.js`
- Paste it into the **Server script** field
- The server script provides:
  - Knowledge base search logic
  - Suggestion generation
  - Popular content retrieval
  - Click and rating tracking
  - Security and access control

#### CSS Styles
- Copy the entire content from `styles.scss`
- Paste it into the **CSS - SCSS** field
- The styles include:
  - Modern gradient design
  - Responsive layout for all devices
  - Smooth animations and transitions
  - Accessibility enhancements
  - Dark mode and print support

### Step 3: Configure Widget Dependencies
Add these dependencies in the **CSS Includes** section:
```
Font Awesome (for icons)
Bootstrap (included by default in Service Portal)
```

### Step 4: Save and Test
1. Click **Update** to save the widget
2. Test the widget in a Service Portal page
3. Verify search functionality and responsive behavior

---

## Configuration Options

### System Properties
Configure these system properties for optimal performance:

```javascript
// Maximum search results per page
glide.knowman.search.max_results = 50

// Enable search suggestions
glide.knowman.search.suggestions = true

// Search result caching (in minutes)
glide.knowman.search.cache_duration = 10

// Minimum search term length
glide.knowman.search.min_length = 2
```

### Widget Options
You can customize the widget by modifying these variables in the server script:

```javascript
// Popular articles count
var popularCount = 6;

// Search results per page
var pageSize = 10;

// Enable analytics tracking
var enableAnalytics = true;

// Category icons mapping
var categoryIcons = {
    'IT Services': 'fa-laptop',
    'Hardware': 'fa-desktop',
    'Software': 'fa-code'
    // Add more categories as needed
};
```

---

## Usage Instructions

### For End Users

#### Basic Search
1. Enter search terms in the search box
2. Press Enter or click the search button
3. Browse through search results
4. Click on articles to read full content

#### Advanced Features
- **Auto-suggestions**: Start typing to see suggested searches
- **Category browsing**: Click on categories to filter results
- **Sort options**: Sort results by relevance, date, views, or rating
- **Article rating**: Rate articles as helpful or unhelpful
- **Article sharing**: Share articles via URL or native sharing

#### Keyboard Shortcuts
- **Ctrl+K / Cmd+K**: Focus search input
- **Enter**: Perform search
- **Escape**: Hide suggestions
- **Arrow keys**: Navigate suggestions

### For Administrators

#### Analytics and Reporting
The widget automatically tracks:
- Search queries and result counts
- Article clicks and view counts
- User ratings and feedback
- Popular search terms

#### Search Optimization
- Monitor search analytics to identify popular terms
- Update article tags and categories based on search patterns
- Review articles with low ratings for improvements
- Add new articles for frequently searched topics

---

## Customization Guide

### Styling Customization

#### Color Scheme
Modify the gradient colors in the SCSS file:

```scss
// Change the main gradient
background: linear-gradient(135deg, #your-color1 0%, #your-color2 100%);

// Update accent colors
.search-btn:hover {
    background: linear-gradient(135deg, #your-hover-color1 0%, #your-hover-color2 100%);
}
```

#### Layout Modifications
Adjust the container sizes and spacing:

```scss
// Change container max-width
.knowledge-search-container {
    max-width: 1200px;
    margin: 0 auto;
}

// Modify article card spacing
.article-card {
    margin-bottom: 25px; // Increase/decrease spacing
    padding: 30px;       // Adjust padding
}
```

### Functionality Extensions

#### Custom Search Filters
Add custom filters to the search:

```javascript
// In server script
function addCustomFilters(gr, filters) {
    if (filters.department) {
        gr.addQuery('u_department', filters.department);
    }
    
    if (filters.priority) {
        gr.addQuery('u_priority', filters.priority);
    }
}
```

#### Integration with Other Systems
Extend the widget to search external knowledge bases:

```javascript
// In client controller
c.searchExternal = function(query) {
    return $http.post('/api/external-search', {
        query: query,
        source: 'confluence'
    });
};
```

---

## Troubleshooting

### Common Issues

#### Search Returns No Results
1. Check knowledge base article states (should be 'Published')
2. Verify user has proper read access to knowledge base
3. Review search query construction in server script
4. Check for database connection issues

#### Suggestions Not Working
1. Verify system property `glide.knowman.search.suggestions` is true
2. Check browser console for JavaScript errors
3. Ensure server script suggestion functions are working
4. Test with different search terms

#### Styling Issues
1. Clear browser cache and reload page
2. Check for CSS conflicts with portal theme
3. Verify SCSS compilation is working correctly
4. Test in different browsers for compatibility

#### Performance Issues
1. Implement search result caching
2. Add database indexes on search fields
3. Optimize search queries
4. Consider implementing pagination

### Debug Mode
Enable debug logging by adding this to the server script:

```javascript
// At the top of server script
var DEBUG_MODE = true;

function debugLog(message, data) {
    if (DEBUG_MODE) {
        gs.info('[Knowledge Search Debug] ' + message);
        if (data) {
            gs.info('[Knowledge Search Data] ' + JSON.stringify(data));
        }
    }
}

// Use throughout the code
debugLog('Search performed', {
    term: searchTerm,
    results: articles.length
});
```

---

## Security Considerations

### Access Control
The widget implements several security measures:

```javascript
// Check user permissions
function hasKnowledgeAccess() {
    return gs.hasRole('knowledge') || 
           gs.hasRole('admin') || 
           gs.hasRole('knowledge_admin');
}

// Apply security filters
if (!hasKnowledgeAccess()) {
    gr.addQuery('can_read_user_criteria', 'DYNAMIC');
}
```

### Input Validation
All user inputs are validated and sanitized:

```javascript
// Validate search term
if (!searchTerm || searchTerm.length < 2) {
    data.success = false;
    data.message = 'Search term must be at least 2 characters';
    return;
}

// Sanitize HTML content
function stripHtml(html) {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').trim();
}
```

### Data Privacy
- User search queries are logged for analytics but can be anonymized
- Personal information is never stored in search logs
- Comply with your organization's data retention policies

---

## Performance Optimization

### Database Optimization
```sql
-- Add indexes for better search performance
CREATE INDEX idx_kb_knowledge_text ON kb_knowledge(text);
CREATE INDEX idx_kb_knowledge_short_desc ON kb_knowledge(short_description);
CREATE INDEX idx_kb_knowledge_category ON kb_knowledge(kb_category);
CREATE INDEX idx_kb_knowledge_state ON kb_knowledge(workflow_state);
```

### Caching Strategy
Implement caching for better performance:

```javascript
// Cache popular articles for 1 hour
var cacheKey = 'kb_popular_articles';
var cachedData = gs.getCache().get(cacheKey);

if (!cachedData) {
    cachedData = getPopularArticlesData();
    gs.getCache().put(cacheKey, cachedData, 3600); // 1 hour
}
```

### Frontend Optimization
- Implement debouncing for search suggestions (300ms delay)
- Use pagination to limit results per page
- Lazy load images in article content
- Minimize DOM manipulations

---

## Integration Examples

### With Service Portal Pages
Add the widget to any Service Portal page:

```html
<!-- In page designer -->
<div class="container-fluid">
    <div class="row">
        <div class="col-md-12">
            <widget id="knowledge_search"></widget>
        </div>
    </div>
</div>
```

### With Chat Bot
Integrate search results in chat responses:

```javascript
// In chat bot script
var searchWidget = new KnowledgeSearchAPI();
var results = searchWidget.search(userQuery);

if (results.length > 0) {
    response.addText('I found these articles that might help:');
    results.forEach(function(article) {
        response.addCard({
            title: article.short_description,
            subtitle: article.category,
            url: '?id=kb_article&sys_id=' + article.sys_id
        });
    });
}
```

### With Mobile App
The widget is fully responsive and works on mobile devices:

```css
/* Mobile-specific optimizations already included */
@media (max-width: 480px) {
    .search-input {
        font-size: 16px; /* Prevents zoom on iOS */
    }
    
    .categories-grid {
        grid-template-columns: 1fr; /* Single column on mobile */
    }
}
```

---

## Maintenance and Updates

### Regular Maintenance Tasks
1. **Weekly**: Review search analytics and popular queries
2. **Monthly**: Update article categories and tags
3. **Quarterly**: Performance review and optimization
4. **Annually**: Security audit and accessibility review

### Monitoring Checklist
- [ ] Search response times under 2 seconds
- [ ] No JavaScript errors in browser console
- [ ] All search features working correctly
- [ ] Mobile responsiveness maintained
- [ ] Analytics data being collected

### Update Procedure
When updating the widget:
1. Test changes in development environment
2. Backup current widget configuration
3. Deploy during maintenance window
4. Verify all functionality after deployment
5. Monitor for any issues post-deployment

---

## Support and Resources

### Documentation
- ServiceNow Service Portal documentation
- Knowledge Management user guide
- Widget development best practices

### Community
- ServiceNow Community forums
- Service Portal developer groups
- Knowledge Management user community

### Professional Services
For complex customizations or integrations, consider engaging ServiceNow Professional Services or certified partners.

---

*This widget provides a robust foundation for knowledge base search functionality and can be extended to meet specific organizational requirements.*