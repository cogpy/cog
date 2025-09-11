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
exports.InductiveReasoningServiceImpl = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const reasoning_engines_1 = require("./reasoning-engines");
/**
 * Implementation of InductiveReasoningService using OpenCog PLN reasoning
 */
let InductiveReasoningServiceImpl = class InductiveReasoningServiceImpl {
    constructor(reasoningEngine) {
        this.reasoningEngine = reasoningEngine;
    }
    async generalizeFromExamples(input) {
        try {
            // Convert examples to atoms for inductive reasoning
            const atoms = this.convertExamplesToAtoms(input.examples, input.context);
            const query = {
                type: 'inductive',
                atoms,
                context: input.context,
                parameters: {
                    domain: input.domain,
                    generalizationLevel: 'moderate'
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Extract the most promising pattern
            const pattern = this.extractBestPattern(result.conclusion || []);
            const applicableScenarios = this.identifyApplicableScenarios(pattern, input);
            return {
                pattern,
                confidence: result.confidence,
                generalizationStrength: this.calculateGeneralizationStrength(pattern, input.examples),
                applicableScenarios
            };
        }
        catch (error) {
            return {
                pattern: null,
                confidence: 0,
                generalizationStrength: 0,
                applicableScenarios: []
            };
        }
    }
    async generateCodeFromPatterns(patterns, context) {
        try {
            // Convert patterns to atoms
            const patternAtoms = patterns.map(p => this.convertPatternToAtom(p));
            const query = {
                type: 'inductive',
                atoms: patternAtoms,
                context,
                parameters: {
                    codeGeneration: true,
                    targetLanguage: this.detectLanguage(context)
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Generate code from reasoning result
            const code = this.synthesizeCodeFromAtoms(result.conclusion || [], context);
            return {
                code,
                confidence: result.confidence
            };
        }
        catch (error) {
            return {
                code: `// Error generating code: ${error.message}`,
                confidence: 0
            };
        }
    }
    async identifyBestPractices(examples) {
        try {
            // Convert examples to evaluation atoms
            const atoms = examples.map(example => this.convertExampleToEvaluationAtom(example));
            const query = {
                type: 'inductive',
                atoms,
                parameters: {
                    practiceIdentification: true,
                    qualityThreshold: 0.7
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Extract best practices from patterns
            const practices = this.extractBestPractices(result.conclusion || []);
            return {
                practices,
                confidence: result.confidence
            };
        }
        catch (error) {
            return {
                practices: [],
                confidence: 0
            };
        }
    }
    /**
     * Convert examples to atoms for inductive reasoning
     */
    convertExamplesToAtoms(examples, context) {
        const atoms = [];
        for (let i = 0; i < examples.length; i++) {
            const example = examples[i];
            if (typeof example === 'string') {
                // Code example
                atoms.push(this.createCodeExampleAtom(example, i));
            }
            else if (example.input && example.output) {
                // Input-output pair
                atoms.push(this.createIOPairAtom(example.input, example.output, i));
            }
            else {
                // Generic example
                atoms.push(this.createGenericExampleAtom(example, i));
            }
        }
        return atoms;
    }
    /**
     * Create atom from code example
     */
    createCodeExampleAtom(code, index) {
        return {
            type: 'EvaluationLink',
            name: `code_example_${index}`,
            truthValue: { strength: 0.8, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'code_example' },
                { type: 'ConceptNode', name: code.substring(0, 100) } // Truncate for atom name
            ],
            metadata: {
                fullCode: code,
                exampleIndex: index
            }
        };
    }
    /**
     * Create atom from input-output pair
     */
    createIOPairAtom(input, output, index) {
        return {
            type: 'ImplicationLink',
            name: `io_pair_${index}`,
            truthValue: { strength: 0.9, confidence: 0.85 },
            outgoing: [
                { type: 'ConceptNode', name: JSON.stringify(input) },
                { type: 'ConceptNode', name: JSON.stringify(output) }
            ],
            metadata: {
                input,
                output,
                exampleIndex: index
            }
        };
    }
    /**
     * Create atom from generic example
     */
    createGenericExampleAtom(example, index) {
        return {
            type: 'ConceptNode',
            name: `example_${index}`,
            truthValue: { strength: 0.7, confidence: 0.7 },
            metadata: {
                example,
                exampleIndex: index
            }
        };
    }
    /**
     * Extract the best pattern from reasoning conclusions
     */
    extractBestPattern(conclusions) {
        if (conclusions.length === 0) {
            return null;
        }
        // Find pattern with highest confidence
        let bestPattern = conclusions[0];
        let bestScore = this.calculatePatternScore(bestPattern);
        for (const conclusion of conclusions) {
            const score = this.calculatePatternScore(conclusion);
            if (score > bestScore) {
                bestPattern = conclusion;
                bestScore = score;
            }
        }
        return this.atomToPattern(bestPattern);
    }
    /**
     * Calculate pattern quality score
     */
    calculatePatternScore(atom) {
        var _a, _b, _c;
        const strength = ((_a = atom.truthValue) === null || _a === void 0 ? void 0 : _a.strength) || 0;
        const confidence = ((_b = atom.truthValue) === null || _b === void 0 ? void 0 : _b.confidence) || 0;
        const complexity = ((_c = atom.outgoing) === null || _c === void 0 ? void 0 : _c.length) || 0;
        // Balance between strength, confidence, and complexity
        return (strength * 0.4) + (confidence * 0.4) + Math.min(complexity / 5, 0.2);
    }
    /**
     * Convert atom to pattern representation
     */
    atomToPattern(atom) {
        var _a;
        return {
            type: atom.type,
            name: atom.name,
            structure: this.extractStructure(atom),
            confidence: ((_a = atom.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0,
            metadata: atom.metadata
        };
    }
    /**
     * Extract structural information from atom
     */
    extractStructure(atom) {
        if (!atom.outgoing || atom.outgoing.length === 0) {
            return null;
        }
        return atom.outgoing.map(child => {
            var _a;
            return ({
                type: child.type,
                name: child.name,
                hasChildren: (((_a = child.outgoing) === null || _a === void 0 ? void 0 : _a.length) || 0) > 0
            });
        });
    }
    /**
     * Identify scenarios where pattern is applicable
     */
    identifyApplicableScenarios(pattern, input) {
        var _a;
        const scenarios = [];
        if (!pattern) {
            return scenarios;
        }
        // Based on pattern structure and input context
        if (input.domain) {
            scenarios.push(`${input.domain} domain applications`);
        }
        if (input.context) {
            if (input.context.includes('class') || input.context.includes('object')) {
                scenarios.push('Object-oriented programming contexts');
            }
            if (input.context.includes('function') || input.context.includes('method')) {
                scenarios.push('Function definition patterns');
            }
            if (input.context.includes('async') || input.context.includes('promise')) {
                scenarios.push('Asynchronous programming patterns');
            }
        }
        // Based on pattern complexity
        const complexity = ((_a = pattern.structure) === null || _a === void 0 ? void 0 : _a.length) || 0;
        if (complexity > 3) {
            scenarios.push('Complex logic scenarios');
        }
        else if (complexity <= 2) {
            scenarios.push('Simple, reusable patterns');
        }
        return scenarios;
    }
    /**
     * Calculate generalization strength
     */
    calculateGeneralizationStrength(pattern, examples) {
        var _a;
        if (!pattern || examples.length === 0) {
            return 0;
        }
        // How well does the pattern generalize across examples?
        const applicableExamples = examples.filter(example => this.patternAppliesTo(pattern, example)).length;
        const coverage = applicableExamples / examples.length;
        const complexity = Math.min((((_a = pattern.structure) === null || _a === void 0 ? void 0 : _a.length) || 0) / 5, 1);
        // Higher coverage and moderate complexity indicate better generalization
        return (coverage * 0.7) + ((1 - complexity) * 0.3);
    }
    /**
     * Check if pattern applies to example
     */
    patternAppliesTo(pattern, example) {
        // Simple heuristic - in practice would be more sophisticated
        if (typeof example === 'string' && pattern.name) {
            return example.toLowerCase().includes(pattern.name.toLowerCase().split('_')[0]);
        }
        return Math.random() > 0.3; // Placeholder - would implement proper matching
    }
    /**
     * Convert pattern to atom
     */
    convertPatternToAtom(pattern) {
        if (pattern.type && pattern.name) {
            return pattern;
        }
        return {
            type: 'ConceptNode',
            name: pattern.name || JSON.stringify(pattern),
            truthValue: { strength: 0.8, confidence: 0.7 },
            metadata: { pattern }
        };
    }
    /**
     * Detect programming language from context
     */
    detectLanguage(context) {
        if (!context)
            return 'javascript';
        const ctx = context.toLowerCase();
        if (ctx.includes('typescript') || ctx.includes('.ts'))
            return 'typescript';
        if (ctx.includes('python') || ctx.includes('.py'))
            return 'python';
        if (ctx.includes('java') && !ctx.includes('javascript'))
            return 'java';
        if (ctx.includes('c++') || ctx.includes('.cpp'))
            return 'cpp';
        if (ctx.includes('c#') || ctx.includes('.cs'))
            return 'csharp';
        return 'javascript';
    }
    /**
     * Synthesize code from reasoning atoms
     */
    synthesizeCodeFromAtoms(atoms, context) {
        if (atoms.length === 0) {
            return '// No patterns found to generate code';
        }
        const language = this.detectLanguage(context);
        const codeBlocks = [];
        for (const atom of atoms) {
            const code = this.atomToCode(atom, language);
            if (code) {
                codeBlocks.push(code);
            }
        }
        return codeBlocks.join('\n\n');
    }
    /**
     * Convert atom to code representation
     */
    atomToCode(atom, language) {
        switch (atom.type) {
            case 'ImplicationLink':
                return this.generateConditionalCode(atom, language);
            case 'EvaluationLink':
                return this.generateEvaluationCode(atom, language);
            case 'ConceptNode':
                return this.generateConceptCode(atom, language);
            default:
                return `// Generated from ${atom.type}: ${atom.name}`;
        }
    }
    /**
     * Generate conditional code from ImplicationLink
     */
    generateConditionalCode(atom, language) {
        var _a, _b, _c, _d;
        const condition = ((_b = (_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'condition';
        const action = ((_d = (_c = atom.outgoing) === null || _c === void 0 ? void 0 : _c[1]) === null || _d === void 0 ? void 0 : _d.name) || 'action';
        switch (language) {
            case 'typescript':
            case 'javascript':
                return `if (${condition}) {\n    ${action};\n}`;
            case 'python':
                return `if ${condition}:\n    ${action}`;
            default:
                return `if (${condition}) { ${action}; }`;
        }
    }
    /**
     * Generate evaluation code
     */
    generateEvaluationCode(atom, language) {
        var _a, _b, _c, _d;
        const predicate = ((_b = (_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'evaluate';
        const value = ((_d = (_c = atom.outgoing) === null || _c === void 0 ? void 0 : _c[1]) === null || _d === void 0 ? void 0 : _d.name) || 'value';
        switch (language) {
            case 'typescript':
            case 'javascript':
                return `const result = ${predicate}(${value});`;
            case 'python':
                return `result = ${predicate}(${value})`;
            default:
                return `${predicate}(${value})`;
        }
    }
    /**
     * Generate concept code
     */
    generateConceptCode(atom, language) {
        const name = atom.name || 'concept';
        switch (language) {
            case 'typescript':
            case 'javascript':
                return `// Concept: ${name}`;
            case 'python':
                return `# Concept: ${name}`;
            default:
                return `/* Concept: ${name} */`;
        }
    }
    /**
     * Convert example to evaluation atom
     */
    convertExampleToEvaluationAtom(example) {
        return {
            type: 'EvaluationLink',
            name: `practice_example_${Date.now()}`,
            truthValue: { strength: 0.8, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'good_practice' },
                { type: 'ConceptNode', name: JSON.stringify(example) }
            ],
            metadata: { example }
        };
    }
    /**
     * Extract best practices from atoms
     */
    extractBestPractices(atoms) {
        const practices = [];
        for (const atom of atoms) {
            const practice = this.atomToBestPractice(atom);
            if (practice) {
                practices.push(practice);
            }
        }
        return practices;
    }
    /**
     * Convert atom to best practice description
     */
    atomToBestPractice(atom) {
        var _a;
        if (atom.type === 'EvaluationLink' && atom.outgoing) {
            const predicate = (_a = atom.outgoing[0]) === null || _a === void 0 ? void 0 : _a.name;
            switch (predicate) {
                case 'good_practice':
                    return 'Follow established coding patterns and conventions';
                case 'error_handling':
                    return 'Always include proper error handling in your code';
                case 'modularity':
                    return 'Break down complex functions into smaller, reusable modules';
                case 'documentation':
                    return 'Document your code with clear comments and type annotations';
                default:
                    return `Apply ${predicate} patterns consistently`;
            }
        }
        return null;
    }
};
exports.InductiveReasoningServiceImpl = InductiveReasoningServiceImpl;
exports.InductiveReasoningServiceImpl = InductiveReasoningServiceImpl = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(reasoning_engines_1.PLNReasoningEngine)),
    tslib_1.__metadata("design:paramtypes", [reasoning_engines_1.PLNReasoningEngine])
], InductiveReasoningServiceImpl);
//# sourceMappingURL=inductive-reasoning-service.js.map