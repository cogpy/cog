"use strict";
/*
 * Copyright (C) 2024 Theia contributors.
 *
 * Licensed under the Eclipse Public License 2.0 (EPL-2.0);
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at http://www.eclipse.org/legal/epl-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrontendCommunityEnhancementService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const community_enhancement_1 = require("../common/community-enhancement");
/**
 * Frontend implementation of CommunityEnhancementService with UI integration
 */
let FrontendCommunityEnhancementService = class FrontendCommunityEnhancementService extends community_enhancement_1.CommunityEnhancementService {
    /**
     * Submit enhancement with UI validation
     */
    async submitEnhancementWithValidation(request) {
        // Validate input
        if (!request.title || request.title.trim().length < 10) {
            throw new Error('Enhancement title must be at least 10 characters long');
        }
        if (!request.description || request.description.trim().length < 50) {
            throw new Error('Enhancement description must be at least 50 characters long');
        }
        try {
            const enhancementId = await this.submitEnhancement(request);
            // Show success notification
            this.showNotification('success', `Enhancement request submitted successfully! ID: ${enhancementId}`);
            return enhancementId;
        }
        catch (error) {
            this.showNotification('error', `Failed to submit enhancement: ${error}`);
            throw error;
        }
    }
    /**
     * Submit contribution with file validation
     */
    async submitContributionWithValidation(contribution, files) {
        // Validate contribution
        if (!contribution.title || contribution.title.trim().length < 5) {
            throw new Error('Contribution title must be at least 5 characters long');
        }
        // Validate files for certain contribution types
        if (contribution.type === 'plugin' && (!files || files.length === 0)) {
            throw new Error('Plugin contributions must include at least one file');
        }
        try {
            const contributionId = await this.submitContribution(contribution);
            // If files are provided, simulate file upload
            if (files && files.length > 0) {
                await this.uploadContributionFiles(contributionId, files);
            }
            this.showNotification('success', `Contribution submitted successfully! ID: ${contributionId}`);
            return contributionId;
        }
        catch (error) {
            this.showNotification('error', `Failed to submit contribution: ${error}`);
            throw error;
        }
    }
    /**
     * Get enhanced community statistics with UI formatting
     */
    getFormattedCommunityStats() {
        const stats = this.getCommunityStats();
        return {
            summary: `${stats.enhancements.total} enhancement requests, ${stats.contributions.total} contributions, ${stats.engagement.activeContributors} active contributors`,
            details: {
                enhancements: [
                    {
                        label: 'Total Requests',
                        value: stats.enhancements.total.toString(),
                        trend: 'up'
                    },
                    {
                        label: 'In Progress',
                        value: (stats.enhancements.byStatus['in-progress'] || 0).toString(),
                        trend: 'stable'
                    },
                    {
                        label: 'Completed',
                        value: (stats.enhancements.byStatus['deployed'] || 0).toString(),
                        trend: 'up'
                    }
                ],
                contributions: [
                    {
                        label: 'Total Contributions',
                        value: stats.contributions.total.toString(),
                        trend: 'up'
                    },
                    {
                        label: 'Pending Review',
                        value: (stats.contributions.byStatus['pending'] || 0).toString(),
                        trend: 'stable'
                    },
                    {
                        label: 'Accepted',
                        value: (stats.contributions.byStatus['accepted'] || 0).toString(),
                        trend: 'up'
                    }
                ],
                engagement: [
                    {
                        label: 'Active Contributors',
                        value: stats.engagement.activeContributors.toString(),
                        trend: 'up'
                    },
                    {
                        label: 'Total Votes',
                        value: stats.engagement.totalVotes.toString(),
                        trend: 'up'
                    },
                    {
                        label: 'Avg Response Time',
                        value: `${stats.engagement.averageResponseTime} days`,
                        trend: 'down'
                    }
                ]
            }
        };
    }
    /**
     * Get roadmap data for UI visualization
     */
    getVisualizationData() {
        const releases = this.getReleases();
        const enhancements = this.getEnhancements();
        // Timeline data
        const timeline = releases.map(release => ({
            date: release.releaseDate.toISOString().split('T')[0],
            version: release.version,
            features: release.features.length,
            improvements: release.improvements.length + release.cognitiveEnhancements.length
        }));
        // Category distribution
        const categoryCount = new Map();
        const totalEnhancements = enhancements.length;
        enhancements.forEach(enhancement => {
            categoryCount.set(enhancement.category, (categoryCount.get(enhancement.category) || 0) + 1);
        });
        const categoryDistribution = Array.from(categoryCount.entries()).map(([category, count]) => ({
            category,
            count,
            percentage: Math.round((count / totalEnhancements) * 100)
        }));
        // Priority matrix
        const priorityStats = new Map();
        enhancements.forEach(enhancement => {
            const current = priorityStats.get(enhancement.priority) || { count: 0, totalVotes: 0 };
            current.count++;
            current.totalVotes += enhancement.votes;
            priorityStats.set(enhancement.priority, current);
        });
        const priorityMatrix = Array.from(priorityStats.entries()).map(([priority, stats]) => ({
            priority,
            count: stats.count,
            averageVotes: stats.count > 0 ? Math.round(stats.totalVotes / stats.count) : 0
        }));
        return {
            timeline,
            categoryDistribution,
            priorityMatrix
        };
    }
    async uploadContributionFiles(contributionId, files) {
        // Simulate file upload process
        console.log(`Uploading ${files.length} files for contribution ${contributionId}`);
        for (const file of files) {
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                throw new Error(`File ${file.name} is too large. Maximum size is 10MB.`);
            }
            // Validate file type
            const allowedTypes = ['.js', '.ts', '.json', '.md', '.txt', '.yml', '.yaml'];
            const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
            if (!allowedTypes.includes(fileExtension)) {
                throw new Error(`File type ${fileExtension} is not allowed for ${file.name}`);
            }
        }
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log(`Successfully uploaded ${files.length} files for contribution ${contributionId}`);
    }
    showNotification(type, message) {
        // Try to use Theia's notification service if available
        if (typeof window !== 'undefined') {
            const theiaNotificationService = window.theiaNotificationService;
            if (theiaNotificationService) {
                switch (type) {
                    case 'success':
                        theiaNotificationService.info(message);
                        break;
                    case 'error':
                        theiaNotificationService.error(message);
                        break;
                    case 'info':
                        theiaNotificationService.info(message);
                        break;
                }
                return;
            }
        }
        // Fallback to console
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
};
exports.FrontendCommunityEnhancementService = FrontendCommunityEnhancementService;
exports.FrontendCommunityEnhancementService = FrontendCommunityEnhancementService = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], FrontendCommunityEnhancementService);
//# sourceMappingURL=frontend-community-enhancement.js.map