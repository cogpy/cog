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
exports.FrontendKnowledgeManagementService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const proxy_factory_1 = require("@theia/core/lib/common/messaging/proxy-factory");
const knowledge_management_types_1 = require("../common/knowledge-management-types");
/**
 * Frontend proxy for Knowledge Management Service
 */
let FrontendKnowledgeManagementService = class FrontendKnowledgeManagementService {
    constructor(proxyFactory) {
        this.proxy = proxyFactory.createProxy(knowledge_management_types_1.KNOWLEDGE_MANAGEMENT_SERVICE_PATH);
    }
    // Knowledge Graph Management
    async createKnowledgeGraph(name, domain, description) {
        return this.proxy.createKnowledgeGraph(name, domain, description);
    }
    async getKnowledgeGraph(graphId) {
        return this.proxy.getKnowledgeGraph(graphId);
    }
    async getKnowledgeGraphs(domain) {
        return this.proxy.getKnowledgeGraphs(domain);
    }
    async updateKnowledgeGraph(graphId, updates) {
        return this.proxy.updateKnowledgeGraph(graphId, updates);
    }
    async deleteKnowledgeGraph(graphId) {
        return this.proxy.deleteKnowledgeGraph(graphId);
    }
    async addAtomToGraph(graphId, atom) {
        return this.proxy.addAtomToGraph(graphId, atom);
    }
    async removeAtomFromGraph(graphId, atomId) {
        return this.proxy.removeAtomFromGraph(graphId, atomId);
    }
    async addRelationship(graphId, relationship) {
        return this.proxy.addRelationship(graphId, relationship);
    }
    async removeRelationship(graphId, relationshipId) {
        return this.proxy.removeRelationship(graphId, relationshipId);
    }
    // Knowledge Discovery
    async discoverKnowledge(query) {
        return this.proxy.discoverKnowledge(query);
    }
    async findSimilarConcepts(atomId, maxResults) {
        return this.proxy.findSimilarConcepts(atomId, maxResults);
    }
    async getConceptPath(sourceAtomId, targetAtomId) {
        return this.proxy.getConceptPath(sourceAtomId, targetAtomId);
    }
    async getRelatedConcepts(atomId, maxDistance) {
        return this.proxy.getRelatedConcepts(atomId, maxDistance);
    }
    // Knowledge Categorization
    async createCategory(category) {
        return this.proxy.createCategory(category);
    }
    async getCategories() {
        return this.proxy.getCategories();
    }
    async categorizeAtoms(graphId) {
        return this.proxy.categorizeAtoms(graphId);
    }
    async getAtomsByCategory(categoryId) {
        return this.proxy.getAtomsByCategory(categoryId);
    }
    // Knowledge Validation
    async validateKnowledgeGraph(graphId) {
        return this.proxy.validateKnowledgeGraph(graphId);
    }
    async validateAtom(atomId) {
        return this.proxy.validateAtom(atomId);
    }
    async detectContradictions(graphId) {
        return this.proxy.detectContradictions(graphId);
    }
    // Knowledge Persistence
    async configurePersistence(config) {
        return this.proxy.configurePersistence(config);
    }
    async saveKnowledgeGraph(graphId) {
        return this.proxy.saveKnowledgeGraph(graphId);
    }
    async loadKnowledgeGraph(graphId) {
        return this.proxy.loadKnowledgeGraph(graphId);
    }
    async exportKnowledgeGraph(graphId, options) {
        return this.proxy.exportKnowledgeGraph(graphId, options);
    }
    async importKnowledgeGraph(data, options) {
        return this.proxy.importKnowledgeGraph(data, options);
    }
    // Knowledge Metrics and Analytics
    async getKnowledgeMetrics() {
        return this.proxy.getKnowledgeMetrics();
    }
    async optimizeKnowledgeGraphs() {
        return this.proxy.optimizeKnowledgeGraphs();
    }
    async getGraphUsageStats(graphId) {
        return this.proxy.getGraphUsageStats(graphId);
    }
    async recommendImprovements(graphId) {
        return this.proxy.recommendImprovements(graphId);
    }
    // Search and Query
    async searchAtoms(query, options) {
        return this.proxy.searchAtoms(query, options);
    }
    async executeKnowledgeQuery(query) {
        return this.proxy.executeKnowledgeQuery(query);
    }
};
exports.FrontendKnowledgeManagementService = FrontendKnowledgeManagementService;
exports.FrontendKnowledgeManagementService = FrontendKnowledgeManagementService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(proxy_factory_1.ProxyFactory)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof proxy_factory_1.ProxyFactory !== "undefined" && proxy_factory_1.ProxyFactory) === "function" ? _a : Object])
], FrontendKnowledgeManagementService);
//# sourceMappingURL=frontend-knowledge-management-service.js.map