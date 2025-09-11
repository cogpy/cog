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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAnalysisAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const opencog_service_1 = require("./opencog-service");
/**
 * Example implementation of a cognitive analysis agent that demonstrates
 * the integration patterns identified in the Theia AI Framework Analysis.
 *
 * This agent showcases:
 * - Integration with OpenCog services
 * - Use of cognitive variables and context
 * - Tool function integration
 * - Sophisticated prompt templates
 * - Learning and adaptation capabilities
 */
let CognitiveAnalysisAgent = class CognitiveAnalysisAgent {
    constructor() {
        this.id = 'cognitive-analysis';
        this.name = 'Cognitive Analysis';
        this.description = `
        Advanced cognitive analysis agent powered by OpenCog integration.
        
        **Capabilities:**
        - Cognitive reasoning using OpenCog's PLN (Probabilistic Logic Networks)
        - Pattern recognition in code and data structures
        - Learning from user feedback and behavior
        - Context-aware analysis and adaptation
        - Knowledge extraction from AtomSpace
        
        **Privacy Notice:**
        This agent accesses code content, user behavior patterns, and learning data
        to provide personalized cognitive analysis. All data is processed locally
        within the OpenCog AtomSpace system.
    `;
        this.variables = [
            'selectedText', // Standard Theia variable for selected content
            'cognitiveContext', // OpenCog cognitive analysis context
            'userPatterns', // Learned user behavior patterns
            'atomspaceKnowledge', // Knowledge from AtomSpace
            'reasoningResult' // Results from cognitive reasoning
        ];
        this.functions = [
            'atomspace-query', // Query OpenCog AtomSpace
            'cognitive-reasoning', // Apply cognitive reasoning
            'pattern-recognition', // Recognize patterns in data
            'behavior-learning', // Learn from user behavior
            'adaptation-strategy' // Generate adaptation strategies
        ];
        this.languageModelRequirements = [
            {
                purpose: 'cognitive-analysis',
                languageModelId: 'gpt-4-turbo'
            },
            {
                purpose: 'reasoning-explanation',
                languageModelId: 'claude-3-sonnet'
            }
        ];
        this.tags = [
            'cognitive',
            'analysis',
            'opencog',
            'reasoning',
            'learning',
            'adaptive'
        ];
        this.agentSpecificVariables = [
            {
                name: 'cognitiveContext',
                description: 'Current cognitive analysis context from OpenCog AtomSpace',
                usedInPrompt: true
            },
            {
                name: 'userPatterns',
                description: 'Learned user behavior patterns for personalization',
                usedInPrompt: true
            },
            {
                name: 'atomspaceKnowledge',
                description: 'Relevant knowledge extracted from OpenCog AtomSpace',
                usedInPrompt: true
            }
        ];
        this.prompts = [
            {
                id: 'cognitive-analysis-system',
                defaultVariant: {
                    id: 'cognitive-analysis-comprehensive',
                    template: `You are an advanced cognitive analysis assistant powered by OpenCog.

**User Request:**
{{selectedText}}

**Cognitive Context:**
{{cognitiveContext}}

**User Behavior Patterns:**
{{userPatterns}}

**Domain Knowledge:**
{{atomspaceKnowledge}}

**Analysis Workflow:**
1. **Pattern Recognition:**
   {{#pattern-recognition input=selectedText scope="comprehensive"}}

2. **Cognitive Reasoning:**
   {{#cognitive-reasoning query="analyze-request" reasoningType="deductive"}}

3. **Knowledge Integration:**
   {{#atomspace-query pattern="relevant-knowledge" context="user-domain"}}

4. **Adaptive Response:**
   {{#adaptation-strategy userId="current" context="analysis" preferences=userPatterns}}

**Reasoning Result:**
{{reasoningResult}}

**Instructions:**
- Provide detailed cognitive analysis with reasoning explanations
- Include confidence levels for your conclusions
- Highlight discovered patterns and their significance
- Suggest improvements or insights based on cognitive analysis
- Adapt your communication style based on user patterns
- Use {{#behavior-learning}} to record interaction for future learning

**Response Format:**
1. **Analysis Summary:** Brief overview of findings
2. **Cognitive Insights:** Detailed reasoning and pattern analysis
3. **Confidence Levels:** Quantified confidence in conclusions
4. **Recommendations:** Actionable suggestions
5. **Learning Notes:** What was learned from this interaction`
                },
                variants: [
                    {
                        id: 'cognitive-analysis-concise',
                        template: `Cognitive Analysis Assistant (Concise Mode)

Request: {{selectedText}}
Context: {{cognitiveContext}}
Patterns: {{#pattern-recognition input=selectedText scope="local"}}
Reasoning: {{#cognitive-reasoning query="quick-analysis" reasoningType="abductive"}}

Provide concise cognitive analysis with key insights and confidence levels.
Adapt based on: {{userPatterns}}`
                    },
                    {
                        id: 'cognitive-analysis-educational',
                        template: `Educational Cognitive Analysis Assistant

Learning Request: {{selectedText}}

**Step-by-Step Cognitive Analysis:**

1. **Pattern Discovery:**
   {{#pattern-recognition input=selectedText scope="educational"}}
   *Explanation:* I'm analyzing the structure and patterns in your request.

2. **Knowledge Retrieval:**
   {{#atomspace-query pattern="educational-content" domain="learning"}}
   *Explanation:* I'm accessing relevant knowledge from the cognitive knowledge base.

3. **Reasoning Process:**
   {{#cognitive-reasoning query="educational-analysis" reasoningType="inductive"}}
   *Explanation:* I'm applying logical reasoning to draw insights.

4. **Personalized Learning:**
   Based on your learning patterns: {{userPatterns}}
   {{#adaptation-strategy userId="current" context="educational" mode="learning"}}

**Educational Insights:**
- Explain each step of the analysis
- Provide learning objectives
- Include practice suggestions
- Show confidence reasoning
- Connect to broader concepts`
                    }
                ]
            }
        ];
    }
    /**
     * Example method showing how the agent would integrate with OpenCog services
     * This is not part of the Agent interface but demonstrates the integration pattern
     */
    async performCognitiveAnalysis(input) {
        var _a;
        // Perform pattern recognition
        const patterns = await this.openCogService.recognizePatterns({
            data: input.text,
            context: input.context,
            scope: 'comprehensive'
        });
        // Apply cognitive reasoning
        const reasoning = await this.openCogService.reason({
            type: 'deductive',
            context: input.context,
            atoms: patterns.map(p => p.pattern)
        });
        // Query relevant knowledge
        const knowledge = await this.openCogService.queryAtoms({
            type: 'ConceptNode',
            pattern: { domain: (_a = input.context) === null || _a === void 0 ? void 0 : _a.domain }
        });
        // Generate analysis with confidence
        const analysis = {
            input: input.text,
            patterns: patterns,
            reasoning: reasoning,
            knowledge: knowledge,
            timestamp: Date.now()
        };
        return {
            analysis,
            patterns,
            reasoning,
            confidence: reasoning.confidence || 0.8
        };
    }
    /**
     * Example method for learning from user feedback
     */
    async learnFromInteraction(interaction) {
        await this.openCogService.learnFromFeedback({
            rating: interaction.feedback.rating,
            helpful: interaction.feedback.helpful,
            comment: interaction.feedback.comment,
            actionTaken: 'applied'
        }, {
            request: interaction.request,
            response: interaction.response,
            context: interaction.context,
            timestamp: Date.now()
        });
    }
    /**
     * Example method for adaptive behavior
     */
    async adaptToUser(userId, domain) {
        return this.openCogService.adaptToUser(userId, domain, {
            analysisStyle: 'comprehensive',
            preferredDepth: 'detailed',
            learningMode: 'interactive'
        });
    }
};
exports.CognitiveAnalysisAgent = CognitiveAnalysisAgent;
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", typeof (_a = typeof opencog_service_1.OpenCogService !== "undefined" && opencog_service_1.OpenCogService) === "function" ? _a : Object)
], CognitiveAnalysisAgent.prototype, "openCogService", void 0);
exports.CognitiveAnalysisAgent = CognitiveAnalysisAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CognitiveAnalysisAgent);
//# sourceMappingURL=cognitive-analysis-agent-example.js.map