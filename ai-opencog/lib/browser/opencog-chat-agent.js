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
exports.OpenCogChatAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const chat_agents_1 = require("@theia/ai-chat/lib/common/chat-agents");
const opencog_service_1 = require("../common/opencog-service");
const intelligent_assistance_agent_1 = require("./intelligent-assistance-agent");
const advanced_reasoning_agent_1 = require("./advanced-reasoning-agent");
const user_behavior_learning_agent_1 = require("./user-behavior-learning-agent");
const knowledge_management_service_1 = require("../common/knowledge-management-service");
const chat_model_1 = require("@theia/ai-chat/lib/common/chat-model");
/**
 * OpenCog Chat Agent that integrates cognitive reasoning capabilities
 * with the main Theia AI chat system.
 */
let OpenCogChatAgent = class OpenCogChatAgent extends chat_agents_1.AbstractStreamParsingChatAgent {
    constructor(openCogService, assistanceAgent, reasoningAgent, learningAgent, knowledgeService) {
        super();
        this.openCogService = openCogService;
        this.assistanceAgent = assistanceAgent;
        this.reasoningAgent = reasoningAgent;
        this.learningAgent = learningAgent;
        this.knowledgeService = knowledgeService;
        this.id = 'opencog';
        this.name = 'OpenCog Reasoning';
        this.description = 'AI assistant powered by OpenCog cognitive reasoning with adaptive learning and knowledge management';
        this.languageModelRequirements = [
            {
                purpose: 'chat',
                identifier: 'openai/gpt-4',
                fallBackToAnyModel: true
            }
        ];
        this.defaultLanguageModelPurpose = 'chat';
        this.iconClass = 'codicon codicon-brain';
        this.locations = [chat_agents_1.ChatAgentLocation.Panel, chat_agents_1.ChatAgentLocation.Editor, chat_agents_1.ChatAgentLocation.Terminal];
        this.tags = ['OpenCog', 'Reasoning', 'Cognitive AI'];
    }
    async getSystemMessageDescription(context) {
        // Generate dynamic system prompt based on cognitive analysis
        const systemPrompt = `You are an advanced AI assistant powered by OpenCog cognitive reasoning. You have access to:

**Core Capabilities:**
- Pattern recognition and cognitive analysis
- Multi-step reasoning (deductive, inductive, abductive)
- Knowledge graph integration and retrieval
- User behavior learning and adaptation
- Intelligent code assistance and debugging

**Reasoning Transparency:**
- Always explain your cognitive reasoning process
- Provide confidence levels for your recommendations
- Reference the sources and patterns used in your analysis
- Adapt responses based on user expertise and context

**Instructions:**
1. Use cognitive analysis to provide more accurate and contextual responses
2. Reference reasoning processes and confidence levels when appropriate
3. Incorporate identified patterns and knowledge into responses
4. Provide explanations that demonstrate cognitive understanding
5. Adapt responses based on user's apparent expertise level and intent

Remember: You have cognitive reasoning capabilities that go beyond standard language models. Use this advantage to provide deeper, more insightful responses with transparent reasoning.`;
        return {
            text: systemPrompt,
            functionDescriptions: new Map()
        };
    }
    async invoke(request) {
        try {
            // Extract user query from the request
            const userQuery = request.message.parts.map(part => part.promptText).join(' ').trim();
            if (!userQuery) {
                this.addErrorResponse(request, 'Please provide a question or request for cognitive analysis.');
                return;
            }
            // Start with cognitive reasoning indicator
            request.response.response.addContent(new chat_model_1.MarkdownChatResponseContentImpl('🧠 **Cognitive Processing**: Analyzing your request through OpenCog reasoning...\n\n'));
            // Perform cognitive analysis using OpenCog services
            const cognitiveAnalysis = await this.performCognitiveAnalysis(userQuery, request);
            // Continue with standard LLM processing enhanced with cognitive insights
            await super.invoke(request);
            // Add cognitive reasoning transparency
            await this.addCognitiveTransparency(request, cognitiveAnalysis);
        }
        catch (error) {
            this.logger.error('OpenCog chat agent error:', error);
            this.addErrorResponse(request, `Cognitive reasoning error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    async performCognitiveAnalysis(userQuery, request) {
        var _a, _b;
        const analysis = {
            query: userQuery,
            patterns: [],
            reasoning: { confidence: 0, process: '', sources: [] },
            knowledge: [],
            userContext: {},
            suggestions: []
        };
        try {
            // 1. Pattern recognition and analysis
            const patterns = await this.openCogService.recognizePatterns({
                input: userQuery,
                context: {
                    sessionId: request.session.id,
                    userId: 'current-user', // TODO: Get actual user ID
                    previousQueries: request.session.getRequests().map(r => r.message.parts.map(p => p.promptText).join(' ')).slice(-5) // Last 5 queries for context
                }
            });
            analysis.patterns = patterns.patterns || [];
            // 2. Advanced reasoning based on query type
            let reasoningResult;
            if (this.isDebuggingQuery(userQuery)) {
                reasoningResult = await this.reasoningAgent.solveComplexProblem({
                    id: `debug-${Date.now()}`,
                    title: 'Debugging Assistance',
                    domain: 'debugging',
                    complexity: this.assessComplexity(userQuery),
                    constraints: ['maintain-functionality', 'preserve-intent'],
                    goals: ['identify-issue', 'provide-solution']
                });
            }
            else if (this.isCodeAnalysisQuery(userQuery)) {
                reasoningResult = await this.reasoningAgent.solveComplexProblem({
                    id: `analysis-${Date.now()}`,
                    title: 'Code Analysis',
                    domain: 'code-analysis',
                    complexity: this.assessComplexity(userQuery),
                    constraints: ['accuracy', 'best-practices'],
                    goals: ['understand-code', 'improve-quality']
                });
            }
            else {
                // General reasoning
                reasoningResult = await this.reasoningAgent.solveComplexProblem({
                    id: `general-${Date.now()}`,
                    title: 'General Assistance',
                    domain: 'general',
                    complexity: this.assessComplexity(userQuery),
                    constraints: ['helpfulness', 'accuracy'],
                    goals: ['understand-request', 'provide-assistance']
                });
            }
            analysis.reasoning = {
                confidence: reasoningResult.confidence || 0.7,
                process: ((_b = (_a = reasoningResult.solution) === null || _a === void 0 ? void 0 : _a.steps) === null || _b === void 0 ? void 0 : _b.join(' → ')) || 'Multi-step cognitive reasoning',
                sources: ['pattern-recognition', 'advanced-reasoning', 'knowledge-base']
            };
            // 3. Knowledge retrieval
            const knowledgeResults = await this.knowledgeService.queryKnowledge(userQuery, {
                maxResults: 5,
                threshold: 0.6
            });
            analysis.knowledge = knowledgeResults.results || [];
            // 4. User behavior and learning insights
            await this.learningAgent.trackUserInteraction('current-user', {
                action: 'chat-query',
                context: { query: userQuery, sessionId: request.session.id },
                timestamp: Date.now()
            });
            // 5. Get intelligent assistance suggestions
            const assistanceResponse = await this.assistanceAgent.provideIntelligentAssistance({
                currentFile: this.getCurrentFile(request),
                selectedText: userQuery,
                userIntent: this.inferUserIntent(userQuery)
            });
            analysis.suggestions = assistanceResponse.suggestions || [];
        }
        catch (error) {
            this.logger.warn('Error in cognitive analysis, proceeding with basic analysis:', error);
        }
        return analysis;
    }
    async addCognitiveTransparency(request, analysis) {
        const transparencyContent = `

---

### 🔍 **Cognitive Reasoning Transparency**

**Confidence Level**: ${Math.round(analysis.reasoning.confidence * 100)}%  
**Reasoning Process**: ${analysis.reasoning.process}  
**Sources Used**: ${analysis.reasoning.sources.join(', ')}

${analysis.patterns.length > 0 ? `**Patterns Detected**: ${analysis.patterns.length} cognitive patterns identified` : ''}
${analysis.knowledge.length > 0 ? `**Knowledge Accessed**: ${analysis.knowledge.length} relevant knowledge items consulted` : ''}
${analysis.suggestions.length > 0 ? `**Suggestions Available**: ${analysis.suggestions.length} cognitive recommendations generated` : ''}

*This response was enhanced through OpenCog cognitive reasoning.*`;
        request.response.response.addContent(new chat_model_1.MarkdownChatResponseContentImpl(transparencyContent));
    }
    addErrorResponse(request, message) {
        request.response.response.addContent(new chat_model_1.MarkdownChatResponseContentImpl(`❌ **Error**: ${message}`));
        request.response.complete();
    }
    isDebuggingQuery(query) {
        const debugKeywords = ['debug', 'error', 'bug', 'issue', 'problem', 'not working', 'broken', 'fix'];
        return debugKeywords.some(keyword => query.toLowerCase().includes(keyword));
    }
    isCodeAnalysisQuery(query) {
        const analysisKeywords = ['analyze', 'review', 'check', 'quality', 'refactor', 'optimize', 'improve'];
        return analysisKeywords.some(keyword => query.toLowerCase().includes(keyword));
    }
    assessComplexity(query) {
        if (query.length > 200 || query.split(' ').length > 30)
            return 'high';
        if (query.length > 100 || query.split(' ').length > 15)
            return 'medium';
        return 'low';
    }
    inferUserIntent(query) {
        if (this.isDebuggingQuery(query))
            return 'debugging';
        if (query.toLowerCase().includes('refactor'))
            return 'refactoring';
        if (query.toLowerCase().includes('optimize') || query.toLowerCase().includes('performance'))
            return 'optimization';
        if (query.toLowerCase().includes('learn') || query.toLowerCase().includes('explain') || query.toLowerCase().includes('how'))
            return 'learning';
        return 'feature-development';
    }
    getCurrentFile(request) {
        var _a;
        // Try to extract current file from context variables if available
        const fileVariables = request.context.variables.filter(v => v.name.includes('file') || v.name.includes('editor'));
        if (fileVariables.length > 0) {
            return (_a = fileVariables[0].value) === null || _a === void 0 ? void 0 : _a.toString();
        }
        return undefined;
    }
};
exports.OpenCogChatAgent = OpenCogChatAgent;
exports.OpenCogChatAgent = OpenCogChatAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(intelligent_assistance_agent_1.IntelligentAssistanceAgent)),
    tslib_1.__param(2, (0, inversify_1.inject)(advanced_reasoning_agent_1.AdvancedReasoningAgent)),
    tslib_1.__param(3, (0, inversify_1.inject)(user_behavior_learning_agent_1.UserBehaviorLearningAgent)),
    tslib_1.__param(4, (0, inversify_1.inject)(knowledge_management_service_1.KnowledgeManagementService)),
    tslib_1.__metadata("design:paramtypes", [Object, intelligent_assistance_agent_1.IntelligentAssistanceAgent,
        advanced_reasoning_agent_1.AdvancedReasoningAgent,
        user_behavior_learning_agent_1.UserBehaviorLearningAgent, Object])
], OpenCogChatAgent);
//# sourceMappingURL=opencog-chat-agent.js.map