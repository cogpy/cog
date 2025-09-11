"use strict";
/*
 * Copyright (C) 2024 Theia contributors.
 *
 * Licensed under the Eclipse Public License 2.0 (EPL-2.0);
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at http://www.eclipse.org/legal/epl-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommunityEnhancementService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const feedback_integration_1 = require("./feedback-integration");
const production_monitoring_1 = require("./production-monitoring");
/**
 * Community building and continuous enhancement service
 */
let CommunityEnhancementService = class CommunityEnhancementService {
    constructor() {
        this.enhancements = new Map();
        this.contributions = new Map();
        this.releases = [];
    }
    /**
     * Submit an enhancement request
     */
    async submitEnhancement(request) {
        const id = this.generateId('enhancement');
        const enhancement = {
            ...request,
            id,
            submittedAt: new Date(),
            votes: 0,
            feedback: [],
            status: 'submitted'
        };
        this.enhancements.set(id, enhancement);
        this.monitoringService.log('info', 'community', `New enhancement request submitted: ${request.title}`, {
            enhancementId: id,
            category: request.category,
            priority: request.priority
        });
        // Auto-analyze enhancement based on existing feedback
        await this.analyzeEnhancement(enhancement);
        return id;
    }
    /**
     * Vote for an enhancement
     */
    async voteForEnhancement(enhancementId, userId) {
        const enhancement = this.enhancements.get(enhancementId);
        if (!enhancement) {
            throw new Error(`Enhancement ${enhancementId} not found`);
        }
        enhancement.votes++;
        this.enhancements.set(enhancementId, enhancement);
        this.monitoringService.log('info', 'community', `Vote cast for enhancement: ${enhancement.title}`, {
            enhancementId,
            userId,
            totalVotes: enhancement.votes
        });
        // Check if enhancement should be prioritized based on votes
        if (enhancement.votes >= 10 && enhancement.priority === 'low') {
            enhancement.priority = 'medium';
            this.monitoringService.log('info', 'community', `Enhancement ${enhancementId} priority upgraded due to votes`);
        }
    }
    /**
     * Submit a community contribution
     */
    async submitContribution(contribution) {
        const id = this.generateId('contribution');
        const contrib = {
            ...contribution,
            id,
            submittedAt: new Date(),
            status: 'pending',
            reviewComments: []
        };
        this.contributions.set(id, contrib);
        this.monitoringService.log('info', 'community', `New contribution submitted: ${contribution.title}`, {
            contributionId: id,
            type: contribution.type,
            contributor: contribution.contributor
        });
        return id;
    }
    /**
     * Review and accept/reject contribution
     */
    async reviewContribution(contributionId, decision, comments) {
        const contribution = this.contributions.get(contributionId);
        if (!contribution) {
            throw new Error(`Contribution ${contributionId} not found`);
        }
        contribution.status = decision === 'accept' ? 'accepted' : 'rejected';
        contribution.reviewComments = comments;
        this.contributions.set(contributionId, contribution);
        this.monitoringService.log('info', 'community', `Contribution ${decision}: ${contribution.title}`, {
            contributionId,
            decision,
            comments
        });
        if (decision === 'accept') {
            // Generate enhancement request from accepted contribution
            await this.submitEnhancement({
                title: `Implement: ${contribution.title}`,
                description: `Community contribution: ${contribution.description}`,
                category: this.mapContributionTypeToCategory(contribution.type),
                priority: 'medium',
                submittedBy: contribution.contributor,
                estimatedEffort: 'medium'
            });
        }
    }
    /**
     * Plan next release based on feedback and enhancements
     */
    async planNextRelease(targetVersion) {
        // Analyze feedback trends
        const feedbackAnalysis = await this.feedbackService.analyzeFeedback();
        // Get recent usage analytics
        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
        const usageAnalytics = await this.monitoringService.generateUsageAnalytics(startDate, endDate);
        // Select enhancements for release
        const selectedEnhancements = this.selectEnhancementsForRelease(feedbackAnalysis, usageAnalytics);
        const releaseInfo = {
            version: targetVersion,
            releaseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            features: [],
            improvements: [],
            bugFixes: [],
            cognitiveEnhancements: [],
            breakingChanges: []
        };
        // Categorize enhancements
        for (const enhancement of selectedEnhancements) {
            enhancement.status = 'approved';
            enhancement.targetVersion = targetVersion;
            this.enhancements.set(enhancement.id, enhancement);
            switch (enhancement.category) {
                case 'feature':
                    releaseInfo.features.push(enhancement.title);
                    break;
                case 'performance':
                    releaseInfo.improvements.push(enhancement.title);
                    break;
                case 'cognitive':
                    releaseInfo.cognitiveEnhancements.push(enhancement.title);
                    break;
                case 'usability':
                    releaseInfo.improvements.push(enhancement.title);
                    break;
                case 'documentation':
                    // Documentation improvements don't require release notes
                    break;
            }
        }
        // Add items based on feedback analysis
        if (feedbackAnalysis.insights.some(i => i.type === 'performance')) {
            releaseInfo.improvements.push('Performance optimizations based on user feedback');
        }
        if (feedbackAnalysis.insights.some(i => i.type === 'cognitive')) {
            releaseInfo.cognitiveEnhancements.push('Enhanced cognitive reasoning capabilities');
        }
        this.releases.push(releaseInfo);
        this.monitoringService.log('info', 'community', `Release ${targetVersion} planned`, {
            releaseInfo,
            selectedEnhancements: selectedEnhancements.length
        });
        return releaseInfo;
    }
    /**
     * Get community statistics
     */
    getCommunityStats() {
        const enhancementsByStatus = {};
        const enhancementsByCategory = {};
        let totalVotes = 0;
        for (const enhancement of this.enhancements.values()) {
            enhancementsByStatus[enhancement.status] = (enhancementsByStatus[enhancement.status] || 0) + 1;
            enhancementsByCategory[enhancement.category] = (enhancementsByCategory[enhancement.category] || 0) + 1;
            totalVotes += enhancement.votes;
        }
        const contributionsByType = {};
        const contributionsByStatus = {};
        const contributors = new Set();
        for (const contribution of this.contributions.values()) {
            contributionsByType[contribution.type] = (contributionsByType[contribution.type] || 0) + 1;
            contributionsByStatus[contribution.status] = (contributionsByStatus[contribution.status] || 0) + 1;
            contributors.add(contribution.contributor);
        }
        return {
            enhancements: {
                total: this.enhancements.size,
                byStatus: enhancementsByStatus,
                byCategory: enhancementsByCategory
            },
            contributions: {
                total: this.contributions.size,
                byType: contributionsByType,
                byStatus: contributionsByStatus
            },
            engagement: {
                totalVotes,
                activeContributors: contributors.size,
                averageResponseTime: 2.5 // days - simplified calculation
            }
        };
    }
    /**
     * Get enhancement requests
     */
    getEnhancements(status, category) {
        let enhancements = Array.from(this.enhancements.values());
        if (status) {
            enhancements = enhancements.filter(e => e.status === status);
        }
        if (category) {
            enhancements = enhancements.filter(e => e.category === category);
        }
        return enhancements.sort((a, b) => {
            // Sort by priority, then by votes, then by date
            const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            }
            if (a.votes !== b.votes) {
                return b.votes - a.votes;
            }
            return b.submittedAt.getTime() - a.submittedAt.getTime();
        });
    }
    /**
     * Get community contributions
     */
    getContributions(type, status) {
        let contributions = Array.from(this.contributions.values());
        if (type) {
            contributions = contributions.filter(c => c.type === type);
        }
        if (status) {
            contributions = contributions.filter(c => c.status === status);
        }
        return contributions.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
    }
    /**
     * Get release history
     */
    getReleases() {
        return this.releases.sort((a, b) => b.releaseDate.getTime() - a.releaseDate.getTime());
    }
    async analyzeEnhancement(enhancement) {
        // Use feedback integration to analyze if this enhancement aligns with user needs
        const feedbackAnalysis = await this.feedbackService.analyzeFeedback();
        // Check if enhancement addresses common feedback themes
        const relatedInsights = feedbackAnalysis.insights.filter(insight => insight.description.toLowerCase().includes(enhancement.title.toLowerCase()) ||
            insight.description.toLowerCase().includes(enhancement.description.toLowerCase()));
        if (relatedInsights.length > 0) {
            enhancement.priority = 'high';
            enhancement.feedback.push('Auto-prioritized: Addresses common user feedback themes');
            this.enhancements.set(enhancement.id, enhancement);
        }
    }
    selectEnhancementsForRelease(feedbackAnalysis, usageAnalytics) {
        const candidates = Array.from(this.enhancements.values())
            .filter(e => e.status === 'submitted' || e.status === 'reviewing')
            .sort((a, b) => {
            // Prioritize by votes, priority, and alignment with feedback
            const scoreA = this.calculateEnhancementScore(a, feedbackAnalysis, usageAnalytics);
            const scoreB = this.calculateEnhancementScore(b, feedbackAnalysis, usageAnalytics);
            return scoreB - scoreA;
        });
        // Select top enhancements that fit within release capacity
        const selected = [];
        let totalEffort = 0;
        const maxEffort = 20; // Arbitrary release capacity
        for (const enhancement of candidates) {
            const effort = this.getEffortPoints(enhancement.estimatedEffort);
            if (totalEffort + effort <= maxEffort) {
                selected.push(enhancement);
                totalEffort += effort;
            }
        }
        return selected;
    }
    calculateEnhancementScore(enhancement, feedbackAnalysis, usageAnalytics) {
        let score = 0;
        // Vote weight
        score += enhancement.votes * 2;
        // Priority weight
        const priorityWeight = { critical: 100, high: 50, medium: 25, low: 10 };
        score += priorityWeight[enhancement.priority];
        // Category weight based on usage analytics
        if (enhancement.category === 'cognitive' && usageAnalytics.cognitive.totalOperations > 100) {
            score += 30; // High cognitive usage
        }
        if (enhancement.category === 'performance' && usageAnalytics.cognitive.averageResponseTime > 200) {
            score += 40; // Performance issues detected
        }
        // Feedback alignment
        const alignmentBonus = feedbackAnalysis.insights.filter((insight) => insight.description.toLowerCase().includes(enhancement.title.toLowerCase())).length * 20;
        score += alignmentBonus;
        return score;
    }
    getEffortPoints(effort) {
        const effortPoints = { small: 1, medium: 3, large: 8, 'extra-large': 13 };
        return effortPoints[effort];
    }
    mapContributionTypeToCategory(type) {
        const mapping = {
            documentation: 'documentation',
            tutorial: 'documentation',
            example: 'usability',
            plugin: 'feature',
            improvement: 'performance'
        };
        return mapping[type];
    }
    generateId(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
};
exports.CommunityEnhancementService = CommunityEnhancementService;
tslib_1.__decorate([
    (0, inversify_1.inject)(feedback_integration_1.FeedbackIntegration),
    tslib_1.__metadata("design:type", feedback_integration_1.FeedbackIntegration)
], CommunityEnhancementService.prototype, "feedbackService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(production_monitoring_1.ProductionMonitoringService),
    tslib_1.__metadata("design:type", production_monitoring_1.ProductionMonitoringService)
], CommunityEnhancementService.prototype, "monitoringService", void 0);
exports.CommunityEnhancementService = CommunityEnhancementService = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CommunityEnhancementService);
//# sourceMappingURL=community-enhancement.js.map