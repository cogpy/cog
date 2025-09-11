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
exports.FrontendAdvancedLearningService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const rpc_proxy_1 = require("@theia/core/lib/common/rpc-proxy");
const advanced_learning_service_1 = require("../common/advanced-learning-service");
/**
 * Frontend proxy for Advanced Learning Service
 */
let FrontendAdvancedLearningService = class FrontendAdvancedLearningService {
    constructor() {
        this.proxy = rpc_proxy_1.RpcProxy.createProxy(advanced_learning_service_1.ADVANCED_LEARNING_SERVICE_PATH);
    }
    async createAdvancedModel(type, config) {
        return this.proxy.createAdvancedModel(type, config);
    }
    async trainAdvancedModel(modelId, data) {
        return this.proxy.trainAdvancedModel(modelId, data);
    }
    async predict(modelId, input) {
        return this.proxy.predict(modelId, input);
    }
    async evaluateModel(modelId, testData) {
        return this.proxy.evaluateModel(modelId, testData);
    }
    async updateModel(modelId, data) {
        return this.proxy.updateModel(modelId, data);
    }
    async getModelInfo(modelId) {
        return this.proxy.getModelInfo(modelId);
    }
    async listModels(type) {
        return this.proxy.listModels(type);
    }
    async deleteModel(modelId) {
        return this.proxy.deleteModel(modelId);
    }
    async getStats() {
        return this.proxy.getStats();
    }
};
exports.FrontendAdvancedLearningService = FrontendAdvancedLearningService;
exports.FrontendAdvancedLearningService = FrontendAdvancedLearningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], FrontendAdvancedLearningService);
//# sourceMappingURL=frontend-advanced-learning-service.js.map