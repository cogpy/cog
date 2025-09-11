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
exports.LearningAdaptationAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/workspace/lib/browser");
const common_1 = require("../common");
/**
 * Specialized agent for learning and adaptation within the IDE
 */
let LearningAdaptationAgent = class LearningAdaptationAgent {
    constructor(openCogService, workspaceService) {
        this.openCogService = openCogService;
        this.workspaceService = workspaceService;
        this.id = 'opencog-learning-adaptation';
        this.name = 'Learning & Adaptation Agent';
        this.description = 'OpenCog-powered agent that learns from user behavior and adapts the IDE experience';
    }
    /**
     * Learn from user feedback on suggestions or actions
     */
    async learnFromFeedback(userId, suggestion, feedback, context) {
        var _a;
        const learningContext = {
            userId,
            workspaceId: (_a = this.workspaceService.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
            currentTask: (context === null || context === void 0 ? void 0 : context.task) || 'general',
            userExperience: (context === null || context === void 0 ? void 0 : context.userExperience) || 'intermediate',
            preferences: (context === null || context === void 0 ? void 0 : context.preferences) || {},
            environmentInfo: {
                timestamp: Date.now(),
                ideVersion: 'theia-1.64.0',
                ...context === null || context === void 0 ? void 0 : context.environment
            }
        };
        await this.openCogService.learnFromFeedback(feedback, learningContext);
        // Also record the specific suggestion for pattern learning
        const learningData = {
            type: 'supervised',
            input: suggestion,
            expectedOutput: feedback.outcome === 'accepted' ? suggestion : null,
            feedback,
            context: learningContext,
            timestamp: Date.now(),
            priority: this.determineLearningPriority(feedback)
        };
        await this.openCogService.learn(learningData);
    }
    /**
     * Learn from user behavior patterns
     */
    async learnUserBehavior(userId, action, context) {
        var _a;
        const enhancedContext = {
            ...context,
            workspace: (_a = this.workspaceService.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
            timestamp: Date.now()
        };
        await this.openCogService.learnUserBehavior(userId, action, enhancedContext);
    }
    /**
     * Adapt IDE behavior based on user patterns
     */
    async adaptToUser(userId, domain, currentData) {
        const strategy = await this.openCogService.adaptToUser(userId, domain, currentData);
        // Apply adaptation strategy to IDE
        return this.applyAdaptationStrategy(strategy, domain, currentData);
    }
    /**
     * Predict user's next likely action
     */
    async predictUserAction(userId, context) {
        var _a;
        const enhancedContext = {
            ...context,
            workspace: (_a = this.workspaceService.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
            timestamp: Date.now()
        };
        return this.openCogService.predictUserAction(userId, enhancedContext);
    }
    /**
     * Get personalized recommendations for the user
     */
    async getPersonalizedRecommendations(userId, context) {
        const predictions = await this.predictUserAction(userId, context);
        const personalization = await this.openCogService.getPersonalization(userId);
        const behaviorPatterns = await this.openCogService.getUserBehaviorPatterns(userId);
        return this.generateRecommendations(predictions, personalization, behaviorPatterns, context);
    }
    /**
     * Learn from code editing patterns
     */
    async learnCodeEditingPatterns(userId, editAction, context) {
        const learningData = {
            type: 'behavioral',
            input: editAction,
            context: {
                userId,
                currentTask: 'code_editing',
                ...context
            },
            timestamp: Date.now()
        };
        await this.openCogService.learn(learningData);
    }
    /**
     * Learn from debugging sessions
     */
    async learnDebuggingPatterns(userId, debugSession, context) {
        const feedback = {
            rating: debugSession.successful ? 5 : 2,
            helpful: debugSession.successful,
            comment: `Debug session: ${debugSession.issueType}`,
            outcome: debugSession.successful ? 'accepted' : 'rejected',
            timeSpent: debugSession.timeSpent
        };
        const learningContext = {
            userId,
            currentTask: 'debugging',
            ...context
        };
        await this.openCogService.learnFromFeedback(feedback, learningContext);
    }
    /**
     * Continuous learning from IDE usage
     */
    async startContinuousLearning(userId) {
        // This would set up event listeners for various IDE actions
        // For now, we'll just create a learning session
        const learningData = {
            type: 'adaptive',
            input: { sessionStart: true },
            context: {
                userId,
                currentTask: 'continuous_learning'
            },
            timestamp: Date.now()
        };
        await this.openCogService.learn(learningData);
    }
    determineLearningPriority(feedback) {
        if (feedback.rating <= 2)
            return 'high';
        if (feedback.helpful === false)
            return 'high';
        if (feedback.outcome === 'rejected')
            return 'medium';
        return 'low';
    }
    async applyAdaptationStrategy(strategy, domain, currentData) {
        // Apply the adaptation strategy to modify IDE behavior
        const adaptations = {};
        switch (domain) {
            case 'code_completion':
                adaptations.suggestionCount = strategy.strategy.suggestionCount || 5;
                adaptations.prioritizeRecent = strategy.strategy.prioritizeRecent || false;
                break;
            case 'debugging':
                adaptations.verboseLogging = strategy.strategy.verboseLogging || false;
                adaptations.autoBreakpoints = strategy.strategy.autoBreakpoints || false;
                break;
            case 'navigation':
                adaptations.showRecentFiles = strategy.strategy.showRecentFiles || true;
                adaptations.groupByProject = strategy.strategy.groupByProject || false;
                break;
            default:
                adaptations.general = strategy.strategy;
        }
        return adaptations;
    }
    generateRecommendations(predictions, personalization, behaviorPatterns, context) {
        const recommendations = [];
        // Generate recommendations based on predictions
        for (const prediction of predictions.slice(0, 3)) {
            if (prediction.confidence > 0.6) {
                recommendations.push({
                    type: 'predicted_action',
                    action: prediction.action,
                    confidence: prediction.confidence,
                    reason: 'Based on your recent behavior patterns'
                });
            }
        }
        // Generate recommendations based on personalization
        if (personalization.preferredLanguage) {
            recommendations.push({
                type: 'language_suggestion',
                suggestion: `Create new ${personalization.preferredLanguage} file`,
                confidence: 0.8,
                reason: 'Based on your language preferences'
            });
        }
        // Generate recommendations based on behavior patterns
        const frequentPatterns = behaviorPatterns
            .sort((a, b) => b.frequency - a.frequency)
            .slice(0, 2);
        for (const pattern of frequentPatterns) {
            recommendations.push({
                type: 'workflow_suggestion',
                suggestion: `Continue with ${pattern.pattern}`,
                confidence: pattern.confidence,
                reason: 'Based on your frequent workflow patterns'
            });
        }
        return recommendations;
    }
};
exports.LearningAdaptationAgent = LearningAdaptationAgent;
exports.LearningAdaptationAgent = LearningAdaptationAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(common_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(browser_1.WorkspaceService)),
    tslib_1.__metadata("design:paramtypes", [Object, typeof (_a = typeof browser_1.WorkspaceService !== "undefined" && browser_1.WorkspaceService) === "function" ? _a : Object])
], LearningAdaptationAgent);
//# sourceMappingURL=learning-adaptation-agent.js.map