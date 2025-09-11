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
const inversify_1 = require("@theia/core/shared/inversify");
const chai_1 = require("chai");
const pattern_recognition_agent_1 = require("../browser/pattern-recognition-agent");
const enhanced_learning_agent_1 = require("../browser/enhanced-learning-agent");
const semantic_completion_1 = require("../browser/semantic-completion");
const intelligent_refactoring_1 = require("../browser/intelligent-refactoring");
const opencog_service_1 = require("../common/opencog-service");
describe('Phase 2 Cognitive Services', () => {
    let container;
    let mockOpenCogService;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Mock OpenCog service
        mockOpenCogService = {
            recognizePatterns: async () => [],
            reason: async () => ({ conclusions: [] }),
            learn: async () => { },
            learnUserBehavior: async () => { },
            getUserBehaviorPatterns: async () => [],
            getAdaptationStrategy: async () => undefined,
            createLearningModel: async () => ({ id: 'test-model' }),
            getLearningStats: async () => ({
                totalLearningRecords: 0,
                modelAccuracy: {},
                userAdaptations: 0,
                behaviorPatterns: 0
            }),
            learnFromFeedback: async () => { }
        };
        container.bind(opencog_service_1.OpenCogService).toConstantValue(mockOpenCogService);
    });
    describe('PatternRecognitionAgent', () => {
        it('should create pattern recognition agent', () => {
            container.bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf();
            const agent = container.get(pattern_recognition_agent_1.PatternRecognitionAgent);
            (0, chai_1.expect)(agent).to.be.instanceOf(pattern_recognition_agent_1.PatternRecognitionAgent);
            (0, chai_1.expect)(agent.id).to.equal('pattern-recognition');
            (0, chai_1.expect)(agent.name).to.equal('Pattern Recognition Agent');
        });
        it('should detect code patterns', async () => {
            container.bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf();
            const agent = container.get(pattern_recognition_agent_1.PatternRecognitionAgent);
            const code = `
                function calculateSum(a, b) {
                    return a + b;
                }
                
                class Calculator {
                    add(x, y) {
                        return x + y;
                    }
                }
            `;
            const patterns = await agent.detectCodePatterns(code, 'test.js');
            (0, chai_1.expect)(patterns).to.be.an('array');
        });
    });
    describe('LearningAgent', () => {
        it('should create learning agent', () => {
            // Mock workspace service
            const mockWorkspace = {
                workspace: {
                    resource: { toString: () => 'test-workspace' }
                }
            };
            container.bind('WorkspaceService').toConstantValue(mockWorkspace);
            container.bind(enhanced_learning_agent_1.LearningAgent).toSelf();
            const agent = container.get(enhanced_learning_agent_1.LearningAgent);
            (0, chai_1.expect)(agent).to.be.instanceOf(enhanced_learning_agent_1.LearningAgent);
            (0, chai_1.expect)(agent.id).to.equal('opencog-learning');
            (0, chai_1.expect)(agent.name).to.equal('Learning Agent');
        });
        it('should learn from developer behavior', async () => {
            const mockWorkspace = {
                workspace: {
                    resource: { toString: () => 'test-workspace' }
                }
            };
            container.bind('WorkspaceService').toConstantValue(mockWorkspace);
            container.bind(enhanced_learning_agent_1.LearningAgent).toSelf();
            const agent = container.get(enhanced_learning_agent_1.LearningAgent);
            await agent.learnDeveloperBehavior('test-user', 'code-edit', {
                fileName: 'test.js',
                changeType: 'function-addition'
            });
            // Should not throw and complete successfully
            (0, chai_1.expect)(true).to.be.true;
        });
    });
    describe('SemanticCompletionProvider', () => {
        it('should create semantic completion provider', () => {
            container.bind(semantic_completion_1.SemanticCompletionProvider).toSelf();
            const provider = container.get(semantic_completion_1.SemanticCompletionProvider);
            (0, chai_1.expect)(provider).to.be.instanceOf(semantic_completion_1.SemanticCompletionProvider);
        });
        it('should provide completion items', async () => {
            container.bind(semantic_completion_1.SemanticCompletionProvider).toSelf();
            const provider = container.get(semantic_completion_1.SemanticCompletionProvider);
            // Mock text model
            const mockModel = {
                getLineContent: () => 'const result = ',
                getLinesContent: () => ['const result = '],
                getLineCount: () => 1,
                getValue: () => 'const result = ',
                uri: { toString: () => 'test.js' }
            };
            const mockPosition = { lineNumber: 1, column: 15 };
            const mockContext = {};
            const completions = await provider.provideCompletionItems(mockModel, mockPosition, mockContext);
            (0, chai_1.expect)(completions).to.have.property('suggestions');
            (0, chai_1.expect)(completions.suggestions).to.be.an('array');
        });
    });
    describe('IntelligentRefactoringProvider', () => {
        it('should create intelligent refactoring provider', () => {
            container.bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf();
            container.bind(intelligent_refactoring_1.IntelligentRefactoringProvider).toSelf();
            const provider = container.get(intelligent_refactoring_1.IntelligentRefactoringProvider);
            (0, chai_1.expect)(provider).to.be.instanceOf(intelligent_refactoring_1.IntelligentRefactoringProvider);
        });
        it('should analyze code quality', async () => {
            container.bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf();
            container.bind(intelligent_refactoring_1.IntelligentRefactoringProvider).toSelf();
            const provider = container.get(intelligent_refactoring_1.IntelligentRefactoringProvider);
            // Mock text model
            const mockModel = {
                getValue: () => 'function test() { return true; }',
                getLinesContent: () => ['function test() { return true; }'],
                uri: { toString: () => 'test.js' }
            };
            const issues = await provider.analyzeCodeQuality(mockModel);
            (0, chai_1.expect)(issues).to.be.an('array');
        });
    });
});
//# sourceMappingURL=phase2-cognitive-services.spec.js.map