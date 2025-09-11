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
exports.CognitivePersonalization = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const opencog_service_1 = require("./opencog-service");
/**
 * Cognitive personalization service that adapts the IDE experience to individual user preferences and behaviors
 */
let CognitivePersonalization = class CognitivePersonalization {
    constructor() {
        this.profiles = new Map();
    }
    /**
     * Adapt interface and behavior to user preferences
     */
    async adaptToUser(userId, preferences) {
        const profile = this.getOrCreateProfile(userId);
        // Update preferences
        profile.preferences = { ...profile.preferences, ...preferences };
        // Store learning data in OpenCog
        await this.opencog.learn({
            type: 'personalization',
            userId,
            preferences,
            timestamp: Date.now()
        });
        // Apply adaptations based on preferences
        await this.applyAdaptations(userId, preferences);
        this.profiles.set(userId, profile);
    }
    /**
     * Learn from user interactions implicitly
     */
    async learnFromInteraction(userId, interaction) {
        const profile = this.getOrCreateProfile(userId);
        // Add to interaction history
        profile.context.interactionHistory = profile.context.interactionHistory || [];
        profile.context.interactionHistory.push({
            timestamp: Date.now(),
            action: interaction.action,
            context: interaction.context,
            satisfaction: interaction.satisfaction
        });
        // Analyze patterns and generate insights
        const insights = await this.analyzeInteractionPatterns(userId);
        // Store insights as learning data
        for (const insight of insights) {
            profile.learningHistory.push({
                timestamp: Date.now(),
                insight: insight.description,
                source: 'implicit',
                strength: insight.confidence
            });
            // Learn from the pattern in OpenCog
            await this.opencog.learn({
                type: 'interaction_pattern',
                userId,
                pattern: insight,
                timestamp: Date.now()
            });
        }
        this.profiles.set(userId, profile);
    }
    /**
     * Get personalized recommendations for the user
     */
    async getRecommendations(userId, context) {
        const profile = this.profiles.get(userId);
        if (!profile) {
            return [];
        }
        const recommendations = [];
        // Analyze current context and preferences to generate recommendations
        if (profile.preferences.proactiveAssistance) {
            // Get context-aware suggestions from OpenCog
            const cognitiveRecommendations = await this.opencog.reason({
                type: 'personalization_recommendations',
                userId,
                context: context || 'general',
                preferences: profile.preferences
            });
            if (cognitiveRecommendations && cognitiveRecommendations.patterns) {
                for (const pattern of cognitiveRecommendations.patterns) {
                    recommendations.push({
                        type: 'cognitive',
                        description: pattern.description || 'Personalized suggestion',
                        confidence: pattern.confidence || 0.5,
                        action: pattern.action
                    });
                }
            }
        }
        // Add preference-based recommendations
        if (profile.preferences.adaptiveInterface) {
            recommendations.push(...this.generateUIRecommendations(profile));
        }
        return recommendations.sort((a, b) => b.confidence - a.confidence);
    }
    /**
     * Update user context (workspace, files, etc.)
     */
    async updateContext(userId, context) {
        const profile = this.getOrCreateProfile(userId);
        profile.context = { ...profile.context, ...context };
        this.profiles.set(userId, profile);
    }
    /**
     * Get user's personalization profile
     */
    getProfile(userId) {
        return this.profiles.get(userId);
    }
    /**
     * Get or create a profile for the user
     */
    getOrCreateProfile(userId) {
        let profile = this.profiles.get(userId);
        if (!profile) {
            profile = {
                userId,
                preferences: {
                    theme: 'auto',
                    reasoningDepth: 'medium',
                    learningRate: 'moderate',
                    suggestionFrequency: 'medium',
                    explanationLevel: 'detailed',
                    adaptiveInterface: true,
                    contextAwareness: true,
                    proactiveAssistance: true
                },
                context: {},
                adaptations: [],
                learningHistory: []
            };
            this.profiles.set(userId, profile);
        }
        return profile;
    }
    /**
     * Apply adaptations based on user preferences
     */
    async applyAdaptations(userId, preferences) {
        const profile = this.getOrCreateProfile(userId);
        // Generate adaptations based on preferences
        const adaptations = [];
        if (preferences.reasoningDepth) {
            adaptations.push({
                feature: 'reasoning_depth',
                adaptation: this.mapReasoningDepth(preferences.reasoningDepth),
                confidence: 1.0,
                timestamp: Date.now()
            });
        }
        if (preferences.suggestionFrequency) {
            adaptations.push({
                feature: 'suggestion_frequency',
                adaptation: this.mapSuggestionFrequency(preferences.suggestionFrequency),
                confidence: 1.0,
                timestamp: Date.now()
            });
        }
        if (preferences.explanationLevel) {
            adaptations.push({
                feature: 'explanation_detail',
                adaptation: this.mapExplanationLevel(preferences.explanationLevel),
                confidence: 1.0,
                timestamp: Date.now()
            });
        }
        // Store adaptations
        profile.adaptations.push(...adaptations);
    }
    /**
     * Analyze interaction patterns to generate insights
     */
    async analyzeInteractionPatterns(userId) {
        const profile = this.profiles.get(userId);
        if (!(profile === null || profile === void 0 ? void 0 : profile.context.interactionHistory)) {
            return [];
        }
        const insights = [];
        const history = profile.context.interactionHistory;
        // Analyze frequency patterns
        const actionFrequency = new Map();
        for (const interaction of history) {
            actionFrequency.set(interaction.action, (actionFrequency.get(interaction.action) || 0) + 1);
        }
        // Find frequently used actions
        for (const [action, count] of actionFrequency.entries()) {
            if (count > 5) {
                insights.push({
                    description: `Frequently uses ${action}`,
                    confidence: Math.min(count / 20, 1.0),
                    pattern: { type: 'frequent_action', action, count }
                });
            }
        }
        // Analyze satisfaction patterns
        const satisfactionByAction = new Map();
        for (const interaction of history) {
            if (interaction.satisfaction !== undefined) {
                if (!satisfactionByAction.has(interaction.action)) {
                    satisfactionByAction.set(interaction.action, []);
                }
                satisfactionByAction.get(interaction.action).push(interaction.satisfaction);
            }
        }
        // Find actions with consistently high/low satisfaction
        for (const [action, satisfactions] of satisfactionByAction.entries()) {
            const avgSatisfaction = satisfactions.reduce((a, b) => a + b, 0) / satisfactions.length;
            if (avgSatisfaction < 3) {
                insights.push({
                    description: `Low satisfaction with ${action}`,
                    confidence: (5 - avgSatisfaction) / 2,
                    pattern: { type: 'low_satisfaction', action, satisfaction: avgSatisfaction }
                });
            }
            else if (avgSatisfaction > 4) {
                insights.push({
                    description: `High satisfaction with ${action}`,
                    confidence: avgSatisfaction / 5,
                    pattern: { type: 'high_satisfaction', action, satisfaction: avgSatisfaction }
                });
            }
        }
        return insights;
    }
    /**
     * Generate UI-related recommendations
     */
    generateUIRecommendations(profile) {
        var _a;
        const recommendations = [];
        // Recommend theme changes based on usage patterns
        if (profile.context.sessionDuration && profile.context.sessionDuration > 3600000) { // > 1 hour
            recommendations.push({
                type: 'ui',
                description: 'Consider switching to dark theme for longer sessions to reduce eye strain',
                confidence: 0.7,
                action: { type: 'theme_change', theme: 'dark' }
            });
        }
        // Recommend layout optimizations
        const frequentActions = ((_a = profile.context.interactionHistory) === null || _a === void 0 ? void 0 : _a.filter(h => h.action.includes('file') || h.action.includes('editor'))) || [];
        if (frequentActions.length > 20) {
            recommendations.push({
                type: 'ui',
                description: 'Consider enabling file tree auto-expand for faster navigation',
                confidence: 0.6,
                action: { type: 'setting_change', setting: 'explorer.autoExpand', value: true }
            });
        }
        return recommendations;
    }
    mapReasoningDepth(depth) {
        switch (depth) {
            case 'shallow': return 2;
            case 'medium': return 5;
            case 'deep': return 10;
            default: return 5;
        }
    }
    mapSuggestionFrequency(frequency) {
        switch (frequency) {
            case 'low': return 0.3;
            case 'medium': return 0.6;
            case 'high': return 0.9;
            default: return 0.6;
        }
    }
    mapExplanationLevel(level) {
        switch (level) {
            case 'brief': return 1;
            case 'detailed': return 2;
            case 'comprehensive': return 3;
            default: return 2;
        }
    }
};
exports.CognitivePersonalization = CognitivePersonalization;
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], CognitivePersonalization.prototype, "opencog", void 0);
exports.CognitivePersonalization = CognitivePersonalization = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CognitivePersonalization);
//# sourceMappingURL=cognitive-personalization.js.map