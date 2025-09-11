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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrontendReinforcementLearningService = exports.FrontendUnsupervisedLearningService = exports.FrontendSupervisedLearningService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const messaging_1 = require("@theia/core/lib/browser/messaging");
const learning_services_1 = require("../common/learning-services");
/**
 * Frontend proxy for SupervisedLearningService
 */
let FrontendSupervisedLearningService = class FrontendSupervisedLearningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(learning_services_1.SUPERVISED_LEARNING_SERVICE_PATH);
    }
    async learnFromFeedback(action, feedback) {
        return this.service.learnFromFeedback(action, feedback);
    }
    async trainWithExamples(examples) {
        return this.service.trainWithExamples(examples);
    }
    async predictOutcome(input, context) {
        return this.service.predictOutcome(input, context);
    }
};
exports.FrontendSupervisedLearningService = FrontendSupervisedLearningService;
exports.FrontendSupervisedLearningService = FrontendSupervisedLearningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _a : Object])
], FrontendSupervisedLearningService);
/**
 * Frontend proxy for UnsupervisedLearningService
 */
let FrontendUnsupervisedLearningService = class FrontendUnsupervisedLearningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(learning_services_1.UNSUPERVISED_LEARNING_SERVICE_PATH);
    }
    async discoverCodePatterns(codeData) {
        return this.service.discoverCodePatterns(codeData);
    }
    async learnWorkflowOptimizations(workflowData) {
        return this.service.learnWorkflowOptimizations(workflowData);
    }
    async learnQualityMetrics(qualityData) {
        return this.service.learnQualityMetrics(qualityData);
    }
};
exports.FrontendUnsupervisedLearningService = FrontendUnsupervisedLearningService;
exports.FrontendUnsupervisedLearningService = FrontendUnsupervisedLearningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_b = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _b : Object])
], FrontendUnsupervisedLearningService);
/**
 * Frontend proxy for ReinforcementLearningService
 */
let FrontendReinforcementLearningService = class FrontendReinforcementLearningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(learning_services_1.REINFORCEMENT_LEARNING_SERVICE_PATH);
    }
    async learnFromOutcome(input) {
        return this.service.learnFromOutcome(input);
    }
    async recognizeSuccessPatterns(data) {
        return this.service.recognizeSuccessPatterns(data);
    }
    async optimizeAdaptiveAssistance(userId, context) {
        return this.service.optimizeAdaptiveAssistance(userId, context);
    }
};
exports.FrontendReinforcementLearningService = FrontendReinforcementLearningService;
exports.FrontendReinforcementLearningService = FrontendReinforcementLearningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_c = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _c : Object])
], FrontendReinforcementLearningService);
//# sourceMappingURL=frontend-learning-services.js.map