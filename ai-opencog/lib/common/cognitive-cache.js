"use strict";
/**
 * Copyright (c) 2024 Cognitive Intelligence Ventures.
 *
 * This program and the accompanying materials are made available under the
 * terms of the Eclipse Public License v. 2.0 which is available at
 * http://www.eclipse.org/legal/epl-2.0.
 *
 * SPDX-License-Identifier: EPL-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveCache = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
/**
 * Cognitive cache implementation for storing reasoning results, learning patterns, and other cognitive data
 */
let CognitiveCache = class CognitiveCache {
    constructor() {
        this.cache = new Map();
        this.defaultTtl = 300000; // 5 minutes default TTL
        this.maxSize = 1000;
        this.cleanupInterval = 60000; // 1 minute cleanup interval
        this.startCleanupTimer();
    }
    /**
     * Get cached result by key
     */
    async getCachedResult(key) {
        const entry = this.cache.get(key);
        if (entry && !this.isExpired(entry)) {
            entry.accessCount++;
            entry.lastAccessed = Date.now();
            return entry.data;
        }
        // Remove expired entry
        if (entry) {
            this.cache.delete(key);
        }
        return null;
    }
    /**
     * Store result in cache with optional TTL
     */
    async setCachedResult(key, data, ttl) {
        const now = Date.now();
        const expiry = now + (ttl || this.defaultTtl);
        // If cache is full, remove least recently used entry
        if (this.cache.size >= this.maxSize) {
            this.evictLeastRecentlyUsed();
        }
        this.cache.set(key, {
            data,
            timestamp: now,
            expiry,
            accessCount: 1,
            lastAccessed: now
        });
    }
    /**
     * Check if cache entry has expired
     */
    isExpired(entry) {
        return Date.now() > entry.expiry;
    }
    /**
     * Remove least recently used entry
     */
    evictLeastRecentlyUsed() {
        let oldestKey;
        let oldestTime = Infinity;
        for (const [key, entry] of this.cache.entries()) {
            if (entry.lastAccessed < oldestTime) {
                oldestKey = key;
                oldestTime = entry.lastAccessed;
            }
        }
        if (oldestKey) {
            this.cache.delete(oldestKey);
        }
    }
    /**
     * Start periodic cleanup of expired entries
     */
    startCleanupTimer() {
        this.cleanupTimer = setInterval(() => {
            this.cleanupExpiredEntries();
        }, this.cleanupInterval);
    }
    /**
     * Clean up expired entries
     */
    cleanupExpiredEntries() {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiry) {
                this.cache.delete(key);
            }
        }
    }
    /**
     * Clear all cached entries
     */
    clear() {
        this.cache.clear();
    }
    /**
     * Get cache statistics
     */
    getStats() {
        const now = Date.now();
        const entries = Array.from(this.cache.entries()).map(([key, entry]) => ({
            key,
            accessCount: entry.accessCount,
            age: now - entry.timestamp
        }));
        const totalAccesses = entries.reduce((sum, entry) => sum + entry.accessCount, 0);
        const hitRate = totalAccesses > 0 ? totalAccesses / (totalAccesses + this.cache.size) : 0;
        return {
            size: this.cache.size,
            maxSize: this.maxSize,
            hitRate,
            entries
        };
    }
    /**
     * Check if key exists in cache and is not expired
     */
    has(key) {
        const entry = this.cache.get(key);
        return entry !== undefined && !this.isExpired(entry);
    }
    /**
     * Remove specific cache entry
     */
    delete(key) {
        return this.cache.delete(key);
    }
    /**
     * Dispose cleanup timer
     */
    dispose() {
        if (this.cleanupTimer) {
            clearInterval(this.cleanupTimer);
            this.cleanupTimer = undefined;
        }
        this.clear();
    }
};
exports.CognitiveCache = CognitiveCache;
exports.CognitiveCache = CognitiveCache = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], CognitiveCache);
//# sourceMappingURL=cognitive-cache.js.map