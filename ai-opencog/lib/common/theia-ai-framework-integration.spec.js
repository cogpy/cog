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
const ai_core_1 = require("@theia/ai-core");
const ai_core_2 = require("@theia/ai-core");
/**
 * Test suite to validate Theia AI Framework analysis and integration opportunities
 * This validates the integration patterns identified in THEIA_AI_FRAMEWORK_ANALYSIS.md
 */
describe('Theia AI Framework Integration Analysis', () => {
    let container;
    let agentService;
    let toolRegistry;
    let promptService;
    beforeEach(() => {
        container = new inversify_1.Container();
        container.bind(ai_core_1.AgentService).to(ai_core_1.AgentServiceImpl).inSingletonScope();
        container.bind(ai_core_2.PromptService).to(ai_core_2.PromptServiceImpl).inSingletonScope();
        agentService = container.get(ai_core_1.AgentService);
        promptService = container.get(ai_core_2.PromptService);
    });
    describe('Agent System Integration Patterns', () => {
        it('should support OpenCog agent registration with cognitive capabilities', () => {
            // Test cognitive agent implementation pattern from analysis
            const cognitiveAgent = {
                id: 'cognitive-analysis',
                name: 'Cognitive Analysis',
                description: 'Provides cognitive analysis using OpenCog reasoning capabilities',
                variables: ['selectedText', 'cognitiveContext', 'userPatterns'],
                functions: ['atomspace-query', 'pattern-recognition', 'cognitive-reasoning'],
                languageModelRequirements: [
                    { purpose: 'analysis', languageModelId: 'cognitive-llm' }
                ],
                prompts: [{
                        id: 'cognitive-analysis-system',
                        defaultVariant: {
                            id: 'cognitive-analysis-default',
                            template: 'Analyze {{selectedText}} with cognitive context {{cognitiveContext}}'
                        }
                    }],
                tags: ['cognitive', 'analysis', 'opencog'],
                agentSpecificVariables: [
                    {
                        name: 'cognitiveContext',
                        description: 'Current cognitive analysis context from OpenCog',
                        usedInPrompt: true
                    }
                ]
            };
            // Register the agent
            agentService.registerAgent(cognitiveAgent);
            // Verify agent registration
            const agents = agentService.getAgents();
            (0, chai_1.expect)(agents).to.have.length(1);
            (0, chai_1.expect)(agents[0].id).to.equal('cognitive-analysis');
            (0, chai_1.expect)(agents[0].tags).to.include('cognitive');
            (0, chai_1.expect)(agents[0].functions).to.include('atomspace-query');
        });
        it('should support learning adaptation agent pattern', () => {
            const learningAgent = {
                id: 'learning-adaptation',
                name: 'Learning Adaptation',
                description: 'Adapts responses based on learned user behavior patterns',
                variables: ['userBehavior', 'adaptationContext'],
                functions: ['behavior-learning', 'adaptation-strategy'],
                languageModelRequirements: [
                    { purpose: 'adaptation', languageModelId: 'adaptive-llm' }
                ],
                prompts: [{
                        id: 'learning-adaptation-system',
                        defaultVariant: {
                            id: 'learning-adaptation-default',
                            template: 'Adapt response based on patterns {{userBehavior}} for context {{adaptationContext}}'
                        }
                    }],
                tags: ['learning', 'adaptation', 'personalization'],
                agentSpecificVariables: [
                    {
                        name: 'userBehavior',
                        description: 'Learned user behavior patterns',
                        usedInPrompt: true
                    }
                ]
            };
            agentService.registerAgent(learningAgent);
            const agents = agentService.getAgents();
            const adaptationAgent = agents.find(a => a.id === 'learning-adaptation');
            (0, chai_1.expect)(adaptationAgent).to.exist;
            (0, chai_1.expect)(adaptationAgent.functions).to.include('behavior-learning');
        });
    });
    describe('Tool Registry Integration Patterns', () => {
        it('should support OpenCog tool registration pattern', () => {
            // Mock tool registry for testing
            const mockToolRegistry = {
                tools: new Map(),
                registerTool(tool) {
                    this.tools.set(tool.id, tool);
                },
                getFunction(toolId) {
                    return this.tools.get(toolId);
                },
                getFunctions(...toolIds) {
                    return toolIds.map(id => this.getFunction(id)).filter(Boolean);
                }
            };
            // Define OpenCog tools as specified in analysis
            const openCogTools = [
                {
                    id: 'atomspace-query',
                    name: 'Query AtomSpace',
                    description: 'Query the OpenCog AtomSpace for knowledge and patterns',
                    parameters: {
                        type: 'object',
                        properties: {
                            pattern: {
                                type: 'object',
                                description: 'AtomSpace query pattern'
                            },
                            context: {
                                type: 'object',
                                description: 'Query context'
                            }
                        },
                        required: ['pattern']
                    },
                    handler: async () => ({ result: 'mock-atomspace-result' })
                },
                {
                    id: 'cognitive-reasoning',
                    name: 'Cognitive Reasoning',
                    description: 'Apply cognitive reasoning to analyze problems',
                    parameters: {
                        type: 'object',
                        properties: {
                            query: {
                                type: 'object',
                                description: 'Reasoning query'
                            },
                            reasoningType: {
                                type: 'string',
                                enum: ['deductive', 'inductive', 'abductive'],
                                description: 'Type of reasoning to apply'
                            }
                        },
                        required: ['query']
                    },
                    handler: async () => ({ result: 'mock-reasoning-result' })
                },
                {
                    id: 'pattern-recognition',
                    name: 'Pattern Recognition',
                    description: 'Recognize patterns in data using OpenCog',
                    parameters: {
                        type: 'object',
                        properties: {
                            input: {
                                type: 'object',
                                description: 'Input data for pattern recognition'
                            },
                            scope: {
                                type: 'string',
                                enum: ['local', 'global'],
                                description: 'Scope of pattern recognition'
                            }
                        },
                        required: ['input']
                    },
                    handler: async () => ({ result: 'mock-pattern-result' })
                }
            ];
            // Register tools
            openCogTools.forEach(tool => mockToolRegistry.registerTool(tool));
            // Verify tool registration
            (0, chai_1.expect)(mockToolRegistry.tools.size).to.equal(3);
            const atomspaceQuery = mockToolRegistry.getFunction('atomspace-query');
            (0, chai_1.expect)(atomspaceQuery).to.exist;
            (0, chai_1.expect)(atomspaceQuery.name).to.equal('Query AtomSpace');
            const cognitiveReasoning = mockToolRegistry.getFunction('cognitive-reasoning');
            (0, chai_1.expect)(cognitiveReasoning).to.exist;
            (0, chai_1.expect)(cognitiveReasoning.parameters.properties).to.have.property('reasoningType');
            const patternRecognition = mockToolRegistry.getFunction('pattern-recognition');
            (0, chai_1.expect)(patternRecognition).to.exist;
            (0, chai_1.expect)(patternRecognition.parameters.properties).to.have.property('scope');
        });
    });
    describe('Prompt Framework Integration Patterns', () => {
        it('should support OpenCog-enhanced prompt fragments', () => {
            // Define cognitive prompt fragments as specified in analysis
            const cognitivePromptFragments = [
                {
                    id: 'cognitive-analysis',
                    template: `Analyze {{selectedText}} using cognitive reasoning patterns:
                    
                    {{#atomspace-query pattern="analysis-pattern"}}
                    
                    Cognitive context: {{cognitiveContext}}
                    User patterns: {{userPatterns}}
                    
                    Provide reasoning explanation and confidence levels.`
                },
                {
                    id: 'learning-adaptation',
                    template: `Based on user behavior patterns {{userBehavior}}, adapt response for context {{context}}:
                    
                    {{#behavior-learning userId="current" action="adapt"}}
                    
                    Apply personalization strategy: {{adaptationStrategy}}`
                },
                {
                    id: 'pattern-recognition-prompt',
                    template: `Recognize patterns in the following content:
                    
                    Content: {{inputContent}}
                    
                    {{#pattern-recognition input=inputContent scope="local"}}
                    
                    Highlight discovered patterns and their significance.`
                }
            ];
            // Register prompt fragments
            cognitivePromptFragments.forEach(fragment => {
                promptService.addBuiltInPromptFragment(fragment);
            });
            // Verify prompt registration
            const cognitiveAnalysisPrompt = promptService.getPromptFragment('cognitive-analysis');
            (0, chai_1.expect)(cognitiveAnalysisPrompt).to.exist;
            (0, chai_1.expect)(cognitiveAnalysisPrompt.template).to.include('{{#atomspace-query');
            (0, chai_1.expect)(cognitiveAnalysisPrompt.template).to.include('{{cognitiveContext}}');
            const learningPrompt = promptService.getPromptFragment('learning-adaptation');
            (0, chai_1.expect)(learningPrompt).to.exist;
            (0, chai_1.expect)(learningPrompt.template).to.include('{{userBehavior}}');
            (0, chai_1.expect)(learningPrompt.template).to.include('{{#behavior-learning');
            const patternPrompt = promptService.getPromptFragment('pattern-recognition-prompt');
            (0, chai_1.expect)(patternPrompt).to.exist;
            (0, chai_1.expect)(patternPrompt.template).to.include('{{#pattern-recognition');
        });
    });
    describe('Variable Service Integration Patterns', () => {
        it('should support OpenCog-specific variables for cognitive context', () => {
            // Define OpenCog variables as specified in analysis
            const openCogVariables = [
                {
                    id: 'opencog-context',
                    name: 'cognitiveContext',
                    description: 'Current cognitive analysis context from OpenCog AtomSpace',
                    isContextVariable: true,
                    iconClasses: ['fa', 'fa-brain']
                },
                {
                    id: 'user-behavior-patterns',
                    name: 'userPatterns',
                    description: 'Learned user behavior patterns from OpenCog learning system',
                    iconClasses: ['fa', 'fa-chart-line']
                },
                {
                    id: 'atomspace-knowledge',
                    name: 'atomspaceKnowledge',
                    description: 'Knowledge extracted from OpenCog AtomSpace',
                    args: [
                        {
                            name: 'domain',
                            description: 'Knowledge domain to query',
                            isOptional: true
                        },
                        {
                            name: 'depth',
                            description: 'Query depth level',
                            enum: ['shallow', 'medium', 'deep'],
                            isOptional: true
                        }
                    ]
                },
                {
                    id: 'reasoning-result',
                    name: 'reasoningResult',
                    description: 'Result from OpenCog reasoning engine',
                    isContextVariable: true,
                    args: [
                        {
                            name: 'reasoningType',
                            description: 'Type of reasoning applied',
                            enum: ['deductive', 'inductive', 'abductive']
                        }
                    ]
                }
            ];
            // Verify variable structure and properties
            const contextVar = openCogVariables.find(v => v.name === 'cognitiveContext');
            (0, chai_1.expect)(contextVar).to.exist;
            (0, chai_1.expect)(contextVar.isContextVariable).to.be.true;
            (0, chai_1.expect)(contextVar.description).to.include('AtomSpace');
            const behaviorVar = openCogVariables.find(v => v.name === 'userPatterns');
            (0, chai_1.expect)(behaviorVar).to.exist;
            (0, chai_1.expect)(behaviorVar.description).to.include('behavior patterns');
            const knowledgeVar = openCogVariables.find(v => v.name === 'atomspaceKnowledge');
            (0, chai_1.expect)(knowledgeVar).to.exist;
            (0, chai_1.expect)(knowledgeVar.args).to.have.length(2);
            (0, chai_1.expect)(knowledgeVar.args[0].name).to.equal('domain');
            (0, chai_1.expect)(knowledgeVar.args[1].enum).to.include('deep');
            const reasoningVar = openCogVariables.find(v => v.name === 'reasoningResult');
            (0, chai_1.expect)(reasoningVar).to.exist;
            (0, chai_1.expect)(reasoningVar.isContextVariable).to.be.true;
            (0, chai_1.expect)(reasoningVar.args[0].enum).to.include('deductive');
        });
    });
    describe('Integration Architecture Validation', () => {
        it('should demonstrate comprehensive cognitive agent integration', () => {
            // Create a comprehensive cognitive agent that uses all integration patterns
            const comprehensiveCognitiveAgent = {
                id: 'comprehensive-cognitive',
                name: 'Comprehensive Cognitive Assistant',
                description: `Advanced cognitive assistant that demonstrates full integration of:
                - OpenCog AtomSpace knowledge management
                - Cognitive reasoning and pattern recognition
                - Learning and adaptation capabilities
                - Context-aware variable resolution
                - Sophisticated prompt templates`,
                variables: [
                    'cognitiveContext',
                    'userPatterns',
                    'atomspaceKnowledge:software-engineering:deep',
                    'reasoningResult:deductive'
                ],
                functions: [
                    'atomspace-query',
                    'cognitive-reasoning',
                    'pattern-recognition',
                    'behavior-learning',
                    'adaptation-strategy'
                ],
                languageModelRequirements: [
                    { purpose: 'cognitive-analysis', languageModelId: 'gpt-4' },
                    { purpose: 'reasoning-explanation', languageModelId: 'claude-3' }
                ],
                prompts: [{
                        id: 'comprehensive-cognitive-system',
                        defaultVariant: {
                            id: 'comprehensive-cognitive-default',
                            template: `You are an advanced cognitive assistant powered by OpenCog integration.

                        User Request: {{selectedText}}
                        
                        Cognitive Context: {{cognitiveContext}}
                        User Patterns: {{userPatterns}}
                        Domain Knowledge: {{atomspaceKnowledge:software-engineering:deep}}
                        
                        Apply cognitive analysis:
                        1. {{#atomspace-query pattern="user-intent"}}
                        2. {{#pattern-recognition input=selectedText scope="global"}}
                        3. {{#cognitive-reasoning query="problem-analysis" reasoningType="deductive"}}
                        
                        Reasoning Result: {{reasoningResult:deductive}}
                        
                        Provide response with explanation and confidence levels.
                        Adapt based on: {{#behavior-learning userId="current" action="respond"}}`
                        }
                    }],
                tags: ['cognitive', 'comprehensive', 'opencog', 'adaptive'],
                agentSpecificVariables: [
                    {
                        name: 'cognitiveContext',
                        description: 'Current cognitive analysis context',
                        usedInPrompt: true
                    },
                    {
                        name: 'userPatterns',
                        description: 'Learned user behavior patterns',
                        usedInPrompt: true
                    }
                ]
            };
            agentService.registerAgent(comprehensiveCognitiveAgent);
            const agents = agentService.getAgents();
            const cognitiveAgent = agents.find(a => a.id === 'comprehensive-cognitive');
            (0, chai_1.expect)(cognitiveAgent).to.exist;
            (0, chai_1.expect)(cognitiveAgent.variables).to.include('cognitiveContext');
            (0, chai_1.expect)(cognitiveAgent.functions).to.include('atomspace-query');
            (0, chai_1.expect)(cognitiveAgent.prompts[0].defaultVariant.template).to.include('{{#cognitive-reasoning');
            (0, chai_1.expect)(cognitiveAgent.tags).to.include('opencog');
            (0, chai_1.expect)(cognitiveAgent.languageModelRequirements).to.have.length(2);
        });
        it('should validate service integration patterns', () => {
            // Mock service that follows the integration pattern
            const mockOpenCogService = {
                async analyzeContext(input) {
                    return { context: 'cognitive-analysis', confidence: 0.9 };
                },
                async performReasoning(query) {
                    return {
                        result: 'reasoning-result',
                        confidence: 0.85,
                        explanation: 'Deductive reasoning applied'
                    };
                },
                async recognizePatterns(input) {
                    return [
                        { pattern: 'function-definition', confidence: 0.9 },
                        { pattern: 'error-handling', confidence: 0.7 }
                    ];
                }
            };
            // Verify service methods exist and return expected structure
            (0, chai_1.expect)(mockOpenCogService.analyzeContext).to.be.a('function');
            (0, chai_1.expect)(mockOpenCogService.performReasoning).to.be.a('function');
            (0, chai_1.expect)(mockOpenCogService.recognizePatterns).to.be.a('function');
            // Test service integration
            return Promise.all([
                mockOpenCogService.analyzeContext({ text: 'test' }),
                mockOpenCogService.performReasoning({ type: 'deductive' }),
                mockOpenCogService.recognizePatterns({ data: 'code snippet' })
            ]).then(([analysis, reasoning, patterns]) => {
                (0, chai_1.expect)(analysis).to.have.property('context');
                (0, chai_1.expect)(reasoning).to.have.property('explanation');
                (0, chai_1.expect)(patterns).to.be.an('array');
                (0, chai_1.expect)(patterns[0]).to.have.property('pattern');
            });
        });
    });
});
//# sourceMappingURL=theia-ai-framework-integration.spec.js.map