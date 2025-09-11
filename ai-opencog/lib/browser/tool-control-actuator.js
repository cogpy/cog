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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolControlActuator = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const preference_service_1 = require("@theia/core/lib/browser/preferences/preference-service");
const task_service_1 = require("@theia/task/lib/browser/task-service");
const debug_service_1 = require("@theia/debug/lib/browser/debug-service");
/**
 * Controls development tools including editor configuration, build automation, and debugging assistance
 */
let ToolControlActuator = class ToolControlActuator {
    constructor(preferenceService, taskService, debugService) {
        this.preferenceService = preferenceService;
        this.taskService = taskService;
        this.debugService = debugService;
    }
    async execute(parameters) {
        const { action } = parameters;
        try {
            switch (action) {
                case 'configure-editor':
                    return this.configureEditor(parameters.config);
                case 'run-build':
                    return this.runBuild(parameters.config);
                case 'start-debug':
                    return this.startDebug(parameters.config);
                case 'optimize-settings':
                    return this.optimizeSettings(parameters);
                case 'setup-auto-build':
                    return this.setupAutoBuild(parameters);
                case 'configure-linting':
                    return this.configureLinting(parameters);
                case 'setup-testing':
                    return this.setupTesting(parameters);
                default:
                    return {
                        success: false,
                        message: `Unknown tool control action: ${action}`
                    };
            }
        }
        catch (error) {
            return {
                success: false,
                message: `Tool control operation failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async isAvailable() {
        return true; // Tool control is always available
    }
    async configureEditor(config) {
        try {
            const changes = [];
            for (const [key, value] of Object.entries(config.settings)) {
                const currentValue = this.preferenceService.get(key);
                if (currentValue !== value) {
                    await this.preferenceService.set(key, value, config.scope);
                    changes.push({
                        setting: key,
                        oldValue: currentValue,
                        newValue: value,
                        scope: config.scope
                    });
                }
            }
            return {
                success: true,
                message: `Successfully updated ${changes.length} editor settings`,
                changes,
                metadata: {
                    operation: 'configure-editor',
                    scope: config.scope,
                    settingsChanged: changes.length
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Editor configuration failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async runBuild(config) {
        try {
            // Create a build task configuration
            const taskConfig = {
                type: 'shell',
                label: `Build ${config.target || 'default'}`,
                command: this.getBuildCommand(config),
                group: 'build',
                options: {
                    env: config.environment
                }
            };
            // Execute the build task
            const taskInfo = await this.taskService.run(taskConfig.label, taskConfig);
            if (taskInfo) {
                return {
                    success: true,
                    message: `Build task started successfully`,
                    changes: [{
                            type: 'build-started',
                            taskId: taskInfo.taskId,
                            label: taskConfig.label
                        }],
                    metadata: {
                        operation: 'run-build',
                        taskId: taskInfo.taskId,
                        target: config.target
                    }
                };
            }
            else {
                return {
                    success: false,
                    message: 'Failed to start build task'
                };
            }
        }
        catch (error) {
            return {
                success: false,
                message: `Build execution failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async startDebug(config) {
        try {
            const debugConfig = {
                type: config.type || 'node',
                name: config.name || 'Debug Session',
                request: config.request || 'launch',
                program: config.program,
                ...config.options
            };
            await this.debugService.start(debugConfig);
            return {
                success: true,
                message: 'Debug session started successfully',
                changes: [{
                        type: 'debug-started',
                        configuration: debugConfig.name
                    }],
                metadata: {
                    operation: 'start-debug',
                    debugType: debugConfig.type,
                    debugName: debugConfig.name
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Debug start failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async optimizeSettings(parameters) {
        const { context, performanceData } = parameters;
        const optimizations = [];
        try {
            // Optimize based on performance data
            if (performanceData) {
                if (performanceData.memoryUsage > 512) { // High memory usage
                    await this.preferenceService.set('editor.wordWrap', 'off');
                    await this.preferenceService.set('editor.minimap.enabled', false);
                    optimizations.push({ setting: 'memory-optimization', applied: true });
                }
                if (performanceData.responseTime > 1000) { // Slow response
                    await this.preferenceService.set('files.watcherExclude', {
                        '**/.git/objects/**': true,
                        '**/.git/subtree-cache/**': true,
                        '**/node_modules/**': true,
                        '**/dist/**': true,
                        '**/build/**': true
                    });
                    optimizations.push({ setting: 'watcher-optimization', applied: true });
                }
            }
            // Context-based optimizations
            if ((context === null || context === void 0 ? void 0 : context.projectType) === 'large-typescript') {
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', 'off');
                await this.preferenceService.set('typescript.suggest.autoImports', false);
                optimizations.push({ setting: 'typescript-optimization', applied: true });
            }
            return {
                success: true,
                message: `Applied ${optimizations.length} optimizations`,
                changes: optimizations,
                metadata: {
                    operation: 'optimize-settings',
                    optimizationsApplied: optimizations.length,
                    context
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Settings optimization failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async setupAutoBuild(parameters) {
        const { watchPatterns, buildCommand, debounceMs = 1000 } = parameters;
        try {
            // Create a file watcher task for auto-build
            const taskConfig = {
                type: 'shell',
                label: 'Auto Build Watcher',
                command: buildCommand || 'npm run build',
                group: 'build',
                isBackground: true,
                problemMatcher: '$tsc-watch',
                options: {
                    shell: true
                }
            };
            // In a real implementation, you'd set up file watchers
            // For now, we'll create the task configuration
            return {
                success: true,
                message: 'Auto-build configuration created',
                changes: [{
                        type: 'auto-build-setup',
                        taskLabel: taskConfig.label,
                        watchPatterns,
                        debounceMs
                    }],
                metadata: {
                    operation: 'setup-auto-build',
                    taskLabel: taskConfig.label,
                    patterns: (watchPatterns === null || watchPatterns === void 0 ? void 0 : watchPatterns.length) || 0
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Auto-build setup failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async configureLinting(parameters) {
        const { rules, severity, autoFix = false } = parameters;
        try {
            const lintingChanges = [];
            // Configure ESLint settings
            if (rules === null || rules === void 0 ? void 0 : rules.eslint) {
                await this.preferenceService.set('eslint.rules', rules.eslint);
                lintingChanges.push({ tool: 'eslint', rules: Object.keys(rules.eslint).length });
            }
            // Configure TSLint settings (if applicable)
            if (rules === null || rules === void 0 ? void 0 : rules.tslint) {
                await this.preferenceService.set('tslint.rules', rules.tslint);
                lintingChanges.push({ tool: 'tslint', rules: Object.keys(rules.tslint).length });
            }
            // Configure auto-fix settings
            if (autoFix) {
                await this.preferenceService.set('editor.codeActionsOnSave', {
                    'source.fixAll.eslint': true,
                    'source.fixAll.tslint': true
                });
                lintingChanges.push({ setting: 'auto-fix', enabled: true });
            }
            return {
                success: true,
                message: `Linting configured for ${lintingChanges.length} tools`,
                changes: lintingChanges,
                metadata: {
                    operation: 'configure-linting',
                    toolsConfigured: lintingChanges.length,
                    autoFix
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Linting configuration failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async setupTesting(parameters) {
        const { framework, testCommand, watchMode = false } = parameters;
        try {
            const testingChanges = [];
            // Create test task configurations
            const testTask = {
                type: 'shell',
                label: `Run Tests (${framework})`,
                command: testCommand || 'npm test',
                group: 'test'
            };
            if (watchMode) {
                const watchTask = {
                    type: 'shell',
                    label: `Test Watch (${framework})`,
                    command: (testCommand || 'npm test') + ' -- --watch',
                    group: 'test',
                    isBackground: true
                };
                testingChanges.push({ type: 'test-watch-task', label: watchTask.label });
            }
            testingChanges.push({ type: 'test-task', label: testTask.label });
            // Configure test-related settings
            await this.preferenceService.set('testing.autoRun', watchMode);
            testingChanges.push({ setting: 'auto-run', enabled: watchMode });
            return {
                success: true,
                message: `Testing setup completed for ${framework}`,
                changes: testingChanges,
                metadata: {
                    operation: 'setup-testing',
                    framework,
                    watchMode,
                    tasksCreated: testingChanges.filter(c => { var _a; return (_a = c.type) === null || _a === void 0 ? void 0 : _a.includes('task'); }).length
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Testing setup failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    getBuildCommand(config) {
        if (config.target) {
            switch (config.target) {
                case 'typescript':
                    return 'tsc';
                case 'webpack':
                    return 'webpack';
                case 'rollup':
                    return 'rollup -c';
                case 'vite':
                    return 'vite build';
                case 'maven':
                    return 'mvn compile';
                case 'gradle':
                    return './gradlew build';
                case 'npm':
                    return 'npm run build';
                default:
                    return config.target;
            }
        }
        // Default build commands by project type detection
        return 'npm run build';
    }
    /**
     * Get current tool configurations
     */
    async getCurrentConfiguration() {
        const editorSettings = {
            'editor.fontSize': this.preferenceService.get('editor.fontSize'),
            'editor.tabSize': this.preferenceService.get('editor.tabSize'),
            'editor.wordWrap': this.preferenceService.get('editor.wordWrap'),
            'editor.minimap.enabled': this.preferenceService.get('editor.minimap.enabled'),
            'files.autoSave': this.preferenceService.get('files.autoSave')
        };
        const tasks = await this.taskService.getTasks();
        return {
            editorSettings,
            availableTasks: tasks.map(t => ({
                label: t.config.label,
                type: t.config.type,
                group: t.config.group
            })),
            debugConfigurations: [] // Would need to access debug configurations
        };
    }
    /**
     * Apply performance optimizations based on usage patterns
     */
    async applyPerformanceOptimizations(usageData) {
        const optimizations = [];
        try {
            // Memory optimizations
            if (usageData.highMemoryUsage) {
                await this.preferenceService.set('editor.suggest.maxVisibleSuggestions', 5);
                await this.preferenceService.set('editor.hover.delay', 1000);
                optimizations.push('reduced-suggestions', 'delayed-hover');
            }
            // Performance optimizations for large projects
            if (usageData.largeProject) {
                await this.preferenceService.set('files.exclude', {
                    '**/node_modules': true,
                    '**/dist': true,
                    '**/build': true,
                    '**/.git': true
                });
                optimizations.push('file-exclusions');
            }
            // Language-specific optimizations
            if (usageData.primaryLanguage === 'typescript') {
                await this.preferenceService.set('typescript.preferences.includePackageJsonAutoImports', 'off');
                optimizations.push('typescript-auto-import-optimization');
            }
            return {
                success: true,
                message: `Applied ${optimizations.length} performance optimizations`,
                changes: optimizations.map(opt => ({ optimization: opt, applied: true })),
                metadata: {
                    operation: 'performance-optimization',
                    optimizationsCount: optimizations.length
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
};
exports.ToolControlActuator = ToolControlActuator;
exports.ToolControlActuator = ToolControlActuator = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(preference_service_1.PreferenceService)),
    tslib_1.__param(1, (0, inversify_1.inject)(task_service_1.TaskService)),
    tslib_1.__param(2, (0, inversify_1.inject)(debug_service_1.DebugService)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof preference_service_1.PreferenceService !== "undefined" && preference_service_1.PreferenceService) === "function" ? _a : Object, typeof (_b = typeof task_service_1.TaskService !== "undefined" && task_service_1.TaskService) === "function" ? _b : Object, typeof (_c = typeof debug_service_1.DebugService !== "undefined" && debug_service_1.DebugService) === "function" ? _c : Object])
], ToolControlActuator);
//# sourceMappingURL=tool-control-actuator.js.map