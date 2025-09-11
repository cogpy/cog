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
const knowledge_management_service_impl_1 = require("../node/knowledge-management-service-impl");
describe('KnowledgeManagementService', () => {
    let kmService;
    beforeEach(() => {
        const container = new inversify_1.Container();
        container.bind(knowledge_management_service_impl_1.KnowledgeManagementServiceImpl).toSelf().inSingletonScope();
        kmService = container.get(knowledge_management_service_impl_1.KnowledgeManagementServiceImpl);
    });
    describe('Knowledge Graph Management', () => {
        it('should create and retrieve knowledge graphs', async () => {
            const graph = await kmService.createKnowledgeGraph('Test Graph', 'software-engineering', 'A test knowledge graph for software engineering concepts');
            (0, chai_1.expect)(graph).to.exist;
            (0, chai_1.expect)(graph.name).to.equal('Test Graph');
            (0, chai_1.expect)(graph.domain).to.equal('software-engineering');
            (0, chai_1.expect)(graph.description).to.equal('A test knowledge graph for software engineering concepts');
            (0, chai_1.expect)(graph.atoms).to.be.an('array').that.is.empty;
            (0, chai_1.expect)(graph.relationships).to.be.an('array').that.is.empty;
            const retrievedGraph = await kmService.getKnowledgeGraph(graph.id);
            (0, chai_1.expect)(retrievedGraph).to.deep.equal(graph);
        });
        it('should list knowledge graphs by domain', async () => {
            await kmService.createKnowledgeGraph('Graph 1', 'domain-a');
            await kmService.createKnowledgeGraph('Graph 2', 'domain-b');
            await kmService.createKnowledgeGraph('Graph 3', 'domain-a');
            const allGraphs = await kmService.getKnowledgeGraphs();
            (0, chai_1.expect)(allGraphs).to.have.length(3);
            const domainAGraphs = await kmService.getKnowledgeGraphs('domain-a');
            (0, chai_1.expect)(domainAGraphs).to.have.length(2);
            const domainBGraphs = await kmService.getKnowledgeGraphs('domain-b');
            (0, chai_1.expect)(domainBGraphs).to.have.length(1);
        });
        it('should add and remove atoms from knowledge graphs', async () => {
            const graph = await kmService.createKnowledgeGraph('Test Graph', 'test');
            const atom = {
                type: 'ConceptNode',
                name: 'function',
                truthValue: { strength: 0.9, confidence: 0.8 }
            };
            const success = await kmService.addAtomToGraph(graph.id, atom);
            (0, chai_1.expect)(success).to.be.true;
            const updatedGraph = await kmService.getKnowledgeGraph(graph.id);
            (0, chai_1.expect)(updatedGraph === null || updatedGraph === void 0 ? void 0 : updatedGraph.atoms).to.have.length(1);
            (0, chai_1.expect)(updatedGraph === null || updatedGraph === void 0 ? void 0 : updatedGraph.atoms[0].name).to.equal('function');
            (0, chai_1.expect)(updatedGraph === null || updatedGraph === void 0 ? void 0 : updatedGraph.atoms[0].id).to.exist;
            const atomId = updatedGraph.atoms[0].id;
            const removeSuccess = await kmService.removeAtomFromGraph(graph.id, atomId);
            (0, chai_1.expect)(removeSuccess).to.be.true;
            const finalGraph = await kmService.getKnowledgeGraph(graph.id);
            (0, chai_1.expect)(finalGraph === null || finalGraph === void 0 ? void 0 : finalGraph.atoms).to.have.length(0);
        });
        it('should manage relationships between atoms', async () => {
            const graph = await kmService.createKnowledgeGraph('Relationship Test', 'test');
            const atom1 = { type: 'ConceptNode', name: 'class' };
            const atom2 = { type: 'ConceptNode', name: 'method' };
            await kmService.addAtomToGraph(graph.id, atom1);
            await kmService.addAtomToGraph(graph.id, atom2);
            const updatedGraph = await kmService.getKnowledgeGraph(graph.id);
            const atomId1 = updatedGraph.atoms[0].id;
            const atomId2 = updatedGraph.atoms[1].id;
            const relationship = {
                id: '',
                type: 'contains',
                source: atomId1,
                target: atomId2,
                strength: 0.9,
                confidence: 0.8
            };
            const success = await kmService.addRelationship(graph.id, relationship);
            (0, chai_1.expect)(success).to.be.true;
            const graphWithRel = await kmService.getKnowledgeGraph(graph.id);
            (0, chai_1.expect)(graphWithRel === null || graphWithRel === void 0 ? void 0 : graphWithRel.relationships).to.have.length(1);
            (0, chai_1.expect)(graphWithRel === null || graphWithRel === void 0 ? void 0 : graphWithRel.relationships[0].type).to.equal('contains');
            (0, chai_1.expect)(graphWithRel === null || graphWithRel === void 0 ? void 0 : graphWithRel.relationships[0].source).to.equal(atomId1);
            (0, chai_1.expect)(graphWithRel === null || graphWithRel === void 0 ? void 0 : graphWithRel.relationships[0].target).to.equal(atomId2);
        });
    });
    describe('Knowledge Discovery', () => {
        beforeEach(async () => {
            // Setup test knowledge graph
            const graph = await kmService.createKnowledgeGraph('Discovery Test', 'software');
            const atoms = [
                { type: 'ConceptNode', name: 'class' },
                { type: 'ConceptNode', name: 'method' },
                { type: 'ConceptNode', name: 'variable' },
                { type: 'ConceptNode', name: 'function' }
            ];
            for (const atom of atoms) {
                await kmService.addAtomToGraph(graph.id, atom);
            }
            const updatedGraph = await kmService.getKnowledgeGraph(graph.id);
            const atomIds = updatedGraph.atoms.map(a => a.id);
            // Add relationships
            const relationships = [
                { type: 'contains', source: atomIds[0], target: atomIds[1], strength: 0.9, confidence: 0.8 },
                { type: 'contains', source: atomIds[1], target: atomIds[2], strength: 0.8, confidence: 0.7 },
                { type: 'relates-to', source: atomIds[1], target: atomIds[3], strength: 0.7, confidence: 0.6 }
            ];
            for (const rel of relationships) {
                await kmService.addRelationship(graph.id, rel);
            }
        });
        it('should discover related knowledge', async () => {
            const query = {
                type: 'semantic',
                seedConcepts: ['class'],
                scope: 'global',
                maxResults: 10
            };
            const results = await kmService.discoverKnowledge(query);
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results.length).to.be.greaterThan(0);
            // Should find related concepts like 'method' and 'variable'
            const conceptNames = results.map(r => r.concept.name);
            (0, chai_1.expect)(conceptNames).to.include('method');
        });
        it('should find similar concepts', async () => {
            const graphs = await kmService.getKnowledgeGraphs('software');
            const graph = graphs[0];
            const classAtom = graph.atoms.find(a => a.name === 'class');
            const similar = await kmService.findSimilarConcepts(classAtom.id, 5);
            (0, chai_1.expect)(similar).to.be.an('array');
            (0, chai_1.expect)(similar.length).to.be.greaterThan(0);
        });
        it('should find concept paths', async () => {
            const graphs = await kmService.getKnowledgeGraphs('software');
            const graph = graphs[0];
            const classAtom = graph.atoms.find(a => a.name === 'class');
            const variableAtom = graph.atoms.find(a => a.name === 'variable');
            const path = await kmService.getConceptPath(classAtom.id, variableAtom.id);
            (0, chai_1.expect)(path).to.be.an('array');
            (0, chai_1.expect)(path.length).to.be.greaterThan(0);
        });
        it('should get related concepts within distance', async () => {
            const graphs = await kmService.getKnowledgeGraphs('software');
            const graph = graphs[0];
            const classAtom = graph.atoms.find(a => a.name === 'class');
            const related = await kmService.getRelatedConcepts(classAtom.id, 2);
            (0, chai_1.expect)(related).to.be.an('array');
            (0, chai_1.expect)(related.length).to.be.greaterThan(0);
            const names = related.map(a => a.name);
            (0, chai_1.expect)(names).to.include('method');
        });
    });
    describe('Knowledge Categorization', () => {
        it('should create and manage categories', async () => {
            const category = {
                id: '',
                name: 'Object-Oriented Programming',
                description: 'Concepts related to OOP',
                subcategories: [],
                associatedGraphs: [],
                rules: [{
                        id: 'rule1',
                        type: 'pattern',
                        condition: 'class',
                        action: 'include',
                        weight: 1.0
                    }]
            };
            const categoryId = await kmService.createCategory(category);
            (0, chai_1.expect)(categoryId).to.be.a('string');
            const categories = await kmService.getCategories();
            (0, chai_1.expect)(categories).to.have.length(1);
            (0, chai_1.expect)(categories[0].name).to.equal('Object-Oriented Programming');
        });
        it('should categorize atoms automatically', async () => {
            // Create category first
            const category = {
                id: '',
                name: 'Programming Concepts',
                subcategories: [],
                associatedGraphs: [],
                rules: [{
                        id: 'rule1',
                        type: 'pattern',
                        condition: 'class',
                        action: 'include',
                        weight: 1.0
                    }]
            };
            await kmService.createCategory(category);
            // Create graph with atoms
            const graph = await kmService.createKnowledgeGraph('Test', 'programming');
            await kmService.addAtomToGraph(graph.id, { type: 'ConceptNode', name: 'class' });
            await kmService.addAtomToGraph(graph.id, { type: 'ConceptNode', name: 'interface' });
            const categorization = await kmService.categorizeAtoms(graph.id);
            (0, chai_1.expect)(categorization).to.be.instanceOf(Map);
            (0, chai_1.expect)(categorization.size).to.be.greaterThan(0);
        });
    });
    describe('Knowledge Validation', () => {
        it('should validate knowledge graphs', async () => {
            const graph = await kmService.createKnowledgeGraph('Validation Test', 'test');
            const validation = await kmService.validateKnowledgeGraph(graph.id);
            (0, chai_1.expect)(validation).to.have.property('isValid');
            (0, chai_1.expect)(validation).to.have.property('confidence');
            (0, chai_1.expect)(validation).to.have.property('issues');
            (0, chai_1.expect)(validation).to.have.property('suggestions');
            (0, chai_1.expect)(validation.isValid).to.be.a('boolean');
            (0, chai_1.expect)(validation.confidence).to.be.a('number');
        });
        it('should detect contradictions', async () => {
            const graph = await kmService.createKnowledgeGraph('Contradiction Test', 'test');
            // Add atoms
            const atom1 = { type: 'ConceptNode', name: 'A' };
            const atom2 = { type: 'ConceptNode', name: 'B' };
            await kmService.addAtomToGraph(graph.id, atom1);
            await kmService.addAtomToGraph(graph.id, atom2);
            const updatedGraph = await kmService.getKnowledgeGraph(graph.id);
            const atomIds = updatedGraph.atoms.map(a => a.id);
            // Add contradictory relationships
            await kmService.addRelationship(graph.id, {
                id: '',
                type: 'implies',
                source: atomIds[0],
                target: atomIds[1],
                strength: 0.9,
                confidence: 0.8
            });
            await kmService.addRelationship(graph.id, {
                id: '',
                type: 'contradicts',
                source: atomIds[0],
                target: atomIds[1],
                strength: 0.9,
                confidence: 0.8
            });
            const contradictions = await kmService.detectContradictions(graph.id);
            (0, chai_1.expect)(contradictions.issues.length).to.be.greaterThan(0);
            (0, chai_1.expect)(contradictions.issues[0].type).to.equal('contradiction');
        });
    });
    describe('Knowledge Persistence and Transfer', () => {
        it('should export and import knowledge graphs', async () => {
            const graph = await kmService.createKnowledgeGraph('Export Test', 'test');
            await kmService.addAtomToGraph(graph.id, { type: 'ConceptNode', name: 'test-concept' });
            const exportOptions = {
                includeMetadata: true,
                includeRelationships: true,
                format: 'json'
            };
            const exportedData = await kmService.exportKnowledgeGraph(graph.id, exportOptions);
            (0, chai_1.expect)(exportedData).to.be.a('string');
            const parsedData = JSON.parse(exportedData);
            (0, chai_1.expect)(parsedData).to.have.property('graph');
            (0, chai_1.expect)(parsedData.graph).to.have.property('atoms');
            (0, chai_1.expect)(parsedData.graph.atoms).to.have.length(1);
            const newGraphId = await kmService.importKnowledgeGraph(exportedData, exportOptions);
            (0, chai_1.expect)(newGraphId).to.be.a('string');
            const importedGraph = await kmService.getKnowledgeGraph(newGraphId);
            (0, chai_1.expect)(importedGraph === null || importedGraph === void 0 ? void 0 : importedGraph.atoms).to.have.length(1);
            (0, chai_1.expect)(importedGraph === null || importedGraph === void 0 ? void 0 : importedGraph.atoms[0].name).to.equal('test-concept');
        });
    });
    describe('Knowledge Metrics and Analytics', () => {
        it('should provide knowledge metrics', async () => {
            // Create some test data
            await kmService.createKnowledgeGraph('Metrics Test 1', 'domain1');
            await kmService.createKnowledgeGraph('Metrics Test 2', 'domain2');
            const metrics = await kmService.getKnowledgeMetrics();
            (0, chai_1.expect)(metrics).to.have.property('totalGraphs');
            (0, chai_1.expect)(metrics).to.have.property('totalAtoms');
            (0, chai_1.expect)(metrics).to.have.property('totalRelationships');
            (0, chai_1.expect)(metrics).to.have.property('averageQuality');
            (0, chai_1.expect)(metrics).to.have.property('memoryUsage');
            (0, chai_1.expect)(metrics).to.have.property('queryPerformance');
            (0, chai_1.expect)(metrics).to.have.property('growthRate');
            (0, chai_1.expect)(metrics.totalGraphs).to.equal(2);
            (0, chai_1.expect)(metrics.totalAtoms).to.be.a('number');
            (0, chai_1.expect)(metrics.averageQuality).to.have.property('completeness');
        });
        it('should provide usage statistics for graphs', async () => {
            const graph = await kmService.createKnowledgeGraph('Usage Test', 'test');
            const stats = await kmService.getGraphUsageStats(graph.id);
            (0, chai_1.expect)(stats).to.have.property('accessCount');
            (0, chai_1.expect)(stats).to.have.property('lastAccessed');
            (0, chai_1.expect)(stats).to.have.property('modificationCount');
            (0, chai_1.expect)(stats).to.have.property('atomCount');
            (0, chai_1.expect)(stats).to.have.property('relationshipCount');
        });
        it('should recommend improvements', async () => {
            const graph = await kmService.createKnowledgeGraph('Improvement Test', 'test');
            const recommendations = await kmService.recommendImprovements(graph.id);
            (0, chai_1.expect)(recommendations).to.be.an('array');
            (0, chai_1.expect)(recommendations.length).to.be.greaterThan(0);
            (0, chai_1.expect)(recommendations[0]).to.be.a('string');
        });
    });
    describe('Search and Query', () => {
        beforeEach(async () => {
            const graph = await kmService.createKnowledgeGraph('Search Test', 'programming');
            const atoms = [
                { type: 'ConceptNode', name: 'JavaScript' },
                { type: 'ConceptNode', name: 'TypeScript' },
                { type: 'ConceptNode', name: 'Python' },
                { type: 'FunctionNode', name: 'console.log' }
            ];
            for (const atom of atoms) {
                await kmService.addAtomToGraph(graph.id, atom);
            }
        });
        it('should search atoms across knowledge graphs', async () => {
            const results = await kmService.searchAtoms('Script');
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results.length).to.be.greaterThan(0);
            const names = results.map(a => a.name);
            (0, chai_1.expect)(names).to.include('JavaScript');
            (0, chai_1.expect)(names).to.include('TypeScript');
        });
        it('should search with domain filters', async () => {
            const results = await kmService.searchAtoms('Script', {
                domains: ['programming'],
                maxResults: 10
            });
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results.length).to.be.greaterThan(0);
        });
        it('should execute knowledge queries', async () => {
            const query = {
                type: 'find-concepts',
                criteria: { domain: 'programming' }
            };
            const result = await kmService.executeKnowledgeQuery(query);
            (0, chai_1.expect)(result).to.have.property('query');
            (0, chai_1.expect)(result).to.have.property('results');
            (0, chai_1.expect)(result).to.have.property('executionTime');
        });
    });
});
//# sourceMappingURL=knowledge-management-service.spec.js.map