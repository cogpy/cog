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
const supervised_learning_service_1 = require("../node/supervised-learning-service");
const unsupervised_learning_service_1 = require("../node/unsupervised-learning-service");
const reinforcement_learning_service_1 = require("../node/reinforcement-learning-service");
const reasoning_engines_1 = require("../node/reasoning-engines");
describe('Phase 3 Learning Services', () => {
    let container;
    beforeEach(() => {
        container = new inversify_1.Container();
        container.bind(reasoning_engines_1.PatternMatchingEngine).toSelf().inSingletonScope();
        container.bind(supervised_learning_service_1.SupervisedLearningServiceImpl).toSelf().inSingletonScope();
        container.bind(unsupervised_learning_service_1.UnsupervisedLearningServiceImpl).toSelf().inSingletonScope();
        container.bind(reinforcement_learning_service_1.ReinforcementLearningServiceImpl).toSelf().inSingletonScope();
    });
    describe('SupervisedLearningService', () => {
        it('should learn from positive user feedback', async () => {
            const service = container.get(supervised_learning_service_1.SupervisedLearningServiceImpl);
            const action = 'suggest_refactoring';
            const feedback = {
                rating: 5,
                helpful: true,
                comment: 'Great suggestion!',
                outcome: 'accepted',
                timeSpent: 30
            };
            const result = await service.learnFromFeedback(action, feedback);
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0.5);
            (0, chai_1.expect)(result).to.have.property('insights');
            (0, chai_1.expect)(result.insights).to.be.an('array');
        });
        it('should learn from negative user feedback', async () => {
            const service = container.get(supervised_learning_service_1.SupervisedLearningServiceImpl);
            const action = 'suggest_variable_name';
            const feedback = {
                rating: 2,
                helpful: false,
                comment: 'Not relevant',
                outcome: 'rejected',
                timeSpent: 5
            };
            const result = await service.learnFromFeedback(action, feedback);
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
            (0, chai_1.expect)(result.confidence).to.be.lessThan(0.5);
        });
        it('should train with labeled examples', async () => {
            const service = container.get(supervised_learning_service_1.SupervisedLearningServiceImpl);
            const examples = [
                { input: 'function add(a, b)', output: 'arithmetic operation' },
                { input: 'class User extends Person', output: 'inheritance pattern' },
                { input: 'const users = []', output: 'collection initialization' }
            ];
            const result = await service.trainWithExamples(examples);
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
            (0, chai_1.expect)(result).to.have.property('accuracy');
            (0, chai_1.expect)(result.accuracy).to.be.greaterThan(0);
        });
        it('should predict outcomes', async () => {
            const service = container.get(supervised_learning_service_1.SupervisedLearningServiceImpl);
            // First train with some data
            const examples = [
                { input: 'refactor function', output: 'accepted' },
                { input: 'add comments', output: 'accepted' },
                { input: 'rename variable', output: 'modified' }
            ];
            await service.trainWithExamples(examples);
            // Then predict
            const result = await service.predictOutcome('refactor function');
            (0, chai_1.expect)(result).to.have.property('prediction');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
    });
    describe('UnsupervisedLearningService', () => {
        it('should discover patterns in code', async () => {
            const service = container.get(unsupervised_learning_service_1.UnsupervisedLearningServiceImpl);
            const codeData = [
                'function getName() { return this.name; }',
                'function getAge() { return this.age; }',
                'function setName(name) { this.name = name; }',
                'function setAge(age) { this.age = age; }',
                'class User { constructor(name) { this.name = name; } }'
            ];
            const result = await service.discoverCodePatterns(codeData);
            (0, chai_1.expect)(result).to.have.property('patterns');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result).to.have.property('insights');
            (0, chai_1.expect)(result.patterns).to.be.an('array');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
        it('should learn workflow optimizations', async () => {
            const service = container.get(unsupervised_learning_service_1.UnsupervisedLearningServiceImpl);
            const workflowData = [
                { action: 'edit', timeSpent: 30 },
                { action: 'save', timeSpent: 2 },
                { action: 'build', timeSpent: 45 },
                { action: 'test', timeSpent: 60 },
                { action: 'edit', timeSpent: 25 },
                { action: 'save', timeSpent: 1 },
                { action: 'build', timeSpent: 40 }
            ];
            const result = await service.learnWorkflowOptimizations(workflowData);
            (0, chai_1.expect)(result).to.have.property('optimizations');
            (0, chai_1.expect)(result).to.have.property('expectedImprovement');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.optimizations).to.be.an('array');
        });
        it('should learn quality metrics', async () => {
            const service = container.get(unsupervised_learning_service_1.UnsupervisedLearningServiceImpl);
            const qualityData = [
                { complexity: 5, maintainability: 8, testCoverage: 85 },
                { complexity: 3, maintainability: 9, testCoverage: 92 },
                { complexity: 7, maintainability: 6, testCoverage: 70 },
                { complexity: 4, maintainability: 8, testCoverage: 88 }
            ];
            const result = await service.learnQualityMetrics(qualityData);
            (0, chai_1.expect)(result).to.have.property('metrics');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.metrics).to.be.an('array');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
    });
    describe('ReinforcementLearningService', () => {
        it('should learn from successful outcomes', async () => {
            const service = container.get(reinforcement_learning_service_1.ReinforcementLearningServiceImpl);
            const input = {
                action: 'suggest_optimization',
                outcome: 'success',
                context: {
                    userId: 'user1',
                    projectType: 'web-application'
                },
                metrics: {
                    efficiency: 0.8,
                    accuracy: 0.9
                }
            };
            const result = await service.learnFromOutcome(input);
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0.5);
        });
        it('should learn from failed outcomes', async () => {
            const service = container.get(reinforcement_learning_service_1.ReinforcementLearningServiceImpl);
            const input = {
                action: 'suggest_variable_name',
                outcome: 'failure',
                context: {
                    userId: 'user1',
                    projectType: 'mobile-app'
                }
            };
            const result = await service.learnFromOutcome(input);
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
            (0, chai_1.expect)(result.confidence).to.be.lessThan(0.5);
        });
        it('should recognize success patterns', async () => {
            const service = container.get(reinforcement_learning_service_1.ReinforcementLearningServiceImpl);
            const data = [
                { action: 'refactor', outcome: 'success', context: { projectType: 'web' } },
                { action: 'refactor', outcome: 'success', context: { projectType: 'web' } },
                { action: 'optimize', outcome: 'failure', context: { projectType: 'mobile' } },
                { action: 'refactor', outcome: 'success', context: { projectType: 'web' } }
            ];
            const result = await service.recognizeSuccessPatterns(data);
            (0, chai_1.expect)(result).to.be.an('array');
            if (result.length > 0) {
                const pattern = result[0];
                (0, chai_1.expect)(pattern).to.have.property('pattern');
                (0, chai_1.expect)(pattern).to.have.property('successRate');
                (0, chai_1.expect)(pattern).to.have.property('confidence');
                (0, chai_1.expect)(pattern).to.have.property('applicableContexts');
            }
        });
        it('should optimize adaptive assistance', async () => {
            const service = container.get(reinforcement_learning_service_1.ReinforcementLearningServiceImpl);
            const userId = 'user1';
            const context = {
                userId: 'user1',
                projectType: 'web-application',
                userExperience: 'intermediate',
                currentTask: 'debugging'
            };
            const result = await service.optimizeAdaptiveAssistance(userId, context);
            (0, chai_1.expect)(result).to.have.property('optimizations');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.optimizations).to.be.an('array');
            (0, chai_1.expect)(result.confidence).to.be.greaterThanOrEqual(0);
        });
    });
});
//# sourceMappingURL=phase3-learning-services.spec.js.map