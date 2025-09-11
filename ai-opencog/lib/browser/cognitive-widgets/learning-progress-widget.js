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
var LearningProgressWidget_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningProgressWidget = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const nls_1 = require("@theia/core/lib/common/nls");
const disposable_1 = require("@theia/core/lib/common/disposable");
const user_behavior_learning_agent_1 = require("../user-behavior-learning-agent");
const enhanced_learning_agent_1 = require("../enhanced-learning-agent");
const opencog_service_1 = require("../../common/opencog-service");
const React = tslib_1.__importStar(require("@theia/core/shared/react"));
let LearningProgressWidget = LearningProgressWidget_1 = class LearningProgressWidget extends browser_1.BaseWidget {
    constructor() {
        super(...arguments);
        this.toDispose = new disposable_1.DisposableCollection();
    }
    init() {
        this.id = LearningProgressWidget_1.ID;
        this.title.label = LearningProgressWidget_1.LABEL;
        this.title.caption = LearningProgressWidget_1.LABEL;
        this.title.iconClass = (0, browser_1.codicon)('graph-line');
        this.title.closable = true;
        this.startPeriodicUpdates();
        this.update();
    }
    onActivateRequest(msg) {
        super.onActivateRequest(msg);
        this.node.focus();
        this.refreshLearningData();
    }
    startPeriodicUpdates() {
        this.refreshLearningData();
        this.updateInterval = setInterval(() => {
            this.refreshLearningData();
        }, 30000); // Update every 30 seconds
    }
    async refreshLearningData() {
        try {
            // Simulate getting learning progress data from cognitive services
            this.data = {
                overallProgress: 75,
                learningAreas: [
                    {
                        name: 'Code Patterns',
                        progress: 85,
                        confidence: 0.92,
                        lastUpdated: '2 minutes ago',
                        category: 'coding'
                    },
                    {
                        name: 'User Behavior',
                        progress: 70,
                        confidence: 0.78,
                        lastUpdated: '5 minutes ago',
                        category: 'behavior'
                    },
                    {
                        name: 'Preferences',
                        progress: 65,
                        confidence: 0.85,
                        lastUpdated: '1 minute ago',
                        category: 'preferences'
                    },
                    {
                        name: 'Development Patterns',
                        progress: 80,
                        confidence: 0.88,
                        lastUpdated: '3 minutes ago',
                        category: 'patterns'
                    }
                ],
                recentLearnings: [
                    {
                        timestamp: '2 minutes ago',
                        description: 'Learned preference for functional programming style',
                        impact: 'medium',
                        category: 'Coding Style'
                    },
                    {
                        timestamp: '5 minutes ago',
                        description: 'Adapted to frequent refactoring workflow',
                        impact: 'high',
                        category: 'Workflow'
                    },
                    {
                        timestamp: '8 minutes ago',
                        description: 'Recognized pattern in error handling approach',
                        impact: 'medium',
                        category: 'Patterns'
                    }
                ],
                adaptationStrategies: [
                    {
                        name: 'Code Suggestion Personalization',
                        description: 'Tailored suggestions based on coding style',
                        effectiveness: 0.89,
                        active: true
                    },
                    {
                        name: 'Workflow Optimization',
                        description: 'Adaptive assistance based on work patterns',
                        effectiveness: 0.76,
                        active: true
                    },
                    {
                        name: 'Context-Aware Help',
                        description: 'Contextual assistance based on current task',
                        effectiveness: 0.82,
                        active: false
                    }
                ],
                learningStats: {
                    totalInteractions: 1247,
                    patternsLearned: 38,
                    adaptationsMade: 156,
                    accuracyImprovement: 23.5
                }
            };
            this.update();
        }
        catch (error) {
            console.error('Failed to refresh learning data:', error);
        }
    }
    render() {
        if (!this.data) {
            return (React.createElement("div", { className: 'learning-progress-widget loading' },
                React.createElement("div", { className: 'loading-section' },
                    React.createElement("div", { className: 'loading-message' },
                        React.createElement("i", { className: (0, browser_1.codicon)('loading') }),
                        React.createElement("span", null, "Loading learning progress...")))));
        }
        return (React.createElement("div", { className: 'learning-progress-widget' },
            React.createElement("div", { className: 'progress-overview' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('graph-line') }),
                    "Overall Learning Progress"),
                React.createElement("div", { className: 'overall-progress' },
                    React.createElement("div", { className: 'progress-circle' },
                        React.createElement("svg", { viewBox: "0 0 36 36", className: "circular-chart" },
                            React.createElement("path", { className: "circle-bg", d: "M18 2.0845\n                                      a 15.9155 15.9155 0 0 1 0 31.831\n                                      a 15.9155 15.9155 0 0 1 0 -31.831" }),
                            React.createElement("path", { className: "circle", strokeDasharray: `${this.data.overallProgress}, 100`, d: "M18 2.0845\n                                      a 15.9155 15.9155 0 0 1 0 31.831\n                                      a 15.9155 15.9155 0 0 1 0 -31.831" }),
                            React.createElement("text", { x: "18", y: "20.35", className: "percentage" },
                                this.data.overallProgress,
                                "%"))),
                    React.createElement("div", { className: 'progress-stats' },
                        React.createElement("div", { className: 'stat-item' },
                            React.createElement("span", { className: 'stat-value' }, this.data.learningStats.totalInteractions),
                            React.createElement("span", { className: 'stat-label' }, "Interactions")),
                        React.createElement("div", { className: 'stat-item' },
                            React.createElement("span", { className: 'stat-value' }, this.data.learningStats.patternsLearned),
                            React.createElement("span", { className: 'stat-label' }, "Patterns Learned"))))),
            React.createElement("div", { className: 'learning-areas' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('organization') }),
                    "Learning Areas"),
                React.createElement("div", { className: 'areas-list' }, this.data.learningAreas.map((area, index) => (React.createElement("div", { key: index, className: 'area-item' },
                    React.createElement("div", { className: 'area-header' },
                        React.createElement("span", { className: 'area-name' }, area.name),
                        React.createElement("span", { className: 'area-category' }, area.category),
                        React.createElement("span", { className: 'area-updated' }, area.lastUpdated)),
                    React.createElement("div", { className: 'area-progress' },
                        React.createElement("div", { className: 'progress-bar' },
                            React.createElement("div", { className: 'progress-fill', style: { width: `${area.progress}%` } })),
                        React.createElement("span", { className: 'progress-text' },
                            area.progress,
                            "%")),
                    React.createElement("div", { className: 'area-confidence' },
                        React.createElement("i", { className: (0, browser_1.codicon)('verified') }),
                        React.createElement("span", null,
                            "Confidence: ",
                            Math.round(area.confidence * 100),
                            "%"))))))),
            React.createElement("div", { className: 'recent-learnings' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('history') }),
                    "Recent Learnings"),
                React.createElement("div", { className: 'learnings-list' }, this.data.recentLearnings.map((learning, index) => (React.createElement("div", { key: index, className: `learning-item impact-${learning.impact}` },
                    React.createElement("div", { className: 'learning-timestamp' }, learning.timestamp),
                    React.createElement("div", { className: 'learning-content' },
                        React.createElement("span", { className: 'learning-description' }, learning.description),
                        React.createElement("div", { className: 'learning-meta' },
                            React.createElement("span", { className: 'learning-category' }, learning.category),
                            React.createElement("span", { className: `learning-impact impact-${learning.impact}` },
                                learning.impact,
                                " impact")))))))),
            React.createElement("div", { className: 'adaptation-strategies' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('settings-gear') }),
                    "Adaptation Strategies"),
                React.createElement("div", { className: 'strategies-list' }, this.data.adaptationStrategies.map((strategy, index) => (React.createElement("div", { key: index, className: 'strategy-item' },
                    React.createElement("div", { className: 'strategy-header' },
                        React.createElement("div", { className: 'strategy-name-status' },
                            React.createElement("span", { className: 'strategy-name' }, strategy.name),
                            React.createElement("span", { className: `strategy-status ${strategy.active ? 'active' : 'inactive'}` },
                                React.createElement("i", { className: (0, browser_1.codicon)(strategy.active ? 'check' : 'circle-outline') }),
                                strategy.active ? 'Active' : 'Inactive')),
                        React.createElement("span", { className: 'strategy-effectiveness' },
                            Math.round(strategy.effectiveness * 100),
                            "% effective")),
                    React.createElement("p", { className: 'strategy-description' }, strategy.description))))))));
    }
    dispose() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        super.dispose();
        this.toDispose.dispose();
    }
};
exports.LearningProgressWidget = LearningProgressWidget;
LearningProgressWidget.ID = 'cognitive.learning-progress';
LearningProgressWidget.LABEL = nls_1.nls.localize('theia/ai/cognitive/learningProgress', 'Learning Progress');
tslib_1.__decorate([
    (0, inversify_1.inject)(user_behavior_learning_agent_1.UserBehaviorLearningAgent),
    tslib_1.__metadata("design:type", user_behavior_learning_agent_1.UserBehaviorLearningAgent)
], LearningProgressWidget.prototype, "userBehaviorAgent", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(enhanced_learning_agent_1.LearningAgent),
    tslib_1.__metadata("design:type", enhanced_learning_agent_1.LearningAgent)
], LearningProgressWidget.prototype, "learningAgent", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], LearningProgressWidget.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], LearningProgressWidget.prototype, "init", null);
exports.LearningProgressWidget = LearningProgressWidget = LearningProgressWidget_1 = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], LearningProgressWidget);
//# sourceMappingURL=learning-progress-widget.js.map