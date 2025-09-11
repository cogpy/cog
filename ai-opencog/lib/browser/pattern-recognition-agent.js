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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatternRecognitionAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const agent_1 = require("@theia/ai-core/lib/common/agent");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Pattern Recognition Agent for code pattern detection,
 * behavioral pattern analysis, and project evolution tracking
 */
let PatternRecognitionAgent = class PatternRecognitionAgent extends agent_1.Agent {
    constructor(opencog) {
        super('pattern-recognition', 'Pattern Recognition Agent', 'Detects code patterns, behaviors, and project evolution');
        this.opencog = opencog;
    }
    /**
     * Detect code patterns in source code
     */
    async detectCodePatterns(code, fileUri) {
        const patternInput = {
            data: code,
            context: {
                fileUri,
                language: this.detectLanguage(fileUri),
                timestamp: Date.now()
            },
            scope: 'file',
            options: {
                maxResults: 10,
                minConfidence: 0.5,
                patternTypes: ['design-pattern', 'anti-pattern', 'code-smell']
            }
        };
        return await this.opencog.recognizePatterns(patternInput);
    }
    /**
     * Analyze behavioral patterns in development workflow
     */
    async analyzeBehavioralPatterns(actions) {
        const behaviorData = JSON.stringify(actions);
        const patternInput = {
            data: behaviorData,
            context: {
                type: 'behavioral',
                timespan: this.calculateTimespan(actions),
                actionCount: actions.length
            },
            scope: 'session',
            options: {
                maxResults: 5,
                minConfidence: 0.3,
                patternTypes: ['workflow-pattern', 'usage-pattern']
            }
        };
        return await this.opencog.recognizePatterns(patternInput);
    }
    /**
     * Track project evolution patterns over time
     */
    async trackProjectEvolution(commitHistory) {
        const evolutionData = this.prepareEvolutionData(commitHistory);
        const patternInput = {
            data: JSON.stringify(evolutionData),
            context: {
                type: 'evolution',
                timespan: this.calculateCommitTimespan(commitHistory),
                commitCount: commitHistory.length
            },
            scope: 'project',
            options: {
                maxResults: 8,
                minConfidence: 0.4,
                patternTypes: ['growth-pattern', 'refactoring-pattern', 'maintenance-pattern']
            }
        };
        return await this.opencog.recognizePatterns(patternInput);
    }
    /**
     * Generate pattern-based recommendations
     */
    async generatePatternRecommendations(patterns) {
        const recommendations = [];
        for (const pattern of patterns) {
            switch (pattern.pattern.type) {
                case 'design-pattern':
                    if (pattern.confidence > 0.7) {
                        recommendations.push(`Strong ${pattern.pattern.name} pattern detected. Consider documenting this pattern for team awareness.`);
                    }
                    break;
                case 'anti-pattern':
                    recommendations.push(`Anti-pattern "${pattern.pattern.name}" detected. Consider refactoring to improve code quality.`);
                    break;
                case 'code-smell':
                    recommendations.push(`Code smell "${pattern.pattern.name}" found. Review for potential improvements.`);
                    break;
                case 'workflow-pattern':
                    recommendations.push(`Workflow pattern "${pattern.pattern.name}" identified. This could be automated or optimized.`);
                    break;
                case 'growth-pattern':
                    recommendations.push(`Project growth pattern shows "${pattern.pattern.name}". Plan accordingly for scaling.`);
                    break;
            }
        }
        return recommendations;
    }
    detectLanguage(fileUri) {
        var _a;
        const extension = (_a = fileUri.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase();
        const languageMap = {
            'ts': 'typescript',
            'js': 'javascript',
            'py': 'python',
            'java': 'java',
            'cpp': 'cpp',
            'c': 'c'
        };
        return languageMap[extension || ''] || 'unknown';
    }
    calculateTimespan(actions) {
        if (actions.length < 2)
            return 0;
        const sorted = actions.sort((a, b) => a.timestamp - b.timestamp);
        return sorted[sorted.length - 1].timestamp - sorted[0].timestamp;
    }
    calculateCommitTimespan(commits) {
        if (commits.length < 2)
            return 0;
        const sorted = commits.sort((a, b) => a.timestamp - b.timestamp);
        return sorted[sorted.length - 1].timestamp - sorted[0].timestamp;
    }
    prepareEvolutionData(commitHistory) {
        return {
            totalCommits: commitHistory.length,
            averageFilesPerCommit: commitHistory.reduce((sum, c) => sum + c.files.length, 0) / commitHistory.length,
            messagePatterns: this.extractMessagePatterns(commitHistory.map(c => c.message)),
            fileChangeFrequency: this.calculateFileChangeFrequency(commitHistory)
        };
    }
    extractMessagePatterns(messages) {
        const patterns = {};
        const commonPrefixes = ['feat:', 'fix:', 'docs:', 'style:', 'refactor:', 'test:', 'chore:'];
        for (const message of messages) {
            for (const prefix of commonPrefixes) {
                if (message.toLowerCase().indexOf(prefix) === 0) {
                    patterns[prefix] = (patterns[prefix] || 0) + 1;
                    break;
                }
            }
        }
        return patterns;
    }
    calculateFileChangeFrequency(commitHistory) {
        const frequency = {};
        for (const commit of commitHistory) {
            for (const file of commit.files) {
                frequency[file] = (frequency[file] || 0) + 1;
            }
        }
        return frequency;
    }
};
exports.PatternRecognitionAgent = PatternRecognitionAgent;
exports.PatternRecognitionAgent = PatternRecognitionAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__metadata("design:paramtypes", [Object])
], PatternRecognitionAgent);
//# sourceMappingURL=pattern-recognition-agent.js.map