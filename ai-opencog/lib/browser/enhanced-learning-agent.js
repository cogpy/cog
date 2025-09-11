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
exports.LearningAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/workspace/lib/browser");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Learning Agent for developer behavior learning, code quality pattern learning,
 * and workflow optimization learning as specified in Phase 2 requirements
 */
let LearningAgent = class LearningAgent {
    constructor(opencog, workspace) {
        this.opencog = opencog;
        this.workspace = workspace;
        this.id = 'opencog-learning';
        this.name = 'Learning Agent';
        this.description = 'Learns from developer behavior, code quality, and workflows';
        this.variables = [
            'developerProfile',
            'codeQuality',
            'workflowOptimization',
            'learningProgress'
        ];
        this.functions = [
            'learn-behavior',
            'learn-quality',
            'optimize-workflow',
            'get-recommendations'
        ];
        this.prompts = [
            {
                id: 'learning-analysis-prompt',
                content: `Analyze learning data and provide insights:
            
Developer Profile: {{developerProfile}}
Code Quality Metrics: {{codeQuality}}
Workflow Data: {{workflowOptimization}}
Learning Progress: {{learningProgress}}

Provide actionable recommendations for improvement based on the learning data.`
            }
        ];
        this.languageModelRequirements = [
            {
                purpose: 'learning-analysis',
                identifier: 'learning-model',
            }
        ];
        this.developerProfiles = new Map();
        this.codeQualityData = new Map();
        this.workflowOptimizations = new Map();
        this.initializeLearningModels();
    }
    /**
     * Learn from developer behavior patterns
     */
    async learnDeveloperBehavior(userId, action, context) {
        var _a;
        // Record behavior in OpenCog for pattern recognition
        await this.opencog.learnUserBehavior(userId, action, context);
        // Update local developer profile
        const profile = this.getDeveloperProfile(userId);
        await this.updateBehaviorProfile(profile, action, context);
        // Store updated profile
        this.developerProfiles.set(userId, profile);
        // Learn from the behavior data
        const learningData = {
            type: 'developer-behavior',
            data: {
                userId,
                action,
                context,
                timestamp: Date.now()
            },
            context: {
                workspaceId: (_a = this.workspace.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
                sessionId: context.sessionId || 'unknown'
            }
        };
        await this.opencog.learn(learningData);
    }
    /**
     * Learn from code quality patterns and improvements
     */
    async learnCodeQualityPatterns(userId, qualityData) {
        const existingData = this.codeQualityData.get(userId) || this.createDefaultQualityLearning();
        // Update quality metrics
        this.updateQualityMetrics(existingData, qualityData);
        // Learn successful patterns
        if (qualityData.improvementDetected) {
            existingData.patterns.successfulRefactorings.push(qualityData.refactoringType);
            existingData.patterns.effectivePatterns.push(qualityData.patternUsed);
        }
        // Update recommendations based on learning
        existingData.recommendations = await this.generatePersonalizedRecommendations(userId, existingData);
        this.codeQualityData.set(userId, existingData);
        // Store in OpenCog for reasoning
        const learningData = {
            type: 'code-quality-learning',
            data: existingData,
            context: {
                userId,
                timestamp: Date.now()
            }
        };
        await this.opencog.learn(learningData);
    }
    /**
     * Learn and optimize workflow patterns
     */
    async learnWorkflowOptimization(userId, workflowData) {
        var _a;
        // Analyze current workflow for optimization opportunities
        const optimizations = await this.analyzeWorkflowEfficiency(userId, workflowData);
        // Store optimizations
        this.workflowOptimizations.set(userId, optimizations);
        // Learn from workflow data
        const learningData = {
            type: 'workflow-optimization',
            data: {
                userId,
                workflowData,
                optimizations,
                timestamp: Date.now()
            },
            context: {
                workspaceId: (_a = this.workspace.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString()
            }
        };
        await this.opencog.learn(learningData);
        return optimizations;
    }
    /**
     * Get personalized recommendations based on learning
     */
    async getPersonalizedRecommendations(userId) {
        const profile = this.developerProfiles.get(userId);
        const qualityData = this.codeQualityData.get(userId);
        const workflowOpts = this.workflowOptimizations.get(userId) || [];
        const recommendations = [];
        // Behavior-based recommendations
        if (profile) {
            if (profile.patterns.codingStyle.commentingFrequency < 0.3) {
                recommendations.push('Consider adding more comments to improve code documentation');
            }
            if (profile.patterns.workflowPreferences.sessionDuration > 180) { // 3 hours
                recommendations.push('Consider taking regular breaks to maintain productivity');
            }
        }
        // Quality-based recommendations
        if (qualityData) {
            if (qualityData.qualityMetrics.averageComplexity > 0.7) {
                recommendations.push('Focus on reducing code complexity in your next refactoring session');
            }
            // Add personalized suggestions
            recommendations.push(...qualityData.recommendations.personalizedSuggestions.slice(0, 3));
        }
        // Workflow optimizations
        const highImpactOptimizations = workflowOpts
            .filter(opt => opt.potentialTimeSaving > 60 && opt.confidence > 0.7)
            .slice(0, 2);
        for (const opt of highImpactOptimizations) {
            recommendations.push(`Workflow optimization: ${opt.description} (saves ~${opt.potentialTimeSaving}s)`);
        }
        return recommendations;
    }
    /**
     * Get adaptation strategy for a specific user and domain
     */
    async getAdaptationStrategy(userId, domain) {
        return await this.opencog.getAdaptationStrategy(userId, domain);
    }
    /**
     * Provide feedback on learning effectiveness
     */
    async provideLearningFeedback(userId, feedbackType, isPositive, context) {
        var _a;
        const feedback = {
            type: feedbackType,
            isPositive,
            confidence: isPositive ? 0.8 : 0.6,
            explanation: context === null || context === void 0 ? void 0 : context.explanation,
            timestamp: Date.now()
        };
        const learningContext = {
            userId,
            workspaceId: (_a = this.workspace.workspace) === null || _a === void 0 ? void 0 : _a.resource.toString(),
            currentTask: (context === null || context === void 0 ? void 0 : context.task) || 'general',
            userExperience: (context === null || context === void 0 ? void 0 : context.experience) || 'intermediate',
            preferences: (context === null || context === void 0 ? void 0 : context.preferences) || {}
        };
        await this.opencog.learnFromFeedback(feedback, learningContext);
    }
    /**
     * Get learning statistics and insights
     */
    async getLearningInsights(userId) {
        var _a;
        const profile = this.developerProfiles.get(userId);
        const qualityData = this.codeQualityData.get(userId);
        const behaviorPatterns = await this.opencog.getUserBehaviorPatterns(userId);
        const globalStats = await this.opencog.getLearningStats();
        return {
            personalProfile: {
                confidenceScore: (profile === null || profile === void 0 ? void 0 : profile.confidenceScore) || 0,
                learningProgress: this.calculateLearningProgress(userId),
                behaviorPatterns: behaviorPatterns.length
            },
            codeQuality: {
                averageComplexity: (qualityData === null || qualityData === void 0 ? void 0 : qualityData.qualityMetrics.averageComplexity) || 0,
                improvementTrend: (qualityData === null || qualityData === void 0 ? void 0 : qualityData.qualityMetrics.maintainabilityTrend) || [],
                successfulRefactorings: (qualityData === null || qualityData === void 0 ? void 0 : qualityData.patterns.successfulRefactorings.length) || 0
            },
            workflowEfficiency: {
                optimizationsAvailable: ((_a = this.workflowOptimizations.get(userId)) === null || _a === void 0 ? void 0 : _a.length) || 0,
                potentialTimeSavings: this.calculateTotalTimeSavings(userId)
            },
            globalInsights: {
                totalLearningRecords: globalStats.totalLearningRecords,
                modelAccuracy: globalStats.modelAccuracy,
                userAdaptations: globalStats.userAdaptations
            }
        };
    }
    async initializeLearningModels() {
        // Create learning models for different aspects
        await this.opencog.createLearningModel('developer-behavior', {
            algorithm: 'pattern-recognition',
            adaptationRate: 0.1,
            memorySize: 1000
        });
        await this.opencog.createLearningModel('code-quality', {
            algorithm: 'quality-metrics',
            adaptationRate: 0.05,
            memorySize: 500
        });
        await this.opencog.createLearningModel('workflow-optimization', {
            algorithm: 'efficiency-analysis',
            adaptationRate: 0.2,
            memorySize: 300
        });
    }
    getDeveloperProfile(userId) {
        return this.developerProfiles.get(userId) || this.createDefaultProfile(userId);
    }
    createDefaultProfile(userId) {
        return {
            userId,
            patterns: {
                codingStyle: {
                    preferredIndentation: 4,
                    bracketStyle: 'same-line',
                    namingConvention: 'camelCase',
                    commentingFrequency: 0.2
                },
                workflowPreferences: {
                    preferredFileOrder: [],
                    commonCommands: [],
                    breakFrequency: 60, // minutes
                    sessionDuration: 120 // minutes
                },
                errorPatterns: {
                    commonMistakes: [],
                    bugTypes: [],
                    debuggingApproach: 'systematic'
                }
            },
            confidenceScore: 0.1,
            lastUpdated: Date.now()
        };
    }
    createDefaultQualityLearning() {
        return {
            qualityMetrics: {
                averageComplexity: 0.5,
                maintainabilityTrend: [],
                performanceImprovements: 0,
                refactoringSuccess: 0
            },
            patterns: {
                successfulRefactorings: [],
                effectivePatterns: [],
                avoidedAntiPatterns: []
            },
            recommendations: {
                personalizedSuggestions: [],
                adaptiveGuidance: []
            }
        };
    }
    async updateBehaviorProfile(profile, action, context) {
        // Update coding style preferences based on actions
        if (action === 'indent' && context.spaces) {
            profile.patterns.codingStyle.preferredIndentation = context.spaces;
        }
        if (action === 'add-comment') {
            profile.patterns.codingStyle.commentingFrequency += 0.01;
        }
        // Update workflow preferences
        if (action === 'open-file' && context.fileName) {
            profile.patterns.workflowPreferences.preferredFileOrder.push(context.fileName);
            // Keep only last 20 files
            if (profile.patterns.workflowPreferences.preferredFileOrder.length > 20) {
                profile.patterns.workflowPreferences.preferredFileOrder.shift();
            }
        }
        // Update confidence based on consistency
        profile.confidenceScore = Math.min(1.0, profile.confidenceScore + 0.01);
        profile.lastUpdated = Date.now();
    }
    updateQualityMetrics(qualityData, newData) {
        if (newData.complexity !== undefined) {
            qualityData.qualityMetrics.averageComplexity =
                (qualityData.qualityMetrics.averageComplexity + newData.complexity) / 2;
        }
        if (newData.maintainability !== undefined) {
            qualityData.qualityMetrics.maintainabilityTrend.push(newData.maintainability);
            // Keep only last 50 measurements
            if (qualityData.qualityMetrics.maintainabilityTrend.length > 50) {
                qualityData.qualityMetrics.maintainabilityTrend.shift();
            }
        }
        if (newData.refactoringSuccess) {
            qualityData.qualityMetrics.refactoringSuccess++;
        }
    }
    async generatePersonalizedRecommendations(userId, qualityData) {
        const recommendations = {
            personalizedSuggestions: [],
            adaptiveGuidance: []
        };
        // Analyze trends to generate recommendations
        const trend = qualityData.qualityMetrics.maintainabilityTrend;
        if (trend.length > 5) {
            const recent = trend.slice(-5);
            const average = recent.reduce((a, b) => a + b, 0) / recent.length;
            if (average < 0.6) {
                recommendations.personalizedSuggestions.push('Focus on improving code maintainability');
                recommendations.adaptiveGuidance.push('Consider using design patterns to improve structure');
            }
        }
        // Use successful patterns for recommendations
        const successfulPatterns = qualityData.patterns.successfulRefactorings;
        if (successfulPatterns.includes('extract-method')) {
            recommendations.adaptiveGuidance.push('You work well with method extraction - consider applying it more often');
        }
        return recommendations;
    }
    async analyzeWorkflowEfficiency(userId, workflowData) {
        const optimizations = [];
        // Analyze command frequency for shortcut suggestions
        if (workflowData.commands) {
            const frequentCommands = Object.entries(workflowData.commands)
                .filter(([cmd, count]) => count > 10)
                .map(([cmd]) => cmd);
            for (const command of frequentCommands) {
                optimizations.push({
                    optimizationId: `shortcut-${command}`,
                    category: 'shortcuts',
                    description: `Create keyboard shortcut for frequently used command: ${command}`,
                    potentialTimeSaving: 30,
                    confidence: 0.8,
                    implementation: `Add keyboard binding for ${command}`
                });
            }
        }
        // Analyze file navigation patterns for optimization
        if (workflowData.fileAccess) {
            const commonPairs = this.findCommonFileTransitions(workflowData.fileAccess);
            for (const pair of commonPairs) {
                optimizations.push({
                    optimizationId: `navigation-${pair.from}-${pair.to}`,
                    category: 'navigation',
                    description: `Quick navigation between ${pair.from} and ${pair.to}`,
                    potentialTimeSaving: 15,
                    confidence: 0.7,
                    implementation: 'Add quick navigation button or shortcut'
                });
            }
        }
        return optimizations;
    }
    findCommonFileTransitions(fileAccess) {
        const transitions = new Map();
        for (let i = 1; i < fileAccess.length; i++) {
            const from = fileAccess[i - 1].fileName;
            const to = fileAccess[i].fileName;
            const key = `${from}->${to}`;
            transitions.set(key, (transitions.get(key) || 0) + 1);
        }
        return Array.from(transitions.entries())
            .filter(([_, freq]) => freq > 3)
            .map(([transition, frequency]) => {
            const [from, to] = transition.split('->');
            return { from, to, frequency };
        });
    }
    calculateLearningProgress(userId) {
        const profile = this.developerProfiles.get(userId);
        const qualityData = this.codeQualityData.get(userId);
        let progress = 0;
        if (profile) {
            progress += profile.confidenceScore * 0.4;
        }
        if (qualityData) {
            progress += Math.min(1, qualityData.qualityMetrics.refactoringSuccess / 10) * 0.6;
        }
        return Math.min(1, progress);
    }
    calculateTotalTimeSavings(userId) {
        const optimizations = this.workflowOptimizations.get(userId) || [];
        return optimizations.reduce((total, opt) => total + opt.potentialTimeSaving, 0);
    }
};
exports.LearningAgent = LearningAgent;
exports.LearningAgent = LearningAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(browser_1.WorkspaceService)),
    tslib_1.__metadata("design:paramtypes", [Object, typeof (_a = typeof browser_1.WorkspaceService !== "undefined" && browser_1.WorkspaceService) === "function" ? _a : Object])
], LearningAgent);
//# sourceMappingURL=enhanced-learning-agent.js.map