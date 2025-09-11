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
exports.OpenCogToolContribution = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const opencog_service_1 = require("../common/opencog-service");
const atomspace_service_1 = require("../node/atomspace-service");
const knowledge_management_service_1 = require("../common/knowledge-management-service");
/**
 * Tool contribution that registers OpenCog-specific tools with Theia's AI framework.
 * Demonstrates the tool registry integration pattern identified in the analysis.
 */
let OpenCogToolContribution = class OpenCogToolContribution {
    getTools() {
        return [
            this.createAtomSpaceQueryTool(),
            this.createCognitiveReasoningTool(),
            this.createPatternRecognitionTool(),
            this.createBehaviorLearningTool(),
            this.createAdaptationStrategyTool(),
            this.createKnowledgeExtractionTool(),
            this.createCognitiveAnalysisTool(),
            this.createLearningModelTool()
        ];
    }
    createAtomSpaceQueryTool() {
        return {
            id: 'atomspace-query',
            name: 'Query AtomSpace',
            description: 'Query the OpenCog AtomSpace for knowledge, patterns, and relationships',
            parameters: {
                type: 'object',
                properties: {
                    pattern: {
                        type: 'object',
                        description: 'AtomSpace query pattern (type, name, or complex pattern)',
                        properties: {
                            type: {
                                type: 'string',
                                description: 'Atom type to query (e.g., ConceptNode, PredicateNode)'
                            },
                            name: {
                                type: 'string',
                                description: 'Atom name to match'
                            },
                            truthValue: {
                                type: 'object',
                                description: 'Truth value constraints'
                            }
                        }
                    },
                    context: {
                        type: 'object',
                        description: 'Query context and constraints',
                        properties: {
                            domain: {
                                type: 'string',
                                description: 'Knowledge domain to focus on'
                            },
                            maxResults: {
                                type: 'number',
                                description: 'Maximum number of results to return',
                                default: 10
                            }
                        }
                    }
                },
                required: ['pattern']
            },
            handler: async (parameters) => {
                var _a, _b;
                try {
                    const atoms = await this.atomSpaceService.queryAtoms(parameters.pattern);
                    // Apply context filtering if provided
                    let filteredAtoms = atoms;
                    if ((_a = parameters.context) === null || _a === void 0 ? void 0 : _a.domain) {
                        filteredAtoms = atoms.filter(atom => { var _a; return ((_a = atom.metadata) === null || _a === void 0 ? void 0 : _a.domain) === parameters.context.domain; });
                    }
                    // Limit results if specified
                    if ((_b = parameters.context) === null || _b === void 0 ? void 0 : _b.maxResults) {
                        filteredAtoms = filteredAtoms.slice(0, parameters.context.maxResults);
                    }
                    return {
                        atoms: filteredAtoms,
                        count: filteredAtoms.length,
                        query: parameters.pattern,
                        context: parameters.context
                    };
                }
                catch (error) {
                    return {
                        error: `AtomSpace query failed: ${error.message}`,
                        atoms: [],
                        count: 0
                    };
                }
            }
        };
    }
    createCognitiveReasoningTool() {
        return {
            id: 'cognitive-reasoning',
            name: 'Cognitive Reasoning',
            description: 'Apply cognitive reasoning using OpenCog\'s PLN (Probabilistic Logic Networks)',
            parameters: {
                type: 'object',
                properties: {
                    query: {
                        type: 'object',
                        description: 'Reasoning query with premises and goals',
                        properties: {
                            premises: {
                                type: 'array',
                                description: 'Initial premises for reasoning'
                            },
                            goal: {
                                type: 'string',
                                description: 'Reasoning goal or question'
                            }
                        }
                    },
                    reasoningType: {
                        type: 'string',
                        enum: ['deductive', 'inductive', 'abductive', 'analogical'],
                        description: 'Type of reasoning to apply',
                        default: 'deductive'
                    },
                    context: {
                        type: 'object',
                        description: 'Reasoning context and constraints',
                        properties: {
                            domain: {
                                type: 'string',
                                description: 'Domain-specific reasoning context'
                            },
                            maxSteps: {
                                type: 'number',
                                description: 'Maximum reasoning steps',
                                default: 10
                            },
                            confidenceThreshold: {
                                type: 'number',
                                description: 'Minimum confidence threshold',
                                default: 0.5
                            }
                        }
                    }
                },
                required: ['query']
            },
            handler: async (parameters) => {
                var _a;
                try {
                    const result = await this.openCogService.reason({
                        type: parameters.reasoningType || 'deductive',
                        ...parameters.query,
                        context: parameters.context
                    });
                    return {
                        result: result.result,
                        confidence: result.confidence,
                        explanation: result.explanation,
                        reasoningType: parameters.reasoningType,
                        steps: ((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.steps) || [],
                        context: parameters.context
                    };
                }
                catch (error) {
                    return {
                        error: `Cognitive reasoning failed: ${error.message}`,
                        result: null,
                        confidence: 0
                    };
                }
            }
        };
    }
    createPatternRecognitionTool() {
        return {
            id: 'pattern-recognition',
            name: 'Pattern Recognition',
            description: 'Recognize patterns in code, data, or text using OpenCog\'s pattern matching',
            parameters: {
                type: 'object',
                properties: {
                    input: {
                        type: 'object',
                        description: 'Input data for pattern recognition',
                        properties: {
                            data: {
                                type: 'string',
                                description: 'Text, code, or data to analyze'
                            },
                            type: {
                                type: 'string',
                                enum: ['code', 'text', 'data', 'sequence'],
                                description: 'Type of input data'
                            }
                        },
                        required: ['data']
                    },
                    scope: {
                        type: 'string',
                        enum: ['local', 'global', 'comprehensive'],
                        description: 'Scope of pattern recognition',
                        default: 'local'
                    },
                    context: {
                        type: 'object',
                        description: 'Pattern recognition context',
                        properties: {
                            language: {
                                type: 'string',
                                description: 'Programming language (for code analysis)'
                            },
                            domain: {
                                type: 'string',
                                description: 'Domain-specific patterns to look for'
                            }
                        }
                    }
                },
                required: ['input']
            },
            handler: async (parameters) => {
                try {
                    const patterns = await this.openCogService.recognizePatterns({
                        data: parameters.input.data,
                        context: parameters.context,
                        scope: parameters.scope
                    });
                    return {
                        patterns: patterns.map(p => ({
                            pattern: p.pattern,
                            confidence: p.confidence,
                            instances: p.instances,
                            description: this.generatePatternDescription(p.pattern)
                        })),
                        input: parameters.input,
                        scope: parameters.scope,
                        context: parameters.context
                    };
                }
                catch (error) {
                    return {
                        error: `Pattern recognition failed: ${error.message}`,
                        patterns: []
                    };
                }
            }
        };
    }
    createBehaviorLearningTool() {
        return {
            id: 'behavior-learning',
            name: 'Behavior Learning',
            description: 'Learn from user behavior and interactions for personalization',
            parameters: {
                type: 'object',
                properties: {
                    userId: {
                        type: 'string',
                        description: 'User identifier',
                        default: 'current'
                    },
                    action: {
                        type: 'string',
                        enum: ['learn', 'adapt', 'predict', 'analyze'],
                        description: 'Learning action to perform'
                    },
                    data: {
                        type: 'object',
                        description: 'Behavior data to learn from',
                        properties: {
                            interaction: {
                                type: 'object',
                                description: 'User interaction data'
                            },
                            feedback: {
                                type: 'object',
                                description: 'User feedback data'
                            },
                            context: {
                                type: 'object',
                                description: 'Interaction context'
                            }
                        }
                    }
                },
                required: ['action']
            },
            handler: async (parameters) => {
                var _a, _b, _c, _d;
                try {
                    const userId = parameters.userId || 'current';
                    switch (parameters.action) {
                        case 'learn':
                            if ((_a = parameters.data) === null || _a === void 0 ? void 0 : _a.interaction) {
                                await this.openCogService.learnUserBehavior(userId, parameters.data.interaction.action, parameters.data.context);
                            }
                            return { learned: true, userId };
                        case 'adapt':
                            const strategy = await this.openCogService.adaptToUser(userId, ((_c = (_b = parameters.data) === null || _b === void 0 ? void 0 : _b.context) === null || _c === void 0 ? void 0 : _c.domain) || 'general', parameters.data);
                            return { strategy, userId };
                        case 'predict':
                            const predictions = await this.openCogService.predictUserAction(userId, (_d = parameters.data) === null || _d === void 0 ? void 0 : _d.context);
                            return { predictions, userId };
                        case 'analyze':
                            const patterns = await this.openCogService.getUserBehaviorPatterns(userId);
                            return { patterns, userId };
                        default:
                            return { error: 'Unknown learning action' };
                    }
                }
                catch (error) {
                    return {
                        error: `Behavior learning failed: ${error.message}`,
                        userId: parameters.userId
                    };
                }
            }
        };
    }
    createAdaptationStrategyTool() {
        return {
            id: 'adaptation-strategy',
            name: 'Adaptation Strategy',
            description: 'Generate adaptive strategies based on user patterns and context',
            parameters: {
                type: 'object',
                properties: {
                    userId: {
                        type: 'string',
                        description: 'User identifier',
                        default: 'current'
                    },
                    context: {
                        type: 'string',
                        description: 'Adaptation context (e.g., "coding", "learning", "analysis")'
                    },
                    preferences: {
                        type: 'object',
                        description: 'User preferences and patterns'
                    },
                    mode: {
                        type: 'string',
                        enum: ['response', 'interface', 'content', 'workflow'],
                        description: 'Type of adaptation',
                        default: 'response'
                    }
                },
                required: ['context']
            },
            handler: async (parameters) => {
                try {
                    const userId = parameters.userId || 'current';
                    const strategy = await this.openCogService.getAdaptationStrategy(userId, parameters.context);
                    return {
                        strategy: strategy || {
                            adaptationType: parameters.mode,
                            recommendations: [],
                            confidence: 0.5
                        },
                        userId,
                        context: parameters.context,
                        mode: parameters.mode
                    };
                }
                catch (error) {
                    return {
                        error: `Adaptation strategy generation failed: ${error.message}`,
                        strategy: null
                    };
                }
            }
        };
    }
    createKnowledgeExtractionTool() {
        return {
            id: 'knowledge-extraction',
            name: 'Knowledge Extraction',
            description: 'Extract and organize knowledge using OpenCog\'s knowledge management',
            parameters: {
                type: 'object',
                properties: {
                    source: {
                        type: 'object',
                        description: 'Knowledge source (text, code, data)',
                        properties: {
                            content: {
                                type: 'string',
                                description: 'Source content to extract knowledge from'
                            },
                            type: {
                                type: 'string',
                                enum: ['text', 'code', 'documentation', 'data'],
                                description: 'Type of source content'
                            },
                            language: {
                                type: 'string',
                                description: 'Programming language (for code sources)'
                            }
                        },
                        required: ['content', 'type']
                    },
                    domain: {
                        type: 'string',
                        description: 'Knowledge domain for organization'
                    },
                    extractionType: {
                        type: 'string',
                        enum: ['concepts', 'relationships', 'patterns', 'comprehensive'],
                        description: 'Type of knowledge to extract',
                        default: 'comprehensive'
                    }
                },
                required: ['source']
            },
            handler: async (parameters) => {
                try {
                    const result = await this.knowledgeService.extractKnowledge(parameters.source.content, {
                        sourceType: parameters.source.type,
                        domain: parameters.domain,
                        extractionType: parameters.extractionType,
                        language: parameters.source.language
                    });
                    return {
                        knowledge: result.concepts,
                        relationships: result.relationships,
                        patterns: result.patterns,
                        confidence: result.confidence,
                        source: parameters.source,
                        domain: parameters.domain
                    };
                }
                catch (error) {
                    return {
                        error: `Knowledge extraction failed: ${error.message}`,
                        knowledge: [],
                        relationships: []
                    };
                }
            }
        };
    }
    createCognitiveAnalysisTool() {
        return {
            id: 'cognitive-analysis',
            name: 'Cognitive Analysis',
            description: 'Perform comprehensive cognitive analysis combining multiple OpenCog capabilities',
            parameters: {
                type: 'object',
                properties: {
                    input: {
                        type: 'string',
                        description: 'Content to analyze'
                    },
                    analysisType: {
                        type: 'string',
                        enum: ['code-quality', 'problem-solving', 'learning-assessment', 'pattern-analysis'],
                        description: 'Type of cognitive analysis',
                        default: 'pattern-analysis'
                    },
                    context: {
                        type: 'object',
                        description: 'Analysis context and parameters'
                    }
                },
                required: ['input']
            },
            handler: async (parameters) => {
                try {
                    // Perform comprehensive analysis using multiple OpenCog capabilities
                    const [patterns, reasoning, knowledge] = await Promise.all([
                        this.openCogService.recognizePatterns({
                            data: parameters.input,
                            scope: 'comprehensive'
                        }),
                        this.openCogService.reason({
                            type: 'deductive',
                            context: parameters.context
                        }),
                        this.knowledgeService.extractKnowledge(parameters.input, {
                            sourceType: 'text',
                            extractionType: 'comprehensive'
                        })
                    ]);
                    return {
                        analysis: {
                            patterns: patterns,
                            reasoning: reasoning,
                            knowledge: knowledge,
                            type: parameters.analysisType,
                            confidence: this.calculateOverallConfidence([
                                ...patterns.map(p => p.confidence),
                                reasoning.confidence,
                                knowledge.confidence
                            ])
                        },
                        input: parameters.input,
                        context: parameters.context
                    };
                }
                catch (error) {
                    return {
                        error: `Cognitive analysis failed: ${error.message}`,
                        analysis: null
                    };
                }
            }
        };
    }
    createLearningModelTool() {
        return {
            id: 'learning-model',
            name: 'Learning Model',
            description: 'Manage and interact with OpenCog learning models',
            parameters: {
                type: 'object',
                properties: {
                    action: {
                        type: 'string',
                        enum: ['create', 'update', 'query', 'list', 'stats'],
                        description: 'Learning model action'
                    },
                    modelType: {
                        type: 'string',
                        description: 'Type of learning model (for create action)'
                    },
                    modelId: {
                        type: 'string',
                        description: 'Model identifier (for update/query actions)'
                    },
                    parameters: {
                        type: 'object',
                        description: 'Model parameters or training data'
                    }
                },
                required: ['action']
            },
            handler: async (parameters) => {
                try {
                    switch (parameters.action) {
                        case 'create':
                            const model = await this.openCogService.createLearningModel(parameters.modelType, parameters.parameters);
                            return { model, created: true };
                        case 'update':
                            if (!parameters.modelId) {
                                return { error: 'Model ID required for update' };
                            }
                            const updatedModel = await this.openCogService.updateLearningModel(parameters.modelId, parameters.parameters);
                            return { model: updatedModel, updated: true };
                        case 'query':
                            if (!parameters.modelId) {
                                return { error: 'Model ID required for query' };
                            }
                            const queriedModel = await this.openCogService.getLearningModel(parameters.modelId);
                            return { model: queriedModel };
                        case 'list':
                            const models = await this.openCogService.listLearningModels();
                            return { models };
                        case 'stats':
                            const stats = await this.openCogService.getLearningStats();
                            return { stats };
                        default:
                            return { error: 'Unknown learning model action' };
                    }
                }
                catch (error) {
                    return {
                        error: `Learning model operation failed: ${error.message}`,
                        action: parameters.action
                    };
                }
            }
        };
    }
    generatePatternDescription(pattern) {
        if (pattern.name) {
            return `Pattern: ${pattern.name} (${pattern.type || 'unknown'})`;
        }
        return `Pattern of type: ${pattern.type || 'unknown'}`;
    }
    calculateOverallConfidence(confidences) {
        if (confidences.length === 0)
            return 0;
        return confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length;
    }
};
exports.OpenCogToolContribution = OpenCogToolContribution;
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], OpenCogToolContribution.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(atomspace_service_1.AtomSpaceService),
    tslib_1.__metadata("design:type", atomspace_service_1.AtomSpaceService)
], OpenCogToolContribution.prototype, "atomSpaceService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(knowledge_management_service_1.KnowledgeManagementService),
    tslib_1.__metadata("design:type", Object)
], OpenCogToolContribution.prototype, "knowledgeService", void 0);
exports.OpenCogToolContribution = OpenCogToolContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], OpenCogToolContribution);
//# sourceMappingURL=opencog-tool-contribution.js.map