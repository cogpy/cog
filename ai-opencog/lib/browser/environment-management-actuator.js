"use strict";
// *****************************************************************************
// Copyright (C) 2024 Eclipse Foundation and others.
//
// This program and the accompanying materials are made available under the
// terms of the Eclipse Public License v. 2.0 which is available at
// http://www.eclipse.org/legal/epl-2.0.
//
// This Source Code may also be made available under the following Secondary
// Licenses when the conditions for such availability set forth in the Eclipse
// Public License v. 2.0 are satisfied: GNU General Public License, version 2
// with the GNU Classpath Exception which is available at
// https://www.gnu.org/software/classpath/license.html.
//
// SPDX-License-Identifier: EPL-2.0 OR GPL-2.0-only WITH Classpath-exception-2.0
// *****************************************************************************
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnvironmentManagementActuator = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const preference_service_1 = require("@theia/core/lib/browser/preferences/preference-service");
/**
 * Manages development environment including resource allocation, service configuration, and performance tuning
 */
let EnvironmentManagementActuator = class EnvironmentManagementActuator {
    constructor(preferenceService) {
        this.preferenceService = preferenceService;
        this.defaultResourceLimits = {
            memory: 1024, // MB
            cpu: 80, // % usage
            disk: 10240, // MB
            network: 1000 // KB/s
        };
    }
    async execute(parameters) {
        const { action } = parameters;
        try {
            switch (action) {
                case 'allocate-resources':
                    return this.allocateResources(parameters.allocation);
                case 'configure-service':
                    return this.configureService(parameters.config);
                case 'optimize-performance':
                    return this.optimizePerformance(parameters);
                case 'manage-cache':
                    return this.manageCache(parameters);
                case 'adjust-concurrency':
                    return this.adjustConcurrency(parameters);
                case 'monitor-resources':
                    return this.setupResourceMonitoring(parameters);
                case 'cleanup-environment':
                    return this.cleanupEnvironment(parameters);
                default:
                    return {
                        success: false,
                        message: `Unknown environment management action: ${action}`
                    };
            }
        }
        catch (error) {
            return {
                success: false,
                message: `Environment management operation failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async isAvailable() {
        return true; // Environment management is always available
    }
    async allocateResources(allocation) {
        try {
            const changes = [];
            // Memory allocation
            if (allocation.memory !== undefined) {
                const memoryLimitMB = Math.min(allocation.memory, this.defaultResourceLimits.memory * 4);
                // Configure memory-related settings
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', memoryLimitMB < 512 ? 'off' : 'auto');
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', memoryLimitMB < 512 ? 5 : 12);
                changes.push({
                    resource: 'memory',
                    allocated: memoryLimitMB,
                    optimizations: memoryLimitMB < 512 ? ['reduced-suggestions', 'disabled-auto-imports'] : []
                });
            }
            // CPU allocation
            if (allocation.cpu !== undefined) {
                const cpuLimit = Math.min(allocation.cpu, 100);
                // Configure CPU-intensive features based on allocation
                await this.preferenceService.set('files.watcherExclude', cpuLimit < 50 ? {
                    '**/.git/**': true,
                    '**/node_modules/**': true,
                    '**/dist/**': true,
                    '**/build/**': true,
                    '**/*.log': true
                } : {
                    '**/.git/objects/**': true,
                    '**/node_modules/**': true
                });
                changes.push({
                    resource: 'cpu',
                    allocated: cpuLimit,
                    optimizations: cpuLimit < 50 ? ['aggressive-file-exclusions'] : ['basic-exclusions']
                });
            }
            // Disk allocation
            if (allocation.disk !== undefined) {
                const diskLimitMB = allocation.disk;
                // Configure disk-related settings
                await this.preferenceService.set('editor.formatOnSave', diskLimitMB > 1024);
                await this.preferenceService.set('files.autoSave', diskLimitMB > 2048 ? 'afterDelay' : 'off');
                changes.push({
                    resource: 'disk',
                    allocated: diskLimitMB,
                    optimizations: diskLimitMB < 1024 ? ['disabled-format-on-save', 'disabled-auto-save'] : []
                });
            }
            // Priority-based resource management
            if (allocation.priority) {
                await this.applyPrioritySettings(allocation.priority);
                changes.push({
                    resource: 'priority',
                    level: allocation.priority,
                    applied: true
                });
            }
            return {
                success: true,
                message: `Successfully allocated resources for ${changes.length} resource types`,
                changes,
                metadata: {
                    operation: 'allocate-resources',
                    resourcesAllocated: changes.length,
                    priority: allocation.priority
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Resource allocation failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async configureService(config) {
        try {
            const changes = [];
            const { service, enabled, parameters, restart } = config;
            // Configure specific services
            switch (service) {
                case 'typescript-language-server':
                    await this.configureTypeScriptService(enabled, parameters);
                    changes.push({ service, action: enabled ? 'enabled' : 'disabled', parameters });
                    break;
                case 'eslint':
                    await this.configureESLintService(enabled, parameters);
                    changes.push({ service, action: enabled ? 'enabled' : 'disabled', parameters });
                    break;
                case 'file-watcher':
                    await this.configureFileWatcherService(enabled, parameters);
                    changes.push({ service, action: enabled ? 'enabled' : 'disabled', parameters });
                    break;
                case 'auto-completion':
                    await this.configureAutoCompletionService(enabled, parameters);
                    changes.push({ service, action: enabled ? 'enabled' : 'disabled', parameters });
                    break;
                case 'git-integration':
                    await this.configureGitService(enabled, parameters);
                    changes.push({ service, action: enabled ? 'enabled' : 'disabled', parameters });
                    break;
                default:
                    return {
                        success: false,
                        message: `Unknown service: ${service}`
                    };
            }
            return {
                success: true,
                message: `Successfully configured service: ${service}`,
                changes,
                metadata: {
                    operation: 'configure-service',
                    service,
                    enabled,
                    restart
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Service configuration failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async optimizePerformance(parameters) {
        var _a;
        const { targetMetrics, currentMetrics } = parameters;
        const optimizations = [];
        try {
            // Memory optimization
            if (currentMetrics.memoryUsage > targetMetrics.memoryUsage) {
                await this.preferenceService.set('editor.minimap.enabled', false);
                await this.preferenceService.set('editor.suggest.snippetsPreventQuickSuggestions', true);
                await this.preferenceService.set('editor.parameterHints.enabled', false);
                optimizations.push('memory-reduction');
            }
            // Response time optimization
            if (currentMetrics.responseTime > targetMetrics.responseTime) {
                await this.preferenceService.set('editor.hover.delay', 1000);
                await this.preferenceService.set('editor.quickSuggestionsDelay', 500);
                optimizations.push('response-time-optimization');
            }
            // Build time optimization
            if (currentMetrics.buildTime > targetMetrics.buildTime) {
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', 'off');
                await this.preferenceService.set('typescript.suggest.autoImports', false);
                optimizations.push('build-optimization');
            }
            // Resource utilization optimization
            if (((_a = currentMetrics.resourceUtilization) === null || _a === void 0 ? void 0 : _a.cpu) > 80) {
                await this.preferenceService.set('files.watcherExclude', {
                    '**/.git/**': true,
                    '**/node_modules/**': true,
                    '**/dist/**': true,
                    '**/build/**': true,
                    '**/*.log': true,
                    '**/coverage/**': true
                });
                optimizations.push('cpu-optimization');
            }
            return {
                success: true,
                message: `Applied ${optimizations.length} performance optimizations`,
                changes: optimizations.map(opt => ({ optimization: opt, applied: true })),
                metadata: {
                    operation: 'optimize-performance',
                    optimizationsCount: optimizations.length,
                    targetMetrics,
                    currentMetrics
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Performance optimization failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async manageCache(parameters) {
        const { action, cacheType, sizeLimit } = parameters;
        const changes = [];
        try {
            switch (action) {
                case 'clear':
                    // Clear various caches - in browser environment, we can only suggest clearing
                    changes.push({ action: 'cache-clear-requested', type: cacheType || 'all' });
                    break;
                case 'optimize':
                    // Optimize cache settings
                    if (sizeLimit) {
                        await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', sizeLimit < 100 ? 5 : 12);
                        changes.push({ action: 'cache-size-optimized', sizeLimit });
                    }
                    break;
                case 'configure':
                    // Configure cache behavior
                    await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', parameters.enableAutoImportCache ? 'auto' : 'off');
                    changes.push({ action: 'cache-configured', settings: parameters });
                    break;
            }
            return {
                success: true,
                message: `Cache management completed: ${action}`,
                changes,
                metadata: {
                    operation: 'manage-cache',
                    action,
                    cacheType,
                    changesApplied: changes.length
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Cache management failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async adjustConcurrency(parameters) {
        const { maxConcurrentTasks, backgroundProcessLimit, ioThreads } = parameters;
        const changes = [];
        try {
            // Adjust TypeScript service concurrency
            if (maxConcurrentTasks !== undefined) {
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', maxConcurrentTasks < 2 ? 'off' : 'auto');
                changes.push({ setting: 'typescript-concurrency', value: maxConcurrentTasks });
            }
            // Adjust file watching concurrency
            if (backgroundProcessLimit !== undefined) {
                const exclusions = backgroundProcessLimit < 2 ? {
                    '**/.git/**': true,
                    '**/node_modules/**': true,
                    '**/dist/**': true,
                    '**/build/**': true,
                    '**/*.log': true
                } : {
                    '**/.git/objects/**': true,
                    '**/node_modules/**': true
                };
                await this.preferenceService.set('files.watcherExclude', exclusions);
                changes.push({ setting: 'file-watcher-concurrency', value: backgroundProcessLimit });
            }
            return {
                success: true,
                message: `Concurrency settings adjusted for ${changes.length} services`,
                changes,
                metadata: {
                    operation: 'adjust-concurrency',
                    maxConcurrentTasks,
                    backgroundProcessLimit,
                    ioThreads
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Concurrency adjustment failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async setupResourceMonitoring(parameters) {
        const { interval, thresholds, alerting } = parameters;
        // In a real implementation, this would set up actual monitoring
        // For now, we'll configure monitoring-related preferences
        try {
            const changes = [];
            if (thresholds === null || thresholds === void 0 ? void 0 : thresholds.memory) {
                // Set memory-aware configurations
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', thresholds.memory > 512 ? 12 : 5);
                changes.push({ type: 'memory-threshold-monitoring', threshold: thresholds.memory });
            }
            if (alerting) {
                // Configure alerting preferences
                await this.preferenceService.set('problems.showCurrentInStatus', true);
                changes.push({ type: 'alerting-enabled', enabled: alerting });
            }
            return {
                success: true,
                message: 'Resource monitoring configured',
                changes,
                metadata: {
                    operation: 'setup-resource-monitoring',
                    interval,
                    thresholds,
                    alerting
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Resource monitoring setup failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async cleanupEnvironment(parameters) {
        const { cleanTempFiles, clearCaches, resetSettings } = parameters;
        const changes = [];
        try {
            if (resetSettings) {
                // Reset performance-related settings to defaults
                await this.preferenceService.set('editor.minimap.enabled', true);
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', 12);
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', 'auto');
                changes.push({ action: 'settings-reset', count: 3 });
            }
            if (clearCaches) {
                // Request cache clearing (browser limitation)
                changes.push({ action: 'cache-clear-requested', type: 'all' });
            }
            return {
                success: true,
                message: `Environment cleanup completed with ${changes.length} actions`,
                changes,
                metadata: {
                    operation: 'cleanup-environment',
                    cleanTempFiles,
                    clearCaches,
                    resetSettings
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Environment cleanup failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    // Helper methods for specific service configurations
    async applyPrioritySettings(priority) {
        switch (priority) {
            case 'critical':
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', 5);
                await this.preferenceService.set('editor.minimap.enabled', false);
                await this.preferenceService.set('editor.hover.delay', 1000);
                break;
            case 'high':
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', 8);
                await this.preferenceService.set('editor.hover.delay', 500);
                break;
            case 'low':
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', 15);
                await this.preferenceService.set('editor.minimap.enabled', true);
                break;
            // 'normal' uses default settings
        }
    }
    async configureTypeScriptService(enabled, parameters) {
        await this.preferenceService.set('typescript.validate.enable', enabled);
        if ((parameters === null || parameters === void 0 ? void 0 : parameters.strict) !== undefined) {
            await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', parameters.strict ? 'on' : 'auto');
        }
    }
    async configureESLintService(enabled, parameters) {
        await this.preferenceService.set('eslint.enable', enabled);
        if (parameters === null || parameters === void 0 ? void 0 : parameters.autoFix) {
            await this.preferenceService.set('editor.codeActionsOnSave', {
                'source.fixAll.eslint': enabled && parameters.autoFix
            });
        }
    }
    async configureFileWatcherService(enabled, parameters) {
        if (!enabled) {
            await this.preferenceService.set('files.watcherExclude', {
                '**/*': true // Disable all file watching
            });
        }
        else {
            await this.preferenceService.set('files.watcherExclude', {
                '**/.git/objects/**': true,
                '**/node_modules/**': true,
                ...((parameters === null || parameters === void 0 ? void 0 : parameters.excludePatterns) || {})
            });
        }
    }
    async configureAutoCompletionService(enabled, parameters) {
        await this.preferenceService.set('editor.quickSuggestions', enabled);
        if (parameters === null || parameters === void 0 ? void 0 : parameters.maxSuggestions) {
            await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', parameters.maxSuggestions);
        }
    }
    async configureGitService(enabled, parameters) {
        await this.preferenceService.set('git.enabled', enabled);
        if ((parameters === null || parameters === void 0 ? void 0 : parameters.autoFetch) !== undefined) {
            await this.preferenceService.set('git.autofetch', enabled && parameters.autoFetch);
        }
    }
};
exports.EnvironmentManagementActuator = EnvironmentManagementActuator;
exports.EnvironmentManagementActuator = EnvironmentManagementActuator = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(preference_service_1.PreferenceService)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof preference_service_1.PreferenceService !== "undefined" && preference_service_1.PreferenceService) === "function" ? _a : Object])
], EnvironmentManagementActuator);
//# sourceMappingURL=environment-management-actuator.js.map