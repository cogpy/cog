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
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserBehaviorLearningAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/workspace/lib/browser");
const browser_2 = require("@theia/editor/lib/browser");
const browser_3 = require("@theia/filesystem/lib/browser");
const browser_4 = require("@theia/variable-resolver/lib/browser");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Enhanced User Behavior Learning Agent for comprehensive behavioral analysis
 * Part of Phase 3: AI Agent Enhancement in the SKZ Integration workflow
 */
let UserBehaviorLearningAgent = class UserBehaviorLearningAgent {
    constructor(openCogService, workspaceService, editorManager, fileService, variableService) {
        this.openCogService = openCogService;
        this.workspaceService = workspaceService;
        this.editorManager = editorManager;
        this.fileService = fileService;
        this.variableService = variableService;
        this.id = 'user-behavior-learning';
        this.name = 'User Behavior Learning';
        this.description = 'Learns from user interactions to improve IDE experience and provide personalized assistance';
        this.variables = [
            'userBehaviorContext',
            'currentSession',
            'behaviorPatterns',
            'learningProgress'
        ];
        this.functions = [
            'analyze-user-behavior',
            'predict-next-action',
            'get-behavior-insights',
            'adapt-interface'
        ];
        this.prompts = [
            {
                id: 'behavior-analysis-prompt',
                content: `Analyze user behavior patterns based on the following data:
            
Current Session: {{currentSession}}
Behavior Context: {{userBehaviorContext}}
Recent Patterns: {{behaviorPatterns}}

Based on this information, provide insights on:
1. User's current workflow efficiency
2. Potential areas for improvement  
3. Personalized recommendations
4. Predicted next actions

Focus on actionable insights that can improve the development experience.`
            },
            {
                id: 'personalization-prompt',
                content: `Based on user behavior analysis and learning progress: {{learningProgress}}

Suggest personalized IDE configurations and workflows that would benefit this user:
- Interface customizations
- Shortcut recommendations  
- Workflow optimizations
- Learning resources

Provide specific, actionable recommendations tailored to this user's behavior patterns.`
            }
        ];
        this.userSessions = new Map();
        this.behaviorAnalytics = new Map();
        this.sessionStartTime = Date.now();
        // Agent interface requirements
        this.languageModelRequirements = [
            {
                purpose: 'behavior-analysis',
                identifier: 'behavior-model',
            }
        ];
    }
    init() {
        this.startBehaviorTracking();
        this.activeSessionId = this.generateSessionId();
    }
    /**
     * Track user behavior from various IDE interactions
     */
    async trackUserBehavior(userId, action, context, duration, success) {
        const behavior = {
            userId,
            sessionId: this.activeSessionId || this.generateSessionId(),
            timestamp: Date.now(),
            action,
            context,
            duration,
            success
        };
        // Store locally for analysis
        const userBehaviors = this.userSessions.get(userId) || [];
        userBehaviors.push(behavior);
        this.userSessions.set(userId, userBehaviors);
        // Learn from the behavior using OpenCog
        await this.learnFromBehavior(behavior);
        // Update analytics
        await this.updateBehaviorAnalytics(userId, behavior);
        // Predict next action based on patterns
        await this.predictNextUserAction(userId, context);
    }
    /**
     * Learn user preferences from repeated behaviors
     */
    async learnUserPreferences(userId) {
        const userBehaviors = this.userSessions.get(userId) || [];
        const preferences = {};
        // Analyze file access patterns
        const fileAccesses = userBehaviors.filter(b => b.action.includes('file'));
        const fileTypes = this.extractFileTypes(fileAccesses);
        preferences.preferredFileTypes = fileTypes;
        // Analyze command usage patterns
        const commandUsages = userBehaviors.filter(b => b.action.includes('command'));
        const frequentCommands = this.getFrequentCommands(commandUsages);
        preferences.frequentCommands = frequentCommands;
        // Analyze timing patterns
        const timingPatterns = this.analyzeTimingPatterns(userBehaviors);
        preferences.workingHours = timingPatterns.activeHours;
        preferences.sessionLength = timingPatterns.averageSessionLength;
        // Analyze error patterns for learning opportunities
        const errorBehaviors = userBehaviors.filter(b => b.success === false);
        preferences.commonErrors = this.analyzeErrorPatterns(errorBehaviors);
        // Store preferences in OpenCog for reasoning
        await this.openCogService.personalize(userId, preferences);
        return preferences;
    }
    /**
     * Get behavior-based recommendations for the user
     */
    async getBehaviorRecommendations(userId) {
        const preferences = await this.learnUserPreferences(userId);
        const analytics = this.behaviorAnalytics.get(userId);
        const behaviorPatterns = await this.openCogService.getUserBehaviorPatterns(userId);
        const recommendations = [];
        // Efficiency recommendations
        if (analytics && analytics.productivityScore < 0.6) {
            recommendations.push({
                type: 'productivity',
                recommendation: 'Consider using keyboard shortcuts for frequently used commands',
                confidence: 0.8
            });
        }
        // Learning recommendations  
        if (analytics && analytics.errorRate > 0.2) {
            recommendations.push({
                type: 'learning',
                recommendation: 'Tutorial recommendations based on common error patterns',
                confidence: 0.7
            });
        }
        // Workflow recommendations
        const workflowOptimizations = await this.identifyWorkflowOptimizations(userId, behaviorPatterns);
        recommendations.push(...workflowOptimizations);
        // Interface customization recommendations
        if (preferences.preferredFileTypes.length > 0) {
            recommendations.push({
                type: 'interface',
                recommendation: `Customize file explorer for ${preferences.preferredFileTypes.join(', ')} development`,
                confidence: 0.6
            });
        }
        return recommendations;
    }
    /**
     * Adapt the IDE interface based on learned behaviors
     */
    async adaptInterfaceForUser(userId) {
        const preferences = await this.learnUserPreferences(userId);
        const behaviorPatterns = await this.openCogService.getUserBehaviorPatterns(userId);
        const adaptations = {};
        // Adapt file explorer based on file access patterns
        if (preferences.preferredFileTypes.length > 0) {
            adaptations.fileExplorer = {
                prioritizeFileTypes: preferences.preferredFileTypes,
                showRecentFiles: true
            };
        }
        // Adapt command palette based on usage
        if (preferences.frequentCommands.length > 0) {
            adaptations.commandPalette = {
                prioritizeCommands: preferences.frequentCommands.slice(0, 10)
            };
        }
        // Adapt editor based on coding patterns
        const codingPatterns = behaviorPatterns.filter(p => p.pattern.includes('coding'));
        if (codingPatterns.length > 0) {
            adaptations.editor = {
                suggestionsBasedOnPatterns: true,
                highlightFrequentlyUsedSymbols: true
            };
        }
        // Store adaptations in OpenCog for future use
        await this.openCogService.adaptToUser(userId, 'interface', adaptations);
        return adaptations;
    }
    /**
     * Get comprehensive behavior analytics for a user
     */
    async getBehaviorAnalytics(userId) {
        let analytics = this.behaviorAnalytics.get(userId);
        if (!analytics) {
            // Calculate analytics from behavior data
            const userBehaviors = this.userSessions.get(userId) || [];
            analytics = this.calculateAnalytics(userBehaviors);
            this.behaviorAnalytics.set(userId, analytics);
        }
        return analytics;
    }
    /**
     * Provide feedback on AI assistance based on user behavior
     */
    async provideBehavioralFeedback(userId, assistanceType, wasHelpful, context) {
        var _a;
        const feedback = {
            rating: wasHelpful ? 5 : 2,
            helpful: wasHelpful,
            comment: `Behavioral feedback for ${assistanceType}`,
            outcome: wasHelpful ? 'accepted' : 'rejected',
            timestamp: Date.now()
        };
        const learningContext = {
            userId,
            workspaceId: (_a = this.workspaceService.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
            currentTask: context.currentTask || 'assistance',
            userExperience: context.userExperience || 'intermediate',
            preferences: await this.learnUserPreferences(userId)
        };
        await this.openCogService.learnFromFeedback(feedback, learningContext);
        // Track the feedback as a behavior
        await this.trackUserBehavior(userId, 'provide-feedback', {
            assistanceType,
            wasHelpful,
            ...context
        }, undefined, wasHelpful);
    }
    async learnFromBehavior(behavior) {
        var _a;
        const learningData = {
            type: 'behavioral',
            data: {
                action: behavior.action,
                context: behavior.context,
                timing: behavior.timestamp,
                duration: behavior.duration,
                success: behavior.success
            },
            context: {
                userId: behavior.userId,
                sessionId: behavior.sessionId,
                workspaceId: (_a = this.workspaceService.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
                currentTask: 'user_behavior_learning'
            },
            timestamp: behavior.timestamp
        };
        await this.openCogService.learn(learningData);
    }
    async updateBehaviorAnalytics(userId, behavior) {
        const existingAnalytics = this.behaviorAnalytics.get(userId) || {
            totalActions: 0,
            sessionDuration: 0,
            mostFrequentActions: [],
            errorRate: 0,
            productivityScore: 0.5,
            learningVelocity: 0
        };
        existingAnalytics.totalActions++;
        // Update session duration
        const sessionStart = this.sessionStartTime;
        existingAnalytics.sessionDuration = Date.now() - sessionStart;
        // Update error rate
        if (behavior.success === false) {
            const errorCount = existingAnalytics.totalActions * existingAnalytics.errorRate + 1;
            existingAnalytics.errorRate = errorCount / existingAnalytics.totalActions;
        }
        // Update productivity score based on duration and success
        if (behavior.duration && behavior.success !== false) {
            const efficiency = behavior.duration > 0 ? 1 / behavior.duration * 1000 : 1;
            existingAnalytics.productivityScore = (existingAnalytics.productivityScore + efficiency) / 2;
        }
        this.behaviorAnalytics.set(userId, existingAnalytics);
    }
    async predictNextUserAction(userId, context) {
        const predictions = await this.openCogService.predictUserAction(userId, context);
        // Store predictions for future reference
        if (predictions.length > 0) {
            await this.trackUserBehavior(userId, 'prediction-generated', {
                predictions,
                currentContext: context
            });
        }
    }
    startBehaviorTracking() {
        // Track editor events
        this.editorManager.onCurrentEditorChanged(editor => {
            if (editor) {
                this.trackUserBehavior('default-user', 'editor-switch', {
                    fileName: editor.uri.path.base,
                    fileType: editor.uri.path.ext
                });
            }
        });
        // Track workspace events
        this.workspaceService.onWorkspaceChanged(workspace => {
            if (workspace) {
                this.trackUserBehavior('default-user', 'workspace-change', {
                    workspacePath: workspace.resource.path.toString()
                });
            }
        });
    }
    generateSessionId() {
        return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    extractFileTypes(fileAccesses) {
        const fileTypes = new Map();
        fileAccesses.forEach(behavior => {
            const fileName = behavior.context.fileName;
            if (fileName && typeof fileName === 'string') {
                const ext = fileName.split('.').pop() || '';
                fileTypes.set(ext, (fileTypes.get(ext) || 0) + 1);
            }
        });
        return Array.from(fileTypes.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([ext]) => ext);
    }
    getFrequentCommands(commandUsages) {
        const commands = new Map();
        commandUsages.forEach(behavior => {
            const command = behavior.context.command;
            if (command) {
                commands.set(command, (commands.get(command) || 0) + 1);
            }
        });
        return Array.from(commands.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([cmd]) => cmd);
    }
    analyzeTimingPatterns(behaviors) {
        const hours = behaviors.map(b => new Date(b.timestamp).getHours());
        const hourCounts = new Map();
        hours.forEach(hour => {
            hourCounts.set(hour, (hourCounts.get(hour) || 0) + 1);
        });
        const activeHours = Array.from(hourCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([hour]) => hour);
        // Calculate average session length (simplified)
        const averageSessionLength = behaviors.length > 0 ?
            (Date.now() - this.sessionStartTime) / behaviors.length : 0;
        return { activeHours, averageSessionLength };
    }
    analyzeErrorPatterns(errorBehaviors) {
        const errors = new Map();
        errorBehaviors.forEach(behavior => {
            const errorType = behavior.context.errorType || behavior.action;
            errors.set(errorType, (errors.get(errorType) || 0) + 1);
        });
        return Array.from(errors.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([error, frequency]) => ({ error, frequency }));
    }
    async identifyWorkflowOptimizations(userId, behaviorPatterns) {
        const optimizations = [];
        // Analyze patterns for optimization opportunities
        const repeatedPatterns = behaviorPatterns.filter(p => p.frequency > 3);
        for (const pattern of repeatedPatterns) {
            if (pattern.pattern.includes('file-open')) {
                optimizations.push({
                    type: 'workflow',
                    recommendation: 'Create workspace templates for frequently opened file combinations',
                    confidence: 0.7
                });
            }
            if (pattern.pattern.includes('command-search')) {
                optimizations.push({
                    type: 'workflow',
                    recommendation: 'Set up custom keyboard shortcuts for frequently searched commands',
                    confidence: 0.8
                });
            }
        }
        return optimizations;
    }
    calculateAnalytics(behaviors) {
        const totalActions = behaviors.length;
        const sessionDuration = totalActions > 0 ? (Date.now() - this.sessionStartTime) : 0;
        // Calculate most frequent actions
        const actionCounts = new Map();
        behaviors.forEach(b => {
            actionCounts.set(b.action, (actionCounts.get(b.action) || 0) + 1);
        });
        const mostFrequentActions = Array.from(actionCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([action, frequency]) => ({ action, frequency }));
        // Calculate error rate
        const errorCount = behaviors.filter(b => b.success === false).length;
        const errorRate = totalActions > 0 ? errorCount / totalActions : 0;
        // Calculate productivity score (simplified)
        const successfulActions = behaviors.filter(b => b.success !== false).length;
        const productivityScore = totalActions > 0 ? successfulActions / totalActions : 0.5;
        // Calculate learning velocity (rate of improvement over time)
        const learningVelocity = this.calculateLearningVelocity(behaviors);
        return {
            totalActions,
            sessionDuration,
            mostFrequentActions,
            errorRate,
            productivityScore,
            learningVelocity
        };
    }
    calculateLearningVelocity(behaviors) {
        if (behaviors.length < 10)
            return 0;
        // Simple learning velocity calculation based on success rate improvement over time
        const early = behaviors.slice(0, behaviors.length / 2);
        const recent = behaviors.slice(behaviors.length / 2);
        const earlySuccessRate = early.filter(b => b.success !== false).length / early.length;
        const recentSuccessRate = recent.filter(b => b.success !== false).length / recent.length;
        return recentSuccessRate - earlySuccessRate;
    }
};
exports.UserBehaviorLearningAgent = UserBehaviorLearningAgent;
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], UserBehaviorLearningAgent.prototype, "init", null);
exports.UserBehaviorLearningAgent = UserBehaviorLearningAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(browser_1.WorkspaceService)),
    tslib_1.__param(2, (0, inversify_1.inject)(browser_2.EditorManager)),
    tslib_1.__param(3, (0, inversify_1.inject)(browser_3.FileService)),
    tslib_1.__param(4, (0, inversify_1.inject)(browser_4.VariableResolverService)),
    tslib_1.__metadata("design:paramtypes", [Object, typeof (_a = typeof browser_1.WorkspaceService !== "undefined" && browser_1.WorkspaceService) === "function" ? _a : Object, typeof (_b = typeof browser_2.EditorManager !== "undefined" && browser_2.EditorManager) === "function" ? _b : Object, typeof (_c = typeof browser_3.FileService !== "undefined" && browser_3.FileService) === "function" ? _c : Object, typeof (_d = typeof browser_4.VariableResolverService !== "undefined" && browser_4.VariableResolverService) === "function" ? _d : Object])
], UserBehaviorLearningAgent);
//# sourceMappingURL=user-behavior-learning-agent.js.map