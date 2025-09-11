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
const deductive_reasoning_service_1 = require("../node/deductive-reasoning-service");
const inductive_reasoning_service_1 = require("../node/inductive-reasoning-service");
const abductive_reasoning_service_1 = require("../node/abductive-reasoning-service");
const reasoning_engines_1 = require("../node/reasoning-engines");
describe('Phase 3 Reasoning Services', () => {
    let container;
    beforeEach(() => {
        container = new inversify_1.Container();
        container.bind(reasoning_engines_1.PLNReasoningEngine).toSelf().inSingletonScope();
        container.bind(deductive_reasoning_service_1.DeductiveReasoningServiceImpl).toSelf().inSingletonScope();
        container.bind(inductive_reasoning_service_1.InductiveReasoningServiceImpl).toSelf().inSingletonScope();
        container.bind(abductive_reasoning_service_1.AbductiveReasoningServiceImpl).toSelf().inSingletonScope();
    });
    describe('DeductiveReasoningService', () => {
        it('should verify simple code logic', async () => {
            const service = container.get(deductive_reasoning_service_1.DeductiveReasoningServiceImpl);
            const code = `
                function add(a, b) {
                    if (a && b) {
                        return a + b;
                    }
                    return 0;
                }
            `;
            const result = await service.verifyCodeLogic(code);
            (0, chai_1.expect)(result).to.have.property('isValid');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
        it('should detect logical inconsistencies', async () => {
            const service = container.get(deductive_reasoning_service_1.DeductiveReasoningServiceImpl);
            const statements = [
                { type: 'ConceptNode', name: 'A', truthValue: { strength: 1.0, confidence: 0.9 } },
                { type: 'NotLink', name: 'not_A', outgoing: [{ type: 'ConceptNode', name: 'A' }], truthValue: { strength: 1.0, confidence: 0.9 } }
            ];
            const result = await service.checkConsistency(statements);
            (0, chai_1.expect)(result).to.have.property('isConsistent');
            (0, chai_1.expect)(result.isConsistent).to.be.false;
            (0, chai_1.expect)(result.conflicts).to.not.be.empty;
        });
        it('should deduce conclusions from premises', async () => {
            const service = container.get(deductive_reasoning_service_1.DeductiveReasoningServiceImpl);
            const premises = [
                'All humans are mortal',
                'Socrates is human'
            ];
            const result = await service.deduceConclusions(premises);
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(result).to.have.property('conclusion');
        });
    });
    describe('InductiveReasoningService', () => {
        it('should generalize patterns from examples', async () => {
            const service = container.get(inductive_reasoning_service_1.InductiveReasoningServiceImpl);
            const input = {
                examples: [
                    'function getName() { return this.name; }',
                    'function getAge() { return this.age; }',
                    'function getEmail() { return this.email; }'
                ],
                context: 'getter methods',
                domain: 'javascript'
            };
            const result = await service.generalizeFromExamples(input);
            (0, chai_1.expect)(result).to.have.property('pattern');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result).to.have.property('generalizationStrength');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
        it('should identify best practices from examples', async () => {
            const service = container.get(inductive_reasoning_service_1.InductiveReasoningServiceImpl);
            const examples = [
                'Always handle errors with try-catch',
                'Use const for immutable variables',
                'Document your functions'
            ];
            const result = await service.identifyBestPractices(examples);
            (0, chai_1.expect)(result).to.have.property('practices');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.practices).to.be.an('array');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
        it('should generate code from patterns', async () => {
            const service = container.get(inductive_reasoning_service_1.InductiveReasoningServiceImpl);
            const patterns = [
                { type: 'function', pattern: 'getter' },
                { type: 'naming', convention: 'camelCase' }
            ];
            const result = await service.generateCodeFromPatterns(patterns, 'javascript class');
            (0, chai_1.expect)(result).to.have.property('code');
            (0, chai_1.expect)(result).to.have.property('confidence');
            (0, chai_1.expect)(result.code).to.be.a('string');
            (0, chai_1.expect)(result.confidence).to.be.greaterThan(0);
        });
    });
    describe('AbductiveReasoningService', () => {
        it('should generate bug hypotheses from symptoms', async () => {
            const service = container.get(abductive_reasoning_service_1.AbductiveReasoningServiceImpl);
            const symptoms = [
                'Application crashes on startup',
                'Error in console: TypeError: Cannot read property',
                'Occurs only on mobile devices'
            ];
            const result = await service.generateBugHypotheses(symptoms);
            (0, chai_1.expect)(result).to.be.an('array');
            (0, chai_1.expect)(result.length).to.be.greaterThan(0);
            const hypothesis = result[0];
            (0, chai_1.expect)(hypothesis).to.have.property('hypothesis');
            (0, chai_1.expect)(hypothesis).to.have.property('plausibility');
            (0, chai_1.expect)(hypothesis).to.have.property('evidence');
            (0, chai_1.expect)(hypothesis).to.have.property('testableConditions');
        });
        it('should suggest creative solutions', async () => {
            const service = container.get(abductive_reasoning_service_1.AbductiveReasoningServiceImpl);
            const problem = 'How to improve code maintainability';
            const constraints = ['Limited time', 'Small team'];
            const result = await service.suggestCreativeSolutions(problem, constraints);
            (0, chai_1.expect)(result).to.have.property('solutions');
            (0, chai_1.expect)(result).to.have.property('creativity');
            (0, chai_1.expect)(result.solutions).to.be.an('array');
            (0, chai_1.expect)(result.solutions.length).to.be.greaterThan(0);
            (0, chai_1.expect)(result.creativity).to.be.greaterThan(0);
        });
        it('should propose architecture optimizations', async () => {
            const service = container.get(abductive_reasoning_service_1.AbductiveReasoningServiceImpl);
            const architecture = {
                components: [
                    { name: 'UserService', type: 'service' },
                    { name: 'DatabaseLayer', type: 'persistence' }
                ],
                connections: [
                    { from: 'UserService', to: 'DatabaseLayer', type: 'dependency' }
                ]
            };
            const result = await service.proposeArchitectureOptimizations(architecture);
            (0, chai_1.expect)(result).to.have.property('optimizations');
            (0, chai_1.expect)(result).to.have.property('impact');
            (0, chai_1.expect)(result.optimizations).to.be.an('array');
            (0, chai_1.expect)(result.impact).to.be.greaterThan(0);
        });
    });
});
//# sourceMappingURL=phase3-reasoning-services.spec.js.map