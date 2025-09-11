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
const real_time_analyzer_1 = require("../browser/real-time-analyzer");
const opencog_service_1 = require("../common/opencog-service");
describe('Phase 2 Cognitive Services Integration', () => {
    let container;
    let mockOpenCogService;
    let patternAgent;
    let learningAgent;
    let semanticProvider;
    let refactoringProvider;
    let realTimeAnalyzer;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Mock OpenCog service
        mockOpenCogService = {
            recognizePatterns: async () => [
                {
                    pattern: { type: 'design-pattern', name: 'singleton' },
                    confidence: 0.8,
                    instances: [],
                    metadata: { complexity: 'medium' }
                }
            ],
            reason: async (query) => ({
                conclusions: [
                    {
                        type: 'suggestion',
                        value: 'implementSingleton',
                        confidence: 0.7,
                        explanation: 'Singleton pattern would be beneficial here'
                    }
                ]
            }),
            learn: async () => { },
            learnUserBehavior: async () => { },
            getUserBehaviorPatterns: async () => [],
            getAdaptationStrategy: async () => undefined,
            createLearningModel: async () => ({ id: 'test-model' }),
            getLearningStats: async () => ({
                totalLearningRecords: 10,
                modelAccuracy: { 'developer-behavior': 0.8 },
                userAdaptations: 5,
                behaviorPatterns: 3
            }),
            learnFromFeedback: async () => { }
        };
        // Mock workspace service
        const mockWorkspace = {
            workspace: {
                resource: { toString: () => 'test-workspace' }
            }
        };
        container.bind(opencog_service_1.OpenCogService).toConstantValue(mockOpenCogService);
        container.bind('WorkspaceService').toConstantValue(mockWorkspace);
        // Bind all services
        container.bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf();
        container.bind(enhanced_learning_agent_1.LearningAgent).toSelf();
        container.bind(semantic_completion_1.SemanticCompletionProvider).toSelf();
        container.bind(intelligent_refactoring_1.IntelligentRefactoringProvider).toSelf();
        container.bind(real_time_analyzer_1.RealTimeCodeAnalyzer).toSelf();
        // Get instances
        patternAgent = container.get(pattern_recognition_agent_1.PatternRecognitionAgent);
        learningAgent = container.get(enhanced_learning_agent_1.LearningAgent);
        semanticProvider = container.get(semantic_completion_1.SemanticCompletionProvider);
        refactoringProvider = container.get(intelligent_refactoring_1.IntelligentRefactoringProvider);
        realTimeAnalyzer = container.get(real_time_analyzer_1.RealTimeCodeAnalyzer);
    });
    it('should integrate pattern recognition with learning', async () => {
        const code = `
            class DatabaseConnection {
                constructor() {
                    if (DatabaseConnection.instance) {
                        return DatabaseConnection.instance;
                    }
                    DatabaseConnection.instance = this;
                }
            }
        `;
        // Detect patterns
        const patterns = await patternAgent.detectCodePatterns(code, 'test.js');
        (0, chai_1.expect)(patterns).to.have.length.greaterThan(0);
        // Learn from patterns
        await learningAgent.learnCodeQualityPatterns('test-user', {
            patterns,
            improvementDetected: true,
            patternUsed: 'singleton'
        });
        // Get personalized recommendations
        const recommendations = await learningAgent.getPersonalizedRecommendations('test-user');
        (0, chai_1.expect)(recommendations).to.be.an('array');
    });
    it('should provide semantic completion based on learned patterns', async () => {
        // First, learn some patterns
        await learningAgent.learnDeveloperBehavior('test-user', 'use-function', {
            functionName: 'calculateSum',
            context: 'mathematical'
        });
        // Mock text model
        const mockModel = {
            getLineContent: () => 'const result = calc',
            getLinesContent: () => ['const result = calc'],
            getLineCount: () => 1,
            getValue: () => 'const result = calc',
            uri: { toString: () => 'test.js' }
        };
        const mockPosition = { lineNumber: 1, column: 18 };
        const mockContext = {};
        const completions = await semanticProvider.provideCompletionItems(mockModel, mockPosition, mockContext);
        (0, chai_1.expect)(completions.suggestions).to.be.an('array');
        (0, chai_1.expect)(completions.suggestions.length).to.be.greaterThan(0);
    });
    it('should integrate refactoring with real-time analysis', async () => {
        // Mock text model with poor quality code
        const mockModel = {
            getValue: () => `
                function veryLongFunctionWithTooManyParametersAndComplexLogicThatShouldBeRefactored(a, b, c, d, e, f, g, h, i, j) {
                    if (a > b) {
                        if (c > d) {
                            if (e > f) {
                                if (g > h) {
                                    if (i > j) {
                                        return a + b + c + d + e + f + g + h + i + j;
                                    }
                                }
                            }
                        }
                    }
                    return 0;
                }
            `,
            getLinesContent: () => [
                'function veryLongFunctionWithTooManyParametersAndComplexLogicThatShouldBeRefactored(a, b, c, d, e, f, g, h, i, j) {',
                '    if (a > b) {',
                '        if (c > d) {',
                '            if (e > f) {',
                '                if (g > h) {',
                '                    if (i > j) {',
                '                        return a + b + c + d + e + f + g + h + i + j;',
                '                    }',
                '                }',
                '            }',
                '        }',
                '    }',
                '    return 0;',
                '}'
            ],
            uri: { toString: () => 'test.js' }
        };
        // Perform real-time analysis
        const analysis = await realTimeAnalyzer.analyzeImmediately(mockModel);
        (0, chai_1.expect)(analysis.qualityMetrics.score).to.be.lessThan(0.8); // Should detect poor quality
        (0, chai_1.expect)(analysis.issues.length).to.be.greaterThan(0);
        (0, chai_1.expect)(analysis.recommendations.length).to.be.greaterThan(0);
        // Get refactoring opportunities
        const suggestions = await refactoringProvider.detectRefactoringOpportunities(mockModel);
        (0, chai_1.expect)(suggestions.length).to.be.greaterThan(0);
        // Should suggest extract method for complex code
        const extractMethodSuggestion = suggestions.find(s => s.title.includes('Extract Method'));
        (0, chai_1.expect)(extractMethodSuggestion).to.not.be.undefined;
    });
    it('should learn from workflow optimization', async () => {
        const workflowData = {
            commands: {
                'editor.action.quickFix': 15,
                'editor.action.formatDocument': 8,
                'workbench.action.files.save': 25
            },
            fileAccess: [
                { fileName: 'index.js', timestamp: Date.now() },
                { fileName: 'utils.js', timestamp: Date.now() + 1000 },
                { fileName: 'index.js', timestamp: Date.now() + 2000 },
                { fileName: 'utils.js', timestamp: Date.now() + 3000 },
                { fileName: 'index.js', timestamp: Date.now() + 4000 },
                { fileName: 'utils.js', timestamp: Date.now() + 5000 }
            ]
        };
        const optimizations = await learningAgent.learnWorkflowOptimization('test-user', workflowData);
        (0, chai_1.expect)(optimizations).to.be.an('array');
        (0, chai_1.expect)(optimizations.length).to.be.greaterThan(0);
        // Should detect frequent command usage
        const shortcutOptimization = optimizations.find(opt => opt.category === 'shortcuts');
        (0, chai_1.expect)(shortcutOptimization).to.not.be.undefined;
        // Should detect file navigation patterns
        const navigationOptimization = optimizations.find(opt => opt.category === 'navigation');
        (0, chai_1.expect)(navigationOptimization).to.not.be.undefined;
    });
    it('should provide comprehensive learning insights', async () => {
        // Simulate some learning activity
        await learningAgent.learnDeveloperBehavior('test-user', 'code-edit', { fileName: 'test.js' });
        await learningAgent.learnCodeQualityPatterns('test-user', { improvementDetected: true });
        await learningAgent.provideLearningFeedback('test-user', 'refactoring', true);
        const insights = await learningAgent.getLearningInsights('test-user');
        (0, chai_1.expect)(insights).to.have.property('personalProfile');
        (0, chai_1.expect)(insights).to.have.property('codeQuality');
        (0, chai_1.expect)(insights).to.have.property('workflowEfficiency');
        (0, chai_1.expect)(insights).to.have.property('globalInsights');
        (0, chai_1.expect)(insights.globalInsights.totalLearningRecords).to.equal(10);
        (0, chai_1.expect)(insights.globalInsights.modelAccuracy).to.have.property('developer-behavior');
    });
    it('should generate pattern-based recommendations', async () => {
        const patterns = await patternAgent.detectCodePatterns(`
            function processUser(user) {
                if (user.type === 'admin') {
                    // admin logic
                } else if (user.type === 'moderator') {
                    // moderator logic
                } else if (user.type === 'user') {
                    // user logic
                }
            }
        `, 'test.js');
        const recommendations = await patternAgent.generatePatternRecommendations(patterns);
        (0, chai_1.expect)(recommendations).to.be.an('array');
    });
    afterEach(() => {
        if (realTimeAnalyzer) {
            realTimeAnalyzer.dispose();
        }
    });
});
//# sourceMappingURL=cognitive-integration.spec.js.map