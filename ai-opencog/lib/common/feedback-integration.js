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
exports.FeedbackIntegration = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const opencog_service_1 = require("./opencog-service");
const cognitive_personalization_1 = require("./cognitive-personalization");
/**
 * Feedback integration system for collecting user feedback and continuous improvement
 */
let FeedbackIntegration = class FeedbackIntegration {
    constructor() {
        this.feedbackHistory = new Map();
        this.learningObjectives = new Map();
        this.activeExperiments = new Map();
        this.improvements = [];
        this.nextFeedbackId = 1;
    }
    /**
     * Collect explicit user feedback
     */
    async collectExplicitFeedback(feedback) {
        const feedbackId = `feedback_${this.nextFeedbackId++}`;
        const feedbackData = {
            id: feedbackId,
            userId: feedback.userId,
            timestamp: Date.now(),
            type: 'explicit',
            source: feedback.source,
            context: feedback.context,
            rating: feedback.rating,
            sentiment: feedback.sentiment || this.inferSentiment(feedback.rating),
            tags: feedback.tags || [],
            details: feedback.details,
            metadata: feedback.metadata
        };
        // Store feedback
        const userFeedback = this.feedbackHistory.get(feedback.userId) || [];
        userFeedback.push(feedbackData);
        this.feedbackHistory.set(feedback.userId, userFeedback);
        // Learn from feedback in OpenCog
        await this.opencog.learn({
            type: 'user_feedback',
            feedbackId,
            userId: feedback.userId,
            data: feedbackData
        });
        // Update personalization based on feedback
        await this.personalization.learnFromInteraction(feedback.userId, {
            action: feedback.source,
            context: feedback.context.feature || 'general',
            satisfaction: feedback.rating
        });
        // Trigger analysis and improvement actions
        await this.analyzeFeedbackAndImprove(feedback.userId, feedbackData);
        return feedbackId;
    }
    /**
     * Collect implicit feedback from user interactions
     */
    async collectImplicitFeedback(interaction) {
        const feedbackId = `implicit_${this.nextFeedbackId++}`;
        // Infer feedback from behavior
        const impliedRating = this.inferRatingFromBehavior(interaction.behavior);
        const impliedSentiment = this.inferSentiment(impliedRating);
        const feedbackData = {
            id: feedbackId,
            userId: interaction.userId,
            timestamp: Date.now(),
            type: 'implicit',
            source: interaction.source,
            context: interaction.context,
            rating: impliedRating,
            sentiment: impliedSentiment,
            tags: this.extractTagsFromBehavior(interaction.behavior),
            metadata: { behavior: interaction.behavior, ...interaction.metadata }
        };
        // Store feedback
        const userFeedback = this.feedbackHistory.get(interaction.userId) || [];
        userFeedback.push(feedbackData);
        this.feedbackHistory.set(interaction.userId, userFeedback);
        // Learn from implicit feedback
        await this.opencog.learn({
            type: 'implicit_feedback',
            feedbackId,
            userId: interaction.userId,
            data: feedbackData,
            behavior: interaction.behavior
        });
        return feedbackId;
    }
    /**
     * Analyze feedback and generate insights
     */
    async analyzeFeedback(userId, timeRange) {
        let allFeedback = [];
        if (userId) {
            allFeedback = this.feedbackHistory.get(userId) || [];
        }
        else {
            for (const userFeedback of this.feedbackHistory.values()) {
                allFeedback.push(...userFeedback);
            }
        }
        // Filter by time range if specified
        if (timeRange) {
            allFeedback = allFeedback.filter(f => f.timestamp >= timeRange.start && f.timestamp <= timeRange.end);
        }
        if (allFeedback.length === 0) {
            return this.getEmptyAnalysis();
        }
        // Calculate average rating
        const ratingsWithValues = allFeedback.filter(f => f.rating !== undefined);
        const averageRating = ratingsWithValues.length > 0
            ? ratingsWithValues.reduce((sum, f) => sum + f.rating, 0) / ratingsWithValues.length
            : 0;
        // Calculate sentiment distribution
        const sentiments = allFeedback.filter(f => f.sentiment);
        const sentimentCounts = {
            positive: sentiments.filter(f => f.sentiment === 'positive').length,
            negative: sentiments.filter(f => f.sentiment === 'negative').length,
            neutral: sentiments.filter(f => f.sentiment === 'neutral').length
        };
        const totalSentiments = sentiments.length;
        const sentimentDistribution = {
            positive: totalSentiments > 0 ? sentimentCounts.positive / totalSentiments : 0,
            negative: totalSentiments > 0 ? sentimentCounts.negative / totalSentiments : 0,
            neutral: totalSentiments > 0 ? sentimentCounts.neutral / totalSentiments : 0
        };
        // Analyze common tags
        const tagCounts = new Map();
        for (const feedback of allFeedback) {
            if (feedback.tags) {
                for (const tag of feedback.tags) {
                    const tagData = tagCounts.get(tag) || { count: 0, sentiments: [] };
                    tagData.count++;
                    if (feedback.sentiment) {
                        tagData.sentiments.push(feedback.sentiment);
                    }
                    tagCounts.set(tag, tagData);
                }
            }
        }
        const commonTags = Array.from(tagCounts.entries())
            .map(([tag, data]) => ({
            tag,
            count: data.count,
            sentiment: this.getCommonSentiment(data.sentiments)
        }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);
        // Calculate trends
        const trends = this.calculateTrends(allFeedback);
        // Generate insights
        const insights = await this.generateInsights(allFeedback, averageRating, sentimentDistribution);
        return {
            averageRating,
            sentimentDistribution,
            commonTags,
            trends,
            insights
        };
    }
    /**
     * Learn from interactions and adapt behavior
     */
    async learnFromInteractions(userId) {
        const userFeedback = this.feedbackHistory.get(userId) || [];
        const learningPoints = [];
        const adaptations = [];
        // Analyze patterns in feedback
        const patterns = await this.identifyFeedbackPatterns(userFeedback);
        for (const pattern of patterns) {
            learningPoints.push({
                insight: pattern.description,
                confidence: pattern.confidence
            });
            // Generate adaptations based on patterns
            if (pattern.confidence > 0.7) {
                const adaptation = await this.generateAdaptation(pattern);
                if (adaptation) {
                    adaptations.push(adaptation);
                }
            }
        }
        // Store learning in OpenCog
        await this.opencog.learn({
            type: 'interaction_learning',
            userId,
            learningPoints,
            adaptations,
            timestamp: Date.now()
        });
        return { learningPoints, adaptations };
    }
    /**
     * Implement continuous improvement based on feedback
     */
    async implementContinuousImprovement() {
        // Analyze overall feedback to identify improvement opportunities
        const overallAnalysis = await this.analyzeFeedback();
        // Update learning objectives based on insights
        for (const insight of overallAnalysis.insights) {
            if (insight.type === 'improvement' && insight.confidence > 0.6) {
                await this.createOrUpdateLearningObjective(insight);
            }
        }
        // Check for completed objectives
        await this.updateObjectiveProgress();
        // Run active experiments
        await this.updateExperiments();
        return {
            objectives: Array.from(this.learningObjectives.values()),
            experiments: Array.from(this.activeExperiments.values()),
            improvements: this.improvements
        };
    }
    /**
     * Get feedback history for a user
     */
    getFeedbackHistory(userId, limit) {
        const userFeedback = this.feedbackHistory.get(userId) || [];
        return limit ? userFeedback.slice(-limit) : userFeedback;
    }
    /**
     * Get learning objectives
     */
    getLearningObjectives() {
        return Array.from(this.learningObjectives.values());
    }
    inferSentiment(rating) {
        if (rating >= 4)
            return 'positive';
        if (rating <= 2)
            return 'negative';
        return 'neutral';
    }
    inferRatingFromBehavior(behavior) {
        let rating = 3; // Start with neutral
        // Adjust based on completion rate
        if (behavior.completionRate !== undefined) {
            if (behavior.completionRate > 0.8)
                rating += 1;
            else if (behavior.completionRate < 0.3)
                rating -= 1;
        }
        // Adjust based on error rate
        if (behavior.errorRate !== undefined) {
            if (behavior.errorRate > 0.5)
                rating -= 1;
            else if (behavior.errorRate < 0.1)
                rating += 0.5;
        }
        // Adjust based on duration (too long might indicate confusion)
        if (behavior.duration !== undefined) {
            // Assuming expected duration is around 30 seconds
            const expectedDuration = 30000;
            if (behavior.duration > expectedDuration * 3)
                rating -= 0.5;
            else if (behavior.duration < expectedDuration * 0.5)
                rating += 0.5;
        }
        // Adjust based on repetition (too many might indicate difficulty)
        if (behavior.repetitionCount !== undefined && behavior.repetitionCount > 3) {
            rating -= 0.5;
        }
        return Math.max(1, Math.min(5, Math.round(rating)));
    }
    extractTagsFromBehavior(behavior) {
        const tags = [];
        if (behavior.completionRate !== undefined) {
            if (behavior.completionRate > 0.8)
                tags.push('successful');
            else if (behavior.completionRate < 0.3)
                tags.push('incomplete');
        }
        if (behavior.errorRate !== undefined) {
            if (behavior.errorRate > 0.3)
                tags.push('error-prone');
            else if (behavior.errorRate === 0)
                tags.push('error-free');
        }
        if (behavior.repetitionCount !== undefined && behavior.repetitionCount > 2) {
            tags.push('repeated');
        }
        return tags;
    }
    getEmptyAnalysis() {
        return {
            averageRating: 0,
            sentimentDistribution: { positive: 0, negative: 0, neutral: 0 },
            commonTags: [],
            trends: [],
            insights: []
        };
    }
    getCommonSentiment(sentiments) {
        const counts = { positive: 0, negative: 0, neutral: 0 };
        for (const sentiment of sentiments) {
            counts[sentiment]++;
        }
        return Object.entries(counts).reduce((a, b) => counts[a[0]] > counts[b[0]] ? a : b)[0];
    }
    calculateTrends(feedback) {
        // Simple trend calculation - compare last week to previous week
        const now = Date.now();
        const weekMs = 7 * 24 * 60 * 60 * 1000;
        const lastWeek = feedback.filter(f => f.timestamp > now - weekMs);
        const previousWeek = feedback.filter(f => f.timestamp > now - 2 * weekMs && f.timestamp <= now - weekMs);
        const trends = [];
        // Rating trend
        if (lastWeek.length > 0 && previousWeek.length > 0) {
            const lastWeekRating = lastWeek.filter(f => f.rating).reduce((sum, f) => sum + f.rating, 0) / lastWeek.filter(f => f.rating).length;
            const prevWeekRating = previousWeek.filter(f => f.rating).reduce((sum, f) => sum + f.rating, 0) / previousWeek.filter(f => f.rating).length;
            trends.push({
                period: 'week',
                metric: 'average_rating',
                value: lastWeekRating,
                change: lastWeekRating - prevWeekRating
            });
        }
        return trends;
    }
    async generateInsights(feedback, averageRating, sentimentDistribution) {
        const insights = [];
        // Low rating insight
        if (averageRating < 3) {
            insights.push({
                type: 'warning',
                description: 'Overall user satisfaction is below average',
                confidence: 0.9,
                action: 'investigate_low_ratings'
            });
        }
        // High negative sentiment
        if (sentimentDistribution.negative > 0.3) {
            insights.push({
                type: 'improvement',
                description: 'High negative sentiment detected - consider UX improvements',
                confidence: 0.8,
                action: 'improve_user_experience'
            });
        }
        // High positive sentiment
        if (sentimentDistribution.positive > 0.7) {
            insights.push({
                type: 'success',
                description: 'Users are generally satisfied with the experience',
                confidence: 0.9
            });
        }
        return insights;
    }
    async identifyFeedbackPatterns(feedback) {
        const patterns = [];
        // Pattern: Consistently low ratings for specific features
        const featureRatings = new Map();
        for (const f of feedback) {
            if (f.rating && f.context.feature) {
                const ratings = featureRatings.get(f.context.feature) || [];
                ratings.push(f.rating);
                featureRatings.set(f.context.feature, ratings);
            }
        }
        for (const [feature, ratings] of featureRatings.entries()) {
            if (ratings.length >= 3) {
                const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length;
                if (avgRating < 3) {
                    patterns.push({
                        description: `Feature "${feature}" consistently receives low ratings`,
                        confidence: Math.min(0.9, (3 - avgRating) / 2),
                        pattern: { type: 'low_feature_rating', feature, avgRating, count: ratings.length }
                    });
                }
            }
        }
        return patterns;
    }
    async generateAdaptation(pattern) {
        if (pattern.pattern.type === 'low_feature_rating') {
            return {
                feature: pattern.pattern.feature,
                change: 'Improve user interface and interaction flow',
                reason: `Low average rating of ${pattern.pattern.avgRating.toFixed(1)} from ${pattern.pattern.count} users`
            };
        }
        return null;
    }
    async analyzeFeedbackAndImprove(userId, feedback) {
        // Quick analysis for immediate improvements
        if (feedback.rating && feedback.rating <= 2) {
            // Low rating - immediate attention needed
            await this.opencog.learn({
                type: 'urgent_feedback',
                userId,
                feedback,
                priority: 'high'
            });
        }
    }
    async createOrUpdateLearningObjective(insight) {
        const objectiveId = `obj_${insight.description.replace(/\s+/g, '_').toLowerCase()}`;
        if (!this.learningObjectives.has(objectiveId)) {
            this.learningObjectives.set(objectiveId, {
                id: objectiveId,
                name: insight.description,
                description: insight.action || 'Improve based on user feedback',
                metrics: ['user_satisfaction', 'error_rate'],
                targetValue: 4.0,
                currentValue: 0,
                status: 'active',
                progress: 0
            });
        }
    }
    async updateObjectiveProgress() {
        for (const objective of this.learningObjectives.values()) {
            // Simulate progress updates
            objective.progress = Math.min(100, objective.progress + Math.random() * 10);
            if (objective.progress >= 100) {
                objective.status = 'completed';
            }
        }
    }
    async updateExperiments() {
        // Update active experiments
        for (const experiment of this.activeExperiments.values()) {
            if (experiment.status === 'running') {
                // Check if experiment should be completed
                const duration = Date.now() - experiment.startDate;
                if (duration > 7 * 24 * 60 * 60 * 1000) { // 7 days
                    experiment.status = 'completed';
                    experiment.endDate = Date.now();
                    experiment.results = { success: Math.random() > 0.5 };
                }
            }
        }
    }
};
exports.FeedbackIntegration = FeedbackIntegration;
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], FeedbackIntegration.prototype, "opencog", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(cognitive_personalization_1.CognitivePersonalization),
    tslib_1.__metadata("design:type", cognitive_personalization_1.CognitivePersonalization)
], FeedbackIntegration.prototype, "personalization", void 0);
exports.FeedbackIntegration = FeedbackIntegration = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], FeedbackIntegration);
//# sourceMappingURL=feedback-integration.js.map