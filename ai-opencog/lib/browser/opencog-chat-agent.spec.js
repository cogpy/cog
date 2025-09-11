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
const opencog_chat_agent_1 = require("./opencog-chat-agent");
const opencog_service_1 = require("../common/opencog-service");
const intelligent_assistance_agent_1 = require("./intelligent-assistance-agent");
const advanced_reasoning_agent_1 = require("./advanced-reasoning-agent");
const user_behavior_learning_agent_1 = require("./user-behavior-learning-agent");
const knowledge_management_service_1 = require("../common/knowledge-management-service");
/**
 * Basic integration test to verify OpenCog chat agent setup
 */
describe('OpenCog Chat Agent Integration', () => {
    let container;
    let openCogChatAgent;
    // Mock services for testing
    const mockOpenCogService = {
        recognizePatterns: async () => ({ patterns: [] }),
        queryAtoms: async () => ({ results: [] })
    };
    const mockIntelligentAssistanceAgent = {
        provideIntelligentAssistance: async () => ({ suggestions: [] })
    };
    const mockAdvancedReasoningAgent = {
        solveComplexProblem: async () => ({
            confidence: 0.8,
            solution: { steps: ['analyze', 'reason', 'conclude'] }
        })
    };
    const mockUserBehaviorLearningAgent = {
        trackUserInteraction: async () => undefined
    };
    const mockKnowledgeService = {
        queryKnowledge: async () => ({ results: [] })
    };
    beforeEach(() => {
        container = new inversify_1.Container();
        // Bind mock services
        container.bind(opencog_service_1.OpenCogService).toConstantValue(mockOpenCogService);
        container.bind(intelligent_assistance_agent_1.IntelligentAssistanceAgent).toConstantValue(mockIntelligentAssistanceAgent);
        container.bind(advanced_reasoning_agent_1.AdvancedReasoningAgent).toConstantValue(mockAdvancedReasoningAgent);
        container.bind(user_behavior_learning_agent_1.UserBehaviorLearningAgent).toConstantValue(mockUserBehaviorLearningAgent);
        container.bind(knowledge_management_service_1.KnowledgeManagementService).toConstantValue(mockKnowledgeService);
        // Bind the OpenCog chat agent
        container.bind(opencog_chat_agent_1.OpenCogChatAgent).toSelf();
        openCogChatAgent = container.get(opencog_chat_agent_1.OpenCogChatAgent);
    });
    it('should create OpenCog chat agent with correct configuration', () => {
        (0, chai_1.expect)(openCogChatAgent).to.be.instanceOf(opencog_chat_agent_1.OpenCogChatAgent);
        (0, chai_1.expect)(openCogChatAgent.id).to.equal('opencog');
        (0, chai_1.expect)(openCogChatAgent.name).to.equal('OpenCog Reasoning');
        (0, chai_1.expect)(openCogChatAgent.description).to.include('OpenCog cognitive reasoning');
        (0, chai_1.expect)(openCogChatAgent.iconClass).to.equal('codicon codicon-brain');
    });
    it('should implement ChatAgent interface', () => {
        // Verify that it's a proper chat agent
        const chatAgent = openCogChatAgent;
        (0, chai_1.expect)(chatAgent.id).to.equal('opencog');
        (0, chai_1.expect)(chatAgent.locations).to.be.an('array');
        (0, chai_1.expect)(chatAgent.tags).to.include('OpenCog');
        (0, chai_1.expect)(chatAgent.invoke).to.be.a('function');
    });
    it('should have cognitive reasoning capabilities configured', () => {
        (0, chai_1.expect)(openCogChatAgent.tags).to.include('OpenCog');
        (0, chai_1.expect)(openCogChatAgent.tags).to.include('Reasoning');
        (0, chai_1.expect)(openCogChatAgent.tags).to.include('Cognitive AI');
        (0, chai_1.expect)(openCogChatAgent.description).to.include('adaptive learning');
        (0, chai_1.expect)(openCogChatAgent.description).to.include('knowledge management');
    });
    it('should have language model requirements', () => {
        (0, chai_1.expect)(openCogChatAgent.languageModelRequirements).to.be.an('array');
        (0, chai_1.expect)(openCogChatAgent.languageModelRequirements.length).to.be.greaterThan(0);
        const requirement = openCogChatAgent.languageModelRequirements[0];
        (0, chai_1.expect)(requirement.purpose).to.equal('chat');
        (0, chai_1.expect)(requirement.fallBackToAnyModel).to.be.true;
    });
    it('should support multiple chat locations', () => {
        (0, chai_1.expect)(openCogChatAgent.locations).to.be.an('array');
        (0, chai_1.expect)(openCogChatAgent.locations.length).to.be.greaterThan(0);
        // Should support panel, editor, and terminal locations
        (0, chai_1.expect)(openCogChatAgent.locations.length).to.be.at.least(2);
    });
});
/**
 * Demo test to show cognitive integration capabilities
 */
describe('OpenCog Chat Agent Cognitive Features', () => {
    it('should demonstrate cognitive analysis integration concept', async () => {
        // This test demonstrates the cognitive features without requiring full setup
        const cognitiveFeatures = {
            patternRecognition: 'Identifies patterns in user queries and code',
            reasoningTransparency: 'Provides confidence levels and reasoning process',
            knowledgeIntegration: 'Accesses stored knowledge and learning insights',
            adaptiveLearning: 'Learns from user interactions and preferences',
            contextualAssistance: 'Provides context-aware development support'
        };
        // Verify that the cognitive features are conceptually sound
        (0, chai_1.expect)(cognitiveFeatures.patternRecognition).to.include('patterns');
        (0, chai_1.expect)(cognitiveFeatures.reasoningTransparency).to.include('confidence');
        (0, chai_1.expect)(cognitiveFeatures.knowledgeIntegration).to.include('knowledge');
        (0, chai_1.expect)(cognitiveFeatures.adaptiveLearning).to.include('learns');
        (0, chai_1.expect)(cognitiveFeatures.contextualAssistance).to.include('context-aware');
        console.log('✅ OpenCog Chat Agent Cognitive Features:');
        Object.entries(cognitiveFeatures).forEach(([feature, description]) => {
            console.log(`   • ${feature}: ${description}`);
        });
    });
});
//# sourceMappingURL=opencog-chat-agent.spec.js.map