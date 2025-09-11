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
const atomspace_service_1 = require("../node/atomspace-service");
describe('Learning and Adaptation Systems', () => {
    let atomSpaceService;
    beforeEach(() => {
        atomSpaceService = new atomspace_service_1.AtomSpaceService();
    });
    describe('Enhanced Learning', () => {
        it('should learn from supervised learning data', async () => {
            const learningData = {
                type: 'supervised',
                input: { code: 'console.log("hello");' },
                expectedOutput: { suggestion: 'Add semicolon' },
                context: {
                    userId: 'user123',
                    currentTask: 'code_completion'
                },
                timestamp: Date.now()
            };
            await atomSpaceService.learn(learningData);
            const stats = await atomSpaceService.getLearningStats();
            (0, chai_1.expect)(stats.totalLearningRecords).to.equal(1);
        });
        it('should learn from user feedback', async () => {
            const feedback = {
                rating: 5,
                helpful: true,
                comment: 'Great suggestion!',
                outcome: 'accepted',
                timeSpent: 30
            };
            const context = {
                userId: 'user123',
                currentTask: 'debugging',
                userExperience: 'intermediate'
            };
            await atomSpaceService.learnFromFeedback(feedback, context);
            const stats = await atomSpaceService.getLearningStats();
            (0, chai_1.expect)(stats.totalLearningRecords).to.equal(1);
        });
        it('should handle different learning types', async () => {
            const learningTypes = [
                'supervised', 'unsupervised', 'reinforcement',
                'personalization', 'behavioral', 'adaptive'
            ];
            for (const type of learningTypes) {
                const data = {
                    type,
                    input: { test: `data for ${type}` },
                    context: { userId: 'user123' },
                    timestamp: Date.now()
                };
                await atomSpaceService.learn(data);
            }
            const stats = await atomSpaceService.getLearningStats();
            (0, chai_1.expect)(stats.totalLearningRecords).to.equal(learningTypes.length);
        });
    });
    describe('User Adaptation', () => {
        it('should create adaptation strategies for users', async () => {
            const userId = 'user123';
            const domain = 'code_completion';
            const data = { preferences: { maxSuggestions: 5 } };
            const strategy = await atomSpaceService.adaptToUser(userId, domain, data);
            (0, chai_1.expect)(strategy.userId).to.equal(userId);
            (0, chai_1.expect)(strategy.domain).to.equal(domain);
            (0, chai_1.expect)(strategy.effectiveness).to.be.a('number');
        });
        it('should retrieve adaptation strategies', async () => {
            const userId = 'user123';
            const domain = 'debugging';
            const data = { verboseLogging: true };
            await atomSpaceService.adaptToUser(userId, domain, data);
            const retrievedStrategy = await atomSpaceService.getAdaptationStrategy(userId, domain);
            (0, chai_1.expect)(retrievedStrategy).to.not.be.undefined;
            (0, chai_1.expect)(retrievedStrategy.userId).to.equal(userId);
            (0, chai_1.expect)(retrievedStrategy.domain).to.equal(domain);
        });
    });
    describe('Behavioral Learning', () => {
        it('should learn user behavior patterns', async () => {
            const userId = 'user123';
            const action = 'open_file';
            const context = { fileType: 'typescript', time: 'morning' };
            await atomSpaceService.learnUserBehavior(userId, action, context);
            const patterns = await atomSpaceService.getUserBehaviorPatterns(userId);
            (0, chai_1.expect)(patterns).to.have.length(1);
            (0, chai_1.expect)(patterns[0].pattern).to.equal(action);
            (0, chai_1.expect)(patterns[0].frequency).to.equal(1);
        });
        it('should increment frequency for repeated behaviors', async () => {
            const userId = 'user123';
            const action = 'save_file';
            const context = { fileType: 'javascript' };
            // Learn the same behavior multiple times
            await atomSpaceService.learnUserBehavior(userId, action, context);
            await atomSpaceService.learnUserBehavior(userId, action, context);
            await atomSpaceService.learnUserBehavior(userId, action, context);
            const patterns = await atomSpaceService.getUserBehaviorPatterns(userId);
            (0, chai_1.expect)(patterns).to.have.length(1);
            (0, chai_1.expect)(patterns[0].frequency).to.equal(3);
        });
        it('should predict user actions based on patterns', async () => {
            const userId = 'user123';
            const action = 'run_tests';
            const context = { projectType: 'javascript', timeOfDay: 'afternoon' };
            // Learn some behavior
            await atomSpaceService.learnUserBehavior(userId, action, context);
            // Predict similar context
            const predictions = await atomSpaceService.predictUserAction(userId, {
                projectType: 'javascript',
                timeOfDay: 'afternoon'
            });
            (0, chai_1.expect)(predictions).to.have.length.greaterThan(0);
            (0, chai_1.expect)(predictions[0].action).to.equal(action);
            (0, chai_1.expect)(predictions[0].confidence).to.be.greaterThan(0);
        });
    });
    describe('Learning Models', () => {
        it('should create learning models', async () => {
            const modelType = 'user_preferences';
            const parameters = { algorithm: 'neural_network', layers: 3 };
            const model = await atomSpaceService.createLearningModel(modelType, parameters);
            (0, chai_1.expect)(model.type).to.equal(modelType);
            (0, chai_1.expect)(model.parameters).to.deep.equal(parameters);
            (0, chai_1.expect)(model.version).to.equal(1);
        });
        it('should update learning models with training data', async () => {
            const model = await atomSpaceService.createLearningModel('test_model');
            const trainingData = [
                {
                    type: 'supervised',
                    input: { test: 1 },
                    expectedOutput: { result: 'A' },
                    timestamp: Date.now()
                },
                {
                    type: 'supervised',
                    input: { test: 2 },
                    expectedOutput: { result: 'B' },
                    timestamp: Date.now()
                }
            ];
            const updatedModel = await atomSpaceService.updateLearningModel(model.id, trainingData);
            (0, chai_1.expect)(updatedModel.version).to.equal(2);
            (0, chai_1.expect)(updatedModel.trainingData).to.have.length(2);
            (0, chai_1.expect)(updatedModel.accuracy).to.be.a('number');
        });
        it('should list all learning models', async () => {
            await atomSpaceService.createLearningModel('model1');
            await atomSpaceService.createLearningModel('model2');
            await atomSpaceService.createLearningModel('model3');
            const models = await atomSpaceService.listLearningModels();
            (0, chai_1.expect)(models).to.have.length(3);
        });
    });
    describe('Personalization', () => {
        it('should store user personalization preferences', async () => {
            const userId = 'user123';
            const preferences = {
                theme: 'dark',
                fontSize: 14,
                preferredLanguage: 'typescript',
                showLineNumbers: true
            };
            await atomSpaceService.personalize(userId, preferences);
            const retrieved = await atomSpaceService.getPersonalization(userId);
            (0, chai_1.expect)(retrieved.theme).to.equal('dark');
            (0, chai_1.expect)(retrieved.fontSize).to.equal(14);
            (0, chai_1.expect)(retrieved.preferredLanguage).to.equal('typescript');
            (0, chai_1.expect)(retrieved.showLineNumbers).to.equal(true);
        });
        it('should merge new preferences with existing ones', async () => {
            const userId = 'user123';
            // Set initial preferences
            await atomSpaceService.personalize(userId, { theme: 'light', fontSize: 12 });
            // Update some preferences
            await atomSpaceService.personalize(userId, { fontSize: 16, autoSave: true });
            const retrieved = await atomSpaceService.getPersonalization(userId);
            (0, chai_1.expect)(retrieved.theme).to.equal('light'); // Should be preserved
            (0, chai_1.expect)(retrieved.fontSize).to.equal(16); // Should be updated
            (0, chai_1.expect)(retrieved.autoSave).to.equal(true); // Should be added
        });
    });
    describe('Learning Analytics', () => {
        it('should provide comprehensive learning statistics', async () => {
            // Create some learning data
            await atomSpaceService.learn({
                type: 'supervised',
                input: { test: 1 },
                timestamp: Date.now()
            });
            // Create a model
            const model = await atomSpaceService.createLearningModel('test');
            await atomSpaceService.updateLearningModel(model.id, [{
                    type: 'supervised',
                    input: { test: 1 },
                    feedback: { rating: 5, helpful: true },
                    timestamp: Date.now()
                }]);
            // Create adaptation strategy
            await atomSpaceService.adaptToUser('user1', 'test_domain', {});
            // Create behavior pattern
            await atomSpaceService.learnUserBehavior('user1', 'test_action', {});
            const stats = await atomSpaceService.getLearningStats();
            (0, chai_1.expect)(stats.totalLearningRecords).to.equal(3); // learn + updateModel creates learning + learnUserBehavior
            (0, chai_1.expect)(stats.modelAccuracy).to.be.an('object');
            (0, chai_1.expect)(stats.userAdaptations).to.equal(1);
            (0, chai_1.expect)(stats.behaviorPatterns).to.equal(1);
        });
    });
});
//# sourceMappingURL=learning-adaptation.spec.js.map