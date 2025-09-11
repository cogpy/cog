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
const tslib_1 = require("tslib");
const chai_1 = require("chai");
const sinon = tslib_1.__importStar(require("sinon"));
const inversify_1 = require("@theia/core/shared/inversify");
const user_behavior_learning_agent_1 = require("../browser/user-behavior-learning-agent");
const opencog_service_1 = require("./opencog-service");
const browser_1 = require("@theia/workspace/lib/browser");
const browser_2 = require("@theia/editor/lib/browser");
const browser_3 = require("@theia/filesystem/lib/browser");
const browser_4 = require("@theia/variable-resolver/lib/browser");
describe('UserBehaviorLearningAgent', () => {
    let container;
    let agent;
    let mockOpenCogService;
    let mockWorkspaceService;
    let mockEditorManager;
    let mockFileService;
    let mockVariableService;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Create mocks
        mockOpenCogService = {
            learn: sinon.stub().resolves(),
            learnFromFeedback: sinon.stub().resolves(),
            learnUserBehavior: sinon.stub().resolves(),
            getUserBehaviorPatterns: sinon.stub().resolves([]),
            predictUserAction: sinon.stub().resolves([]),
            personalize: sinon.stub().resolves(),
            adaptToUser: sinon.stub().resolves({ strategy: {} }),
            getPersonalization: sinon.stub().resolves({})
        };
        mockWorkspaceService = {
            workspace: {
                resource: {
                    toString: sinon.stub().returns('file:///test/workspace')
                }
            }
        };
        mockEditorManager = {
            onCurrentEditorChanged: sinon.stub().returns({ dispose: sinon.stub() })
        };
        mockFileService = {};
        mockVariableService = {};
        // Bind mocks
        container.bind(opencog_service_1.OpenCogService).toConstantValue(mockOpenCogService);
        container.bind(browser_1.WorkspaceService).toConstantValue(mockWorkspaceService);
        container.bind(browser_2.EditorManager).toConstantValue(mockEditorManager);
        container.bind(browser_3.FileService).toConstantValue(mockFileService);
        container.bind(browser_4.VariableResolverService).toConstantValue(mockVariableService);
        container.bind(user_behavior_learning_agent_1.UserBehaviorLearningAgent).toSelf();
        agent = container.get(user_behavior_learning_agent_1.UserBehaviorLearningAgent);
    });
    describe('agent properties', () => {
        it('should have correct agent identification', () => {
            (0, chai_1.expect)(agent.id).to.equal('user-behavior-learning');
            (0, chai_1.expect)(agent.name).to.equal('User Behavior Learning');
            (0, chai_1.expect)(agent.description).to.contain('Learns from user interactions');
        });
        it('should declare required variables', () => {
            (0, chai_1.expect)(agent.variables).to.include('userBehaviorContext');
            (0, chai_1.expect)(agent.variables).to.include('currentSession');
            (0, chai_1.expect)(agent.variables).to.include('behaviorPatterns');
            (0, chai_1.expect)(agent.variables).to.include('learningProgress');
        });
        it('should declare required functions', () => {
            (0, chai_1.expect)(agent.functions).to.include('analyze-user-behavior');
            (0, chai_1.expect)(agent.functions).to.include('predict-next-action');
            (0, chai_1.expect)(agent.functions).to.include('get-behavior-insights');
            (0, chai_1.expect)(agent.functions).to.include('adapt-interface');
        });
        it('should have behavior analysis prompts', () => {
            (0, chai_1.expect)(agent.prompts).to.have.length.greaterThan(0);
            const behaviorPrompt = agent.prompts.find(p => p.id === 'behavior-analysis-prompt');
            (0, chai_1.expect)(behaviorPrompt).to.exist;
            (0, chai_1.expect)(behaviorPrompt.content).to.contain('Analyze user behavior patterns');
        });
    });
    describe('trackUserBehavior', () => {
        it('should track user behavior and learn from it', async () => {
            const userId = 'test-user';
            const action = 'file-open';
            const context = { fileName: 'test.ts', fileType: 'typescript' };
            await agent.trackUserBehavior(userId, action, context, 1000, true);
            // Verify OpenCog learning was called
            (0, chai_1.expect)(mockOpenCogService.learn).to.have.been.calledOnce;
            (0, chai_1.expect)(mockOpenCogService.predictUserAction).to.have.been.calledOnce;
            const learningCall = mockOpenCogService.learn.getCall(0);
            const learningData = learningCall.args[0];
            (0, chai_1.expect)(learningData.type).to.equal('behavioral');
            (0, chai_1.expect)(learningData.data.action).to.equal(action);
            (0, chai_1.expect)(learningData.context.userId).to.equal(userId);
        });
        it('should handle failed actions correctly', async () => {
            const userId = 'test-user';
            const action = 'command-execute';
            const context = { command: 'invalid-command' };
            await agent.trackUserBehavior(userId, action, context, 500, false);
            const learningCall = mockOpenCogService.learn.getCall(0);
            const learningData = learningCall.args[0];
            (0, chai_1.expect)(learningData.data.success).to.equal(false);
        });
    });
    describe('learnUserPreferences', () => {
        it('should analyze behavior patterns to extract preferences', async () => {
            const userId = 'test-user';
            // Simulate some tracked behaviors first
            await agent.trackUserBehavior(userId, 'file-open', { fileName: 'test.ts' });
            await agent.trackUserBehavior(userId, 'file-open', { fileName: 'main.js' });
            await agent.trackUserBehavior(userId, 'command-execute', { command: 'save-all' });
            const preferences = await agent.learnUserPreferences(userId);
            (0, chai_1.expect)(preferences).to.be.an('object');
            (0, chai_1.expect)(preferences.preferredFileTypes).to.be.an('array');
            (0, chai_1.expect)(preferences.frequentCommands).to.be.an('array');
            (0, chai_1.expect)(preferences.workingHours).to.be.an('array');
            // Verify personalization was stored in OpenCog
            (0, chai_1.expect)(mockOpenCogService.personalize).to.have.been.calledOnceWith(userId, preferences);
        });
        it('should identify file type preferences from behavior', async () => {
            const userId = 'test-user';
            // Track multiple TypeScript file accesses
            for (let i = 0; i < 5; i++) {
                await agent.trackUserBehavior(userId, 'file-open', { fileName: `test${i}.ts` });
            }
            // Track fewer JavaScript file accesses  
            for (let i = 0; i < 2; i++) {
                await agent.trackUserBehavior(userId, 'file-open', { fileName: `script${i}.js` });
            }
            const preferences = await agent.learnUserPreferences(userId);
            (0, chai_1.expect)(preferences.preferredFileTypes).to.include('ts');
            (0, chai_1.expect)(preferences.preferredFileTypes.indexOf('ts')).to.be.lessThan(preferences.preferredFileTypes.indexOf('js'));
        });
    });
    describe('getBehaviorRecommendations', () => {
        beforeEach(() => {
            // Mock behavior patterns for recommendations
            mockOpenCogService.getUserBehaviorPatterns.resolves([
                {
                    userId: 'test-user',
                    pattern: 'frequent-file-switching',
                    frequency: 10,
                    confidence: 0.8,
                    timestamp: Date.now()
                }
            ]);
        });
        it('should generate behavior-based recommendations', async () => {
            const userId = 'test-user';
            // Track some behaviors to build analytics
            await agent.trackUserBehavior(userId, 'file-open', { fileName: 'test.ts' }, 2000);
            await agent.trackUserBehavior(userId, 'command-execute', { command: 'save' }, 1000, false);
            const recommendations = await agent.getBehaviorRecommendations(userId);
            (0, chai_1.expect)(recommendations).to.be.an('array');
            (0, chai_1.expect)(recommendations.length).to.be.greaterThan(0);
            const recommendation = recommendations[0];
            (0, chai_1.expect)(recommendation).to.have.property('type');
            (0, chai_1.expect)(recommendation).to.have.property('recommendation');
            (0, chai_1.expect)(recommendation).to.have.property('confidence');
            (0, chai_1.expect)(recommendation.confidence).to.be.within(0, 1);
        });
        it('should recommend productivity improvements for low productivity scores', async () => {
            const userId = 'test-user';
            // Track several slow/unsuccessful actions
            for (let i = 0; i < 5; i++) {
                await agent.trackUserBehavior(userId, 'command-search', { query: 'unknown' }, 5000, false);
            }
            const recommendations = await agent.getBehaviorRecommendations(userId);
            const productivityRec = recommendations.find(r => r.type === 'productivity');
            (0, chai_1.expect)(productivityRec).to.exist;
            (0, chai_1.expect)(productivityRec.recommendation).to.contain('keyboard shortcuts');
        });
        it('should recommend learning resources for high error rates', async () => {
            const userId = 'test-user';
            // Track many failed actions
            for (let i = 0; i < 10; i++) {
                await agent.trackUserBehavior(userId, 'code-compile', {}, 3000, false);
            }
            const recommendations = await agent.getBehaviorRecommendations(userId);
            const learningRec = recommendations.find(r => r.type === 'learning');
            (0, chai_1.expect)(learningRec).to.exist;
            (0, chai_1.expect)(learningRec.recommendation).to.contain('Tutorial');
        });
    });
    describe('adaptInterfaceForUser', () => {
        it('should adapt interface based on learned preferences', async () => {
            const userId = 'test-user';
            // Track file access patterns
            await agent.trackUserBehavior(userId, 'file-open', { fileName: 'component.tsx' });
            await agent.trackUserBehavior(userId, 'file-open', { fileName: 'styles.css' });
            await agent.trackUserBehavior(userId, 'command-execute', { command: 'format-document' });
            const adaptations = await agent.adaptInterfaceForUser(userId);
            (0, chai_1.expect)(adaptations).to.be.an('object');
            (0, chai_1.expect)(adaptations.fileExplorer).to.exist;
            (0, chai_1.expect)(adaptations.fileExplorer.prioritizeFileTypes).to.include('tsx');
            (0, chai_1.expect)(adaptations.commandPalette).to.exist;
            (0, chai_1.expect)(adaptations.commandPalette.prioritizeCommands).to.include('format-document');
            // Verify adaptation was stored in OpenCog
            (0, chai_1.expect)(mockOpenCogService.adaptToUser).to.have.been.calledOnceWith(userId, 'interface', adaptations);
        });
    });
    describe('getBehaviorAnalytics', () => {
        it('should calculate comprehensive behavior analytics', async () => {
            const userId = 'test-user';
            // Track various behaviors
            await agent.trackUserBehavior(userId, 'file-open', {}, 1000, true);
            await agent.trackUserBehavior(userId, 'code-edit', {}, 2000, true);
            await agent.trackUserBehavior(userId, 'command-execute', {}, 500, false);
            await agent.trackUserBehavior(userId, 'file-save', {}, 300, true);
            const analytics = await agent.getBehaviorAnalytics(userId);
            (0, chai_1.expect)(analytics).to.be.an('object');
            (0, chai_1.expect)(analytics.totalActions).to.equal(4);
            (0, chai_1.expect)(analytics.sessionDuration).to.be.greaterThan(0);
            (0, chai_1.expect)(analytics.errorRate).to.equal(0.25); // 1 failed out of 4
            (0, chai_1.expect)(analytics.productivityScore).to.be.within(0, 1);
            (0, chai_1.expect)(analytics.mostFrequentActions).to.be.an('array');
            (0, chai_1.expect)(analytics.learningVelocity).to.be.a('number');
        });
        it('should track most frequent actions correctly', async () => {
            const userId = 'test-user';
            // Track repeated actions
            for (let i = 0; i < 5; i++) {
                await agent.trackUserBehavior(userId, 'file-save', {});
            }
            for (let i = 0; i < 3; i++) {
                await agent.trackUserBehavior(userId, 'code-edit', {});
            }
            const analytics = await agent.getBehaviorAnalytics(userId);
            (0, chai_1.expect)(analytics.mostFrequentActions[0].action).to.equal('file-save');
            (0, chai_1.expect)(analytics.mostFrequentActions[0].frequency).to.equal(5);
            (0, chai_1.expect)(analytics.mostFrequentActions[1].action).to.equal('code-edit');
            (0, chai_1.expect)(analytics.mostFrequentActions[1].frequency).to.equal(3);
        });
    });
    describe('provideBehavioralFeedback', () => {
        it('should process positive feedback correctly', async () => {
            const userId = 'test-user';
            const assistanceType = 'code-suggestion';
            const context = { currentTask: 'coding' };
            await agent.provideBehavioralFeedback(userId, assistanceType, true, context);
            // Verify feedback was learned
            (0, chai_1.expect)(mockOpenCogService.learnFromFeedback).to.have.been.calledOnce;
            const feedbackCall = mockOpenCogService.learnFromFeedback.getCall(0);
            const feedback = feedbackCall.args[0];
            (0, chai_1.expect)(feedback.helpful).to.be.true;
            (0, chai_1.expect)(feedback.outcome).to.equal('accepted');
            (0, chai_1.expect)(feedback.rating).to.equal(5);
        });
        it('should process negative feedback correctly', async () => {
            const userId = 'test-user';
            const assistanceType = 'debugging-help';
            const context = { currentTask: 'debugging' };
            await agent.provideBehavioralFeedback(userId, assistanceType, false, context);
            const feedbackCall = mockOpenCogService.learnFromFeedback.getCall(0);
            const feedback = feedbackCall.args[0];
            (0, chai_1.expect)(feedback.helpful).to.be.false;
            (0, chai_1.expect)(feedback.outcome).to.equal('rejected');
            (0, chai_1.expect)(feedback.rating).to.equal(2);
        });
        it('should track feedback as user behavior', async () => {
            const userId = 'test-user';
            // Spy on trackUserBehavior to verify it's called
            const trackSpy = sinon.spy(agent, 'trackUserBehavior');
            await agent.provideBehavioralFeedback(userId, 'completion', true, {});
            (0, chai_1.expect)(trackSpy).to.have.been.calledWith(userId, 'provide-feedback', sinon.match.object, undefined, true);
            trackSpy.restore();
        });
    });
    describe('language model requirements', () => {
        it('should define language model requirements', () => {
            (0, chai_1.expect)(agent.languageModelRequirements).to.be.an('array');
            (0, chai_1.expect)(agent.languageModelRequirements.length).to.be.greaterThan(0);
            const requirement = agent.languageModelRequirements[0];
            (0, chai_1.expect)(requirement).to.have.property('purpose');
            (0, chai_1.expect)(requirement).to.have.property('identifier');
            (0, chai_1.expect)(requirement.purpose).to.equal('behavior-analysis');
        });
    });
    describe('integration with Theia AI framework', () => {
        it('should follow Theia Agent interface contract', () => {
            // Verify Agent interface implementation
            (0, chai_1.expect)(agent.id).to.be.a('string');
            (0, chai_1.expect)(agent.name).to.be.a('string');
            (0, chai_1.expect)(agent.description).to.be.a('string');
            (0, chai_1.expect)(agent.variables).to.be.an('array');
            (0, chai_1.expect)(agent.functions).to.be.an('array');
            (0, chai_1.expect)(agent.prompts).to.be.an('array');
        });
        it('should use workspace service for context', async () => {
            const userId = 'test-user';
            await agent.trackUserBehavior(userId, 'test-action', {});
            // Verify workspace service was used for context
            (0, chai_1.expect)(mockOpenCogService.learn).to.have.been.called;
            const learningCall = mockOpenCogService.learn.getCall(0);
            const learningData = learningCall.args[0];
            (0, chai_1.expect)(learningData.context.workspaceId).to.equal('file:///test/workspace');
        });
    });
});
//# sourceMappingURL=user-behavior-learning.spec.js.map