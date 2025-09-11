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
exports.EnvironmentSensor = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const disposable_1 = require("@theia/core/lib/common/disposable");
const task_service_1 = require("@theia/task/lib/browser/task-service");
const problem_manager_1 = require("@theia/markers/lib/browser/problem/problem-manager");
const marker_manager_1 = require("@theia/markers/lib/browser/marker-manager");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Monitors development environment including build processes, performance metrics, and resource utilization
 */
let EnvironmentSensor = class EnvironmentSensor {
    constructor(taskService, problemManager, markerManager, opencog) {
        this.taskService = taskService;
        this.problemManager = problemManager;
        this.markerManager = markerManager;
        this.opencog = opencog;
        this.disposables = new disposable_1.DisposableCollection();
        this.active = false;
        this.metricsHistory = [];
        this.maxHistorySize = 500;
    }
    async start() {
        if (this.active) {
            return;
        }
        this.active = true;
        this.setupBuildMonitoring();
        this.setupProblemMonitoring();
        this.startPeriodicMetricsCollection();
    }
    async stop() {
        this.active = false;
        this.disposables.dispose();
        if (this.metricsInterval) {
            clearInterval(this.metricsInterval);
        }
    }
    isActive() {
        return this.active;
    }
    dispose() {
        this.stop();
    }
    setupBuildMonitoring() {
        // Monitor build task execution
        this.disposables.push(this.taskService.onDidStartTask(task => {
            const startTime = Date.now();
            task.startTime = startTime;
            this.recordBuildMetrics({
                buildTime: 0, // Will be updated on completion
                timestamp: startTime,
                taskLabel: task.config.label,
                taskType: task.config.type,
                status: 'started'
            });
        }));
        this.disposables.push(this.taskService.onDidEndTask(result => {
            const endTime = Date.now();
            const startTime = result.task.startTime || endTime;
            const buildTime = endTime - startTime;
            this.recordBuildMetrics({
                buildTime,
                timestamp: endTime,
                taskLabel: result.task.config.label,
                taskType: result.task.config.type,
                status: result.exitCode === 0 ? 'success' : 'failed',
                exitCode: result.exitCode
            });
        }));
    }
    setupProblemMonitoring() {
        // Monitor problem markers (errors, warnings)
        this.disposables.push(this.markerManager.onDidChangeMarkers(() => {
            const markers = this.markerManager.findMarkers();
            const errorCount = markers.filter(m => m.data.severity === 1).length; // Error
            const warningCount = markers.filter(m => m.data.severity === 2).length; // Warning
            this.recordProblemMetrics({
                errorCount,
                warningCount,
                timestamp: Date.now()
            });
        }));
    }
    startPeriodicMetricsCollection() {
        // Collect metrics every 30 seconds
        this.metricsInterval = setInterval(() => {
            this.collectSystemMetrics();
        }, 30000);
        // Collect initial metrics
        this.collectSystemMetrics();
    }
    async collectSystemMetrics() {
        try {
            const metrics = {
                memoryUsage: this.getMemoryUsage(),
                performance: await this.getPerformanceMetrics(),
                timestamp: Date.now()
            };
            // Add current problem counts
            const markers = this.markerManager.findMarkers();
            metrics.errorCount = markers.filter(m => m.data.severity === 1).length;
            metrics.warningCount = markers.filter(m => m.data.severity === 2).length;
            this.recordMetrics(metrics);
        }
        catch (error) {
            console.error('Error collecting system metrics:', error);
        }
    }
    getMemoryUsage() {
        // Browser-specific memory usage estimation
        if ('memory' in performance && 'usedJSHeapSize' in performance.memory) {
            return performance.memory.usedJSHeapSize / (1024 * 1024); // MB
        }
        return 0;
    }
    async getPerformanceMetrics() {
        const perfEntries = performance.getEntriesByType('navigation');
        const navTiming = perfEntries[0];
        return {
            responseTime: navTiming ? navTiming.responseEnd - navTiming.responseStart : 0,
            throughput: navTiming ? navTiming.loadEventEnd - navTiming.fetchStart : 0,
            errorRate: 0, // Would need more sophisticated tracking
            resourceUtilization: {
                memory: this.getMemoryUsage()
            }
        };
    }
    recordBuildMetrics(buildData) {
        const metrics = {
            buildTime: buildData.buildTime,
            timestamp: buildData.timestamp,
            metadata: {
                taskLabel: buildData.taskLabel,
                taskType: buildData.taskType,
                status: buildData.status,
                exitCode: buildData.exitCode
            }
        };
        this.recordMetrics(metrics);
    }
    recordProblemMetrics(problemData) {
        const metrics = {
            errorCount: problemData.errorCount,
            warningCount: problemData.warningCount,
            timestamp: problemData.timestamp
        };
        this.recordMetrics(metrics);
    }
    recordMetrics(metrics) {
        this.metricsHistory.push(metrics);
        // Maintain history size limit
        if (this.metricsHistory.length > this.maxHistorySize) {
            this.metricsHistory = this.metricsHistory.slice(-this.maxHistorySize);
        }
        // Extract and add atoms to OpenCog
        this.extractEnvironmentAtoms(metrics).then(atoms => {
            this.addAtomsToOpenCog(atoms);
        }).catch(console.error);
    }
    async extractEnvironmentAtoms(metrics) {
        const atoms = [];
        // Create environment metrics atom
        const metricsAtom = {
            type: 'EnvironmentMetricsAtom',
            name: `env-metrics-${metrics.timestamp || Date.now()}`,
            metadata: {
                buildTime: metrics.buildTime,
                memoryUsage: metrics.memoryUsage,
                cpuUsage: metrics.cpuUsage,
                diskUsage: metrics.diskUsage,
                errorCount: metrics.errorCount,
                warningCount: metrics.warningCount,
                testResults: metrics.testResults,
                performance: metrics.performance,
                timestamp: metrics.timestamp || Date.now(),
                ...metrics.metadata
            },
            truthValue: {
                strength: 0.9,
                confidence: 0.8
            }
        };
        atoms.push(metricsAtom);
        // Create specific metric atoms for important values
        if (metrics.buildTime !== undefined) {
            const buildTimeAtom = {
                type: 'BuildTimeAtom',
                name: `build-time-${metrics.timestamp}`,
                metadata: {
                    duration: metrics.buildTime,
                    timestamp: metrics.timestamp
                },
                truthValue: {
                    strength: this.calculateBuildPerformanceStrength(metrics.buildTime),
                    confidence: 0.8
                }
            };
            atoms.push(buildTimeAtom);
            // Create relationship
            const hasBuildTimeAtom = {
                type: 'EvaluationLink',
                outgoing: [
                    { type: 'PredicateNode', name: 'has-build-time' },
                    { type: 'ListLink', outgoing: [metricsAtom, buildTimeAtom] }
                ],
                truthValue: { strength: 1.0, confidence: 0.9 }
            };
            atoms.push(hasBuildTimeAtom);
        }
        // Create error/warning atoms
        if (metrics.errorCount !== undefined && metrics.errorCount > 0) {
            const errorAtom = {
                type: 'ErrorCountAtom',
                name: `errors-${metrics.timestamp}`,
                metadata: {
                    count: metrics.errorCount,
                    timestamp: metrics.timestamp
                },
                truthValue: {
                    strength: Math.min(metrics.errorCount / 10, 1.0),
                    confidence: 0.9
                }
            };
            atoms.push(errorAtom);
        }
        if (metrics.warningCount !== undefined && metrics.warningCount > 0) {
            const warningAtom = {
                type: 'WarningCountAtom',
                name: `warnings-${metrics.timestamp}`,
                metadata: {
                    count: metrics.warningCount,
                    timestamp: metrics.timestamp
                },
                truthValue: {
                    strength: Math.min(metrics.warningCount / 20, 1.0),
                    confidence: 0.9
                }
            };
            atoms.push(warningAtom);
        }
        // Create performance assessment atoms
        if (metrics.performance) {
            const perfAtom = {
                type: 'PerformanceAtom',
                name: `perf-${metrics.timestamp}`,
                metadata: {
                    responseTime: metrics.performance.responseTime,
                    throughput: metrics.performance.throughput,
                    errorRate: metrics.performance.errorRate,
                    resourceUtilization: metrics.performance.resourceUtilization,
                    timestamp: metrics.timestamp
                },
                truthValue: {
                    strength: this.calculatePerformanceStrength(metrics.performance),
                    confidence: 0.8
                }
            };
            atoms.push(perfAtom);
        }
        return atoms;
    }
    calculateBuildPerformanceStrength(buildTime) {
        // Good build times get higher strength
        // Assuming builds under 10s are excellent, under 60s are good
        if (buildTime < 10000)
            return 0.9;
        if (buildTime < 60000)
            return 0.7;
        if (buildTime < 300000)
            return 0.5;
        return 0.3;
    }
    calculatePerformanceStrength(performance) {
        // Calculate overall performance strength based on metrics
        let strength = 0.5; // baseline
        // Response time factor (lower is better)
        if (performance.responseTime < 100)
            strength += 0.2;
        else if (performance.responseTime < 500)
            strength += 0.1;
        else if (performance.responseTime > 2000)
            strength -= 0.2;
        // Error rate factor (lower is better)
        if (performance.errorRate === 0)
            strength += 0.2;
        else if (performance.errorRate < 0.1)
            strength += 0.1;
        else if (performance.errorRate > 0.5)
            strength -= 0.3;
        return Math.max(0.1, Math.min(0.9, strength));
    }
    async addAtomsToOpenCog(atoms) {
        try {
            for (const atom of atoms) {
                await this.opencog.addAtom(atom);
            }
        }
        catch (error) {
            console.error('Error adding environment atoms to OpenCog:', error);
        }
    }
    /**
     * Get recent metrics history
     */
    getMetricsHistory(limit) {
        return limit ? this.metricsHistory.slice(-limit) : [...this.metricsHistory];
    }
    /**
     * Get environment statistics
     */
    getEnvironmentStats() {
        var _a, _b;
        if (this.metricsHistory.length === 0) {
            return { noData: true };
        }
        const recentMetrics = this.metricsHistory.slice(-10);
        const buildTimes = recentMetrics.filter(m => m.buildTime !== undefined).map(m => m.buildTime);
        const memoryUsages = recentMetrics.filter(m => m.memoryUsage !== undefined).map(m => m.memoryUsage);
        return {
            totalMetricsCount: this.metricsHistory.length,
            averageBuildTime: buildTimes.length > 0
                ? buildTimes.reduce((sum, time) => sum + time, 0) / buildTimes.length
                : 0,
            averageMemoryUsage: memoryUsages.length > 0
                ? memoryUsages.reduce((sum, usage) => sum + usage, 0) / memoryUsages.length
                : 0,
            currentErrorCount: ((_a = this.metricsHistory[this.metricsHistory.length - 1]) === null || _a === void 0 ? void 0 : _a.errorCount) || 0,
            currentWarningCount: ((_b = this.metricsHistory[this.metricsHistory.length - 1]) === null || _b === void 0 ? void 0 : _b.warningCount) || 0,
            timespan: this.metricsHistory.length > 0
                ? (this.metricsHistory[this.metricsHistory.length - 1].timestamp || 0) - (this.metricsHistory[0].timestamp || 0)
                : 0
        };
    }
};
exports.EnvironmentSensor = EnvironmentSensor;
exports.EnvironmentSensor = EnvironmentSensor = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(task_service_1.TaskService)),
    tslib_1.__param(1, (0, inversify_1.inject)(problem_manager_1.ProblemManager)),
    tslib_1.__param(2, (0, inversify_1.inject)(marker_manager_1.MarkerManager)),
    tslib_1.__param(3, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof task_service_1.TaskService !== "undefined" && task_service_1.TaskService) === "function" ? _a : Object, typeof (_b = typeof problem_manager_1.ProblemManager !== "undefined" && problem_manager_1.ProblemManager) === "function" ? _b : Object, typeof (_c = typeof marker_manager_1.MarkerManager !== "undefined" && marker_manager_1.MarkerManager) === "function" ? _c : Object, Object])
], EnvironmentSensor);
//# sourceMappingURL=environment-sensor.js.map