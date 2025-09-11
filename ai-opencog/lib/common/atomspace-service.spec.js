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
const atomspace_service_1 = require("../node/atomspace-service");
describe('AtomSpaceService', () => {
    let atomSpaceService;
    beforeEach(() => {
        const container = new inversify_1.Container();
        container.bind(atomspace_service_1.AtomSpaceService).toSelf().inSingletonScope();
        atomSpaceService = container.get(atomspace_service_1.AtomSpaceService);
    });
    it('should add and retrieve atoms', async () => {
        const atom = {
            type: 'ConceptNode',
            name: 'test-concept',
            truthValue: { strength: 0.8, confidence: 0.9 }
        };
        const atomId = await atomSpaceService.addAtom(atom);
        (0, chai_1.expect)(atomId).to.be.a('string');
        (0, chai_1.expect)(atomId).to.match(/^atom_\d+$/);
        const atoms = await atomSpaceService.queryAtoms({ type: 'ConceptNode' });
        (0, chai_1.expect)(atoms).to.have.length(1);
        (0, chai_1.expect)(atoms[0].name).to.equal('test-concept');
        (0, chai_1.expect)(atoms[0].type).to.equal('ConceptNode');
    });
    it('should perform advanced reasoning with PLN engine', async () => {
        // Add some test atoms for reasoning
        await atomSpaceService.addAtom({
            type: 'ImplicationLink',
            name: 'test-rule',
            truthValue: { strength: 0.9, confidence: 0.8 },
            outgoing: [
                {
                    type: 'ConceptNode',
                    name: 'complex-code',
                    truthValue: { strength: 0.8, confidence: 0.9 }
                },
                {
                    type: 'ConceptNode',
                    name: 'needs-review'
                }
            ]
        });
        const result = await atomSpaceService.reason({
            type: 'deductive',
            context: { domain: 'software-engineering' }
        });
        (0, chai_1.expect)(result).to.have.property('confidence');
        (0, chai_1.expect)(result).to.have.property('explanation');
        (0, chai_1.expect)(result.confidence).to.be.a('number');
        (0, chai_1.expect)(result.explanation).to.be.a('string');
        (0, chai_1.expect)(result.metadata).to.have.property('reasoningType');
    });
    it('should manage AtomSpace size', async () => {
        const initialSize = await atomSpaceService.getAtomSpaceSize();
        (0, chai_1.expect)(initialSize).to.equal(0);
        await atomSpaceService.addAtom({
            type: 'TestNode',
            name: 'test1'
        });
        const sizeAfterAdd = await atomSpaceService.getAtomSpaceSize();
        (0, chai_1.expect)(sizeAfterAdd).to.equal(1);
        await atomSpaceService.clearAtomSpace();
        const sizeAfterClear = await atomSpaceService.getAtomSpaceSize();
        (0, chai_1.expect)(sizeAfterClear).to.equal(0);
    });
    it('should export and import AtomSpace', async () => {
        // Add some test atoms
        await atomSpaceService.addAtom({
            type: 'ConceptNode',
            name: 'concept1',
            truthValue: { strength: 0.7, confidence: 0.8 }
        });
        await atomSpaceService.addAtom({
            type: 'ConceptNode',
            name: 'concept2',
            truthValue: { strength: 0.9, confidence: 0.6 }
        });
        // Export AtomSpace
        const exportedData = await atomSpaceService.exportAtomSpace();
        (0, chai_1.expect)(exportedData).to.be.a('string');
        const parsedData = JSON.parse(exportedData);
        (0, chai_1.expect)(parsedData).to.be.an('array');
        (0, chai_1.expect)(parsedData).to.have.length(2);
        // Clear and import
        await atomSpaceService.clearAtomSpace();
        (0, chai_1.expect)(await atomSpaceService.getAtomSpaceSize()).to.equal(0);
        await atomSpaceService.importAtomSpace(exportedData);
        (0, chai_1.expect)(await atomSpaceService.getAtomSpaceSize()).to.equal(2);
        // Verify imported atoms
        const atoms = await atomSpaceService.queryAtoms({ type: 'ConceptNode' });
        (0, chai_1.expect)(atoms).to.have.length(2);
        const names = atoms.map(a => a.name);
        (0, chai_1.expect)(names).to.include('concept1');
        (0, chai_1.expect)(names).to.include('concept2');
    });
    describe('Pattern Recognition', () => {
        it('should recognize code patterns in JavaScript code', async () => {
            const codeInput = {
                data: `
                    function calculateSum(a, b) {
                        return a + b;
                    }
                    
                    const multiply = (x, y) => x * y;
                    
                    class Calculator {
                        add(a, b) {
                            return a + b;
                        }
                    }
                    
                    async function fetchData() {
                        const response = await fetch('/api/data');
                        return response.json();
                    }
                `,
                context: { language: 'javascript' },
                scope: 'local'
            };
            const patterns = await atomSpaceService.recognizePatterns(codeInput);
            (0, chai_1.expect)(patterns).to.be.an('array');
            (0, chai_1.expect)(patterns.length).to.be.greaterThan(0);
            // Check for function declaration pattern
            const functionPattern = patterns.find(p => p.pattern.name === 'function-declaration');
            (0, chai_1.expect)(functionPattern).to.exist;
            (0, chai_1.expect)(functionPattern.confidence).to.be.greaterThan(0);
            (0, chai_1.expect)(functionPattern.instances.length).to.be.greaterThan(0);
        });
        it('should recognize structural patterns in numeric sequences', async () => {
            const sequenceInput = {
                data: [1, 3, 5, 7, 9, 11], // arithmetic sequence
                scope: 'local'
            };
            const patterns = await atomSpaceService.recognizePatterns(sequenceInput);
            (0, chai_1.expect)(patterns).to.be.an('array');
            (0, chai_1.expect)(patterns.length).to.be.greaterThan(0);
            const sequencePattern = patterns.find(p => p.pattern.type === 'arithmetic-sequence');
            (0, chai_1.expect)(sequencePattern).to.exist;
        });
        it('should handle empty or invalid input gracefully', async () => {
            const emptyInput = {
                data: '',
                scope: 'local'
            };
            const patterns = await atomSpaceService.recognizePatterns(emptyInput);
            (0, chai_1.expect)(patterns).to.be.an('array');
        });
    });
    it('should perform advanced pattern recognition', async () => {
        // Add test atoms for pattern recognition
        await atomSpaceService.addAtom({
            type: 'FunctionNode',
            name: 'getUserData'
        });
        await atomSpaceService.addAtom({
            type: 'FunctionNode',
            name: 'setUserData'
        });
        const patterns = await atomSpaceService.recognizePatterns({
            data: await atomSpaceService.queryAtoms({ type: 'FunctionNode' }),
            context: { domain: 'user-management' },
            scope: 'local'
        });
        (0, chai_1.expect)(patterns).to.be.an('array');
        (0, chai_1.expect)(patterns.length).to.be.greaterThan(0);
        for (const pattern of patterns) {
            (0, chai_1.expect)(pattern).to.have.property('pattern');
            (0, chai_1.expect)(pattern).to.have.property('confidence');
            (0, chai_1.expect)(pattern).to.have.property('instances');
            (0, chai_1.expect)(pattern.confidence).to.be.a('number');
        }
    });
    it('should perform comprehensive code analysis', async () => {
        // Add code atoms for analysis
        await atomSpaceService.addAtom({
            type: 'FunctionNode',
            name: 'complexFunction',
            metadata: { complexity: 15 }
        });
        const result = await atomSpaceService.reason({
            type: 'code-analysis',
            atoms: await atomSpaceService.queryAtoms({}),
            context: {
                language: 'typescript',
                fileUri: 'test.ts'
            }
        });
        (0, chai_1.expect)(result).to.have.property('confidence');
        (0, chai_1.expect)(result).to.have.property('explanation');
        (0, chai_1.expect)(result.metadata).to.have.property('reasoningType', 'code-analysis');
        (0, chai_1.expect)(result.metadata).to.have.property('qualityMetrics');
        (0, chai_1.expect)(result.metadata).to.have.property('suggestions');
        (0, chai_1.expect)(result.metadata.suggestions).to.be.an('array');
    });
    it('should perform enhanced learning with feedback', async () => {
        const learningData = {
            type: 'supervised',
            input: { codeSnippet: 'function test() {}' },
            expectedOutput: { suggestion: 'Add type annotations' },
            feedback: {
                rating: 4,
                helpful: true,
                comment: 'Good suggestion',
                actionTaken: 'applied'
            },
            context: { language: 'typescript' },
            timestamp: Date.now()
        };
        // Should not throw
        await atomSpaceService.learn(learningData);
        // Verify learning atom was created
        const learningAtoms = await atomSpaceService.queryAtoms({ type: 'LearningRecord' });
        (0, chai_1.expect)(learningAtoms.length).to.be.greaterThan(0);
        const recentLearning = learningAtoms[learningAtoms.length - 1];
        (0, chai_1.expect)(recentLearning.metadata).to.have.property('learningType', 'supervised');
        (0, chai_1.expect)(recentLearning.metadata).to.have.property('feedback');
    });
});
//# sourceMappingURL=atomspace-service.spec.js.map