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
exports.ReasoningNodeWorkerImpl = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const logger_1 = require("@theia/core/lib/common/logger");
const reasoning_engines_1 = require("./reasoning-engines");
/**
 * Implementation of a reasoning node worker that can execute reasoning tasks
 */
let ReasoningNodeWorkerImpl = class ReasoningNodeWorkerImpl {
    constructor() {
        this.status = 'online';
        this.currentWorkload = 0;
        this.activeTasks = 0;
        this.maxConcurrentTasks = 5;
        this.nodeId = this.generateNodeId();
        this.capabilities = [
            'deductive',
            'inductive',
            'abductive',
            'pattern-matching',
            'code-analysis'
        ];
        this.performance = {
            averageResponseTime: 100,
            tasksCompleted: 0,
            tasksErrored: 0,
            uptime: Date.now(),
            reliability: 1.0
        };
        this.logger.info(`Reasoning node worker ${this.nodeId} initialized with capabilities: ${this.capabilities.join(', ')}`);
    }
    /**
     * Execute a reasoning task
     */
    async executeTask(query, constraints) {
        const startTime = Date.now();
        try {
            // Check capacity
            if (this.activeTasks >= this.maxConcurrentTasks) {
                throw new Error('Node at maximum capacity');
            }
            this.activeTasks++;
            this.updateWorkload();
            // Route to appropriate reasoning engine
            let result;
            switch (query.type) {
                case 'deductive':
                case 'inductive':
                case 'abductive':
                    result = await this.plnEngine.reason(query);
                    break;
                case 'code-analysis':
                    result = await this.codeAnalysisEngine.reason(query);
                    break;
                default:
                    // Use pattern matching for unknown types
                    result = await this.patternEngine.recognizePatterns({
                        data: query.atoms || [],
                        context: query.context,
                        scope: 'comprehensive'
                    }).then(patterns => ({
                        conclusion: patterns.map(p => p.pattern),
                        confidence: patterns.reduce((sum, p) => sum + p.confidence, 0) / patterns.length || 0,
                        explanation: `Pattern recognition found ${patterns.length} patterns`,
                        metadata: {
                            patterns: patterns.length,
                            reasoningType: 'pattern-matching'
                        }
                    }));
            }
            // Update performance metrics
            const executionTime = Date.now() - startTime;
            this.updatePerformanceMetrics(executionTime, true);
            // Add node-specific metadata
            result.metadata = {
                ...result.metadata,
                nodeId: this.nodeId,
                executionTime,
                nodeCapabilities: this.capabilities
            };
            this.logger.debug(`Task completed in ${executionTime}ms on node ${this.nodeId}`);
            return result;
        }
        catch (error) {
            const executionTime = Date.now() - startTime;
            this.updatePerformanceMetrics(executionTime, false);
            this.logger.error(`Task failed on node ${this.nodeId}: ${error}`);
            throw error;
        }
        finally {
            this.activeTasks--;
            this.updateWorkload();
        }
    }
    /**
     * Get node capabilities
     */
    getCapabilities() {
        return [...this.capabilities];
    }
    /**
     * Get current node status and performance
     */
    async getStatus() {
        return {
            status: this.status,
            workload: this.currentWorkload,
            performance: {
                ...this.performance,
                uptime: Date.now() - this.performance.uptime
            }
        };
    }
    /**
     * Shutdown the node gracefully
     */
    async shutdown() {
        this.status = 'maintenance';
        // Wait for active tasks to complete
        while (this.activeTasks > 0) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        this.status = 'offline';
        this.logger.info(`Reasoning node worker ${this.nodeId} shutdown gracefully`);
    }
    /**
     * Get node ID
     */
    getNodeId() {
        return this.nodeId;
    }
    /**
     * Update node capabilities (for dynamic reconfiguration)
     */
    updateCapabilities(capabilities) {
        this.capabilities = [...capabilities];
        this.logger.info(`Node ${this.nodeId} capabilities updated to: ${capabilities.join(', ')}`);
    }
    /**
     * Set maximum concurrent tasks
     */
    setMaxConcurrentTasks(max) {
        this.maxConcurrentTasks = Math.max(1, max);
        this.updateWorkload();
        this.logger.info(`Node ${this.nodeId} max concurrent tasks set to ${max}`);
    }
    // Private helper methods
    updateWorkload() {
        this.currentWorkload = this.activeTasks / this.maxConcurrentTasks;
        // Update status based on workload
        if (this.currentWorkload >= 1.0) {
            this.status = 'busy';
        }
        else if (this.currentWorkload > 0) {
            this.status = 'online';
        }
        else {
            this.status = 'online';
        }
    }
    updatePerformanceMetrics(executionTime, success) {
        // Update average response time with exponential moving average
        this.performance.averageResponseTime =
            0.9 * this.performance.averageResponseTime + 0.1 * executionTime;
        if (success) {
            this.performance.tasksCompleted++;
        }
        else {
            this.performance.tasksErrored++;
        }
        // Update reliability
        const totalTasks = this.performance.tasksCompleted + this.performance.tasksErrored;
        this.performance.reliability = totalTasks > 0 ?
            this.performance.tasksCompleted / totalTasks : 1.0;
    }
    generateNodeId() {
        return `worker_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
};
exports.ReasoningNodeWorkerImpl = ReasoningNodeWorkerImpl;
tslib_1.__decorate([
    (0, inversify_1.inject)(logger_1.ILogger),
    (0, inversify_1.named)('reasoning-node'),
    tslib_1.__metadata("design:type", typeof (_a = typeof logger_1.ILogger !== "undefined" && logger_1.ILogger) === "function" ? _a : Object)
], ReasoningNodeWorkerImpl.prototype, "logger", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(reasoning_engines_1.PLNReasoningEngine),
    tslib_1.__metadata("design:type", reasoning_engines_1.PLNReasoningEngine)
], ReasoningNodeWorkerImpl.prototype, "plnEngine", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(reasoning_engines_1.PatternMatchingEngine),
    tslib_1.__metadata("design:type", reasoning_engines_1.PatternMatchingEngine)
], ReasoningNodeWorkerImpl.prototype, "patternEngine", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(reasoning_engines_1.CodeAnalysisReasoningEngine),
    tslib_1.__metadata("design:type", reasoning_engines_1.CodeAnalysisReasoningEngine)
], ReasoningNodeWorkerImpl.prototype, "codeAnalysisEngine", void 0);
exports.ReasoningNodeWorkerImpl = ReasoningNodeWorkerImpl = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], ReasoningNodeWorkerImpl);
//# sourceMappingURL=reasoning-node-worker.js.map