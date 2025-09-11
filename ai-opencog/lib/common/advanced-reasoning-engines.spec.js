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
const chai_1 = require("chai");
const inversify_1 = require("@theia/core/shared/inversify");
const pln_reasoning_engine_1 = require("../node/reasoning-engines/pln-reasoning-engine");
const pattern_matching_engine_1 = require("../node/reasoning-engines/pattern-matching-engine");
const code_analysis_reasoning_engine_1 = require("../node/reasoning-engines/code-analysis-reasoning-engine");
describe('Advanced Reasoning Engines', () => {
    let plnEngine;
    let patternEngine;
    let codeAnalysisEngine;
    beforeEach(() => {
        const container = new inversify_1.Container();
        container.bind(pln_reasoning_engine_1.PLNReasoningEngine).toSelf().inSingletonScope();
        container.bind(pattern_matching_engine_1.PatternMatchingEngine).toSelf().inSingletonScope();
        container.bind(code_analysis_reasoning_engine_1.CodeAnalysisReasoningEngine).toSelf().inSingletonScope();
        plnEngine = container.get(pln_reasoning_engine_1.PLNReasoningEngine);
        patternEngine = container.get(pattern_matching_engine_1.PatternMatchingEngine);
        codeAnalysisEngine = container.get(code_analysis_reasoning_engine_1.CodeAnalysisReasoningEngine);
    });
    describe('PLNReasoningEngine', () => {
        it('should perform deductive reasoning with implication links', async () => {
            const atoms = [
                {
                    type: 'ImplicationLink',
                    name: 'if-then-rule',
                    truthValue: { strength: 0.9, confidence: 0.8 },
                    outgoing: [
                        {
                            type: 'ConceptNode',
                            name: 'antecedent',
                            truthValue: { strength: 0.8, confidence: 0.9 }
                        },
                        {
                            type: 'ConceptNode',
                            name: 'consequent'
                        }
                    ]
                }
            ];
            const query = {
                type: 'deductive',
                atoms,
                context: { domain: 'logic' }
            };
            const result = await plnEngine.reason(query);
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result).to.have.property('explanation');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result.explanation).to.include('PLN deductive reasoning');
            (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'pln-deductive');
        });
        it('should perform inductive reasoning from observations', async () => {
            const atoms = [
                {
                    type: 'EvaluationLink',
                    name: 'observation1',
                    truthValue: { strength: 0.9, confidence: 0.8 },
                    outgoing: [
                        { type: 'PredicateNode', name: 'isColor' },
                        { type: 'ConceptNode', name: 'red' }
                    ]
                },
                {
                    type: 'EvaluationLink',
                    name: 'observation2',
                    truthValue: { strength: 0.8, confidence: 0.9 },
                    outgoing: [
                        { type: 'PredicateNode', name: 'isColor' },
                        { type: 'ConceptNode', name: 'blue' }
                    ]
                },
                {
                    type: 'EvaluationLink',
                    name: 'observation3',
                    truthValue: { strength: 0.7, confidence: 0.8 },
                    outgoing: [
                        { type: 'PredicateNode', name: 'isColor' },
                        { type: 'ConceptNode', name: 'green' }
                    ]
                }
            ];
            const query = {
                type: 'inductive',
                atoms,
                context: { domain: 'pattern-recognition' }
            };
            const result = await plnEngine.reason(query);
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result.explanation).to.include('inductive reasoning');
            (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'pln-inductive');
            (0, chai_1.expect)(result.metadata).to.have.property('observationCount', 3);
        });
        it('should perform abductive reasoning for explanation', async () => {
            const atoms = [
                {
                    type: 'EvaluationLink',
                    name: 'wet-grass',
                    truthValue: { strength: 0.9, confidence: 0.9 },
                    outgoing: [
                        { type: 'PredicateNode', name: 'isWet' },
                        { type: 'ConceptNode', name: 'grass' }
                    ]
                }
            ];
            const query = {
                type: 'abductive',
                atoms,
                context: { domain: 'explanation' }
            };
            const result = await plnEngine.reason(query);
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result.explanation).to.include('abductive reasoning');
            (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'pln-abductive');
            (0, chai_1.expect)(result.conclusion).to.be.an('array');
        });
    });
    describe('PatternMatchingEngine', () => {
        it('should recognize structural patterns', async () => {
            const atoms = [
                {
                    type: 'FunctionNode',
                    name: 'func1',
                    outgoing: [
                        { type: 'ParameterNode', name: 'param1' },
                        { type: 'ParameterNode', name: 'param2' }
                    ]
                },
                {
                    type: 'FunctionNode',
                    name: 'func2',
                    outgoing: [
                        { type: 'ParameterNode', name: 'param3' },
                        { type: 'ParameterNode', name: 'param4' }
                    ]
                }
            ];
            const patterns = await patternEngine.recognizePatterns({
                data: atoms,
                context: { domain: 'code-structure' },
                scope: 'local'
            });
            (0, chai_1.expect)(patterns).to.be.an('array');
            (0, chai_1.expect)(patterns.length).to.be.greaterThan(0);
            const structuralPatterns = patterns.filter(p => { var _a; return ((_a = p.metadata) === null || _a === void 0 ? void 0 : _a.patternType) === 'structural'; });
            (0, chai_1.expect)(structuralPatterns.length).to.be.greaterThan(0);
        });
        it('should perform pattern-based reasoning', async () => {
            const atoms = [
                { type: 'ConceptNode', name: 'item1' },
                { type: 'ConceptNode', name: 'item2' },
                { type: 'ConceptNode', name: 'item3' }
            ];
            const query = {
                type: 'code-analysis',
                atoms,
                context: { domain: 'pattern-analysis' }
            };
            const result = await patternEngine.reason(query);
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result.explanation).to.include('pattern matching');
            (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'pattern-matching');
        });
        it('should recognize semantic patterns', async () => {
            const atoms = [
                { type: 'ConceptNode', name: 'user_login' },
                { type: 'ConceptNode', name: 'user_logout' },
                { type: 'ConceptNode', name: 'user_register' },
                { type: 'ConceptNode', name: 'admin_login' },
                { type: 'ConceptNode', name: 'admin_access' }
            ];
            const patterns = await patternEngine.recognizePatterns({
                data: atoms,
                context: { domain: 'semantic-analysis' },
                scope: 'global'
            });
            const semanticPatterns = patterns.filter(p => { var _a; return ((_a = p.metadata) === null || _a === void 0 ? void 0 : _a.patternType) === 'semantic'; });
            (0, chai_1.expect)(semanticPatterns.length).to.be.greaterThan(0);
        });
    });
    describe('CodeAnalysisReasoningEngine', () => {
        it('should analyze code structure and quality', async () => {
            const atoms = [
                {
                    type: 'FunctionNode',
                    name: 'complexFunction',
                    outgoing: Array.from({ length: 15 }, (_, i) => ({
                        type: 'StatementNode',
                        name: `statement${i}`
                    }))
                },
                {
                    type: 'ClassNode',
                    name: 'UserService',
                    outgoing: [
                        { type: 'FunctionNode', name: 'login' },
                        { type: 'FunctionNode', name: 'logout' }
                    ]
                }
            ];
            const query = {
                type: 'code-analysis',
                atoms,
                context: {
                    language: 'typescript',
                    fileUri: 'test.ts'
                }
            };
            const result = await codeAnalysisEngine.reason(query);
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result.explanation).to.include('code analysis');
            (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'code-analysis');
            (0, chai_1.expect)(result.metadata).to.have.property('qualityMetrics');
            (0, chai_1.expect)(result.metadata).to.have.property('suggestions');
        });
        it('should detect design patterns', async () => {
            const atoms = [
                { type: 'ClassNode', name: 'UserFactory' },
                { type: 'FunctionNode', name: 'createUser' },
                { type: 'ClassNode', name: 'AdminFactory' },
                { type: 'FunctionNode', name: 'createAdmin' }
            ];
            const query = {
                type: 'code-analysis',
                atoms,
                context: {
                    language: 'java',
                    analysisType: 'pattern-detection'
                }
            };
            const result = await codeAnalysisEngine.reason(query);
            (0, chai_1.expect)(result.metadata).to.have.property('patterns');
            (0, chai_1.expect)(result.metadata.patterns).to.be.an('array');
        });
        it('should provide improvement suggestions', async () => {
            const atoms = [
                {
                    type: 'FunctionNode',
                    name: 'a', // Bad naming
                    outgoing: Array.from({ length: 25 }, (_, i) => ({
                        type: 'StatementNode',
                        name: `stmt${i}`
                    }))
                }
            ];
            const query = {
                type: 'code-analysis',
                atoms,
                context: { language: 'python' }
            };
            const result = await codeAnalysisEngine.reason(query);
            (0, chai_1.expect)(result.metadata).to.have.property('suggestions');
            (0, chai_1.expect)(result.metadata.suggestions).to.be.an('array');
            (0, chai_1.expect)(result.metadata.suggestions.length).to.be.greaterThan(0);
        });
    });
    describe('Integration Tests', () => {
        it('should handle complex reasoning queries with multiple engines', async () => {
            const atoms = [
                {
                    type: 'ImplicationLink',
                    name: 'coding-rule',
                    truthValue: { strength: 0.9, confidence: 0.8 },
                    outgoing: [
                        { type: 'ConceptNode', name: 'complex-function' },
                        { type: 'ConceptNode', name: 'needs-refactoring' }
                    ]
                },
                {
                    type: 'FunctionNode',
                    name: 'veryComplexFunction',
                    outgoing: Array.from({ length: 20 }, (_, i) => ({
                        type: 'StatementNode',
                        name: `statement${i}`
                    }))
                }
            ];
            // Test PLN reasoning
            const plnQuery = {
                type: 'deductive',
                atoms,
                context: { domain: 'software-engineering' }
            };
            const plnResult = await plnEngine.reason(plnQuery);
            (0, chai_1.expect)(plnResult.confidence).to.be.greaterThan(0);
            // Test pattern recognition
            const patterns = await patternEngine.recognizePatterns({
                data: atoms,
                context: { domain: 'code-analysis' },
                scope: 'local'
            });
            (0, chai_1.expect)(patterns.length).to.be.greaterThan(0);
            // Test code analysis
            const codeQuery = {
                type: 'code-analysis',
                atoms,
                context: { language: 'typescript' }
            };
            const codeResult = await codeAnalysisEngine.reason(codeQuery);
            (0, chai_1.expect)(codeResult.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(codeResult.metadata.suggestions.length).to.be.greaterThan(0);
        });
        it('should handle error cases gracefully', async () => {
            const invalidQuery = {
                type: 'invalid-type',
                atoms: [],
                context: {}
            };
            // PLN engine should handle unknown types
            const plnResult = await plnEngine.reason(invalidQuery);
            (0, chai_1.expect)(plnResult).to.have.property('confidence');
            (0, chai_1.expect)(plnResult).to.have.property('explanation');
            // Pattern engine should handle empty data
            const patterns = await patternEngine.recognizePatterns({
                data: [],
                context: {},
                scope: 'local'
            });
            (0, chai_1.expect)(patterns).to.be.an('array');
            // Code analysis should handle empty atoms
            const codeResult = await codeAnalysisEngine.reason({
                type: 'code-analysis',
                atoms: [],
                context: {}
            });
            (0, chai_1.expect)(codeResult).to.have.property('confidence');
        });
    });
});
//# sourceMappingURL=advanced-reasoning-engines.spec.js.map