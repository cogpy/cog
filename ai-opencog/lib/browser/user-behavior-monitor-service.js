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
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserBehaviorMonitorService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const core_1 = require("@theia/core");
const browser_1 = require("@theia/editor/lib/browser");
const browser_2 = require("@theia/workspace/lib/browser");
const browser_3 = require("@theia/filesystem/lib/browser");
const command_1 = require("@theia/core/lib/common/command");
const keybinding_1 = require("@theia/core/lib/browser/keybinding");
const user_behavior_learning_agent_1 = require("./user-behavior-learning-agent");
const enhanced_learning_agent_1 = require("./enhanced-learning-agent");
exports.UserBehaviorMonitorService = Symbol('UserBehaviorMonitorService');
/**
 * Service that monitors user interactions across the IDE and feeds data to learning agents
 * Part of Phase 3: AI Agent Enhancement for comprehensive user behavior learning
 */
let UserBehaviorMonitorService = class UserBehaviorMonitorService {
    constructor(editorManager, workspaceService, fileService, commandRegistry, keybindingRegistry, behaviorAgent, learningAgent) {
        this.editorManager = editorManager;
        this.workspaceService = workspaceService;
        this.fileService = fileService;
        this.commandRegistry = commandRegistry;
        this.keybindingRegistry = keybindingRegistry;
        this.behaviorAgent = behaviorAgent;
        this.learningAgent = learningAgent;
        this.onBehaviorDetectedEmitter = new core_1.Emitter();
        this.onBehaviorDetected = this.onBehaviorDetectedEmitter.event;
        this.disposables = new core_1.DisposableCollection();
        this.userId = 'default-user'; // In real implementation, get from auth service
        this.commandStartTimes = new Map();
        this.lastEditorActivity = Date.now();
        this.sessionId = this.generateSessionId();
    }
    init() {
        this.setupEditorMonitoring();
        this.setupCommandMonitoring();
        this.setupFileSystemMonitoring();
        this.setupWorkspaceMonitoring();
        this.setupBehaviorLearningIntegration();
    }
    dispose() {
        this.disposables.dispose();
        this.onBehaviorDetectedEmitter.dispose();
    }
    /**
     * Set the current user ID (would typically come from authentication service)
     */
    setUserId(userId) {
        this.userId = userId;
    }
    /**
     * Start a new monitoring session
     */
    startNewSession() {
        this.sessionId = this.generateSessionId();
        this.emitBehaviorEvent('session-start', 'session', {});
    }
    /**
     * Get current session statistics
     */
    getSessionStats() {
        return {
            sessionId: this.sessionId,
            userId: this.userId,
            startTime: parseInt(this.sessionId.split('-')[1]),
            totalInteractions: this.commandStartTimes.size
        };
    }
    setupEditorMonitoring() {
        // Monitor editor changes
        this.disposables.push(this.editorManager.onCurrentEditorChanged(editor => {
            if (editor) {
                this.emitBehaviorEvent('editor-switch', 'editor', {
                    fileName: editor.uri.path.base,
                    fileType: editor.uri.path.ext,
                    language: editor.document.languageId
                });
            }
        }));
        // Monitor active editor
        this.disposables.push(this.editorManager.onActiveEditorChanged(editor => {
            if (editor) {
                this.emitBehaviorEvent('editor-focus', 'editor', {
                    fileName: editor.uri.path.base,
                    previousActivity: Date.now() - this.lastEditorActivity
                });
                this.lastEditorActivity = Date.now();
            }
        }));
        // Monitor text changes (throttled)
        let textChangeTimeout;
        this.disposables.push(this.editorManager.onCurrentEditorChanged(editor => {
            if (editor && editor.document) {
                const document = editor.document;
                this.disposables.push(document.onDidChangeContent(e => {
                    clearTimeout(textChangeTimeout);
                    textChangeTimeout = setTimeout(() => {
                        this.emitBehaviorEvent('text-edit', 'editor', {
                            fileName: editor.uri.path.base,
                            changeCount: e.contentChanges.length,
                            linesChanged: this.countLinesChanged(e.contentChanges)
                        });
                    }, 1000); // Throttle to avoid too many events
                }));
            }
        }));
    }
    setupCommandMonitoring() {
        // Intercept command execution
        const originalExecute = this.commandRegistry.executeCommand.bind(this.commandRegistry);
        this.commandRegistry.executeCommand = async (command, ...args) => {
            const startTime = Date.now();
            this.commandStartTimes.set(command, startTime);
            try {
                const result = await originalExecute(command, ...args);
                const duration = Date.now() - startTime;
                this.emitBehaviorEvent('command-execute', 'command', {
                    command,
                    args: args.length,
                    success: true
                }, duration, true);
                return result;
            }
            catch (error) {
                const duration = Date.now() - startTime;
                this.emitBehaviorEvent('command-execute', 'command', {
                    command,
                    args: args.length,
                    error: error instanceof Error ? error.message : 'Unknown error',
                    success: false
                }, duration, false);
                throw error;
            }
            finally {
                this.commandStartTimes.delete(command);
            }
        };
    }
    setupFileSystemMonitoring() {
        // Monitor file operations (if available through FileService events)
        // This would need to be implemented based on the actual FileService API
        // For now, we'll monitor workspace file changes
        if (this.workspaceService.workspace) {
            this.disposables.push(this.fileService.onDidFilesChange(event => {
                for (const change of event.changes) {
                    this.emitBehaviorEvent('file-change', 'file', {
                        uri: change.resource.toString(),
                        type: change.type,
                        fileName: change.resource.path.base,
                        fileType: change.resource.path.ext
                    });
                }
            }));
        }
    }
    setupWorkspaceMonitoring() {
        // Monitor workspace changes
        this.disposables.push(this.workspaceService.onWorkspaceChanged(workspace => {
            if (workspace) {
                this.emitBehaviorEvent('workspace-change', 'workspace', {
                    workspacePath: workspace.resource.path.toString(),
                    isMultiRoot: workspace.isDirectory
                });
            }
        }));
        // Monitor workspace location changes
        this.disposables.push(this.workspaceService.onWorkspaceLocationChanged(locations => {
            this.emitBehaviorEvent('workspace-location-change', 'workspace', {
                locationCount: locations.length,
                locations: locations.map(l => l.toString())
            });
        }));
    }
    setupBehaviorLearningIntegration() {
        // Forward all behavior events to learning agents
        this.disposables.push(this.onBehaviorDetected(event => {
            // Send to user behavior learning agent
            this.behaviorAgent.trackUserBehavior(event.userId, event.action, event.context, event.duration, event.success).catch(error => {
                console.error('Error tracking user behavior:', error);
            });
            // Send developer behavior to learning agent
            this.learningAgent.learnDeveloperBehavior(event.userId, event.action, {
                ...event.context,
                sessionId: event.sessionId,
                timestamp: event.timestamp
            }).catch(error => {
                console.error('Error learning developer behavior:', error);
            });
            // Special handling for code quality events
            if (event.type === 'editor' && event.action === 'text-edit') {
                this.handleCodeQualityEvent(event);
            }
            // Special handling for workflow events
            if (this.isWorkflowRelevantEvent(event)) {
                this.handleWorkflowEvent(event);
            }
        }));
    }
    emitBehaviorEvent(action, type, context, duration, success) {
        const event = {
            type,
            action,
            timestamp: Date.now(),
            context,
            userId: this.userId,
            sessionId: this.sessionId,
            duration,
            success
        };
        this.onBehaviorDetectedEmitter.fire(event);
    }
    countLinesChanged(changes) {
        // Simplified line count calculation
        return changes.reduce((total, change) => {
            if (change.text) {
                return total + (change.text.split('\n').length - 1);
            }
            return total;
        }, 0);
    }
    async handleCodeQualityEvent(event) {
        try {
            // Extract code quality metrics from the edit event
            const qualityData = {
                fileName: event.context.fileName,
                changeCount: event.context.changeCount,
                linesChanged: event.context.linesChanged,
                timestamp: event.timestamp,
                // In a real implementation, you might analyze the actual code changes
                improvementDetected: event.context.linesChanged < 10, // Simple heuristic
                refactoringType: event.context.linesChanged > 20 ? 'large-refactor' : 'small-change',
                patternUsed: 'edit-pattern'
            };
            await this.learningAgent.learnCodeQualityPatterns(event.userId, qualityData);
        }
        catch (error) {
            console.error('Error handling code quality event:', error);
        }
    }
    isWorkflowRelevantEvent(event) {
        // Define which events are relevant for workflow learning
        const workflowActions = [
            'command-execute',
            'file-change',
            'editor-switch',
            'workspace-change'
        ];
        return workflowActions.includes(event.action);
    }
    async handleWorkflowEvent(event) {
        try {
            // Aggregate workflow data for learning
            const workflowData = {
                action: event.action,
                context: event.context,
                timestamp: event.timestamp,
                sessionId: event.sessionId,
                // Add command frequency tracking
                commands: this.getCommandFrequency(),
                // Add file access patterns
                fileAccess: this.getRecentFileAccess()
            };
            await this.learningAgent.learnWorkflowOptimization(event.userId, workflowData);
        }
        catch (error) {
            console.error('Error handling workflow event:', error);
        }
    }
    getCommandFrequency() {
        // In a real implementation, this would track command usage over time
        // For now, return a simple mock
        return {
            'file.save': 25,
            'editor.action.formatDocument': 12,
            'workbench.action.quickOpen': 8
        };
    }
    getRecentFileAccess() {
        // In a real implementation, this would track recent file access
        // For now, return a simple mock
        return [
            { fileName: 'main.ts', timestamp: Date.now() - 60000 },
            { fileName: 'utils.ts', timestamp: Date.now() - 120000 },
            { fileName: 'types.ts', timestamp: Date.now() - 180000 }
        ];
    }
    generateSessionId() {
        return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], UserBehaviorMonitorService.prototype, "init", null);
UserBehaviorMonitorService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(browser_1.EditorManager)),
    tslib_1.__param(1, (0, inversify_1.inject)(browser_2.WorkspaceService)),
    tslib_1.__param(2, (0, inversify_1.inject)(browser_3.FileService)),
    tslib_1.__param(3, (0, inversify_1.inject)(command_1.CommandRegistry)),
    tslib_1.__param(4, (0, inversify_1.inject)(keybinding_1.KeybindingRegistry)),
    tslib_1.__param(5, (0, inversify_1.inject)(user_behavior_learning_agent_1.UserBehaviorLearningAgent)),
    tslib_1.__param(6, (0, inversify_1.inject)(enhanced_learning_agent_1.LearningAgent)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof browser_1.EditorManager !== "undefined" && browser_1.EditorManager) === "function" ? _a : Object, typeof (_b = typeof browser_2.WorkspaceService !== "undefined" && browser_2.WorkspaceService) === "function" ? _b : Object, typeof (_c = typeof browser_3.FileService !== "undefined" && browser_3.FileService) === "function" ? _c : Object, typeof (_d = typeof command_1.CommandRegistry !== "undefined" && command_1.CommandRegistry) === "function" ? _d : Object, typeof (_e = typeof keybinding_1.KeybindingRegistry !== "undefined" && keybinding_1.KeybindingRegistry) === "function" ? _e : Object, user_behavior_learning_agent_1.UserBehaviorLearningAgent,
        enhanced_learning_agent_1.LearningAgent])
], UserBehaviorMonitorService);
//# sourceMappingURL=user-behavior-monitor-service.js.map