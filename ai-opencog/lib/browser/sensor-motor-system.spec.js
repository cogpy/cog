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
const opencog_service_1 = require("../common/opencog-service");
const sensor_motor_service_1 = require("../browser/sensor-motor-service");
const code_change_sensor_1 = require("../browser/code-change-sensor");
const activity_sensor_1 = require("../browser/activity-sensor");
const environment_sensor_1 = require("../browser/environment-sensor");
const code_modification_actuator_1 = require("../browser/code-modification-actuator");
const tool_control_actuator_1 = require("../browser/tool-control-actuator");
const environment_management_actuator_1 = require("../browser/environment-management-actuator");
describe('Phase 4 Sensor-Motor System', () => {
    let container;
    let mockOpenCogService;
    let sensorMotorService;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Mock OpenCog service
        mockOpenCogService = {
            addAtom: async () => 'mock-atom-id',
            reason: async () => ({
                conclusion: [],
                confidence: 0.8,
                explanation: 'mock reasoning',
                metadata: { domain: 'test' }
            }),
            queryAtoms: async () => [],
            getAtomSpaceSize: async () => 100
        };
        // Mock other required services
        const mockFileService = {
            onDidFilesChange: () => ({ dispose: () => { } }),
            resolve: async () => ({ isDirectory: false, size: 1000 }),
            read: async () => ({ value: 'console.log("test");' })
        };
        const mockEditorManager = {
            onCreated: () => ({ dispose: () => { } }),
            onCurrentEditorChanged: () => ({ dispose: () => { } }),
            all: []
        };
        const mockPreferenceService = {
            get: (key) => undefined,
            set: async (key, value) => { }
        };
        // Bind services
        container.bind(opencog_service_1.OpenCogService).toConstantValue(mockOpenCogService);
        container.bind('FileService').toConstantValue(mockFileService);
        container.bind('EditorManager').toConstantValue(mockEditorManager);
        container.bind('NavigatorContribution').toConstantValue({});
        container.bind('TerminalService').toConstantValue({
            onDidCreateTerminal: () => ({ dispose: () => { } }),
            onDidChangeActiveTerminal: () => ({ dispose: () => { } })
        });
        container.bind('TaskService').toConstantValue({
            onDidStartTask: () => ({ dispose: () => { } }),
            onDidEndTask: () => ({ dispose: () => { } }),
            run: async () => ({ taskId: 'mock-task' }),
            getTasks: async () => []
        });
        container.bind('DebugService').toConstantValue({
            onDidStartDebugSession: () => ({ dispose: () => { } }),
            onDidTerminateDebugSession: () => ({ dispose: () => { } }),
            getModel: () => ({
                onDidChangeBreakpoints: () => ({ dispose: () => { } })
            }),
            start: async () => { }
        });
        container.bind('ProblemManager').toConstantValue({});
        container.bind('MarkerManager').toConstantValue({
            onDidChangeMarkers: () => ({ dispose: () => { } }),
            findMarkers: () => []
        });
        container.bind('PreferenceService').toConstantValue(mockPreferenceService);
        container.bind('Workspace').toConstantValue({
            tryGetRoots: () => []
        });
        // Bind our components
        container.bind(code_change_sensor_1.CodeChangeSensor).toSelf().inSingletonScope();
        container.bind(activity_sensor_1.ActivitySensor).toSelf().inSingletonScope();
        container.bind(environment_sensor_1.EnvironmentSensor).toSelf().inSingletonScope();
        container.bind(code_modification_actuator_1.CodeModificationActuator).toSelf().inSingletonScope();
        container.bind(tool_control_actuator_1.ToolControlActuator).toSelf().inSingletonScope();
        container.bind(environment_management_actuator_1.EnvironmentManagementActuator).toSelf().inSingletonScope();
        container.bind(sensor_motor_service_1.SensorMotorService).toSelf().inSingletonScope();
        sensorMotorService = container.get(sensor_motor_service_1.SensorMotorService);
    });
    describe('SensorMotorService', () => {
        it('should initialize with correct sensors and actuators', () => {
            (0, chai_1.expect)(sensorMotorService).to.not.be.undefined;
            (0, chai_1.expect)(sensorMotorService.isActive()).to.be.false;
        });
        it('should start and stop successfully', async () => {
            await sensorMotorService.start();
            (0, chai_1.expect)(sensorMotorService.isActive()).to.be.true;
            await sensorMotorService.stop();
            (0, chai_1.expect)(sensorMotorService.isActive()).to.be.false;
        });
        it('should execute actuators correctly', async () => {
            const result = await sensorMotorService.executeActuator('code-modification', {
                type: 'rename',
                target: 'test',
                parameters: { oldName: 'foo', newName: 'bar' }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result).to.have.property('message');
        });
        it('should return error for unknown actuator', async () => {
            const result = await sensorMotorService.executeActuator('unknown-actuator', {});
            (0, chai_1.expect)(result.success).to.be.false;
            (0, chai_1.expect)(result.message).to.include('Unknown actuator type');
        });
        it('should provide sensor statistics', async () => {
            const stats = sensorMotorService.getSensorStats();
            (0, chai_1.expect)(stats).to.have.property('totalSensors');
            (0, chai_1.expect)(stats).to.have.property('availableActuators');
            (0, chai_1.expect)(stats.totalSensors).to.equal(3);
            (0, chai_1.expect)(stats.availableActuators).to.include('code-modification');
            (0, chai_1.expect)(stats.availableActuators).to.include('tool-control');
            (0, chai_1.expect)(stats.availableActuators).to.include('environment-management');
        });
    });
    describe('CodeModificationActuator', () => {
        let actuator;
        beforeEach(() => {
            actuator = container.get(code_modification_actuator_1.CodeModificationActuator);
        });
        it('should be available', async () => {
            const available = await actuator.isAvailable();
            (0, chai_1.expect)(available).to.be.true;
        });
        it('should handle rename operations', async () => {
            const result = await actuator.execute({
                type: 'rename',
                target: 'test',
                parameters: { oldName: 'oldVar', newName: 'newVar', fileUri: 'file:///test.ts' }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result).to.have.property('message');
        });
        it('should handle extract method operations', async () => {
            const result = await actuator.execute({
                type: 'extract-method',
                target: 'test',
                parameters: {
                    fileUri: 'file:///test.ts',
                    startLine: 1,
                    endLine: 3,
                    methodName: 'extractedMethod'
                }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result).to.have.property('message');
        });
        it('should return error for unsupported refactoring types', async () => {
            const result = await actuator.execute({
                type: 'unsupported-type',
                target: 'test',
                parameters: {}
            });
            (0, chai_1.expect)(result.success).to.be.false;
            (0, chai_1.expect)(result.message).to.include('Unsupported refactoring type');
        });
    });
    describe('ToolControlActuator', () => {
        let actuator;
        beforeEach(() => {
            actuator = container.get(tool_control_actuator_1.ToolControlActuator);
        });
        it('should be available', async () => {
            const available = await actuator.isAvailable();
            (0, chai_1.expect)(available).to.be.true;
        });
        it('should configure editor settings', async () => {
            const result = await actuator.execute({
                action: 'configure-editor',
                config: {
                    settings: {
                        'editor.fontSize': 14,
                        'editor.tabSize': 2
                    },
                    scope: 'user'
                }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
        });
        it('should optimize settings', async () => {
            const result = await actuator.execute({
                action: 'optimize-settings',
                performanceData: {
                    memoryUsage: 600,
                    responseTime: 1200
                }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
        });
    });
    describe('EnvironmentManagementActuator', () => {
        let actuator;
        beforeEach(() => {
            actuator = container.get(environment_management_actuator_1.EnvironmentManagementActuator);
        });
        it('should be available', async () => {
            const available = await actuator.isAvailable();
            (0, chai_1.expect)(available).to.be.true;
        });
        it('should allocate resources', async () => {
            const result = await actuator.execute({
                action: 'allocate-resources',
                allocation: {
                    memory: 512,
                    cpu: 70,
                    priority: 'high'
                }
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
        });
        it('should manage cache', async () => {
            const result = await actuator.execute({
                action: 'manage-cache',
                action: 'optimize',
                sizeLimit: 100
            });
            (0, chai_1.expect)(result).to.have.property('success');
            (0, chai_1.expect)(result.success).to.be.true;
        });
    });
    describe('Integration Tests', () => {
        it('should handle cognitive-motor cycle integration', async () => {
            await sensorMotorService.start();
            // Simulate a reasoning result that triggers actuators
            const mockReasoning = {
                suggestedActions: [
                    {
                        actuatorType: 'tool-control',
                        parameters: {
                            action: 'optimize-settings',
                            context: { workloadType: 'heavy-editing' }
                        }
                    }
                ]
            };
            const results = await sensorMotorService.triggerCognitiveActuation(mockReasoning);
            (0, chai_1.expect)(results).to.have.lengthOf(1);
            (0, chai_1.expect)(results[0]).to.have.property('success');
            await sensorMotorService.stop();
        });
        it('should provide comprehensive sensor data', async () => {
            const sensorData = sensorMotorService.getRecentSensorData();
            (0, chai_1.expect)(sensorData).to.have.property('activities');
            (0, chai_1.expect)(sensorData).to.have.property('environmentMetrics');
            (0, chai_1.expect)(sensorData).to.have.property('timestamp');
        });
    });
});
//# sourceMappingURL=sensor-motor-system.spec.js.map