/**
 * ============================================================================
 * KNOWLEDGE SEARCH WIDGET - SERVER SCRIPT
 * ============================================================================
 * 
 * This is the server-side script for the Knowledge Search widget
 * Handles all database operations and business logic
 * 
 * HOW TO USE:
 * 1. Navigate to: Service Portal > Widgets
 * 2. Find the widget with ID: knowledge_search
 * 3. Paste this code in the "Server script" field
 * 4. Click "Update"
 */

(function() {
    'use strict';
    
    // =================================================================
    // SERVER SCRIPT MAIN FUNCTION
    // =================================================================
    
    /**
     * Main server script function
     * Called when widget is loaded and on AJAX requests
     */
    
    // Initialize data object for client
    data.popularArticles = [];
    data.categories = [];
    data.searchResults = [];
    
    // Handle AJAX requests from client
    if (input && input.action) {
        handleAjaxRequest();
    } else {
        // Initial page load - get popular articles and categories
        initializeWidget();
    }
    
    // =================================================================
    // AJAX REQUEST HANDLER
    // =================================================================
    
    /**
     * Handle different AJAX actions from client
     */
    function handleAjaxRequest() {
        try {
            switch (input.action) {
                case 'searchArticles':
                    searchArticles();
                    break;
                
                case 'getSuggestions':
                    getSuggestions();
                    break;
                
                case 'getPopularArticles':
                    getPopularArticles();
                    break;
                
                case 'getCategories':
                    getCategories();
                    break;
                
                case 'trackArticleClick':
                    trackArticleClick();
                    break;
                
                case 'rateArticle':
                    rateArticle();
                    break;
                
                case 'trackSearchAnalytics':
                    trackSearchAnalytics();
                    break;
                
                default:
                    data.success = false;
                    data.message = 'Unknown action: ' + input.action;
            }
        } catch (error) {
            gs.error('Knowledge Search Widget Error: ' + error.message);
            data.success = false;
            data.message = 'Internal server error';
        }
    }
    
    // =================================================================
    // INITIALIZATION FUNCTIONS
    // =================================================================
    
    /**
     * Initialize widget on first load
     */
    function initializeWidget() {
        try {
            // Get popular articles for homepage
            data.popularArticles = getPopularArticlesData();
            
            // Get categories for browsing
            data.categories = getCategoriesData();
            
            // Set widget title and configuration
            data.title = gs.getMessage('Knowledge Base Search');
            data.maxResults = parseInt(gs.getProperty('glide.knowman.search.max_results', '50'));
            data.enableSuggestions = gs.getProperty('glide.knowman.search.suggestions', 'true') === 'true';
            
        } catch (error) {
            gs.error('Knowledge Search Widget Initialization Error: ' + error.message);
        }
    }
    
    // =================================================================
    // SEARCH FUNCTIONS
    // =================================================================
    
    /**
     * Search knowledge articles
     */
    function searchArticles() {
        var searchTerm = input.searchTerm || '';
        var offset = parseInt(input.offset) || 0;
        var limit = parseInt(input.limit) || 10;
        var sortBy = input.sortBy || 'relevance';
        
        if (!searchTerm || searchTerm.length < 2) {
            data.success = false;
            data.message = 'Search term must be at least 2 characters';
            return;
        }
        
        try {
            var searchResults = performKnowledgeSearch(searchTerm, offset, limit, sortBy);
            
            data.success = true;
            data.articles = searchResults.articles;
            data.hasMore = searchResults.hasMore;
            data.totalCount = searchResults.totalCount;
            
            // Track search for analytics
            logSearchEvent(searchTerm, searchResults.totalCount);
            
        } catch (error) {
            gs.error('Knowledge Search Error: ' + error.message);
            data.success = false;
            data.message = 'Search failed. Please try again.';
        }
    }
    
    /**
     * Perform the actual knowledge search
     */
    function performKnowledgeSearch(searchTerm, offset, limit, sortBy) {
        var gr = new GlideRecord('kb_knowledge');
        
        // Base query conditions
        gr.addActiveQuery();
        gr.addQuery('workflow_state', 'published');
        
        // Check if user has access to knowledge base
        if (!hasKnowledgeAccess()) {
            gr.addQuery('can_read_user_criteria', 'DYNAMIC');
        }
        
        // Handle category search
        if (searchTerm.startsWith('category:')) {
            var categoryName = searchTerm.substring(9);
            var categoryGr = new GlideRecord('kb_category');
            categoryGr.addQuery('label', 'CONTAINS', categoryName);
            categoryGr.query();
            
            if (categoryGr.next()) {
                gr.addQuery('kb_category', categoryGr.sys_id);
            }
        } else {
            // Full text search
            var searchQuery = buildSearchQuery(searchTerm);
            gr.addQuery(searchQuery);
        }
        
        // Apply sorting
        applySorting(gr, sortBy);
        
        // Get total count
        gr.query();
        var totalCount = gr.getRowCount();
        
        // Apply pagination
        gr.setLimit(limit);
        if (offset > 0) {
            gr.setFirstRow(offset);
        }
        
        gr.query();
        
        var articles = [];
        var count = 0;
        
        while (gr.next() && count < limit) {
            articles.push(buildArticleObject(gr));
            count++;
        }
        
        return {
            articles: articles,
            totalCount: totalCount,
            hasMore: (offset + count) < totalCount
        };
    }
    
    /**
     * Build search query for full text search
     */
    function buildSearchQuery(searchTerm) {
        var terms = searchTerm.split(' ');
        var searchFields = ['short_description', 'text', 'meta_description'];
        var query = '';
        
        for (var i = 0; i < searchFields.length; i++) {
            if (i > 0) query += '^OR';
            
            for (var j = 0; j < terms.length; j++) {
                if (j > 0) query += '^';
                query += searchFields[i] + 'CONTAINS' + terms[j];
            }
        }
        
        return query;
    }
    
    /**
     * Apply sorting to knowledge base query
     */
    function applySorting(gr, sortBy) {
        switch (sortBy) {
            case 'relevance':
                // ServiceNow handles relevance scoring automatically
                break;
            case 'date':
                gr.orderByDesc('sys_updated_on');
                break;
            case 'views':
                gr.orderByDesc('view_count');
                break;
            case 'rating':
                gr.orderByDesc('rating');
                break;
            default:
                gr.orderByDesc('sys_updated_on');
        }
    }
    
    /**
     * Build article object for client
     */
    function buildArticleObject(gr) {
        var article = {
            sys_id: gr.getUniqueValue(),
            short_description: gr.getDisplayValue('short_description'),
            text: stripHtml(gr.getDisplayValue('text')),
            category: gr.getDisplayValue('kb_category'),
            author: gr.getDisplayValue('author'),
            sys_updated_on: gr.getDisplayValue('sys_updated_on'),
            view_count: parseInt(gr.getValue('view_count')) || 0,
            rating: parseFloat(gr.getValue('rating')) || 0,
            helpful_count: parseInt(gr.getValue('useful_count')) || 0,
            tags: getArticleTags(gr.getUniqueValue()),
            meta_description: gr.getDisplayValue('meta_description')
        };
        
        // Calculate relevance score (simplified)
        article.score = calculateRelevanceScore(article, input.searchTerm);
        
        return article;
    }
    
    /**
     * Calculate relevance score for search results
     */
    function calculateRelevanceScore(article, searchTerm) {
        var score = 0;
        var terms = searchTerm.toLowerCase().split(' ');
        var title = article.short_description.toLowerCase();
        var content = article.text.toLowerCase();
        
        // Title matches get higher score
        terms.forEach(function(term) {
            if (title.indexOf(term) !== -1) {
                score += 10;
            }
            if (content.indexOf(term) !== -1) {
                score += 1;
            }
        });
        
        // Boost score based on view count and rating
        score += Math.log(article.view_count + 1);
        score += article.rating * 2;
        
        return score;
    }
    
    // =================================================================
    // SUGGESTION FUNCTIONS
    // =================================================================
    
    /**
     * Get search suggestions
     */
    function getSuggestions() {
        var searchTerm = input.searchTerm || '';
        
        if (searchTerm.length < 2) {
            data.success = true;
            data.suggestions = [];
            return;
        }
        
        try {
            var suggestions = [];
            
            // Get suggestions from knowledge articles
            var articleSuggestions = getArticleSuggestions(searchTerm);
            suggestions = suggestions.concat(articleSuggestions);
            
            // Get suggestions from search history
            var historySuggestions = getSearchHistorySuggestions(searchTerm);
            suggestions = suggestions.concat(historySuggestions);
            
            // Get category suggestions
            var categorySuggestions = getCategorySuggestions(searchTerm);
            suggestions = suggestions.concat(categorySuggestions);
            
            // Remove duplicates and limit results
            suggestions = removeDuplicateSuggestions(suggestions);
            suggestions = suggestions.slice(0, 8);
            
            data.success = true;
            data.suggestions = suggestions;
            
        } catch (error) {
            gs.error('Get Suggestions Error: ' + error.message);
            data.success = false;
            data.suggestions = [];
        }
    }
    
    /**
     * Get suggestions from article titles
     */
    function getArticleSuggestions(searchTerm) {
        var gr = new GlideRecord('kb_knowledge');
        gr.addActiveQuery();
        gr.addQuery('workflow_state', 'published');
        gr.addQuery('short_description', 'CONTAINS', searchTerm);
        gr.orderByDesc('view_count');
        gr.setLimit(5);
        gr.query();
        
        var suggestions = [];
        while (gr.next()) {
            suggestions.push({
                text: gr.getDisplayValue('short_description'),
                type: 'article'
            });
        }
        
        return suggestions;
    }
    
    /**
     * Get suggestions from search history
     */
    function getSearchHistorySuggestions(searchTerm) {
        // This would typically come from a search analytics table
        // For now, return common search patterns
        var commonSearches = [
            'password reset',
            'account locked',
            'software installation',
            'email setup',
            'vpn connection',
            'printer issues',
            'network problems',
            'system access'
        ];
        
        var suggestions = [];
        commonSearches.forEach(function(search) {
            if (search.toLowerCase().indexOf(searchTerm.toLowerCase()) !== -1) {
                suggestions.push({
                    text: search,
                    type: 'history'
                });
            }
        });
        
        return suggestions;
    }
    
    /**
     * Get category suggestions
     */
    function getCategorySuggestions(searchTerm) {
        var gr = new GlideRecord('kb_category');
        gr.addQuery('label', 'CONTAINS', searchTerm);
        gr.setLimit(3);
        gr.query();
        
        var suggestions = [];
        while (gr.next()) {
            suggestions.push({
                text: 'category:' + gr.getDisplayValue('label'),
                type: 'category'
            });
        }
        
        return suggestions;
    }
    
    /**
     * Remove duplicate suggestions
     */
    function removeDuplicateSuggestions(suggestions) {
        var seen = {};
        return suggestions.filter(function(suggestion) {
            var key = suggestion.text.toLowerCase();
            if (seen[key]) {
                return false;
            }
            seen[key] = true;
            return true;
        });
    }
    
    // =================================================================
    // CONTENT FUNCTIONS
    // =================================================================
    
    /**
     * Get popular articles for homepage
     */
    function getPopularArticles() {
        try {
            data.success = true;
            data.articles = getPopularArticlesData();
        } catch (error) {
            gs.error('Get Popular Articles Error: ' + error.message);
            data.success = false;
            data.articles = [];
        }
    }
    
    /**
     * Get popular articles data
     */
    function getPopularArticlesData() {
        var gr = new GlideRecord('kb_knowledge');
        gr.addActiveQuery();
        gr.addQuery('workflow_state', 'published');
        
        if (!hasKnowledgeAccess()) {
            gr.addQuery('can_read_user_criteria', 'DYNAMIC');
        }
        
        gr.orderByDesc('view_count');
        gr.setLimit(6);
        gr.query();
        
        var articles = [];
        while (gr.next()) {
            articles.push({
                sys_id: gr.getUniqueValue(),
                short_description: gr.getDisplayValue('short_description'),
                category: gr.getDisplayValue('kb_category'),
                view_count: parseInt(gr.getValue('view_count')) || 0,
                rating: parseFloat(gr.getValue('rating')) || 0
            });
        }
        
        return articles;
    }
    
    /**
     * Get categories
     */
    function getCategories() {
        try {
            data.success = true;
            data.categories = getCategoriesData();
        } catch (error) {
            gs.error('Get Categories Error: ' + error.message);
            data.success = false;
            data.categories = [];
        }
    }
    
    /**
     * Get categories data
     */
    function getCategoriesData() {
        var gr = new GlideRecord('kb_category');
        gr.addActiveQuery();
        gr.orderBy('label');
        gr.query();
        
        var categories = [];
        while (gr.next()) {
            // Get article count for category
            var countGr = new GlideRecord('kb_knowledge');
            countGr.addActiveQuery();
            countGr.addQuery('workflow_state', 'published');
            countGr.addQuery('kb_category', gr.getUniqueValue());
            countGr.query();
            
            var articleCount = countGr.getRowCount();
            
            if (articleCount > 0) {
                categories.push({
                    sys_id: gr.getUniqueValue(),
                    name: gr.getValue('label'),
                    title: gr.getDisplayValue('label'),
                    article_count: articleCount,
                    icon: getCategoryIcon(gr.getValue('label'))
                });
            }
        }
        
        return categories;
    }
    
    /**
     * Get icon for category
     */
    function getCategoryIcon(categoryName) {
        var iconMap = {
            'IT Services': 'fa-laptop',
            'Hardware': 'fa-desktop',
            'Software': 'fa-code',
            'Network': 'fa-wifi',
            'Security': 'fa-shield',
            'Email': 'fa-envelope',
            'Mobile': 'fa-mobile',
            'Printing': 'fa-print',
            'General': 'fa-question-circle'
        };
        
        return iconMap[categoryName] || 'fa-file-text-o';
    }
    
    // =================================================================
    // TRACKING & ANALYTICS FUNCTIONS
    // =================================================================
    
    /**
     * Track article click
     */
    function trackArticleClick() {
        try {
            var articleId = input.articleId;
            var searchTerm = input.searchTerm || '';
            
            if (!articleId) {
                data.success = false;
                data.message = 'Article ID required';
                return;
            }
            
            // Increment view count
            var gr = new GlideRecord('kb_knowledge');
            if (gr.get(articleId)) {
                var currentViews = parseInt(gr.getValue('view_count')) || 0;
                gr.setValue('view_count', currentViews + 1);
                gr.update();
            }
            
            // Log click analytics
            logClickEvent(articleId, searchTerm);
            
            data.success = true;
            
        } catch (error) {
            gs.error('Track Article Click Error: ' + error.message);
            data.success = false;
        }
    }
    
    /**
     * Rate an article
     */
    function rateArticle() {
        try {
            var articleId = input.articleId;
            var rating = input.rating;
            
            if (!articleId || !rating) {
                data.success = false;
                data.message = 'Article ID and rating required';
                return;
            }
            
            // Update article rating
            if (rating === 'helpful') {
                var gr = new GlideRecord('kb_knowledge');
                if (gr.get(articleId)) {
                    var currentCount = parseInt(gr.getValue('useful_count')) || 0;
                    gr.setValue('useful_count', currentCount + 1);
                    gr.update();
                }
            }
            
            // Log rating event
            logRatingEvent(articleId, rating);
            
            data.success = true;
            
        } catch (error) {
            gs.error('Rate Article Error: ' + error.message);
            data.success = false;
        }
    }
    
    /**
     * Track search analytics
     */
    function trackSearchAnalytics() {
        try {
            var searchTerm = input.searchTerm || '';
            var resultCount = parseInt(input.resultCount) || 0;
            var timestamp = input.timestamp || new GlideDateTime().toString();
            
            logSearchEvent(searchTerm, resultCount);
            
            data.success = true;
            
        } catch (error) {
            gs.error('Track Search Analytics Error: ' + error.message);
            data.success = false;
        }
    }
    
    // =================================================================
    // UTILITY FUNCTIONS
    // =================================================================
    
    /**
     * Check if user has knowledge base access
     */
    function hasKnowledgeAccess() {
        return gs.hasRole('knowledge') || gs.hasRole('admin') || gs.hasRole('knowledge_admin');
    }
    
    /**
     * Strip HTML tags from text
     */
    function stripHtml(html) {
        if (!html) return '';
        return html.replace(/<[^>]*>/g, '').replace(/&[^;]+;/g, ' ').trim();
    }
    
    /**
     * Get article tags
     */
    function getArticleTags(articleId) {
        var gr = new GlideRecord('label_entry');
        gr.addQuery('table', 'kb_knowledge');
        gr.addQuery('table_key', articleId);
        gr.query();
        
        var tags = [];
        while (gr.next()) {
            tags.push(gr.getDisplayValue('label'));
        }
        
        return tags;
    }
    
    /**
     * Log search event
     */
    function logSearchEvent(searchTerm, resultCount) {
        // Create analytics record
        var gr = new GlideRecord('kb_search_analytics');
        gr.initialize();
        gr.setValue('search_term', searchTerm);
        gr.setValue('result_count', resultCount);
        gr.setValue('user', gs.getUserID());
        gr.setValue('session', gs.getSessionID());
        gr.setValue('timestamp', new GlideDateTime());
        gr.insert();
    }
    
    /**
     * Log click event
     */
    function logClickEvent(articleId, searchTerm) {
        // Create click analytics record
        var gr = new GlideRecord('kb_click_analytics');
        gr.initialize();
        gr.setValue('article', articleId);
        gr.setValue('search_term', searchTerm);
        gr.setValue('user', gs.getUserID());
        gr.setValue('session', gs.getSessionID());
        gr.setValue('timestamp', new GlideDateTime());
        gr.insert();
    }
    
    /**
     * Log rating event
     */
    function logRatingEvent(articleId, rating) {
        // Create rating analytics record
        var gr = new GlideRecord('kb_rating_analytics');
        gr.initialize();
        gr.setValue('article', articleId);
        gr.setValue('rating', rating);
        gr.setValue('user', gs.getUserID());
        gr.setValue('timestamp', new GlideDateTime());
        gr.insert();
    }
    
})();