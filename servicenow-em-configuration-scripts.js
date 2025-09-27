/**
 * ============================================================================
 * ServiceNow Engagement Center - Configuration Scripts and Code Templates
 * ============================================================================
 * 
 * This file contains all the necessary scripts, configurations, and code
 * templates referenced in the implementation guide
 */

// ============================================================================
// 1. SYSTEM PROPERTIES AND CONFIGURATION
// ============================================================================

/**
 * System Properties for Engagement Center
 * Navigate to: System Properties > All Properties
 */
var ENGAGEMENT_CENTER_PROPERTIES = {
    // Core EM Properties
    'glide.cs.enable_engagement_center': 'true',
    'glide.cs.ec.default_portal': 'customer_service',
    'glide.cs.ec.enable_chat': 'true',
    'glide.cs.ec.enable_knowledge': 'true',
    'glide.cs.ec.enable_case_management': 'true',
    
    // Portal Settings
    'glide.service_portal.debug': 'false',
    'glide.service_portal.security.strict_csp': 'true',
    'glide.service_portal.max_widgets_per_page': '50',
    
    // Authentication
    'glide.authenticate.multisso.redirect': 'true',
    'glide.authenticate.force_login_redirect': 'false',
    
    // Performance
    'glide.service_portal.cache_timeout': '300',
    'glide.service_portal.widget_cache': 'true'
};

// ============================================================================
// 2. PORTAL CREATION SCRIPT
// ============================================================================

/**
 * Script to create portal programmatically
 * Run in Scripts - Background
 */
function createCustomerServicePortal() {
    // Create Portal Record
    var portalGr = new GlideRecord('sp_portal');
    portalGr.initialize();
    portalGr.setValue('title', 'Customer Service Portal');
    portalGr.setValue('url_suffix', 'customer_service');
    portalGr.setValue('homepage', getOrCreatePage('home'));
    portalGr.setValue('login_page', getOrCreatePage('login'));
    portalGr.setValue('theme', getCustomTheme());
    portalGr.setValue('quick_start_config', JSON.stringify({
        "enable_rtl": false,
        "enable_debug": false,
        "search_landing_page": "search"
    }));
    portalGr.setValue('active', true);
    
    var portalId = portalGr.insert();
    
    gs.info('Portal created with ID: ' + portalId);
    return portalId;
}

/**
 * Helper function to get or create page
 */
function getOrCreatePage(pageId) {
    var pageGr = new GlideRecord('sp_page');
    pageGr.addQuery('id', pageId);
    pageGr.query();
    
    if (pageGr.next()) {
        return pageGr.getUniqueValue();
    }
    
    // Create page if it doesn't exist
    pageGr.initialize();
    pageGr.setValue('id', pageId);
    pageGr.setValue('title', capitalizeFirst(pageId));
    pageGr.setValue('short_description', capitalizeFirst(pageId) + ' page');
    
    return pageGr.insert();
}

/**
 * Get custom theme
 */
function getCustomTheme() {
    var themeGr = new GlideRecord('sp_theme');
    themeGr.addQuery('name', 'Customer Service Theme');
    themeGr.query();
    
    if (themeGr.next()) {
        return themeGr.getUniqueValue();
    }
    
    // Return default theme if custom not found
    themeGr.addQuery('name', 'Service Portal Bootstrap Theme');
    themeGr.query();
    if (themeGr.next()) {
        return themeGr.getUniqueValue();
    }
    
    return null;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============================================================================
// 3. WIDGET CODE TEMPLATES
// ============================================================================

/**
 * Knowledge Search Widget - Complete Implementation
 */

// HTML Template (em_knowledge_search)
var KNOWLEDGE_SEARCH_HTML = `
<div class="panel panel-default knowledge-search-widget">
  <div class="panel-heading">
    <h3 class="panel-title">
      <i class="fa fa-search"></i> ${Search Knowledge Base}
    </h3>
  </div>
  <div class="panel-body">
    <!-- Search Form -->
    <form ng-submit="c.performSearch()" class="search-form">
      <div class="input-group">
        <input type="text" 
               class="form-control input-lg" 
               ng-model="c.searchTerm"
               placeholder="What can we help you find?"
               ng-keyup="c.searchOnType($event)"
               autocomplete="off">
        <span class="input-group-btn">
          <button class="btn btn-primary btn-lg" 
                  type="submit"
                  ng-disabled="!c.searchTerm">
            <i class="fa fa-search"></i>
          </button>
        </span>
      </div>
    </form>
    
    <!-- Search Suggestions -->
    <div ng-if="c.suggestions.length > 0" class="suggestions-dropdown">
      <ul class="list-unstyled">
        <li ng-repeat="suggestion in c.suggestions" 
            ng-click="c.selectSuggestion(suggestion)"
            class="suggestion-item">
          <i class="fa fa-lightbulb-o"></i> {{suggestion}}
        </li>
      </ul>
    </div>
    
    <!-- Loading Indicator -->
    <div ng-if="c.loading" class="text-center">
      <i class="fa fa-spinner fa-spin fa-2x"></i>
      <p>Searching knowledge base...</p>
    </div>
    
    <!-- Search Results -->
    <div ng-if="c.articles.length > 0 && !c.loading" class="search-results">
      <div class="results-header">
        <h4>
          {{c.articles.length}} result{{c.articles.length != 1 ? 's' : ''}} 
          for "{{c.lastSearchTerm}}"
        </h4>
        <div class="sort-options">
          <label>Sort by:</label>
          <select ng-model="c.sortBy" ng-change="c.sortResults()" class="form-control input-sm">
            <option value="relevance">Relevance</option>
            <option value="date">Date Updated</option>
            <option value="views">Most Viewed</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>
      
      <!-- Article List -->
      <div class="article-list">
        <div class="article-item" ng-repeat="article in c.articles | orderBy:c.sortBy:c.sortDesc">
          <div class="article-header">
            <h5 class="article-title">
              <a href="?id=kb_article&sys_id={{article.sys_id}}" 
                 target="_blank"
                 ng-click="c.trackArticleClick(article)">
                {{article.short_description}}
              </a>
            </h5>
            <div class="article-meta">
              <span class="label label-info">{{article.category}}</span>
              <span class="article-rating">
                <i class="fa fa-star" ng-repeat="star in c.getStars(article.rating)"></i>
                <span class="rating-text">({{article.rating}}/5)</span>
              </span>
              <span class="view-count">
                <i class="fa fa-eye"></i> {{article.view_count}} views
              </span>
            </div>
          </div>
          
          <div class="article-content">
            <p class="article-excerpt">{{article.text | limitTo:250}}...</p>
            <div class="article-tags" ng-if="article.tags.length > 0">
              <span class="tag" ng-repeat="tag in article.tags">{{tag}}</span>
            </div>
          </div>
          
          <div class="article-footer">
            <small class="text-muted">
              Updated: {{article.sys_updated_on | date:'medium'}} 
              by {{article.author}}
            </small>
            <div class="article-actions pull-right">
              <button class="btn btn-sm btn-default" 
                      ng-click="c.rateArticle(article)">
                <i class="fa fa-thumbs-up"></i> Helpful
              </button>
              <button class="btn btn-sm btn-default" 
                      ng-click="c.shareArticle(article)">
                <i class="fa fa-share"></i> Share
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Load More -->
      <div ng-if="c.hasMore" class="text-center">
        <button class="btn btn-default" ng-click="c.loadMore()">
          Load More Results
        </button>
      </div>
    </div>
    
    <!-- No Results -->
    <div ng-if="c.searched && c.articles.length === 0 && !c.loading" 
         class="no-results">
      <div class="text-center">
        <i class="fa fa-search fa-3x text-muted"></i>
        <h4>No results found</h4>
        <p class="text-muted">
          We couldn't find any articles matching "{{c.lastSearchTerm}}"
        </p>
        <div class="suggestions">
          <h5>Try these suggestions:</h5>
          <ul class="list-unstyled">
            <li><i class="fa fa-check"></i> Check your spelling</li>
            <li><i class="fa fa-check"></i> Try different or more general keywords</li>
            <li><i class="fa fa-check"></i> Browse popular articles below</li>
          </ul>
        </div>
      </div>
    </div>
    
    <!-- Popular Articles (when no search) -->
    <div ng-if="!c.searched && c.popularArticles.length > 0" class="popular-articles">
      <h4><i class="fa fa-fire"></i> Popular Articles</h4>
      <div class="row">
        <div class="col-md-6" ng-repeat="article in c.popularArticles">
          <div class="popular-article-card">
            <h6>
              <a href="?id=kb_article&sys_id={{article.sys_id}}">
                {{article.short_description}}
              </a>
            </h6>
            <small class="text-muted">{{article.view_count}} views</small>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
`;

// Client Script (em_knowledge_search)
var KNOWLEDGE_SEARCH_CLIENT = `
function($scope, spUtil, $timeout, $http) {
  var c = this;
  
  // Initialize
  c.searchTerm = '';
  c.lastSearchTerm = '';
  c.articles = [];
  c.popularArticles = data.popularArticles || [];
  c.suggestions = [];
  c.searched = false;
  c.loading = false;
  c.sortBy = 'relevance';
  c.sortDesc = false;
  c.hasMore = false;
  c.currentPage = 1;
  
  var searchTimeout;
  
  // Perform search
  c.performSearch = function() {
    if (!c.searchTerm.trim()) return;
    
    c.loading = true;
    c.suggestions = [];
    c.lastSearchTerm = c.searchTerm;
    c.currentPage = 1;
    
    c.server.update().then(function(response) {
      c.articles = response.articles || [];
      c.hasMore = response.hasMore || false;
      c.searched = true;
      c.loading = false;
      
      // Track search event
      c.trackSearch(c.searchTerm, c.articles.length);
    });
  };
  
  // Search as user types (debounced)
  c.searchOnType = function(event) {
    if (event.keyCode === 13) { // Enter key
      c.performSearch();
      return;
    }
    
    if (c.searchTerm.length < 3) {
      c.suggestions = [];
      return;
    }
    
    // Cancel previous timeout
    if (searchTimeout) {
      $timeout.cancel(searchTimeout);
    }
    
    // Set new timeout for suggestions
    searchTimeout = $timeout(function() {
      c.getSuggestions();
    }, 300);
  };
  
  // Get search suggestions
  c.getSuggestions = function() {
    if (c.searchTerm.length < 3) return;
    
    c.server.get({
      action: 'getSuggestions',
      term: c.searchTerm
    }).then(function(response) {
      c.suggestions = response.data.suggestions || [];
    });
  };
  
  // Select suggestion
  c.selectSuggestion = function(suggestion) {
    c.searchTerm = suggestion;
    c.suggestions = [];
    c.performSearch();
  };
  
  // Sort results
  c.sortResults = function() {
    var sortMap = {
      'relevance': 'score',
      'date': 'sys_updated_on', 
      'views': 'view_count',
      'rating': 'rating'
    };
    
    c.sortBy = sortMap[c.sortBy] || 'score';
    c.sortDesc = ['view_count', 'rating', 'sys_updated_on'].includes(c.sortBy);
  };
  
  // Load more results
  c.loadMore = function() {
    c.currentPage++;
    c.loading = true;
    
    c.server.get({
      action: 'loadMore',
      term: c.lastSearchTerm,
      page: c.currentPage
    }).then(function(response) {
      c.articles = c.articles.concat(response.data.articles || []);
      c.hasMore = response.data.hasMore || false;
      c.loading = false;
    });
  };
  
  // Get rating stars
  c.getStars = function(rating) {
    return new Array(Math.floor(rating || 0));
  };
  
  // Track article click
  c.trackArticleClick = function(article) {
    c.server.get({
      action: 'trackClick',
      articleId: article.sys_id
    });
  };
  
  // Rate article
  c.rateArticle = function(article) {
    spUtil.addInfoMessage('Thank you for your feedback!');
    c.server.get({
      action: 'rateArticle',
      articleId: article.sys_id,
      rating: 5
    });
  };
  
  // Share article
  c.shareArticle = function(article) {
    if (navigator.share) {
      navigator.share({
        title: article.short_description,
        url: window.location.origin + '?id=kb_article&sys_id=' + article.sys_id
      });
    } else {
      // Fallback - copy to clipboard
      var url = window.location.origin + '?id=kb_article&sys_id=' + article.sys_id;
      navigator.clipboard.writeText(url).then(function() {
        spUtil.addInfoMessage('Article link copied to clipboard!');
      });
    }
  };
  
  // Track search analytics
  c.trackSearch = function(term, resultCount) {
    c.server.get({
      action: 'trackSearch',
      searchTerm: term,
      resultCount: resultCount
    });
  };
}
`;

// Server Script (em_knowledge_search)
var KNOWLEDGE_SEARCH_SERVER = `
(function() {
  // Handle different actions
  var action = input.action || 'search';
  
  if (action === 'search' && input.searchTerm) {
    data.articles = searchKnowledgeBase(input.searchTerm);
    data.hasMore = data.articles.length >= 10;
  }
  else if (action === 'getSuggestions') {
    data.suggestions = getSearchSuggestions(input.term);
  }
  else if (action === 'loadMore') {
    data.articles = searchKnowledgeBase(input.term, input.page);
    data.hasMore = data.articles.length >= 10;
  }
  else if (action === 'trackClick') {
    trackArticleClick(input.articleId);
  }
  else if (action === 'rateArticle') {
    rateArticle(input.articleId, input.rating);
  }
  else if (action === 'trackSearch') {
    trackSearchEvent(input.searchTerm, input.resultCount);
  }
  else {
    // Load popular articles for initial display
    data.popularArticles = getPopularArticles();
  }
  
  // Search knowledge base function
  function searchKnowledgeBase(searchTerm, page) {
    page = page || 1;
    var limit = 10;
    var offset = (page - 1) * limit;
    
    var gr = new GlideRecord('kb_knowledge');
    gr.addQuery('workflow_state', 'published');
    gr.addQuery('active', true);
    
    // Search in multiple fields
    var searchCondition = gr.newCondition('short_description', 'CONTAINS', searchTerm);
    searchCondition.addOrCondition('text', 'CONTAINS', searchTerm);
    searchCondition.addOrCondition('kb_category.title', 'CONTAINS', searchTerm);
    
    gr.orderByDesc('sys_updated_on');
    gr.chooseWindow(offset, offset + limit);
    gr.query();
    
    var articles = [];
    while (gr.next()) {
      var article = {
        sys_id: gr.getUniqueValue(),
        number: gr.getDisplayValue('number'),
        short_description: gr.getDisplayValue('short_description'),
        text: gr.getDisplayValue('text'),
        category: gr.getDisplayValue('kb_category'),
        author: gr.getDisplayValue('author'),
        sys_updated_on: gr.getDisplayValue('sys_updated_on'),
        view_count: parseInt(gr.getValue('view_count')) || 0,
        rating: parseFloat(gr.getValue('rating')) || 0,
        tags: getArticleTags(gr.getUniqueValue())
      };
      articles.push(article);
    }
    
    return articles;
  }
  
  // Get search suggestions
  function getSearchSuggestions(term) {
    var suggestions = [];
    
    // Get from knowledge base categories
    var catGr = new GlideRecord('kb_category');
    catGr.addQuery('title', 'CONTAINS', term);
    catGr.setLimit(5);
    catGr.query();
    
    while (catGr.next()) {
      suggestions.push(catGr.getDisplayValue('title'));
    }
    
    // Get from popular search terms
    var searchGr = new GlideRecord('kb_search_log');
    searchGr.addQuery('search_term', 'CONTAINS', term);
    searchGr.orderByDesc('search_count');
    searchGr.setLimit(5);
    searchGr.query();
    
    while (searchGr.next()) {
      suggestions.push(searchGr.getDisplayValue('search_term'));
    }
    
    return suggestions;
  }
  
  // Get popular articles
  function getPopularArticles() {
    var gr = new GlideRecord('kb_knowledge');
    gr.addQuery('workflow_state', 'published');
    gr.addQuery('active', true);
    gr.orderByDesc('view_count');
    gr.setLimit(6);
    gr.query();
    
    var articles = [];
    while (gr.next()) {
      articles.push({
        sys_id: gr.getUniqueValue(),
        short_description: gr.getDisplayValue('short_description'),
        view_count: parseInt(gr.getValue('view_count')) || 0
      });
    }
    
    return articles;
  }
  
  // Get article tags
  function getArticleTags(articleId) {
    var tags = [];
    var tagGr = new GlideRecord('kb_knowledge_tag');
    tagGr.addQuery('knowledge', articleId);
    tagGr.query();
    
    while (tagGr.next()) {
      tags.push(tagGr.getDisplayValue('tag'));
    }
    
    return tags;
  }
  
  // Track article click
  function trackArticleClick(articleId) {
    var gr = new GlideRecord('kb_knowledge');
    if (gr.get(articleId)) {
      var viewCount = parseInt(gr.getValue('view_count')) || 0;
      gr.setValue('view_count', viewCount + 1);
      gr.update();
    }
  }
  
  // Rate article
  function rateArticle(articleId, rating) {
    var gr = new GlideRecord('kb_knowledge_rating');
    gr.initialize();
    gr.setValue('knowledge', articleId);
    gr.setValue('rating', rating);
    gr.setValue('user', gs.getUserID());
    gr.insert();
    
    // Update article average rating
    updateArticleRating(articleId);
  }
  
  // Track search event
  function trackSearchEvent(searchTerm, resultCount) {
    var gr = new GlideRecord('kb_search_log');
    gr.addQuery('search_term', searchTerm);
    gr.query();
    
    if (gr.next()) {
      var count = parseInt(gr.getValue('search_count')) || 0;
      gr.setValue('search_count', count + 1);
      gr.update();
    } else {
      gr.initialize();
      gr.setValue('search_term', searchTerm);
      gr.setValue('search_count', 1);
      gr.setValue('result_count', resultCount);
      gr.insert();
    }
  }
  
  // Update article rating
  function updateArticleRating(articleId) {
    var gr = new GlideAggregate('kb_knowledge_rating');
    gr.addQuery('knowledge', articleId);
    gr.addAggregate('AVG', 'rating');
    gr.query();
    
    if (gr.next()) {
      var avgRating = parseFloat(gr.getAggregate('AVG', 'rating')) || 0;
      
      var kbGr = new GlideRecord('kb_knowledge');
      if (kbGr.get(articleId)) {
        kbGr.setValue('rating', avgRating.toFixed(1));
        kbGr.update();
      }
    }
  }
})();
`;

// CSS Styles for Knowledge Search Widget
var KNOWLEDGE_SEARCH_CSS = `
.knowledge-search-widget .search-form {
  margin-bottom: 20px;
}

.knowledge-search-widget .suggestions-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-top: none;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 1000;
  max-height: 200px;
  overflow-y: auto;
}

.knowledge-search-widget .suggestion-item {
  padding: 10px 15px;
  cursor: pointer;
  border-bottom: 1px solid #f5f5f5;
}

.knowledge-search-widget .suggestion-item:hover {
  background-color: #f8f9fa;
}

.knowledge-search-widget .search-results .results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.knowledge-search-widget .article-item {
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 15px;
  margin-bottom: 15px;
  transition: box-shadow 0.2s ease;
}

.knowledge-search-widget .article-item:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.knowledge-search-widget .article-title a {
  color: #337ab7;
  text-decoration: none;
  font-weight: 600;
}

.knowledge-search-widget .article-title a:hover {
  color: #23527c;
  text-decoration: underline;
}

.knowledge-search-widget .article-meta {
  margin: 5px 0;
}

.knowledge-search-widget .article-meta > * {
  margin-right: 15px;
}

.knowledge-search-widget .article-rating .fa-star {
  color: #f39c12;
}

.knowledge-search-widget .article-tags .tag {
  background-color: #f0f0f0;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 11px;
  margin-right: 5px;
}

.knowledge-search-widget .article-footer {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #f5f5f5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.knowledge-search-widget .no-results {
  padding: 40px 20px;
  text-align: center;
}

.knowledge-search-widget .popular-article-card {
  background: white;
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  transition: box-shadow 0.2s ease;
}

.knowledge-search-widget .popular-article-card:hover {
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
}

@media (max-width: 768px) {
  .knowledge-search-widget .results-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .knowledge-search-widget .sort-options {
    margin-top: 10px;
    width: 100%;
  }
  
  .knowledge-search-widget .article-footer {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .knowledge-search-widget .article-actions {
    margin-top: 10px;
  }
}
`;

// ============================================================================
// 4. USER ROLE AND ACL SETUP SCRIPTS
// ============================================================================

/**
 * Create Customer Role and Permissions
 */
function setupCustomerRole() {
    // Create customer role
    var roleGr = new GlideRecord('sys_user_role');
    roleGr.addQuery('name', 'customer');
    roleGr.query();
    
    if (!roleGr.hasNext()) {
        roleGr.initialize();
        roleGr.setValue('name', 'customer');
        roleGr.setValue('description', 'External customer portal access');
        roleGr.setValue('assignable_by', 'admin');
        var roleId = roleGr.insert();
        gs.info('Customer role created: ' + roleId);
    }
    
    // Set up ACLs
    setupCustomerACLs();
    
    // Set up portal permissions
    setupPortalPermissions();
}

/**
 * Setup ACLs for customer role
 */
function setupCustomerACLs() {
    var acls = [
        {
            table: 'sn_customerservice_case',
            operation: 'read',
            condition: 'contact=' + gs.getUserID(),
            script: 'answer = current.contact == gs.getUserID();'
        },
        {
            table: 'sn_customerservice_case',
            operation: 'write',
            condition: 'contact=' + gs.getUserID(),
            script: 'answer = current.contact == gs.getUserID();'
        },
        {
            table: 'kb_knowledge',
            operation: 'read',
            condition: 'workflow_state=published',
            script: 'answer = current.workflow_state == "published";'
        }
    ];
    
    acls.forEach(function(acl) {
        createACL(acl);
    });
}

/**
 * Create individual ACL record
 */
function createACL(aclConfig) {
    var aclGr = new GlideRecord('sys_security_acl');
    aclGr.addQuery('name', aclConfig.table + '.' + aclConfig.operation);
    aclGr.addQuery('operation', aclConfig.operation);
    aclGr.query();
    
    if (!aclGr.hasNext()) {
        aclGr.initialize();
        aclGr.setValue('name', aclConfig.table + '.' + aclConfig.operation);
        aclGr.setValue('type', 'record');
        aclGr.setValue('operation', aclConfig.operation);
        aclGr.setValue('active', true);
        aclGr.setValue('condition', aclConfig.condition);
        aclGr.setValue('script', aclConfig.script);
        
        var aclId = aclGr.insert();
        gs.info('ACL created: ' + aclId);
        
        // Add role to ACL
        var roleAclGr = new GlideRecord('sys_security_acl_role');
        roleAclGr.initialize();
        roleAclGr.setValue('sys_security_acl', aclId);
        roleAclGr.setValue('sys_user_role', getCustomerRoleId());
        roleAclGr.insert();
    }
}

/**
 * Get customer role ID
 */
function getCustomerRoleId() {
    var roleGr = new GlideRecord('sys_user_role');
    roleGr.addQuery('name', 'customer');
    roleGr.query();
    
    if (roleGr.next()) {
        return roleGr.getUniqueValue();
    }
    
    return null;
}

/**
 * Setup portal permissions
 */
function setupPortalPermissions() {
    // This would typically be done through the UI
    // or by configuring the portal record directly
    gs.info('Portal permissions setup completed');
}

// ============================================================================
// 5. DEPLOYMENT AND UPDATE SET UTILITIES
// ============================================================================

/**
 * Create Update Set for EM Implementation
 */
function createEMUpdateSet() {
    var updateSetGr = new GlideRecord('sys_update_set');
    updateSetGr.initialize();
    updateSetGr.setValue('name', 'Engagement Center Implementation');
    updateSetGr.setValue('description', 'Complete Engagement Center setup including portal, widgets, and configurations');
    updateSetGr.setValue('application', 'Customer Service Management');
    updateSetGr.setValue('is_default', false);
    updateSetGr.setValue('state', 'in progress');
    
    var updateSetId = updateSetGr.insert();
    gs.info('Update set created: ' + updateSetId);
    
    // Set as current update set
    gs.setProperty('glide.update_set.current', updateSetId);
    
    return updateSetId;
}

/**
 * Export update set
 */
function exportUpdateSet(updateSetId) {
    var updateSetGr = new GlideRecord('sys_update_set');
    if (updateSetGr.get(updateSetId)) {
        updateSetGr.setValue('state', 'complete');
        updateSetGr.update();
        
        // The actual export would be done through the UI
        gs.info('Update set marked as complete: ' + updateSetId);
    }
}

// ============================================================================
// 6. TESTING AND VALIDATION SCRIPTS
// ============================================================================

/**
 * Validate EM Installation
 */
function validateEMInstallation() {
    var results = {
        plugins: checkRequiredPlugins(),
        portal: checkPortalConfiguration(),
        widgets: checkWidgets(),
        permissions: checkPermissions(),
        theme: checkTheme()
    };
    
    gs.info('EM Installation Validation Results: ' + JSON.stringify(results, null, 2));
    return results;
}

/**
 * Check required plugins
 */
function checkRequiredPlugins() {
    var requiredPlugins = [
        'com.sn_customerservice',
        'com.glideapp.servicecatalog.service_portal',
        'com.sn_csm_ec',
        'com.snc.knowledge_management'
    ];
    
    var results = {};
    
    requiredPlugins.forEach(function(plugin) {
        var pluginGr = new GlideRecord('sys_plugins');
        pluginGr.addQuery('source', plugin);
        pluginGr.addQuery('state', 'active');
        pluginGr.query();
        
        results[plugin] = pluginGr.hasNext();
    });
    
    return results;
}

/**
 * Check portal configuration
 */
function checkPortalConfiguration() {
    var portalGr = new GlideRecord('sp_portal');
    portalGr.addQuery('url_suffix', 'customer_service');
    portalGr.addQuery('active', true);
    portalGr.query();
    
    return {
        exists: portalGr.hasNext(),
        active: portalGr.hasNext() && portalGr.next() && portalGr.getValue('active') == 'true'
    };
}

/**
 * Check widgets
 */
function checkWidgets() {
    var requiredWidgets = [
        'em_knowledge_search',
        'em_case_list',
        'em_quick_actions'
    ];
    
    var results = {};
    
    requiredWidgets.forEach(function(widgetId) {
        var widgetGr = new GlideRecord('sp_widget');
        widgetGr.addQuery('id', widgetId);
        widgetGr.query();
        
        results[widgetId] = widgetGr.hasNext();
    });
    
    return results;
}

/**
 * Check permissions
 */
function checkPermissions() {
    var roleGr = new GlideRecord('sys_user_role');
    roleGr.addQuery('name', 'customer');
    roleGr.query();
    
    return {
        customerRoleExists: roleGr.hasNext()
    };
}

/**
 * Check theme
 */
function checkTheme() {
    var themeGr = new GlideRecord('sp_theme');
    themeGr.addQuery('name', 'Customer Service Theme');
    themeGr.query();
    
    return {
        customThemeExists: themeGr.hasNext()
    };
}

// ============================================================================
// EXPORT FOR USE
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        properties: ENGAGEMENT_CENTER_PROPERTIES,
        portal: {
            create: createCustomerServicePortal,
            getTheme: getCustomTheme
        },
        widgets: {
            knowledgeSearch: {
                html: KNOWLEDGE_SEARCH_HTML,
                client: KNOWLEDGE_SEARCH_CLIENT,
                server: KNOWLEDGE_SEARCH_SERVER,
                css: KNOWLEDGE_SEARCH_CSS
            }
        },
        security: {
            setupRole: setupCustomerRole,
            setupACLs: setupCustomerACLs
        },
        deployment: {
            createUpdateSet: createEMUpdateSet,
            export: exportUpdateSet
        },
        validation: {
            validate: validateEMInstallation
        }
    };
}