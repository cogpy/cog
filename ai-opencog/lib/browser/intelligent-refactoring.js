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
exports.IntelligentRefactoringProvider = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const range_1 = require("@theia/monaco-editor-core/esm/vs/editor/common/core/range");
const opencog_service_1 = require("../common/opencog-service");
const pattern_recognition_agent_1 = require("./pattern-recognition-agent");
/**
 * Intelligent Refactoring Provider using OpenCog reasoning
 * for code quality analysis, refactoring opportunity detection,
 * and automated refactoring execution
 */
let IntelligentRefactoringProvider = class IntelligentRefactoringProvider {
    constructor(opencog, patternAgent) {
        this.opencog = opencog;
        this.patternAgent = patternAgent;
    }
    /**
     * Analyze code quality and detect issues
     */
    async analyzeCodeQuality(model) {
        const code = model.getValue();
        const issues = [];
        // Use pattern recognition to identify code smells and anti-patterns
        const patterns = await this.patternAgent.detectCodePatterns(code, model.uri.toString());
        // Convert patterns to quality issues
        for (const pattern of patterns) {
            if (pattern.pattern.type === 'anti-pattern' || pattern.pattern.type === 'code-smell') {
                const issue = await this.createQualityIssue(pattern, model);
                if (issue) {
                    issues.push(issue);
                }
            }
        }
        // Analyze complexity and suggest improvements
        const complexityIssues = await this.analyzeComplexity(model);
        issues.push(...complexityIssues);
        // Detect duplication and suggest extraction
        const duplicationIssues = await this.detectDuplication(model);
        issues.push(...duplicationIssues);
        return issues;
    }
    /**
     * Detect refactoring opportunities
     */
    async detectRefactoringOpportunities(model) {
        const code = model.getValue();
        const suggestions = [];
        // Use OpenCog reasoning to identify opportunities
        const reasoningQuery = {
            type: 'refactoring-analysis',
            context: {
                code,
                fileUri: model.uri.toString(),
                language: this.detectLanguage(model.uri.toString())
            },
            atoms: []
        };
        const result = await this.opencog.reason(reasoningQuery);
        // Extract method opportunities
        suggestions.push(...await this.detectExtractMethodOpportunities(model));
        // Extract variable opportunities
        suggestions.push(...await this.detectExtractVariableOpportunities(model));
        // Inline opportunities
        suggestions.push(...await this.detectInlineOpportunities(model));
        // Design pattern opportunities
        suggestions.push(...await this.detectDesignPatternOpportunities(model));
        return suggestions;
    }
    /**
     * Execute automated refactoring
     */
    async executeRefactoring(suggestion, model) {
        try {
            // Apply changes in reverse order to maintain range validity
            const sortedChanges = suggestion.changes.sort((a, b) => b.range.startLineNumber - a.range.startLineNumber);
            for (const change of sortedChanges) {
                const edit = {
                    range: change.range,
                    text: change.newText
                };
                model.applyEdits([edit]);
            }
            // Learn from successful refactoring
            await this.opencog.learn({
                type: 'refactoring-success',
                data: {
                    suggestionId: suggestion.id,
                    category: suggestion.category,
                    confidence: suggestion.confidence
                },
                context: {
                    fileUri: model.uri.toString(),
                    timestamp: Date.now()
                }
            });
            return true;
        }
        catch (error) {
            console.error('Failed to execute refactoring:', error);
            return false;
        }
    }
    async createQualityIssue(pattern, model) {
        const range = this.patternToRange(pattern, model);
        if (!range)
            return null;
        const suggestions = await this.generateRefactoringSuggestionsForPattern(pattern, range);
        return {
            id: `quality-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            severity: this.getSeverityForPattern(pattern),
            message: pattern.explanation || `${pattern.pattern.type}: ${pattern.pattern.name}`,
            range,
            suggestions
        };
    }
    async analyzeComplexity(model) {
        const issues = [];
        const lines = model.getLinesContent();
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            // Check for long lines
            if (line.length > 120) {
                issues.push({
                    id: `long-line-${i}`,
                    severity: 'warning',
                    message: 'Line is too long, consider breaking it up',
                    range: new range_1.Range(i + 1, 1, i + 1, line.length + 1),
                    suggestions: [{
                            id: `break-line-${i}`,
                            title: 'Break long line',
                            description: 'Break this line into multiple lines for better readability',
                            range: new range_1.Range(i + 1, 1, i + 1, line.length + 1),
                            confidence: 0.8,
                            category: 'maintainability',
                            changes: []
                        }]
                });
            }
            // Check for deep nesting
            const indentLevel = this.getIndentLevel(line);
            if (indentLevel > 24) { // 6 levels of 4-space indentation
                issues.push({
                    id: `deep-nesting-${i}`,
                    severity: 'warning',
                    message: 'Deep nesting detected, consider extracting methods',
                    range: new range_1.Range(i + 1, 1, i + 1, line.length + 1),
                    suggestions: [{
                            id: `extract-method-${i}`,
                            title: 'Extract Method',
                            description: 'Extract nested code into a separate method',
                            range: new range_1.Range(i + 1, 1, i + 1, line.length + 1),
                            confidence: 0.7,
                            category: 'maintainability',
                            changes: []
                        }]
                });
            }
        }
        return issues;
    }
    async detectDuplication(model) {
        const issues = [];
        const lines = model.getLinesContent();
        const lineMap = new Map();
        // Find duplicate lines
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.length > 10) { // Only consider meaningful lines
                if (!lineMap.has(line)) {
                    lineMap.set(line, []);
                }
                lineMap.get(line).push(i);
            }
        }
        // Report duplicates
        for (const [line, lineNumbers] of lineMap) {
            if (lineNumbers.length > 1) {
                for (const lineNumber of lineNumbers) {
                    issues.push({
                        id: `duplicate-${lineNumber}`,
                        severity: 'info',
                        message: 'Duplicate code detected',
                        range: new range_1.Range(lineNumber + 1, 1, lineNumber + 1, lines[lineNumber].length + 1),
                        suggestions: [{
                                id: `extract-common-${lineNumber}`,
                                title: 'Extract Common Code',
                                description: 'Extract this duplicate code into a reusable function',
                                range: new range_1.Range(lineNumber + 1, 1, lineNumber + 1, lines[lineNumber].length + 1),
                                confidence: 0.6,
                                category: 'maintainability',
                                changes: []
                            }]
                    });
                }
            }
        }
        return issues;
    }
    async detectExtractMethodOpportunities(model) {
        const suggestions = [];
        const lines = model.getLinesContent();
        // Simple heuristic: look for blocks that could be extracted
        let blockStart = -1;
        let blockDepth = 0;
        let currentDepth = 0;
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            const indent = this.getIndentLevel(line);
            if (line.includes('{')) {
                if (blockStart === -1) {
                    blockStart = i;
                    blockDepth = indent;
                }
                currentDepth++;
            }
            if (line.includes('}')) {
                currentDepth--;
                if (currentDepth === 0 && blockStart !== -1) {
                    const blockLength = i - blockStart + 1;
                    if (blockLength > 10) { // Suggest extraction for blocks > 10 lines
                        suggestions.push({
                            id: `extract-method-${blockStart}`,
                            title: 'Extract Method',
                            description: `Extract ${blockLength} lines into a separate method`,
                            range: new range_1.Range(blockStart + 1, 1, i + 1, lines[i].length + 1),
                            confidence: 0.7,
                            category: 'maintainability',
                            changes: []
                        });
                    }
                    blockStart = -1;
                }
            }
        }
        return suggestions;
    }
    async detectExtractVariableOpportunities(model) {
        const suggestions = [];
        const code = model.getValue();
        // Look for complex expressions that appear multiple times
        const expressionPattern = /[a-zA-Z_][a-zA-Z0-9_]*\.[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)*/g;
        const expressions = code.match(expressionPattern) || [];
        const expressionCounts = new Map();
        for (const expr of expressions) {
            if (expr.split('.').length > 2) { // Only complex expressions
                expressionCounts.set(expr, (expressionCounts.get(expr) || 0) + 1);
            }
        }
        for (const [expr, count] of expressionCounts) {
            if (count > 1) {
                suggestions.push({
                    id: `extract-variable-${expr}`,
                    title: 'Extract Variable',
                    description: `Extract "${expr}" into a variable (used ${count} times)`,
                    range: new range_1.Range(1, 1, 1, 1), // Would need to find actual positions
                    confidence: 0.6,
                    category: 'maintainability',
                    changes: []
                });
            }
        }
        return suggestions;
    }
    async detectInlineOpportunities(model) {
        // Implementation for detecting inline opportunities
        return [];
    }
    async detectDesignPatternOpportunities(model) {
        // Implementation for detecting design pattern opportunities
        return [];
    }
    async generateRefactoringSuggestionsForPattern(pattern, range) {
        const suggestions = [];
        if (pattern.pattern.name === 'long-method') {
            suggestions.push({
                id: `refactor-${pattern.pattern.name}-${Date.now()}`,
                title: 'Extract Method',
                description: 'Break this long method into smaller, more focused methods',
                range,
                confidence: pattern.confidence,
                category: 'maintainability',
                changes: []
            });
        }
        return suggestions;
    }
    patternToRange(pattern, model) {
        var _a;
        // Convert pattern location to Monaco Range
        if ((_a = pattern.metadata) === null || _a === void 0 ? void 0 : _a.location) {
            const loc = pattern.metadata.location;
            return new range_1.Range(loc.startLine || 1, loc.startColumn || 1, loc.endLine || 1, loc.endColumn || 1);
        }
        return new range_1.Range(1, 1, 1, 1); // Default range
    }
    getSeverityForPattern(pattern) {
        if (pattern.pattern.type === 'anti-pattern')
            return 'warning';
        if (pattern.pattern.type === 'code-smell')
            return 'info';
        return 'info';
    }
    getIndentLevel(line) {
        const match = line.match(/^(\s*)/);
        return match ? match[1].length : 0;
    }
    detectLanguage(uri) {
        var _a;
        const extension = (_a = uri.split('.').pop()) === null || _a === void 0 ? void 0 : _a.toLowerCase();
        const languageMap = {
            'ts': 'typescript',
            'js': 'javascript',
            'py': 'python',
            'java': 'java'
        };
        return languageMap[extension || ''] || 'javascript';
    }
};
exports.IntelligentRefactoringProvider = IntelligentRefactoringProvider;
exports.IntelligentRefactoringProvider = IntelligentRefactoringProvider = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(pattern_recognition_agent_1.PatternRecognitionAgent)),
    tslib_1.__metadata("design:paramtypes", [Object, pattern_recognition_agent_1.PatternRecognitionAgent])
], IntelligentRefactoringProvider);
//# sourceMappingURL=intelligent-refactoring.js.map