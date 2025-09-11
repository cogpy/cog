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
exports.FrontendOpenCogService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const messaging_1 = require("@theia/core/lib/browser/messaging");
const common_1 = require("../common");
/**
 * Frontend OpenCog service that communicates with the backend via RPC
 */
let FrontendOpenCogService = class FrontendOpenCogService {
    constructor(connectionProvider) {
        this.connectionProvider = connectionProvider;
        this.openCogService = this.connectionProvider.createProxy(common_1.OPENCOG_SERVICE_PATH);
    }
    async addAtom(atom) {
        return this.openCogService.addAtom(atom);
    }
    async queryAtoms(pattern) {
        return this.openCogService.queryAtoms(pattern);
    }
    async removeAtom(atomId) {
        return this.openCogService.removeAtom(atomId);
    }
    async updateAtom(atomId, updates) {
        return this.openCogService.updateAtom(atomId, updates);
    }
    async reason(query) {
        return this.openCogService.reason(query);
    }
    async learn(data) {
        return this.openCogService.learn(data);
    }
    async recognizePatterns(input) {
        return this.openCogService.recognizePatterns(input);
    }
    async getAtomSpaceSize() {
        return this.openCogService.getAtomSpaceSize();
    }
    async clearAtomSpace() {
        return this.openCogService.clearAtomSpace();
    }
    async exportAtomSpace() {
        return this.openCogService.exportAtomSpace();
    }
    async importAtomSpace(data) {
        return this.openCogService.importAtomSpace(data);
    }
    // Advanced learning and adaptation methods
    async learnFromFeedback(feedback, context) {
        return this.openCogService.learnFromFeedback(feedback, context);
    }
    async adaptToUser(userId, domain, data) {
        return this.openCogService.adaptToUser(userId, domain, data);
    }
    async getAdaptationStrategy(userId, domain) {
        return this.openCogService.getAdaptationStrategy(userId, domain);
    }
    // Behavioral learning
    async learnUserBehavior(userId, action, context) {
        return this.openCogService.learnUserBehavior(userId, action, context);
    }
    async getUserBehaviorPatterns(userId) {
        return this.openCogService.getUserBehaviorPatterns(userId);
    }
    async predictUserAction(userId, context) {
        return this.openCogService.predictUserAction(userId, context);
    }
    // Learning model management
    async createLearningModel(type, parameters) {
        return this.openCogService.createLearningModel(type, parameters);
    }
    async updateLearningModel(modelId, trainingData) {
        return this.openCogService.updateLearningModel(modelId, trainingData);
    }
    async getLearningModel(modelId) {
        return this.openCogService.getLearningModel(modelId);
    }
    async listLearningModels() {
        return this.openCogService.listLearningModels();
    }
    // Personalization
    async personalize(userId, preferences) {
        return this.openCogService.personalize(userId, preferences);
    }
    async getPersonalization(userId) {
        return this.openCogService.getPersonalization(userId);
    }
    // Learning analytics
    async getLearningStats() {
        return this.openCogService.getLearningStats();
    }
    // ===== PHASE 5: MULTI-MODAL COGNITIVE PROCESSING METHODS =====
    /**
     * Process single multi-modal data
     */
    async processMultiModalData(data) {
        return this.openCogService.processMultiModalData(data);
    }
    /**
     * Process batch of multi-modal data
     */
    async processMultiModalBatch(data) {
        return this.openCogService.processMultiModalBatch(data);
    }
    /**
     * Recognize patterns in multi-modal data
     */
    async recognizeMultiModalPatterns(input) {
        return this.openCogService.recognizeMultiModalPatterns(input);
    }
    /**
     * Learn from multi-modal data
     */
    async learnFromMultiModalData(data) {
        return this.openCogService.learnFromMultiModalData(data);
    }
    /**
     * Get multi-modal learning statistics
     */
    async getMultiModalLearningStats() {
        return this.openCogService.getMultiModalLearningStats();
    }
    /**
     * Process tensor data with 4 degrees of freedom
     */
    async processTensorData(tensor) {
        return this.openCogService.processTensorData(tensor);
    }
    /**
     * Perform specific tensor operation
     */
    async performTensorOperation(tensor, operation, parameters) {
        return this.openCogService.performTensorOperation(tensor, operation, parameters);
    }
    /**
     * Fuse multiple tensor data
     */
    async fuseTensorData(tensors, strategy = 'concatenation') {
        return this.openCogService.fuseTensorData(tensors, strategy);
    }
    /**
     * Cross-modal reasoning
     */
    async reasonAcrossModalities(query, modalData) {
        return this.openCogService.reasonAcrossModalities(query, modalData);
    }
    /**
     * Analyze multi-modal context
     */
    async analyzeMultiModalContext(data) {
        return this.openCogService.analyzeMultiModalContext(data);
    }
    /**
     * Apply attention mechanisms for multi-modal data
     */
    async applyAttentionMechanism(data, attentionType) {
        return this.openCogService.applyAttentionMechanism(data, attentionType);
    }
    // Knowledge management service access
    getKnowledgeManagementService() {
        return this.openCogService.getKnowledgeManagementService();
    }
};
exports.FrontendOpenCogService = FrontendOpenCogService;
exports.FrontendOpenCogService = FrontendOpenCogService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _a : Object])
], FrontendOpenCogService);
//# sourceMappingURL=frontend-opencog-service.js.map