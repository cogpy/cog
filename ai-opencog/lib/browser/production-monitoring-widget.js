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
exports.ProductionMonitoringWidget = exports.PRODUCTION_MONITORING_WIDGET_ID = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const react_widget_1 = require("@theia/core/lib/browser/widgets/react-widget");
const message_service_1 = require("@theia/core/lib/common/message-service");
const react_1 = tslib_1.__importStar(require("react"));
exports.PRODUCTION_MONITORING_WIDGET_ID = 'production.monitoring';
let ProductionMonitoringWidget = class ProductionMonitoringWidget extends react_widget_1.ReactWidget {
    constructor() {
        super();
        this.id = exports.PRODUCTION_MONITORING_WIDGET_ID;
        this.title.label = 'Production Monitoring';
        this.title.caption = 'Monitor system performance and health';
        this.title.closable = true;
        this.title.iconClass = 'fa fa-tachometer-alt';
        this.addClass('production-monitoring-widget');
    }
    onActivateRequest() {
        super.onActivateRequest();
        this.update();
    }
    render() {
        return react_1.default.createElement(ProductionMonitoringComponent, { productionService: this.productionService, messageService: this.messageService });
    }
};
exports.ProductionMonitoringWidget = ProductionMonitoringWidget;
ProductionMonitoringWidget.ID = exports.PRODUCTION_MONITORING_WIDGET_ID;
ProductionMonitoringWidget.LABEL = 'Production Monitoring';
tslib_1.__decorate([
    (0, inversify_1.inject)(common_1.ProductionOptimizationService),
    tslib_1.__metadata("design:type", Object)
], ProductionMonitoringWidget.prototype, "productionService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(message_service_1.MessageService),
    tslib_1.__metadata("design:type", typeof (_a = typeof message_service_1.MessageService !== "undefined" && message_service_1.MessageService) === "function" ? _a : Object)
], ProductionMonitoringWidget.prototype, "messageService", void 0);
exports.ProductionMonitoringWidget = ProductionMonitoringWidget = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], ProductionMonitoringWidget);
const ProductionMonitoringComponent = ({ productionService, messageService }) => {
    const [metrics, setMetrics] = (0, react_1.useState)(null);
    const [health, setHealth] = (0, react_1.useState)(null);
    const [alerts, setAlerts] = (0, react_1.useState)([]);
    const [isMonitoring, setIsMonitoring] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        const updateMetrics = async () => {
            try {
                const currentMetrics = await productionService.getMetrics();
                setMetrics(currentMetrics);
                const currentHealth = await productionService.getHealth();
                setHealth(currentHealth);
            }
            catch (error) {
                console.error('Error fetching metrics:', error);
                messageService.error('Failed to fetch production metrics');
            }
        };
        const setupEventListeners = () => {
            productionService.onMetricsCollected(setMetrics);
            productionService.onHealthChanged(setHealth);
            productionService.onPerformanceAlert(alert => {
                setAlerts(prev => [...prev, alert]);
                messageService.warn(`Performance Alert: ${alert.message}`);
            });
        };
        updateMetrics();
        setupEventListeners();
        const interval = setInterval(updateMetrics, 30000); // Update every 30 seconds
        return () => {
            clearInterval(interval);
        };
    }, [productionService, messageService]);
    const handleStartMonitoring = async () => {
        try {
            await productionService.startMonitoring();
            setIsMonitoring(true);
            messageService.info('Production monitoring started');
        }
        catch (error) {
            messageService.error('Failed to start monitoring');
        }
    };
    const handleStopMonitoring = async () => {
        try {
            await productionService.stopMonitoring();
            setIsMonitoring(false);
            messageService.info('Production monitoring stopped');
        }
        catch (error) {
            messageService.error('Failed to stop monitoring');
        }
    };
    const handleOptimize = async (type) => {
        try {
            const result = await productionService.optimizePerformance(type);
            messageService.info(`Optimization applied: ${result.optimization} (${result.improvement.toFixed(1)}% improvement)`);
        }
        catch (error) {
            messageService.error(`Failed to apply ${type} optimization`);
        }
    };
    const handleClearCache = async () => {
        try {
            await productionService.clearCache();
            messageService.info('Cache cleared successfully');
        }
        catch (error) {
            messageService.error('Failed to clear cache');
        }
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'healthy': return '#4CAF50';
            case 'degraded': return '#FF9800';
            case 'unhealthy': return '#F44336';
            default: return '#9E9E9E';
        }
    };
    return (react_1.default.createElement("div", { style: { padding: '20px', height: '100%', overflow: 'auto' } },
        react_1.default.createElement("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' } },
            react_1.default.createElement("h2", null, "Production Monitoring"),
            react_1.default.createElement("div", null,
                react_1.default.createElement("button", { onClick: handleStartMonitoring, disabled: isMonitoring, style: { marginRight: '10px', padding: '8px 16px' } }, "Start Monitoring"),
                react_1.default.createElement("button", { onClick: handleStopMonitoring, disabled: !isMonitoring, style: { padding: '8px 16px' } }, "Stop Monitoring"))),
        health && (react_1.default.createElement("div", { style: {
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '16px',
                marginBottom: '20px'
            } },
            react_1.default.createElement("h3", { style: { margin: '0 0 16px 0' } }, "System Health"),
            react_1.default.createElement("div", { style: { display: 'flex', alignItems: 'center', marginBottom: '16px' } },
                react_1.default.createElement("div", { style: {
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: getStatusColor(health.status),
                        marginRight: '8px'
                    } }),
                react_1.default.createElement("span", { style: { fontWeight: 'bold', textTransform: 'capitalize' } }, health.status),
                react_1.default.createElement("span", { style: { marginLeft: '16px', color: '#666' } },
                    "Uptime: ",
                    Math.floor(health.uptime / 3600),
                    "h ",
                    Math.floor((health.uptime % 3600) / 60),
                    "m")),
            react_1.default.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' } }, health.services.map(service => (react_1.default.createElement("div", { key: service.service, style: {
                    border: '1px solid #eee',
                    borderRadius: '4px',
                    padding: '12px'
                } },
                react_1.default.createElement("div", { style: { display: 'flex', alignItems: 'center', marginBottom: '8px' } },
                    react_1.default.createElement("div", { style: {
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: getStatusColor(service.status),
                            marginRight: '8px'
                        } }),
                    react_1.default.createElement("span", { style: { fontWeight: 'bold' } }, service.service)),
                react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } },
                    "Response: ",
                    service.responseTime,
                    "ms"))))))),
        metrics && (react_1.default.createElement("div", { style: {
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '16px',
                marginBottom: '20px'
            } },
            react_1.default.createElement("h3", { style: { margin: '0 0 16px 0' } }, "Performance Metrics"),
            react_1.default.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' } },
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#2196F3' } },
                        metrics.performance.cpuUsage.toFixed(1),
                        "%"),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "CPU Usage")),
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' } },
                        metrics.performance.memoryUsage.toFixed(0),
                        "MB"),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "Memory Usage")),
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#FF9800' } },
                        metrics.performance.responseTime.toFixed(0),
                        "ms"),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "Response Time")),
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#9C27B0' } }, metrics.performance.throughput),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "Requests/sec")),
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#F44336' } },
                        metrics.performance.errorRate.toFixed(1),
                        "%"),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "Error Rate")),
                react_1.default.createElement("div", { style: { textAlign: 'center' } },
                    react_1.default.createElement("div", { style: { fontSize: '24px', fontWeight: 'bold', color: '#607D8B' } },
                        metrics.resources.cacheHitRate.toFixed(1),
                        "%"),
                    react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666' } }, "Cache Hit Rate"))))),
        react_1.default.createElement("div", { style: {
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '16px',
                marginBottom: '20px'
            } },
            react_1.default.createElement("h3", { style: { margin: '0 0 16px 0' } }, "Performance Optimization"),
            react_1.default.createElement("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' } },
                react_1.default.createElement("button", { onClick: () => handleOptimize('memory'), style: { padding: '8px 12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px' } }, "Optimize Memory"),
                react_1.default.createElement("button", { onClick: () => handleOptimize('cache'), style: { padding: '8px 12px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px' } }, "Optimize Cache"),
                react_1.default.createElement("button", { onClick: () => handleOptimize('connections'), style: { padding: '8px 12px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px' } }, "Optimize Connections"),
                react_1.default.createElement("button", { onClick: () => handleOptimize('queries'), style: { padding: '8px 12px', backgroundColor: '#9C27B0', color: 'white', border: 'none', borderRadius: '4px' } }, "Optimize Queries"),
                react_1.default.createElement("button", { onClick: handleClearCache, style: { padding: '8px 12px', backgroundColor: '#F44336', color: 'white', border: 'none', borderRadius: '4px' } }, "Clear Cache"))),
        alerts.length > 0 && (react_1.default.createElement("div", { style: {
                border: '1px solid #ddd',
                borderRadius: '4px',
                padding: '16px'
            } },
            react_1.default.createElement("h3", { style: { margin: '0 0 16px 0' } }, "Recent Alerts"),
            react_1.default.createElement("div", { style: { maxHeight: '200px', overflow: 'auto' } }, alerts.slice(-5).reverse().map((alert, index) => (react_1.default.createElement("div", { key: index, style: {
                    padding: '8px 12px',
                    marginBottom: '8px',
                    borderLeft: `4px solid ${alert.severity === 'critical' ? '#F44336' :
                        alert.severity === 'warning' ? '#FF9800' : '#2196F3'}`,
                    backgroundColor: '#fafafa',
                    borderRadius: '0 4px 4px 0'
                } },
                react_1.default.createElement("div", { style: { fontWeight: 'bold', fontSize: '14px' } }, alert.config.name),
                react_1.default.createElement("div", { style: { fontSize: '12px', color: '#666', marginTop: '4px' } }, alert.message),
                react_1.default.createElement("div", { style: { fontSize: '11px', color: '#999', marginTop: '4px' } }, new Date(alert.timestamp).toLocaleString())))))))));
};
//# sourceMappingURL=production-monitoring-widget.js.map