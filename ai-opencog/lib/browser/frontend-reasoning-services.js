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
exports.FrontendAbductiveReasoningService = exports.FrontendInductiveReasoningService = exports.FrontendDeductiveReasoningService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const messaging_1 = require("@theia/core/lib/browser/messaging");
const reasoning_services_1 = require("../common/reasoning-services");
/**
 * Frontend proxy for DeductiveReasoningService
 */
let FrontendDeductiveReasoningService = class FrontendDeductiveReasoningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(reasoning_services_1.DEDUCTIVE_REASONING_SERVICE_PATH);
    }
    async verifyCodeLogic(code) {
        return this.service.verifyCodeLogic(code);
    }
    async deduceConclusions(premises) {
        return this.service.deduceConclusions(premises);
    }
    async checkConsistency(statements) {
        return this.service.checkConsistency(statements);
    }
};
exports.FrontendDeductiveReasoningService = FrontendDeductiveReasoningService;
exports.FrontendDeductiveReasoningService = FrontendDeductiveReasoningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _a : Object])
], FrontendDeductiveReasoningService);
/**
 * Frontend proxy for InductiveReasoningService
 */
let FrontendInductiveReasoningService = class FrontendInductiveReasoningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(reasoning_services_1.INDUCTIVE_REASONING_SERVICE_PATH);
    }
    async generalizeFromExamples(input) {
        return this.service.generalizeFromExamples(input);
    }
    async generateCodeFromPatterns(patterns, context) {
        return this.service.generateCodeFromPatterns(patterns, context);
    }
    async identifyBestPractices(examples) {
        return this.service.identifyBestPractices(examples);
    }
};
exports.FrontendInductiveReasoningService = FrontendInductiveReasoningService;
exports.FrontendInductiveReasoningService = FrontendInductiveReasoningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_b = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _b : Object])
], FrontendInductiveReasoningService);
/**
 * Frontend proxy for AbductiveReasoningService
 */
let FrontendAbductiveReasoningService = class FrontendAbductiveReasoningService {
    constructor(connectionProvider) {
        this.service = connectionProvider.createProxy(reasoning_services_1.ABDUCTIVE_REASONING_SERVICE_PATH);
    }
    async generateBugHypotheses(symptoms) {
        return this.service.generateBugHypotheses(symptoms);
    }
    async suggestCreativeSolutions(problem, constraints) {
        return this.service.suggestCreativeSolutions(problem, constraints);
    }
    async proposeArchitectureOptimizations(architecture) {
        return this.service.proposeArchitectureOptimizations(architecture);
    }
};
exports.FrontendAbductiveReasoningService = FrontendAbductiveReasoningService;
exports.FrontendAbductiveReasoningService = FrontendAbductiveReasoningService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_c = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _c : Object])
], FrontendAbductiveReasoningService);
//# sourceMappingURL=frontend-reasoning-services.js.map