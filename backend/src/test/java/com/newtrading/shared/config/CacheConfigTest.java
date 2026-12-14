package com.newtrading.shared.config;

import org.junit.jupiter.api.Test;
import org.springframework.cache.Cache;
import org.springframework.cache.support.SimpleCacheManager;

import static org.assertj.core.api.Assertions.assertThat;

class CacheConfigTest {

    private final CacheConfig cacheConfig = new CacheConfig();

    @Test
    void cacheManager_shouldRegisterHistoryAndQuoteCaches() {
        SimpleCacheManager cacheManager = (SimpleCacheManager) cacheConfig.cacheManager();
        cacheManager.afterPropertiesSet();

        assertThat(cacheManager).isNotNull();
        assertThat(cacheManager.getCacheNames())
                .containsExactlyInAnyOrder(
                        CacheConfig.CACHE_STOCK_HISTORY,
                        CacheConfig.CACHE_STOCK_QUOTE
                );

        Cache historyCache = cacheManager.getCache(CacheConfig.CACHE_STOCK_HISTORY);
        Cache quoteCache = cacheManager.getCache(CacheConfig.CACHE_STOCK_QUOTE);

        assertThat(historyCache).isNotNull();
        assertThat(quoteCache).isNotNull();

        historyCache.put("AAPL_1D", "history-value");
        quoteCache.put("AAPL", "quote-value");

        assertThat(historyCache.get("AAPL_1D", String.class)).isEqualTo("history-value");
        assertThat(quoteCache.get("AAPL", String.class)).isEqualTo("quote-value");
    }
}
