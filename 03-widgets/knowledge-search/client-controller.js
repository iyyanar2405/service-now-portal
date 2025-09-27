/**
 * ============================================================================
 * KNOWLEDGE SEARCH WIDGET - CLIENT CONTROLLER
 * ============================================================================
 * 
 * This is the client-side AngularJS controller for the Knowledge Search widget
 * 
 * HOW TO USE:
 * 1. Navigate to: Service Portal > Widgets
 * 2. Find the widget with ID: knowledge_search
 * 3. Paste this code in the "Client controller" field
 * 4. Click "Update"
 */

(function() {
    'use strict';
    
    /**
     * Knowledge Search Widget Client Controller
     * Handles all client-side interactions and UI logic
     */
    angular.module('sn.widget.knowledge_search', [])
        .controller('KnowledgeSearchController', KnowledgeSearchController);

    KnowledgeSearchController.$inject = ['$scope', '$timeout', '$location', '$window'];

    function KnowledgeSearchController($scope, $timeout, $location, $window) {
        var c = this;
        
        // =================================================================
        // INITIALIZATION & VARIABLES
        // =================================================================
        
        // Search variables
        c.searchTerm = '';
        c.lastSearchTerm = '';
        c.articles = [];
        c.suggestions = [];
        c.popularArticles = data.popularArticles || [];
        c.categories = data.categories || [];
        
        // UI state variables
        c.isLoading = false;
        c.isLoadingMore = false;
        c.hasSearched = false;
        c.hidesSuggestions = false;
        c.hasMoreResults = false;
        c.searchTime = 0;
        
        // Pagination variables
        c.currentOffset = 0;
        c.pageSize = 10;
        
        // Sorting variables
        c.sortBy = 'relevance';
        c.sortField = 'score';
        c.sortDesc = true;
        
        // Debounce timer for search suggestions
        var suggestionTimer;
        
        // Initialize widget on load
        init();
        
        // =================================================================
        // INITIALIZATION FUNCTIONS
        // =================================================================
        
        /**
         * Initialize the widget
         */
        function init() {
            console.log('Knowledge Search Widget initialized');
            
            // Get URL parameters for direct search
            var urlParams = $location.search();
            if (urlParams.q) {
                c.searchTerm = decodeURIComponent(urlParams.q);
                c.performSearch();
            }
            
            // Load popular articles and categories if not searching
            if (!c.searchTerm) {
                loadPopularContent();
            }
            
            // Setup keyboard shortcuts
            setupKeyboardShortcuts();
        }
        
        /**
         * Load popular articles and categories
         */
        function loadPopularContent() {
            if (!c.popularArticles.length) {
                server.get({
                    action: 'getPopularArticles'
                }).then(function(response) {
                    c.popularArticles = response.data.articles || [];
                });
            }
            
            if (!c.categories.length) {
                server.get({
                    action: 'getCategories'
                }).then(function(response) {
                    c.categories = response.data.categories || [];
                });
            }
        }
        
        /**
         * Setup keyboard shortcuts
         */
        function setupKeyboardShortcuts() {
            // Focus search input with Ctrl+K or Cmd+K
            angular.element($window).on('keydown', function(e) {
                if ((e.ctrlKey || e.metaKey) && e.keyCode === 75) { // K key
                    e.preventDefault();
                    angular.element('.search-input').focus();
                }
            });
        }
        
        // =================================================================
        // SEARCH FUNCTIONS
        // =================================================================
        
        /**
         * Perform main search
         */
        c.performSearch = function() {
            if (!c.searchTerm || c.searchTerm.trim().length < 2) {
                showMessage('Please enter at least 2 characters to search', 'warning');
                return;
            }
            
            c.isLoading = true;
            c.hidesSuggestions = true;
            c.articles = [];
            c.currentOffset = 0;
            c.hasMoreResults = false;
            
            var searchStart = Date.now();
            
            server.get({
                action: 'searchArticles',
                searchTerm: c.searchTerm.trim(),
                offset: c.currentOffset,
                limit: c.pageSize,
                sortBy: c.sortBy
            }).then(function(response) {
                c.searchTime = Date.now() - searchStart;
                c.lastSearchTerm = c.searchTerm.trim();
                c.hasSearched = true;
                c.isLoading = false;
                
                if (response.data.success) {
                    c.articles = response.data.articles || [];
                    c.hasMoreResults = response.data.hasMore || false;
                    
                    // Track search analytics
                    trackSearchAnalytics(c.lastSearchTerm, c.articles.length);
                    
                    // Update URL without page reload
                    $location.search('q', c.lastSearchTerm);
                    
                    // Scroll to results
                    scrollToResults();
                } else {
                    showMessage('Search failed: ' + response.data.message, 'danger');
                }
            }).catch(function(error) {
                console.error('Search error:', error);
                c.isLoading = false;
                showMessage('Search failed. Please try again.', 'danger');
            });
        };
        
        /**
         * Load more search results
         */
        c.loadMoreResults = function() {
            if (c.isLoadingMore || !c.hasMoreResults) return;
            
            c.isLoadingMore = true;
            c.currentOffset += c.pageSize;
            
            server.get({
                action: 'searchArticles',
                searchTerm: c.lastSearchTerm,
                offset: c.currentOffset,
                limit: c.pageSize,
                sortBy: c.sortBy
            }).then(function(response) {
                c.isLoadingMore = false;
                
                if (response.data.success) {
                    var newArticles = response.data.articles || [];
                    c.articles = c.articles.concat(newArticles);
                    c.hasMoreResults = response.data.hasMore || false;
                } else {
                    showMessage('Failed to load more results', 'warning');
                }
            }).catch(function(error) {
                console.error('Load more error:', error);
                c.isLoadingMore = false;
                showMessage('Failed to load more results', 'danger');
            });
        };
        
        /**
         * Handle keyup events for search suggestions
         */
        c.onKeyUp = function(event) {
            // Handle Enter key
            if (event.keyCode === 13) {
                c.performSearch();
                return;
            }
            
            // Handle Escape key
            if (event.keyCode === 27) {
                c.hidesSuggestions = true;
                c.suggestions = [];
                return;
            }
            
            // Handle arrow keys for suggestion navigation
            if (event.keyCode === 38 || event.keyCode === 40) {
                handleSuggestionNavigation(event);
                return;
            }
            
            // Get search suggestions with debouncing
            if (c.searchTerm && c.searchTerm.length > 1) {
                if (suggestionTimer) {
                    $timeout.cancel(suggestionTimer);
                }
                
                suggestionTimer = $timeout(function() {
                    getSuggestions(c.searchTerm);
                }, 300);
            } else {
                c.suggestions = [];
                c.hidesSuggestions = true;
            }
        };
        
        /**
         * Get search suggestions
         */
        function getSuggestions(term) {
            server.get({
                action: 'getSuggestions',
                searchTerm: term.trim()
            }).then(function(response) {
                if (response.data.success) {
                    c.suggestions = response.data.suggestions || [];
                    c.hidesSuggestions = false;
                }
            }).catch(function(error) {
                console.error('Suggestions error:', error);
            });
        }
        
        /**
         * Select a suggestion
         */
        c.selectSuggestion = function(suggestion) {
            c.searchTerm = suggestion.text;
            c.suggestions = [];
            c.hidesSuggestions = true;
            c.performSearch();
        };
        
        /**
         * Handle suggestion navigation with arrow keys
         */
        function handleSuggestionNavigation(event) {
            // Implementation for keyboard navigation through suggestions
            var suggestions = angular.element('.suggestion-item');
            var current = angular.element('.suggestion-item.active');
            var index = current.index();
            
            if (event.keyCode === 38) { // Up arrow
                index = index > 0 ? index - 1 : suggestions.length - 1;
            } else if (event.keyCode === 40) { // Down arrow
                index = index < suggestions.length - 1 ? index + 1 : 0;
            }
            
            suggestions.removeClass('active');
            angular.element(suggestions[index]).addClass('active');
            
            event.preventDefault();
        }
        
        // =================================================================
        // SORTING & FILTERING
        // =================================================================
        
        /**
         * Sort search results
         */
        c.sortResults = function() {
            switch (c.sortBy) {
                case 'relevance':
                    c.sortField = 'score';
                    c.sortDesc = true;
                    break;
                case 'date':
                    c.sortField = 'sys_updated_on';
                    c.sortDesc = true;
                    break;
                case 'views':
                    c.sortField = 'view_count';
                    c.sortDesc = true;
                    break;
                case 'rating':
                    c.sortField = 'rating';
                    c.sortDesc = true;
                    break;
                default:
                    c.sortField = 'score';
                    c.sortDesc = true;
            }
        };
        
        /**
         * Search by category
         */
        c.searchByCategory = function(category) {
            c.searchTerm = 'category:' + category.name;
            c.performSearch();
        };
        
        // =================================================================
        // ARTICLE INTERACTION FUNCTIONS
        // =================================================================
        
        /**
         * Track article click
         */
        c.trackArticleClick = function(article) {
            server.get({
                action: 'trackArticleClick',
                articleId: article.sys_id,
                searchTerm: c.lastSearchTerm
            });
            
            // Analytics tracking
            if (typeof gtag !== 'undefined') {
                gtag('event', 'click', {
                    'event_category': 'Knowledge Base',
                    'event_label': article.short_description,
                    'value': 1
                });
            }
        };
        
        /**
         * Rate an article as helpful
         */
        c.rateArticle = function(article, rating) {
            server.get({
                action: 'rateArticle',
                articleId: article.sys_id,
                rating: rating
            }).then(function(response) {
                if (response.data.success) {
                    if (rating === 'helpful') {
                        article.helpful_count = (article.helpful_count || 0) + 1;
                    }
                    showMessage('Thank you for your feedback!', 'success');
                } else {
                    showMessage('Failed to submit rating', 'warning');
                }
            });
        };
        
        /**
         * Share an article
         */
        c.shareArticle = function(article) {
            var shareUrl = $window.location.origin + '?id=kb_article&sys_id=' + article.sys_id;
            
            if (navigator.share) {
                // Use native sharing if available
                navigator.share({
                    title: article.short_description,
                    url: shareUrl
                });
            } else {
                // Fallback to copying URL to clipboard
                copyToClipboard(shareUrl);
                showMessage('Article URL copied to clipboard!', 'success');
            }
        };
        
        // =================================================================
        // UTILITY FUNCTIONS
        // =================================================================
        
        /**
         * Highlight search term in text
         */
        c.highlightSearchTerm = function(text, searchTerm) {
            if (!text || !searchTerm) return text;
            
            var regex = new RegExp('(' + escapeRegExp(searchTerm) + ')', 'gi');
            return text.replace(regex, '<mark>$1</mark>');
        };
        
        /**
         * Get star array for rating display
         */
        c.getStarArray = function(rating) {
            var stars = [];
            for (var i = 1; i <= 5; i++) {
                stars.push(i <= rating);
            }
            return stars;
        };
        
        /**
         * Contact support
         */
        c.contactSupport = function() {
            // Redirect to support portal or open chat
            $window.location.href = '?id=support_contact&topic=' + 
                encodeURIComponent(c.lastSearchTerm || 'General inquiry');
        };
        
        /**
         * Browse categories
         */
        c.browseCategories = function() {
            c.hasSearched = false;
            c.searchTerm = '';
            c.lastSearchTerm = '';
            c.articles = [];
            $location.search('q', null);
            
            // Load categories if not already loaded
            if (!c.categories.length) {
                loadPopularContent();
            }
        };
        
        // =================================================================
        // HELPER FUNCTIONS
        // =================================================================
        
        /**
         * Escape special regex characters
         */
        function escapeRegExp(string) {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }
        
        /**
         * Copy text to clipboard
         */
        function copyToClipboard(text) {
            var textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        
        /**
         * Show message to user
         */
        function showMessage(message, type) {
            // Integration with ServiceNow's notification system
            if (typeof spUtil !== 'undefined') {
                spUtil.addInfoMessage(message);
            } else {
                // Fallback alert
                console.log('[Knowledge Search] ' + type + ': ' + message);
            }
        }
        
        /**
         * Scroll to search results
         */
        function scrollToResults() {
            $timeout(function() {
                var resultsElement = angular.element('.search-results');
                if (resultsElement.length) {
                    resultsElement[0].scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }, 100);
        }
        
        /**
         * Track search analytics
         */
        function trackSearchAnalytics(searchTerm, resultCount) {
            // Track search in ServiceNow analytics
            server.get({
                action: 'trackSearchAnalytics',
                searchTerm: searchTerm,
                resultCount: resultCount,
                timestamp: new Date().toISOString()
            });
            
            // Google Analytics tracking
            if (typeof gtag !== 'undefined') {
                gtag('event', 'search', {
                    'event_category': 'Knowledge Base',
                    'event_label': searchTerm,
                    'value': resultCount
                });
            }
        }
        
        // =================================================================
        // EVENT CLEANUP
        // =================================================================
        
        /**
         * Cleanup when scope is destroyed
         */
        $scope.$on('$destroy', function() {
            // Cancel any pending timers
            if (suggestionTimer) {
                $timeout.cancel(suggestionTimer);
            }
            
            // Remove event listeners
            angular.element($window).off('keydown');
        });
        
        // =================================================================
        // PUBLIC API
        // =================================================================
        
        // Expose public methods for testing or external access
        c.api = {
            search: c.performSearch,
            clear: c.browseCategories,
            getSuggestions: getSuggestions
        };
    }
})();