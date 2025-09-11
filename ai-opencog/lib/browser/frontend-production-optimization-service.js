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
exports.FrontendProductionOptimizationService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const messaging_1 = require("@theia/core/lib/browser/messaging");
const event_1 = require("@theia/core/lib/common/event");
const common_1 = require("../common");
let FrontendProductionOptimizationService = class FrontendProductionOptimizationService {
    constructor(connectionProvider) {
        // Event emitters for frontend
        this.onPerformanceAlertEmitter = new event_1.Emitter();
        this.onHealthChangedEmitter = new event_1.Emitter();
        this.onOptimizationAppliedEmitter = new event_1.Emitter();
        this.onMetricsCollectedEmitter = new event_1.Emitter();
        this.onPerformanceAlert = this.onPerformanceAlertEmitter.event;
        this.onHealthChanged = this.onHealthChangedEmitter.event;
        this.onOptimizationApplied = this.onOptimizationAppliedEmitter.event;
        this.onMetricsCollected = this.onMetricsCollectedEmitter.event;
        this.service = connectionProvider.createProxy(common_1.PRODUCTION_OPTIMIZATION_SERVICE_PATH);
        // Subscribe to backend events and re-emit them for frontend components
        this.service.onPerformanceAlert(alert => this.onPerformanceAlertEmitter.fire(alert));
        this.service.onHealthChanged(health => this.onHealthChangedEmitter.fire(health));
        this.service.onOptimizationApplied(result => this.onOptimizationAppliedEmitter.fire(result));
        this.service.onMetricsCollected(metrics => this.onMetricsCollectedEmitter.fire(metrics));
    }
    async getMetrics() {
        return this.service.getMetrics();
    }
    async getHealth() {
        return this.service.getHealth();
    }
    async getStats() {
        return this.service.getStats();
    }
    async startMonitoring() {
        return this.service.startMonitoring();
    }
    async stopMonitoring() {
        return this.service.stopMonitoring();
    }
    async optimizePerformance(type) {
        return this.service.optimizePerformance(type);
    }
    async configureAlerts(alerts) {
        return this.service.configureAlerts(alerts);
    }
    async getCacheMetrics() {
        return this.service.getCacheMetrics();
    }
    async clearCache(pattern) {
        return this.service.clearCache(pattern);
    }
    async exportMetrics(format, timeRange) {
        return this.service.exportMetrics(format, timeRange);
    }
    async getConfig() {
        return this.service.getConfig();
    }
    async updateConfig(config) {
        return this.service.updateConfig(config);
    }
    async healthCheck() {
        return this.service.healthCheck();
    }
    async forceGarbageCollection() {
        return this.service.forceGarbageCollection();
    }
    async optimizeMemory() {
        return this.service.optimizeMemory();
    }
    async getResourceHistory(hours) {
        return this.service.getResourceHistory(hours);
    }
};
exports.FrontendProductionOptimizationService = FrontendProductionOptimizationService;
exports.FrontendProductionOptimizationService = FrontendProductionOptimizationService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(messaging_1.WebSocketConnectionProvider)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof messaging_1.WebSocketConnectionProvider !== "undefined" && messaging_1.WebSocketConnectionProvider) === "function" ? _a : Object])
], FrontendProductionOptimizationService);
//# sourceMappingURL=frontend-production-optimization-service.js.map