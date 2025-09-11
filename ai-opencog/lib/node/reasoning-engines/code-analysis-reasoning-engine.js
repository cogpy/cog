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
exports.CodeAnalysisReasoningEngine = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
/**
 * Specialized code analysis reasoning engine
 * Performs cognitive analysis of code structure, patterns, and quality
 */
let CodeAnalysisReasoningEngine = class CodeAnalysisReasoningEngine {
    /**
     * Perform code analysis reasoning
     */
    async reason(query) {
        const context = query.context || {};
        const codeAtoms = query.atoms || [];
        const analysisResults = await this.performComprehensiveCodeAnalysis(codeAtoms, context);
        return {
            conclusion: analysisResults.insights,
            confidence: analysisResults.confidence,
            explanation: analysisResults.explanation,
            metadata: {
                reasoningType: 'code-analysis',
                analysisType: analysisResults.analysisType,
                qualityMetrics: analysisResults.qualityMetrics,
                suggestions: analysisResults.suggestions,
                patterns: analysisResults.patterns
            }
        };
    }
    /**
     * Perform comprehensive code analysis
     */
    async performComprehensiveCodeAnalysis(atoms, context) {
        const results = {
            insights: [],
            confidence: 0,
            explanation: '',
            analysisType: 'comprehensive',
            qualityMetrics: {},
            suggestions: [],
            patterns: []
        };
        // Perform different types of analysis
        const structuralAnalysis = await this.analyzeCodeStructure(atoms, context);
        const qualityAnalysis = await this.analyzeCodeQuality(atoms, context);
        const patternAnalysis = await this.analyzeDesignPatterns(atoms, context);
        const complexityAnalysis = await this.analyzeComplexity(atoms, context);
        const securityAnalysis = await this.analyzeSecurityAspects(atoms, context);
        const performanceAnalysis = await this.analyzePerformance(atoms, context);
        // Combine analysis results
        results.insights.push(...structuralAnalysis.insights);
        results.insights.push(...qualityAnalysis.insights);
        results.insights.push(...patternAnalysis.insights);
        results.insights.push(...complexityAnalysis.insights);
        results.insights.push(...securityAnalysis.insights);
        results.insights.push(...performanceAnalysis.insights);
        results.qualityMetrics = {
            structure: structuralAnalysis.score,
            quality: qualityAnalysis.score,
            patterns: patternAnalysis.score,
            complexity: complexityAnalysis.score,
            security: securityAnalysis.score,
            performance: performanceAnalysis.score
        };
        results.suggestions = [
            ...structuralAnalysis.suggestions,
            ...qualityAnalysis.suggestions,
            ...patternAnalysis.suggestions,
            ...complexityAnalysis.suggestions,
            ...securityAnalysis.suggestions,
            ...performanceAnalysis.suggestions
        ];
        results.patterns = [
            ...structuralAnalysis.patterns,
            ...patternAnalysis.patterns
        ];
        // Calculate overall confidence
        results.confidence = this.calculateOverallConfidence(results.qualityMetrics);
        results.explanation = this.generateAnalysisExplanation(results);
        return results;
    }
    /**
     * Analyze code structure
     */
    async analyzeCodeStructure(atoms, context) {
        const insights = [];
        const suggestions = [];
        const patterns = [];
        // Analyze function/class structure
        const functions = atoms.filter(atom => { var _a; return atom.type === 'FunctionNode' || ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('function')); });
        const classes = atoms.filter(atom => { var _a; return atom.type === 'ClassNode' || ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('class')); });
        const modules = atoms.filter(atom => { var _a; return atom.type === 'ModuleNode' || ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('module')); });
        // Check for structural issues
        if (functions.length > 20) {
            insights.push(this.createInsightAtom('large-file', 'High function count detected', 0.8));
            suggestions.push('Consider splitting large files into smaller modules');
        }
        if (classes.length > 10) {
            insights.push(this.createInsightAtom('many-classes', 'Multiple classes in single file', 0.7));
            suggestions.push('Consider organizing classes into separate files');
        }
        // Analyze function complexity
        for (const func of functions) {
            const complexity = this.estimateFunctionComplexity(func);
            if (complexity > 10) {
                insights.push(this.createInsightAtom('complex-function', `High complexity function: ${func.name}`, 0.9));
                suggestions.push(`Refactor function ${func.name} to reduce complexity`);
            }
        }
        // Detect architectural patterns
        if (this.detectMVCPattern(atoms)) {
            patterns.push('MVC');
            insights.push(this.createInsightAtom('mvc-pattern', 'MVC architectural pattern detected', 0.8));
        }
        if (this.detectSingletonPattern(atoms)) {
            patterns.push('Singleton');
            insights.push(this.createInsightAtom('singleton-pattern', 'Singleton design pattern detected', 0.7));
        }
        const score = this.calculateStructuralScore(insights, functions, classes);
        return {
            insights,
            suggestions,
            patterns,
            score
        };
    }
    /**
     * Analyze code quality
     */
    async analyzeCodeQuality(atoms, context) {
        const insights = [];
        const suggestions = [];
        // Check naming conventions
        const namingIssues = this.checkNamingConventions(atoms);
        insights.push(...namingIssues.insights);
        suggestions.push(...namingIssues.suggestions);
        // Check documentation
        const docIssues = this.checkDocumentation(atoms);
        insights.push(...docIssues.insights);
        suggestions.push(...docIssues.suggestions);
        // Check code duplication
        const duplicationIssues = this.checkCodeDuplication(atoms);
        insights.push(...duplicationIssues.insights);
        suggestions.push(...duplicationIssues.suggestions);
        // Check error handling
        const errorHandlingIssues = this.checkErrorHandling(atoms);
        insights.push(...errorHandlingIssues.insights);
        suggestions.push(...errorHandlingIssues.suggestions);
        const score = this.calculateQualityScore(insights);
        return {
            insights,
            suggestions,
            score
        };
    }
    /**
     * Analyze design patterns
     */
    async analyzeDesignPatterns(atoms, context) {
        const insights = [];
        const patterns = [];
        // Detect creational patterns
        if (this.detectFactoryPattern(atoms)) {
            patterns.push('Factory');
            insights.push(this.createInsightAtom('factory-pattern', 'Factory pattern implementation found', 0.8));
        }
        if (this.detectBuilderPattern(atoms)) {
            patterns.push('Builder');
            insights.push(this.createInsightAtom('builder-pattern', 'Builder pattern implementation found', 0.8));
        }
        // Detect structural patterns
        if (this.detectAdapterPattern(atoms)) {
            patterns.push('Adapter');
            insights.push(this.createInsightAtom('adapter-pattern', 'Adapter pattern implementation found', 0.8));
        }
        if (this.detectDecoratorPattern(atoms)) {
            patterns.push('Decorator');
            insights.push(this.createInsightAtom('decorator-pattern', 'Decorator pattern implementation found', 0.8));
        }
        // Detect behavioral patterns
        if (this.detectObserverPattern(atoms)) {
            patterns.push('Observer');
            insights.push(this.createInsightAtom('observer-pattern', 'Observer pattern implementation found', 0.8));
        }
        if (this.detectStrategyPattern(atoms)) {
            patterns.push('Strategy');
            insights.push(this.createInsightAtom('strategy-pattern', 'Strategy pattern implementation found', 0.8));
        }
        const score = this.calculatePatternScore(patterns);
        return {
            insights,
            patterns,
            score,
            suggestions: [`Found ${patterns.length} design patterns: ${patterns.join(', ')}`]
        };
    }
    /**
     * Analyze complexity metrics
     */
    async analyzeComplexity(atoms, context) {
        const insights = [];
        const suggestions = [];
        // Cyclomatic complexity
        const cyclomaticComplexity = this.calculateCyclomaticComplexity(atoms);
        if (cyclomaticComplexity > 15) {
            insights.push(this.createInsightAtom('high-cyclomatic', 'High cyclomatic complexity detected', 0.9));
            suggestions.push('Consider breaking down complex functions');
        }
        // Cognitive complexity
        const cognitiveComplexity = this.calculateCognitiveComplexity(atoms);
        if (cognitiveComplexity > 25) {
            insights.push(this.createInsightAtom('high-cognitive', 'High cognitive complexity detected', 0.9));
            suggestions.push('Simplify code logic and reduce nesting');
        }
        // Coupling analysis
        const coupling = this.analyzeCoupling(atoms);
        if (coupling.high.length > 0) {
            insights.push(this.createInsightAtom('high-coupling', 'High coupling detected between modules', 0.8));
            suggestions.push('Reduce dependencies between modules');
        }
        // Cohesion analysis
        const cohesion = this.analyzeCohesion(atoms);
        if (cohesion.low.length > 0) {
            insights.push(this.createInsightAtom('low-cohesion', 'Low cohesion detected in modules', 0.7));
            suggestions.push('Group related functionality together');
        }
        const score = this.calculateComplexityScore(cyclomaticComplexity, cognitiveComplexity);
        return {
            insights,
            suggestions,
            score
        };
    }
    /**
     * Analyze security aspects
     */
    async analyzeSecurityAspects(atoms, context) {
        const insights = [];
        const suggestions = [];
        // Check for potential security issues
        const securityIssues = this.detectSecurityIssues(atoms);
        insights.push(...securityIssues.insights);
        suggestions.push(...securityIssues.suggestions);
        // Check input validation
        const inputValidation = this.checkInputValidation(atoms);
        insights.push(...inputValidation.insights);
        suggestions.push(...inputValidation.suggestions);
        // Check for hardcoded secrets
        const secrets = this.detectHardcodedSecrets(atoms);
        insights.push(...secrets.insights);
        suggestions.push(...secrets.suggestions);
        const score = this.calculateSecurityScore(insights);
        return {
            insights,
            suggestions,
            score
        };
    }
    /**
     * Analyze performance aspects
     */
    async analyzePerformance(atoms, context) {
        const insights = [];
        const suggestions = [];
        // Check for performance anti-patterns
        const performanceIssues = this.detectPerformanceIssues(atoms);
        insights.push(...performanceIssues.insights);
        suggestions.push(...performanceIssues.suggestions);
        // Check algorithm complexity
        const algorithmComplexity = this.analyzeAlgorithmComplexity(atoms);
        insights.push(...algorithmComplexity.insights);
        suggestions.push(...algorithmComplexity.suggestions);
        // Check memory usage patterns
        const memoryIssues = this.analyzeMemoryUsage(atoms);
        insights.push(...memoryIssues.insights);
        suggestions.push(...memoryIssues.suggestions);
        const score = this.calculatePerformanceScore(insights);
        return {
            insights,
            suggestions,
            score
        };
    }
    /**
     * Create insight atom
     */
    createInsightAtom(type, description, confidence) {
        return {
            type: 'InsightNode',
            name: `${type}_${Date.now()}`,
            truthValue: { strength: 0.9, confidence },
            metadata: { insightType: type, description }
        };
    }
    /**
     * Estimate function complexity
     */
    estimateFunctionComplexity(func) {
        let complexity = 1; // Base complexity
        // Add complexity for each outgoing link (parameter, local var, etc.)
        if (func.outgoing) {
            complexity += func.outgoing.length;
            // Check for nested structures
            for (const child of func.outgoing) {
                if (child.type === 'LoopNode' || child.type === 'ConditionalNode') {
                    complexity += 2;
                }
                if (child.outgoing) {
                    complexity += child.outgoing.length * 0.5;
                }
            }
        }
        return Math.round(complexity);
    }
    /**
     * Pattern detection methods
     */
    detectMVCPattern(atoms) {
        const hasModel = atoms.some(atom => { var _a; return (_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('model'); });
        const hasView = atoms.some(atom => { var _a; return (_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('view'); });
        const hasController = atoms.some(atom => { var _a; return (_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('controller'); });
        return hasModel && hasView && hasController;
    }
    detectSingletonPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('singleton')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('instance'));
        });
    }
    detectFactoryPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('factory')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('create'));
        });
    }
    detectBuilderPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('builder')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('build'));
        });
    }
    detectAdapterPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('adapter')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('wrapper'));
        });
    }
    detectDecoratorPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('decorator')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('enhance'));
        });
    }
    detectObserverPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b, _c;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('observer')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('listener')) ||
                ((_c = atom.name) === null || _c === void 0 ? void 0 : _c.toLowerCase().includes('subscribe'));
        });
    }
    detectStrategyPattern(atoms) {
        return atoms.some(atom => {
            var _a, _b;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes('strategy')) ||
                ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes('algorithm'));
        });
    }
    /**
     * Quality check methods
     */
    checkNamingConventions(atoms) {
        const insights = [];
        const suggestions = [];
        for (const atom of atoms) {
            if (atom.name) {
                if (this.isBadNaming(atom.name)) {
                    insights.push(this.createInsightAtom('bad-naming', `Poor naming: ${atom.name}`, 0.8));
                    suggestions.push(`Improve naming for ${atom.name}`);
                }
            }
        }
        return { insights, suggestions };
    }
    checkDocumentation(atoms) {
        const insights = [];
        const suggestions = [];
        const functions = atoms.filter(atom => atom.type === 'FunctionNode');
        const undocumented = functions.filter(func => !this.hasDocumentation(func));
        if (undocumented.length > functions.length * 0.3) {
            insights.push(this.createInsightAtom('poor-documentation', 'Many functions lack documentation', 0.8));
            suggestions.push('Add documentation to functions');
        }
        return { insights, suggestions };
    }
    checkCodeDuplication(atoms) {
        const insights = [];
        const suggestions = [];
        const duplicates = this.findDuplicateCode(atoms);
        if (duplicates.length > 0) {
            insights.push(this.createInsightAtom('code-duplication', `Found ${duplicates.length} duplicate code blocks`, 0.9));
            suggestions.push('Extract common code into reusable functions');
        }
        return { insights, suggestions };
    }
    checkErrorHandling(atoms) {
        const insights = [];
        const suggestions = [];
        const functions = atoms.filter(atom => atom.type === 'FunctionNode');
        const withoutErrorHandling = functions.filter(func => !this.hasErrorHandling(func));
        if (withoutErrorHandling.length > functions.length * 0.5) {
            insights.push(this.createInsightAtom('poor-error-handling', 'Many functions lack error handling', 0.8));
            suggestions.push('Add proper error handling to functions');
        }
        return { insights, suggestions };
    }
    /**
     * Helper methods for quality checks
     */
    isBadNaming(name) {
        return name.length < 3 ||
            /^[a-z]+$/.test(name) || // all lowercase without separators
            /^[A-Z]+$/.test(name) || // all uppercase
            /\d+$/.test(name); // ends with numbers
    }
    hasDocumentation(func) {
        var _a, _b;
        return ((_a = func.metadata) === null || _a === void 0 ? void 0 : _a.hasDocumentation) ||
            ((_b = func.name) === null || _b === void 0 ? void 0 : _b.includes('documented')) ||
            false;
    }
    findDuplicateCode(atoms) {
        // Simplified duplicate detection
        const signatures = new Map();
        for (const atom of atoms) {
            const signature = this.generateCodeSignature(atom);
            if (!signatures.has(signature)) {
                signatures.set(signature, []);
            }
            signatures.get(signature).push(atom);
        }
        const duplicates = [];
        for (const group of signatures.values()) {
            if (group.length > 1) {
                duplicates.push(...group);
            }
        }
        return duplicates;
    }
    generateCodeSignature(atom) {
        let signature = atom.type;
        if (atom.outgoing) {
            signature += atom.outgoing.map(child => child.type).join(',');
        }
        return signature;
    }
    hasErrorHandling(func) {
        var _a;
        return ((_a = func.outgoing) === null || _a === void 0 ? void 0 : _a.some(child => {
            var _a, _b;
            return child.type === 'TryNode' ||
                child.type === 'CatchNode' ||
                ((_a = child.name) === null || _a === void 0 ? void 0 : _a.includes('error')) ||
                ((_b = child.name) === null || _b === void 0 ? void 0 : _b.includes('exception'));
        })) || false;
    }
    /**
     * Complexity calculation methods
     */
    calculateCyclomaticComplexity(atoms) {
        var _a;
        let complexity = 1; // Base complexity
        for (const atom of atoms) {
            if (atom.type === 'ConditionalNode' || atom.type === 'LoopNode') {
                complexity += 1;
            }
            if (atom.type === 'SwitchNode') {
                complexity += ((_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a.length) || 1;
            }
        }
        return complexity;
    }
    calculateCognitiveComplexity(atoms) {
        let complexity = 0;
        let nesting = 0;
        for (const atom of atoms) {
            if (atom.type === 'ConditionalNode' || atom.type === 'LoopNode') {
                complexity += (1 + nesting);
                nesting += 1;
            }
        }
        return complexity;
    }
    analyzeCoupling(atoms) {
        const high = [];
        const dependencies = new Map();
        for (const atom of atoms) {
            if (atom.outgoing) {
                const depCount = atom.outgoing.length;
                if (depCount > 5) {
                    high.push(atom.name || atom.type);
                }
            }
        }
        return { high, dependencies };
    }
    analyzeCohesion(atoms) {
        const low = [];
        // Simplified cohesion analysis
        for (const atom of atoms) {
            if (atom.type === 'ClassNode' && atom.outgoing) {
                const methods = atom.outgoing.filter(child => child.type === 'FunctionNode');
                const sharedData = this.calculateSharedData(methods);
                if (sharedData < 0.3) {
                    low.push(atom.name || atom.type);
                }
            }
        }
        return { low };
    }
    calculateSharedData(methods) {
        // Simplified shared data calculation
        return methods.length > 0 ? 0.5 : 0;
    }
    /**
     * Security analysis methods
     */
    detectSecurityIssues(atoms) {
        const insights = [];
        const suggestions = [];
        // Check for SQL injection risks
        for (const atom of atoms) {
            if (this.hasSQLInjectionRisk(atom)) {
                insights.push(this.createInsightAtom('sql-injection-risk', 'Potential SQL injection vulnerability', 0.9));
                suggestions.push('Use parameterized queries to prevent SQL injection');
            }
        }
        return { insights, suggestions };
    }
    checkInputValidation(atoms) {
        const insights = [];
        const suggestions = [];
        const inputFunctions = atoms.filter(atom => this.isInputFunction(atom));
        const withoutValidation = inputFunctions.filter(func => !this.hasInputValidation(func));
        if (withoutValidation.length > 0) {
            insights.push(this.createInsightAtom('missing-input-validation', 'Functions missing input validation', 0.8));
            suggestions.push('Add input validation to public functions');
        }
        return { insights, suggestions };
    }
    detectHardcodedSecrets(atoms) {
        const insights = [];
        const suggestions = [];
        for (const atom of atoms) {
            if (this.hasHardcodedSecret(atom)) {
                insights.push(this.createInsightAtom('hardcoded-secret', 'Hardcoded secret detected', 0.9));
                suggestions.push('Move secrets to environment variables or secure storage');
            }
        }
        return { insights, suggestions };
    }
    hasSQLInjectionRisk(atom) {
        var _a, _b;
        return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('query')) && ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.includes('string')) || false;
    }
    isInputFunction(atom) {
        var _a, _b;
        return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('input')) || ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.includes('param')) || false;
    }
    hasInputValidation(atom) {
        var _a;
        return ((_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a.some(child => {
            var _a, _b;
            return ((_a = child.name) === null || _a === void 0 ? void 0 : _a.includes('validate')) ||
                ((_b = child.name) === null || _b === void 0 ? void 0 : _b.includes('check'));
        })) || false;
    }
    hasHardcodedSecret(atom) {
        var _a, _b, _c;
        return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('password')) ||
            ((_b = atom.name) === null || _b === void 0 ? void 0 : _b.includes('secret')) ||
            ((_c = atom.name) === null || _c === void 0 ? void 0 : _c.includes('key')) || false;
    }
    /**
     * Performance analysis methods
     */
    detectPerformanceIssues(atoms) {
        const insights = [];
        const suggestions = [];
        // Check for nested loops
        const nestedLoops = this.findNestedLoops(atoms);
        if (nestedLoops.length > 0) {
            insights.push(this.createInsightAtom('nested-loops', 'Nested loops detected', 0.8));
            suggestions.push('Consider optimizing nested loop algorithms');
        }
        return { insights, suggestions };
    }
    analyzeAlgorithmComplexity(atoms) {
        const insights = [];
        const suggestions = [];
        for (const atom of atoms) {
            const complexity = this.estimateAlgorithmComplexity(atom);
            if (complexity > 3) { // O(n^3) or worse
                insights.push(this.createInsightAtom('high-algorithm-complexity', `High algorithm complexity: O(n^${complexity})`, 0.9));
                suggestions.push(`Optimize algorithm in ${atom.name} to reduce complexity`);
            }
        }
        return { insights, suggestions };
    }
    analyzeMemoryUsage(atoms) {
        const insights = [];
        const suggestions = [];
        // Check for potential memory leaks
        const memoryLeaks = this.detectMemoryLeaks(atoms);
        if (memoryLeaks.length > 0) {
            insights.push(this.createInsightAtom('memory-leak-risk', 'Potential memory leak detected', 0.8));
            suggestions.push('Review memory management and ensure proper cleanup');
        }
        return { insights, suggestions };
    }
    findNestedLoops(atoms) {
        const nestedLoops = [];
        for (const atom of atoms) {
            if (atom.type === 'LoopNode' && this.hasNestedLoop(atom)) {
                nestedLoops.push(atom);
            }
        }
        return nestedLoops;
    }
    hasNestedLoop(atom) {
        var _a;
        return ((_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a.some(child => child.type === 'LoopNode')) || false;
    }
    estimateAlgorithmComplexity(atom) {
        let complexity = 1;
        if (atom.type === 'LoopNode') {
            complexity += 1;
            if (atom.outgoing) {
                for (const child of atom.outgoing) {
                    complexity += this.estimateAlgorithmComplexity(child);
                }
            }
        }
        return complexity;
    }
    detectMemoryLeaks(atoms) {
        return atoms.filter(atom => {
            var _a, _b, _c;
            return ((_a = atom.name) === null || _a === void 0 ? void 0 : _a.includes('event')) &&
                !((_b = atom.name) === null || _b === void 0 ? void 0 : _b.includes('remove')) &&
                !((_c = atom.name) === null || _c === void 0 ? void 0 : _c.includes('cleanup'));
        });
    }
    /**
     * Score calculation methods
     */
    calculateStructuralScore(insights, functions, classes) {
        const issues = insights.length;
        const totalElements = functions.length + classes.length;
        const ratio = totalElements > 0 ? issues / totalElements : 0;
        return Math.max(0, 1 - ratio);
    }
    calculateQualityScore(insights) {
        return Math.max(0, 1 - (insights.length * 0.1));
    }
    calculatePatternScore(patterns) {
        return Math.min(1, patterns.length * 0.2);
    }
    calculateComplexityScore(cyclomatic, cognitive) {
        const cyclomaticScore = Math.max(0, 1 - (cyclomatic - 10) * 0.05);
        const cognitiveScore = Math.max(0, 1 - (cognitive - 15) * 0.03);
        return (cyclomaticScore + cognitiveScore) / 2;
    }
    calculateSecurityScore(insights) {
        const securityIssues = insights.filter(insight => {
            var _a, _b, _c, _d, _e, _f;
            return ((_b = (_a = insight.metadata) === null || _a === void 0 ? void 0 : _a.insightType) === null || _b === void 0 ? void 0 : _b.includes('security')) ||
                ((_d = (_c = insight.metadata) === null || _c === void 0 ? void 0 : _c.insightType) === null || _d === void 0 ? void 0 : _d.includes('injection')) ||
                ((_f = (_e = insight.metadata) === null || _e === void 0 ? void 0 : _e.insightType) === null || _f === void 0 ? void 0 : _f.includes('secret'));
        }).length;
        return Math.max(0, 1 - securityIssues * 0.2);
    }
    calculatePerformanceScore(insights) {
        const performanceIssues = insights.filter(insight => {
            var _a, _b, _c, _d, _e, _f;
            return ((_b = (_a = insight.metadata) === null || _a === void 0 ? void 0 : _a.insightType) === null || _b === void 0 ? void 0 : _b.includes('performance')) ||
                ((_d = (_c = insight.metadata) === null || _c === void 0 ? void 0 : _c.insightType) === null || _d === void 0 ? void 0 : _d.includes('complexity')) ||
                ((_f = (_e = insight.metadata) === null || _e === void 0 ? void 0 : _e.insightType) === null || _f === void 0 ? void 0 : _f.includes('memory'));
        }).length;
        return Math.max(0, 1 - performanceIssues * 0.15);
    }
    calculateOverallConfidence(metrics) {
        const scores = Object.values(metrics);
        const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
        return Math.min(0.95, average * 0.9 + 0.1);
    }
    generateAnalysisExplanation(results) {
        const totalIssues = results.insights.length;
        const totalSuggestions = results.suggestions.length;
        const metrics = results.qualityMetrics || {};
        const scores = Object.values(metrics);
        const avgScore = scores.length > 0 ? scores.reduce((sum, score) => sum + score, 0) / scores.length : 0;
        return `Comprehensive code analysis completed. Found ${totalIssues} insights and ${totalSuggestions} improvement suggestions. Overall quality score: ${(avgScore * 100).toFixed(1)}%`;
    }
};
exports.CodeAnalysisReasoningEngine = CodeAnalysisReasoningEngine;
exports.CodeAnalysisReasoningEngine = CodeAnalysisReasoningEngine = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CodeAnalysisReasoningEngine);
//# sourceMappingURL=code-analysis-reasoning-engine.js.map