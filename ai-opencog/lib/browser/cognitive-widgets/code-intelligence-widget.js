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
var CodeIntelligenceWidget_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeIntelligenceWidget = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const nls_1 = require("@theia/core/lib/common/nls");
const disposable_1 = require("@theia/core/lib/common/disposable");
const real_time_analyzer_1 = require("../real-time-analyzer");
const opencog_service_1 = require("../../common/opencog-service");
const React = tslib_1.__importStar(require("@theia/core/shared/react"));
let CodeIntelligenceWidget = CodeIntelligenceWidget_1 = class CodeIntelligenceWidget extends browser_1.BaseWidget {
    constructor() {
        super(...arguments);
        this.toDispose = new disposable_1.DisposableCollection();
    }
    init() {
        this.id = CodeIntelligenceWidget_1.ID;
        this.title.label = CodeIntelligenceWidget_1.LABEL;
        this.title.caption = CodeIntelligenceWidget_1.LABEL;
        this.title.iconClass = (0, browser_1.codicon)('graph');
        this.title.closable = true;
        this.toDispose.push(this.realTimeAnalyzer.onAnalysisCompleted((result) => {
            this.updateData(result);
        }));
        this.update();
    }
    onActivateRequest(msg) {
        super.onActivateRequest(msg);
        this.node.focus();
    }
    updateData(analysisResult) {
        this.data = {
            qualityScore: Math.round(analysisResult.qualityMetrics.score * 100),
            complexity: Math.round(analysisResult.qualityMetrics.complexity * 100),
            maintainability: Math.round(analysisResult.qualityMetrics.maintainability * 100),
            performance: Math.round(analysisResult.qualityMetrics.performance * 100),
            issues: analysisResult.issues.map(issue => ({
                type: issue.type,
                severity: issue.severity,
                message: issue.message,
                line: issue.line
            })),
            recommendations: analysisResult.recommendations.slice(0, 5), // Limit to 5 recommendations
            patterns: analysisResult.patterns.map(pattern => ({
                name: pattern.name || 'Unknown Pattern',
                confidence: pattern.confidence || 0.5,
                description: pattern.description || 'Pattern detected'
            })).slice(0, 3) // Limit to 3 patterns
        };
        this.update();
    }
    render() {
        if (!this.data) {
            return (React.createElement("div", { className: 'cognitive-intelligence-widget loading' },
                React.createElement("div", { className: 'analysis-section' },
                    React.createElement("div", { className: 'loading-message' },
                        React.createElement("i", { className: (0, browser_1.codicon)('loading') }),
                        React.createElement("span", null, "Analyzing code with cognitive intelligence...")))));
        }
        return (React.createElement("div", { className: 'cognitive-intelligence-widget' },
            React.createElement("div", { className: 'metrics-section' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('dashboard') }),
                    "Quality Metrics"),
                React.createElement("div", { className: 'metrics-grid' },
                    React.createElement("div", { className: 'metric-item' },
                        React.createElement("span", { className: 'metric-label' }, "Quality"),
                        React.createElement("div", { className: 'metric-bar' },
                            React.createElement("div", { className: `metric-fill ${this.getQualityClass(this.data.qualityScore)}`, style: { width: `${this.data.qualityScore}%` } }),
                            React.createElement("span", { className: 'metric-value' },
                                this.data.qualityScore,
                                "%"))),
                    React.createElement("div", { className: 'metric-item' },
                        React.createElement("span", { className: 'metric-label' }, "Complexity"),
                        React.createElement("div", { className: 'metric-bar' },
                            React.createElement("div", { className: `metric-fill ${this.getComplexityClass(this.data.complexity)}`, style: { width: `${this.data.complexity}%` } }),
                            React.createElement("span", { className: 'metric-value' },
                                this.data.complexity,
                                "%"))),
                    React.createElement("div", { className: 'metric-item' },
                        React.createElement("span", { className: 'metric-label' }, "Maintainability"),
                        React.createElement("div", { className: 'metric-bar' },
                            React.createElement("div", { className: `metric-fill ${this.getQualityClass(this.data.maintainability)}`, style: { width: `${this.data.maintainability}%` } }),
                            React.createElement("span", { className: 'metric-value' },
                                this.data.maintainability,
                                "%"))),
                    React.createElement("div", { className: 'metric-item' },
                        React.createElement("span", { className: 'metric-label' }, "Performance"),
                        React.createElement("div", { className: 'metric-bar' },
                            React.createElement("div", { className: `metric-fill ${this.getQualityClass(this.data.performance)}`, style: { width: `${this.data.performance}%` } }),
                            React.createElement("span", { className: 'metric-value' },
                                this.data.performance,
                                "%"))))),
            this.data.issues.length > 0 && (React.createElement("div", { className: 'issues-section' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('warning') }),
                    "Issues (",
                    this.data.issues.length,
                    ")"),
                React.createElement("div", { className: 'issues-list' }, this.data.issues.map((issue, index) => (React.createElement("div", { key: index, className: `issue-item ${issue.severity}` },
                    React.createElement("i", { className: (0, browser_1.codicon)(this.getIssueIcon(issue.severity)) }),
                    React.createElement("div", { className: 'issue-content' },
                        React.createElement("span", { className: 'issue-message' }, issue.message),
                        issue.line && React.createElement("span", { className: 'issue-line' },
                            "Line ",
                            issue.line)))))))),
            this.data.recommendations.length > 0 && (React.createElement("div", { className: 'recommendations-section' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('lightbulb') }),
                    "AI Recommendations"),
                React.createElement("div", { className: 'recommendations-list' }, this.data.recommendations.map((recommendation, index) => (React.createElement("div", { key: index, className: 'recommendation-item' },
                    React.createElement("i", { className: (0, browser_1.codicon)('arrow-right') }),
                    React.createElement("span", null, recommendation))))))),
            this.data.patterns.length > 0 && (React.createElement("div", { className: 'patterns-section' },
                React.createElement("h3", { className: 'section-title' },
                    React.createElement("i", { className: (0, browser_1.codicon)('graph') }),
                    "Detected Patterns"),
                React.createElement("div", { className: 'patterns-list' }, this.data.patterns.map((pattern, index) => (React.createElement("div", { key: index, className: 'pattern-item' },
                    React.createElement("div", { className: 'pattern-header' },
                        React.createElement("span", { className: 'pattern-name' }, pattern.name),
                        React.createElement("span", { className: 'pattern-confidence' },
                            Math.round(pattern.confidence * 100),
                            "%")),
                    React.createElement("p", { className: 'pattern-description' }, pattern.description)))))))));
    }
    getQualityClass(score) {
        if (score >= 80)
            return 'good';
        if (score >= 60)
            return 'medium';
        return 'poor';
    }
    getComplexityClass(complexity) {
        if (complexity <= 30)
            return 'good';
        if (complexity <= 60)
            return 'medium';
        return 'poor';
    }
    getIssueIcon(severity) {
        switch (severity) {
            case 'error': return 'error';
            case 'warning': return 'warning';
            case 'info': return 'info';
            default: return 'circle-outline';
        }
    }
    dispose() {
        super.dispose();
        this.toDispose.dispose();
    }
};
exports.CodeIntelligenceWidget = CodeIntelligenceWidget;
CodeIntelligenceWidget.ID = 'cognitive.code-intelligence';
CodeIntelligenceWidget.LABEL = nls_1.nls.localize('theia/ai/cognitive/codeIntelligence', 'Code Intelligence');
tslib_1.__decorate([
    (0, inversify_1.inject)(real_time_analyzer_1.RealTimeCodeAnalyzer),
    tslib_1.__metadata("design:type", real_time_analyzer_1.RealTimeCodeAnalyzer)
], CodeIntelligenceWidget.prototype, "realTimeAnalyzer", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], CodeIntelligenceWidget.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], CodeIntelligenceWidget.prototype, "init", null);
exports.CodeIntelligenceWidget = CodeIntelligenceWidget = CodeIntelligenceWidget_1 = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CodeIntelligenceWidget);
//# sourceMappingURL=code-intelligence-widget.js.map