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
exports.SensorMotorService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const disposable_1 = require("@theia/core/lib/common/disposable");
const opencog_service_1 = require("../common/opencog-service");
const code_change_sensor_1 = require("./code-change-sensor");
const activity_sensor_1 = require("./activity-sensor");
const environment_sensor_1 = require("./environment-sensor");
const code_modification_actuator_1 = require("./code-modification-actuator");
const tool_control_actuator_1 = require("./tool-control-actuator");
const environment_management_actuator_1 = require("./environment-management-actuator");
/**
 * Coordinates the sensor-motor system, managing sensors that feed data to OpenCog
 * and actuators that respond to cognitive reasoning results
 */
let SensorMotorService = class SensorMotorService {
    constructor(opencog, codeChangeSensor, activitySensor, environmentSensor, codeModificationActuator, toolControlActuator, environmentManagementActuator) {
        this.opencog = opencog;
        this.codeChangeSensor = codeChangeSensor;
        this.activitySensor = activitySensor;
        this.environmentSensor = environmentSensor;
        this.codeModificationActuator = codeModificationActuator;
        this.toolControlActuator = toolControlActuator;
        this.environmentManagementActuator = environmentManagementActuator;
        this.disposables = new disposable_1.DisposableCollection();
        this.active = false;
        this.sensors = [];
        this.actuators = new Map();
    }
    init() {
        this.sensors = [
            this.codeChangeSensor,
            this.activitySensor,
            this.environmentSensor
        ];
        this.actuators.set('code-modification', this.codeModificationActuator);
        this.actuators.set('tool-control', this.toolControlActuator);
        this.actuators.set('environment-management', this.environmentManagementActuator);
        this.disposables.push(this.codeChangeSensor);
    }
    /**
     * Start the sensor-motor system
     */
    async start() {
        if (this.active) {
            return;
        }
        this.active = true;
        // Start all sensors
        for (const sensor of this.sensors) {
            try {
                await sensor.start();
                console.log(`Started sensor: ${sensor.constructor.name}`);
            }
            catch (error) {
                console.error(`Failed to start sensor ${sensor.constructor.name}:`, error);
            }
        }
        // Start cognitive-motor loop
        this.startCognitiveMotorLoop();
    }
    /**
     * Stop the sensor-motor system
     */
    async stop() {
        this.active = false;
        // Stop all sensors
        for (const sensor of this.sensors) {
            try {
                await sensor.stop();
                console.log(`Stopped sensor: ${sensor.constructor.name}`);
            }
            catch (error) {
                console.error(`Failed to stop sensor ${sensor.constructor.name}:`, error);
            }
        }
        this.disposables.dispose();
    }
    /**
     * Check if the system is active
     */
    isActive() {
        return this.active;
    }
    dispose() {
        this.stop();
    }
    /**
     * Execute an actuator action
     */
    async executeActuator(actuatorType, parameters) {
        const actuator = this.actuators.get(actuatorType);
        if (!actuator) {
            return {
                success: false,
                message: `Unknown actuator type: ${actuatorType}`
            };
        }
        const available = await actuator.isAvailable();
        if (!available) {
            return {
                success: false,
                message: `Actuator ${actuatorType} is not available`
            };
        }
        return actuator.execute(parameters);
    }
    /**
     * Get sensor statistics
     */
    getSensorStats() {
        const stats = {};
        stats.activeSensors = this.sensors.filter(s => s.isActive()).length;
        stats.totalSensors = this.sensors.length;
        stats.availableActuators = Array.from(this.actuators.keys());
        // Get specific sensor stats if available
        if (this.activitySensor.isActive()) {
            stats.activityStats = this.activitySensor.getActivityStats();
        }
        if (this.environmentSensor.isActive()) {
            stats.environmentStats = this.environmentSensor.getEnvironmentStats();
        }
        return stats;
    }
    /**
     * Get recent sensor data for analysis
     */
    getRecentSensorData() {
        return {
            activities: this.activitySensor.getActivityHistory(50),
            environmentMetrics: this.environmentSensor.getMetricsHistory(20),
            timestamp: Date.now()
        };
    }
    startCognitiveMotorLoop() {
        // Start a periodic cognitive-motor loop that analyzes sensor data and triggers actuators
        const loopInterval = setInterval(async () => {
            if (!this.active) {
                clearInterval(loopInterval);
                return;
            }
            try {
                await this.processCognitiveMotorCycle();
            }
            catch (error) {
                console.error('Error in cognitive-motor cycle:', error);
            }
        }, 30000); // Run every 30 seconds
        this.disposables.push({ dispose: () => clearInterval(loopInterval) });
    }
    async processCognitiveMotorCycle() {
        try {
            // Query OpenCog for patterns that might trigger actuator responses
            const reasoningQueries = await this.generateReasoningQueries();
            for (const query of reasoningQueries) {
                const result = await this.opencog.reason(query);
                if (result.confidence > 0.7) {
                    await this.processReasoningResult(result);
                }
            }
        }
        catch (error) {
            console.error('Error processing cognitive-motor cycle:', error);
        }
    }
    async generateReasoningQueries() {
        const queries = [];
        // Query for performance optimization opportunities
        queries.push({
            type: 'problem-analysis',
            context: { domain: 'performance', threshold: 0.7 },
            parameters: {
                lookForPatterns: ['high-memory-usage', 'slow-build-times', 'frequent-errors'],
                timeWindow: 300000 // 5 minutes
            }
        });
        // Query for code quality issues
        queries.push({
            type: 'code-analysis',
            context: { domain: 'quality', scope: 'recent-changes' },
            parameters: {
                lookForPatterns: ['code-smells', 'potential-bugs', 'refactoring-opportunities']
            }
        });
        // Query for workflow optimization
        queries.push({
            type: 'approach-selection',
            context: { domain: 'workflow', optimization: true },
            parameters: {
                analyzePatterns: ['user-behavior', 'tool-usage', 'productivity-metrics']
            }
        });
        return queries;
    }
    async processReasoningResult(result) {
        const metadata = result.metadata || {};
        // Process performance-related reasoning results
        if (metadata.domain === 'performance') {
            await this.handlePerformanceOptimization(result);
        }
        // Process code quality reasoning results
        if (metadata.domain === 'quality') {
            await this.handleCodeQualityImprovements(result);
        }
        // Process workflow optimization results
        if (metadata.domain === 'workflow') {
            await this.handleWorkflowOptimization(result);
        }
    }
    async handlePerformanceOptimization(result) {
        const sensorData = this.getRecentSensorData();
        // Check if performance optimization is needed
        const environmentStats = this.environmentSensor.getEnvironmentStats();
        if (environmentStats.averageMemoryUsage > 512 || environmentStats.averageBuildTime > 30000) {
            const optimizationResult = await this.executeActuator('environment-management', {
                action: 'optimize-performance',
                targetMetrics: { memoryUsage: 256, buildTime: 15000 },
                currentMetrics: {
                    memoryUsage: environmentStats.averageMemoryUsage,
                    buildTime: environmentStats.averageBuildTime
                }
            });
            if (optimizationResult.success) {
                console.log('Performance optimization applied:', optimizationResult.message);
            }
        }
    }
    async handleCodeQualityImprovements(result) {
        const conclusion = result.conclusion || [];
        for (const atom of conclusion) {
            if (atom.type === 'RefactoringOpportunityAtom' && atom.metadata) {
                const refactoringResult = await this.executeActuator('code-modification', {
                    type: atom.metadata.refactoringType,
                    target: atom.metadata.target,
                    parameters: atom.metadata.parameters,
                    preview: true // Start with preview
                });
                if (refactoringResult.success) {
                    console.log('Code quality improvement suggested:', refactoringResult.message);
                }
            }
        }
    }
    async handleWorkflowOptimization(result) {
        var _a;
        const activityStats = this.activitySensor.getActivityStats();
        // Optimize tool configuration based on usage patterns
        if (((_a = activityStats.typeDistribution) === null || _a === void 0 ? void 0 : _a.edit) > activityStats.totalActivities * 0.6) {
            // Heavy editing workload - optimize editor settings
            const toolOptimizationResult = await this.executeActuator('tool-control', {
                action: 'optimize-settings',
                context: { workloadType: 'heavy-editing' },
                performanceData: this.environmentSensor.getEnvironmentStats()
            });
            if (toolOptimizationResult.success) {
                console.log('Tool optimization applied for heavy editing workload:', toolOptimizationResult.message);
            }
        }
    }
    /**
     * Trigger manual actuator based on OpenCog reasoning
     */
    async triggerCognitiveActuation(reasoning) {
        const results = [];
        if (reasoning.suggestedActions) {
            for (const action of reasoning.suggestedActions) {
                const result = await this.executeActuator(action.actuatorType, action.parameters);
                results.push(result);
            }
        }
        return results;
    }
};
exports.SensorMotorService = SensorMotorService;
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], SensorMotorService.prototype, "init", null);
exports.SensorMotorService = SensorMotorService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(code_change_sensor_1.CodeChangeSensor)),
    tslib_1.__param(2, (0, inversify_1.inject)(activity_sensor_1.ActivitySensor)),
    tslib_1.__param(3, (0, inversify_1.inject)(environment_sensor_1.EnvironmentSensor)),
    tslib_1.__param(4, (0, inversify_1.inject)(code_modification_actuator_1.CodeModificationActuator)),
    tslib_1.__param(5, (0, inversify_1.inject)(tool_control_actuator_1.ToolControlActuator)),
    tslib_1.__param(6, (0, inversify_1.inject)(environment_management_actuator_1.EnvironmentManagementActuator)),
    tslib_1.__metadata("design:paramtypes", [Object, code_change_sensor_1.CodeChangeSensor,
        activity_sensor_1.ActivitySensor,
        environment_sensor_1.EnvironmentSensor,
        code_modification_actuator_1.CodeModificationActuator,
        tool_control_actuator_1.ToolControlActuator,
        environment_management_actuator_1.EnvironmentManagementActuator])
], SensorMotorService);
//# sourceMappingURL=sensor-motor-service.js.map