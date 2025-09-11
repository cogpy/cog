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
const logger_1 = require("@theia/core/lib/common/logger");
const production_optimization_service_impl_1 = require("../../node/production-optimization-service-impl");
const production_optimization_types_1 = require("../production-optimization-types");
describe('Production Optimization Service Tests', () => {
    let container;
    let productionService;
    let mockLogger;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Mock logger
        mockLogger = {
            log: () => { },
            trace: () => { },
            debug: () => { },
            info: () => { },
            warn: () => { },
            error: () => { },
            fatal: () => { },
            setLogLevel: () => { },
            getLogLevel: () => logger_1.LogLevel.INFO,
            isEnabled: () => true,
            isTrace: () => false,
            isDebug: () => false,
            isInfo: () => true,
            isWarn: () => true,
            isError: () => true,
            isFatal: () => true,
            child: () => mockLogger
        };
        container.bind(logger_1.ILogger).toConstantValue(mockLogger);
        container.bind(production_optimization_types_1.ProductionOptimizationService).to(production_optimization_service_impl_1.ProductionOptimizationServiceImpl).inSingletonScope();
        productionService = container.get(production_optimization_types_1.ProductionOptimizationService);
    });
    describe('Metrics Collection', () => {
        it('should collect system performance metrics', async () => {
            const metrics = await productionService.getMetrics();
            (0, chai_1.expect)(metrics).to.not.be.undefined;
            (0, chai_1.expect)(metrics.performance).to.not.be.undefined;
            (0, chai_1.expect)(metrics.resources).to.not.be.undefined;
            (0, chai_1.expect)(metrics.cognitive).to.not.be.undefined;
            (0, chai_1.expect)(metrics.timestamp).to.be.a('number');
            // Validate performance metrics
            (0, chai_1.expect)(metrics.performance.cpuUsage).to.be.a('number');
            (0, chai_1.expect)(metrics.performance.memoryUsage).to.be.a('number');
            (0, chai_1.expect)(metrics.performance.responseTime).to.be.a('number');
            (0, chai_1.expect)(metrics.performance.throughput).to.be.a('number');
            (0, chai_1.expect)(metrics.performance.errorRate).to.be.a('number');
            // Validate resource metrics
            (0, chai_1.expect)(metrics.resources.activeConnections).to.be.a('number');
            (0, chai_1.expect)(metrics.resources.queueDepth).to.be.a('number');
            (0, chai_1.expect)(metrics.resources.cacheHitRate).to.be.a('number');
        });
        it('should emit metrics collected event', (done) => {
            productionService.onMetricsCollected((metrics) => {
                (0, chai_1.expect)(metrics).to.not.be.undefined;
                (0, chai_1.expect)(metrics.timestamp).to.be.a('number');
                done();
            });
            productionService.getMetrics();
        });
    });
    describe('Health Monitoring', () => {
        it('should perform health checks', async () => {
            const health = await productionService.getHealth();
            (0, chai_1.expect)(health).to.not.be.undefined;
            (0, chai_1.expect)(health.status).to.be.oneOf(['healthy', 'degraded', 'unhealthy']);
            (0, chai_1.expect)(health.services).to.be.an('array');
            (0, chai_1.expect)(health.uptime).to.be.a('number');
            (0, chai_1.expect)(health.lastCheck).to.be.a('number');
            // Validate service health checks
            health.services.forEach(service => {
                (0, chai_1.expect)(service.service).to.be.a('string');
                (0, chai_1.expect)(service.status).to.be.oneOf(['healthy', 'degraded', 'unhealthy']);
                (0, chai_1.expect)(service.responseTime).to.be.a('number');
                (0, chai_1.expect)(service.timestamp).to.be.a('number');
            });
        });
        it('should emit health changed event', (done) => {
            productionService.onHealthChanged((health) => {
                (0, chai_1.expect)(health).to.not.be.undefined;
                (0, chai_1.expect)(health.status).to.be.a('string');
                done();
            });
            productionService.getHealth();
        });
    });
    describe('Performance Optimization', () => {
        it('should optimize memory performance', async () => {
            const result = await productionService.optimizePerformance('memory');
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('memory');
            (0, chai_1.expect)(result.optimization).to.be.a('string');
            (0, chai_1.expect)(result.improvement).to.be.a('number');
            (0, chai_1.expect)(result.resourceSavings).to.be.an('object');
            (0, chai_1.expect)(result.timestamp).to.be.a('number');
        });
        it('should optimize cache performance', async () => {
            const result = await productionService.optimizePerformance('cache');
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('cache');
            (0, chai_1.expect)(result.optimization).to.be.a('string');
            (0, chai_1.expect)(result.improvement).to.be.a('number');
        });
        it('should emit optimization applied event', (done) => {
            productionService.onOptimizationApplied((result) => {
                (0, chai_1.expect)(result).to.not.be.undefined;
                (0, chai_1.expect)(result.type).to.be.a('string');
                (0, chai_1.expect)(result.improvement).to.be.a('number');
                done();
            });
            productionService.optimizePerformance('memory');
        });
    });
    describe('Alert Management', () => {
        it('should configure alert thresholds', async () => {
            const alerts = [
                {
                    name: 'High CPU Usage',
                    metric: 'performance.cpuUsage',
                    threshold: 80,
                    operator: 'gt',
                    severity: 'warning',
                    cooldown: 5,
                    enabled: true
                },
                {
                    name: 'High Memory Usage',
                    metric: 'performance.memoryPercent',
                    threshold: 90,
                    operator: 'gt',
                    severity: 'critical',
                    cooldown: 10,
                    enabled: true
                }
            ];
            await productionService.configureAlerts(alerts);
            // Configuration should succeed without errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should handle alert events', (done) => {
            const alerts = [
                {
                    name: 'Test Alert',
                    metric: 'performance.cpuUsage',
                    threshold: 0, // Low threshold to trigger alert
                    operator: 'gt',
                    severity: 'info',
                    cooldown: 1,
                    enabled: true
                }
            ];
            productionService.onPerformanceAlert((alert) => {
                (0, chai_1.expect)(alert).to.not.be.undefined;
                (0, chai_1.expect)(alert.config.name).to.equal('Test Alert');
                (0, chai_1.expect)(alert.message).to.be.a('string');
                (0, chai_1.expect)(alert.severity).to.equal('info');
                done();
            });
            productionService.configureAlerts(alerts);
        });
    });
    describe('Cache Management', () => {
        it('should get cache metrics', async () => {
            const metrics = await productionService.getCacheMetrics();
            (0, chai_1.expect)(metrics).to.not.be.undefined;
            (0, chai_1.expect)(metrics.currentSize).to.be.a('number');
            (0, chai_1.expect)(metrics.entryCount).to.be.a('number');
            (0, chai_1.expect)(metrics.hitRate).to.be.a('number');
            (0, chai_1.expect)(metrics.missRate).to.be.a('number');
            (0, chai_1.expect)(metrics.evictions).to.be.a('number');
            (0, chai_1.expect)(metrics.memoryPressure).to.be.a('number');
        });
        it('should clear cache', async () => {
            await productionService.clearCache();
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should clear cache with pattern', async () => {
            await productionService.clearCache('test.*');
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
    });
    describe('Monitoring Lifecycle', () => {
        it('should start monitoring', async () => {
            await productionService.startMonitoring();
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should stop monitoring', async () => {
            await productionService.startMonitoring();
            await productionService.stopMonitoring();
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should handle duplicate start monitoring calls', async () => {
            await productionService.startMonitoring();
            await productionService.startMonitoring(); // Should handle gracefully
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
    });
    describe('Data Export', () => {
        it('should export metrics in JSON format', async () => {
            const jsonData = await productionService.exportMetrics('json');
            (0, chai_1.expect)(jsonData).to.be.a('string');
            (0, chai_1.expect)(() => JSON.parse(jsonData)).to.not.throw();
        });
        it('should export metrics in CSV format', async () => {
            const csvData = await productionService.exportMetrics('csv');
            (0, chai_1.expect)(csvData).to.be.a('string');
            (0, chai_1.expect)(csvData).to.include(','); // Should contain CSV separators
        });
        it('should export metrics with time range', async () => {
            const timeRange = {
                start: Date.now() - 3600000, // 1 hour ago
                end: Date.now()
            };
            const data = await productionService.exportMetrics('json', timeRange);
            (0, chai_1.expect)(data).to.be.a('string');
        });
    });
    describe('Configuration Management', () => {
        it('should get production configuration', async () => {
            const config = await productionService.getConfig();
            (0, chai_1.expect)(config).to.not.be.undefined;
            (0, chai_1.expect)(config.monitoring).to.not.be.undefined;
            (0, chai_1.expect)(config.performance).to.not.be.undefined;
            (0, chai_1.expect)(config.cache).to.not.be.undefined;
            (0, chai_1.expect)(config.alerts).to.be.an('array');
            (0, chai_1.expect)(config.limits).to.not.be.undefined;
        });
        it('should update production configuration', async () => {
            const updates = {
                monitoring: {
                    metricsInterval: 60,
                    healthCheckInterval: 120,
                    retentionPeriod: 48,
                    detailedLogging: true
                }
            };
            await productionService.updateConfig(updates);
            const config = await productionService.getConfig();
            (0, chai_1.expect)(config.monitoring.metricsInterval).to.equal(60);
            (0, chai_1.expect)(config.monitoring.detailedLogging).to.be.true;
        });
    });
    describe('Resource History', () => {
        it('should get resource history', async () => {
            const history = await productionService.getResourceHistory(1);
            (0, chai_1.expect)(history).to.be.an('array');
            // Note: In a real scenario, this would contain historical data
        });
        it('should get resource history for different time periods', async () => {
            const shortHistory = await productionService.getResourceHistory(1);
            const longHistory = await productionService.getResourceHistory(24);
            (0, chai_1.expect)(shortHistory).to.be.an('array');
            (0, chai_1.expect)(longHistory).to.be.an('array');
        });
    });
    describe('Advanced Operations', () => {
        it('should force garbage collection', async () => {
            await productionService.forceGarbageCollection();
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should optimize memory directly', async () => {
            const result = await productionService.optimizeMemory();
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('memory');
            (0, chai_1.expect)(result.improvement).to.be.a('number');
        });
        it('should perform health check directly', async () => {
            const health = await productionService.healthCheck();
            (0, chai_1.expect)(health).to.not.be.undefined;
            (0, chai_1.expect)(health.status).to.be.oneOf(['healthy', 'degraded', 'unhealthy']);
        });
    });
    describe('Error Handling', () => {
        it('should handle invalid optimization types gracefully', async () => {
            const result = await productionService.optimizePerformance('invalid-type');
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.be.a('string');
        });
        it('should handle empty alert configurations', async () => {
            await productionService.configureAlerts([]);
            // Should not throw any errors
            (0, chai_1.expect)(true).to.be.true;
        });
        it('should handle invalid time ranges for export', async () => {
            const invalidRange = {
                start: Date.now(),
                end: Date.now() - 3600000 // Invalid: start > end
            };
            const data = await productionService.exportMetrics('json', invalidRange);
            (0, chai_1.expect)(data).to.be.a('string');
        });
    });
});
//# sourceMappingURL=production-optimization.spec.js.map