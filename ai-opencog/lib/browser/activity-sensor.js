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
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivitySensor = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const disposable_1 = require("@theia/core/lib/common/disposable");
const editor_manager_1 = require("@theia/editor/lib/browser/editor-manager");
const navigator_contribution_1 = require("@theia/navigator/lib/browser/navigator-contribution");
const terminal_service_1 = require("@theia/terminal/lib/browser/base/terminal-service");
const task_service_1 = require("@theia/task/lib/browser/task-service");
const debug_service_1 = require("@theia/debug/lib/browser/debug-service");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Monitors user activity including editor interactions, tool usage, and workflow patterns
 */
let ActivitySensor = class ActivitySensor {
    constructor(editorManager, navigator, terminalService, taskService, debugService, opencog) {
        this.editorManager = editorManager;
        this.navigator = navigator;
        this.terminalService = terminalService;
        this.taskService = taskService;
        this.debugService = debugService;
        this.opencog = opencog;
        this.disposables = new disposable_1.DisposableCollection();
        this.active = false;
        this.activityHistory = [];
        this.maxHistorySize = 1000;
    }
    async start() {
        if (this.active) {
            return;
        }
        this.active = true;
        this.setupEditorMonitoring();
        this.setupNavigatorMonitoring();
        this.setupTerminalMonitoring();
        this.setupTaskMonitoring();
        this.setupDebugMonitoring();
    }
    async stop() {
        this.active = false;
        this.disposables.dispose();
    }
    isActive() {
        return this.active;
    }
    dispose() {
        this.stop();
    }
    setupEditorMonitoring() {
        // Monitor editor creation/activation
        this.disposables.push(this.editorManager.onCreated(widget => {
            this.recordActivity({
                type: 'edit',
                details: { action: 'open', uri: widget.editor.uri.toString() },
                timestamp: Date.now(),
                context: { file: widget.editor.uri.toString() }
            });
        }));
        this.disposables.push(this.editorManager.onCurrentEditorChanged(widget => {
            if (widget) {
                this.recordActivity({
                    type: 'navigate',
                    details: { action: 'switch-editor', uri: widget.editor.uri.toString() },
                    timestamp: Date.now(),
                    context: { file: widget.editor.uri.toString() }
                });
            }
        }));
        // Monitor text document changes
        this.disposables.push(this.editorManager.onCurrentEditorChanged(widget => {
            if (widget === null || widget === void 0 ? void 0 : widget.editor) {
                const editor = widget.editor;
                // Monitor cursor position changes
                const cursorListener = editor.onCursorPositionChanged(position => {
                    this.recordActivity({
                        type: 'navigate',
                        details: { action: 'cursor-move', position },
                        timestamp: Date.now(),
                        context: {
                            file: editor.uri.toString(),
                            line: position.lineNumber,
                            column: position.column
                        }
                    });
                });
                // Monitor selection changes
                const selectionListener = editor.onSelectionChanged(selection => {
                    this.recordActivity({
                        type: 'edit',
                        details: { action: 'selection-change', selection },
                        timestamp: Date.now(),
                        context: {
                            file: editor.uri.toString(),
                            selection: selection.text
                        }
                    });
                });
                // Monitor document changes
                const changeListener = editor.onDocumentContentChanged(event => {
                    var _a, _b, _c;
                    this.recordActivity({
                        type: 'edit',
                        details: {
                            action: 'content-change',
                            changes: event.contentChanges.length
                        },
                        timestamp: Date.now(),
                        context: {
                            file: editor.uri.toString(),
                            line: (_c = (_b = (_a = event.contentChanges[0]) === null || _a === void 0 ? void 0 : _a.range) === null || _b === void 0 ? void 0 : _b.start) === null || _c === void 0 ? void 0 : _c.line
                        }
                    });
                });
                this.disposables.push(cursorListener, selectionListener, changeListener);
            }
        }));
    }
    setupNavigatorMonitoring() {
        // Monitor file navigation
        // Note: This is a simplified implementation as NavigatorContribution 
        // doesn't expose all the events we might want to monitor
        this.disposables.push(this.editorManager.onCurrentEditorChanged(widget => {
            if (widget) {
                this.recordActivity({
                    type: 'navigate',
                    details: { action: 'file-navigate', uri: widget.editor.uri.toString() },
                    timestamp: Date.now(),
                    context: { file: widget.editor.uri.toString() }
                });
            }
        }));
    }
    setupTerminalMonitoring() {
        // Monitor terminal creation and usage
        this.disposables.push(this.terminalService.onDidCreateTerminal(terminal => {
            this.recordActivity({
                type: 'build',
                details: { action: 'terminal-create', terminalId: terminal.id },
                timestamp: Date.now(),
                context: { terminal: terminal.id }
            });
        }));
        this.disposables.push(this.terminalService.onDidChangeActiveTerminal(terminal => {
            if (terminal) {
                this.recordActivity({
                    type: 'build',
                    details: { action: 'terminal-activate', terminalId: terminal.id },
                    timestamp: Date.now(),
                    context: { terminal: terminal.id }
                });
            }
        }));
    }
    setupTaskMonitoring() {
        // Monitor task execution
        this.disposables.push(this.taskService.onDidStartTask(task => {
            this.recordActivity({
                type: 'build',
                details: {
                    action: 'task-start',
                    taskLabel: task.config.label,
                    taskType: task.config.type
                },
                timestamp: Date.now(),
                context: { task: task.config.label }
            });
        }));
        this.disposables.push(this.taskService.onDidEndTask(result => {
            this.recordActivity({
                type: 'build',
                details: {
                    action: 'task-end',
                    taskLabel: result.task.config.label,
                    exitCode: result.exitCode
                },
                timestamp: Date.now(),
                duration: Date.now() - result.task.startTime,
                context: { task: result.task.config.label }
            });
        }));
    }
    setupDebugMonitoring() {
        // Monitor debug session lifecycle
        this.disposables.push(this.debugService.onDidStartDebugSession(session => {
            this.recordActivity({
                type: 'debug',
                details: {
                    action: 'debug-start',
                    sessionId: session.id,
                    sessionType: session.configuration.type
                },
                timestamp: Date.now(),
                context: { debugSession: session.id }
            });
        }));
        this.disposables.push(this.debugService.onDidTerminateDebugSession(session => {
            this.recordActivity({
                type: 'debug',
                details: {
                    action: 'debug-end',
                    sessionId: session.id
                },
                timestamp: Date.now(),
                context: { debugSession: session.id }
            });
        }));
        // Monitor breakpoint changes
        this.disposables.push(this.debugService.getModel().onDidChangeBreakpoints(event => {
            var _a, _b, _c;
            this.recordActivity({
                type: 'debug',
                details: {
                    action: 'breakpoint-change',
                    added: ((_a = event.added) === null || _a === void 0 ? void 0 : _a.length) || 0,
                    removed: ((_b = event.removed) === null || _b === void 0 ? void 0 : _b.length) || 0,
                    changed: ((_c = event.changed) === null || _c === void 0 ? void 0 : _c.length) || 0
                },
                timestamp: Date.now()
            });
        }));
    }
    recordActivity(activity) {
        this.activityHistory.push(activity);
        // Maintain history size limit
        if (this.activityHistory.length > this.maxHistorySize) {
            this.activityHistory = this.activityHistory.slice(-this.maxHistorySize);
        }
        // Extract and add atoms to OpenCog
        this.extractActivityAtoms(activity).then(atoms => {
            this.addAtomsToOpenCog(atoms);
        }).catch(console.error);
        // Detect workflow patterns
        this.detectWorkflowPatterns();
    }
    async extractActivityAtoms(activity) {
        var _a;
        const atoms = [];
        // Create basic activity atom
        const activityAtom = {
            type: 'UserActivityAtom',
            name: `activity-${activity.timestamp}`,
            metadata: {
                activityType: activity.type,
                details: activity.details,
                timestamp: activity.timestamp,
                duration: activity.duration,
                context: activity.context
            },
            truthValue: {
                strength: 0.9,
                confidence: 0.8
            }
        };
        atoms.push(activityAtom);
        // Create activity type atom
        const typeAtom = {
            type: 'ActivityTypeAtom',
            name: activity.type,
            truthValue: { strength: 1.0, confidence: 0.9 }
        };
        atoms.push(typeAtom);
        // Create relationship between activity and type
        const isActivityAtom = {
            type: 'EvaluationLink',
            outgoing: [
                { type: 'PredicateNode', name: 'is-activity-type' },
                { type: 'ListLink', outgoing: [activityAtom, typeAtom] }
            ],
            truthValue: { strength: 1.0, confidence: 0.9 }
        };
        atoms.push(isActivityAtom);
        // Add context-specific atoms
        if ((_a = activity.context) === null || _a === void 0 ? void 0 : _a.file) {
            const fileAtom = {
                type: 'FileAtom',
                name: activity.context.file,
                truthValue: { strength: 1.0, confidence: 0.9 }
            };
            atoms.push(fileAtom);
            const interactsWithAtom = {
                type: 'EvaluationLink',
                outgoing: [
                    { type: 'PredicateNode', name: 'interacts-with' },
                    { type: 'ListLink', outgoing: [activityAtom, fileAtom] }
                ],
                truthValue: { strength: 0.9, confidence: 0.8 }
            };
            atoms.push(interactsWithAtom);
        }
        return atoms;
    }
    detectWorkflowPatterns() {
        // Analyze recent activity patterns
        const recentActivities = this.activityHistory.slice(-20); // Last 20 activities
        const patterns = this.findSequentialPatterns(recentActivities);
        for (const pattern of patterns) {
            this.createWorkflowPatternAtoms(pattern);
        }
    }
    findSequentialPatterns(activities) {
        const patterns = [];
        // Look for common sequences of length 3
        for (let i = 0; i <= activities.length - 3; i++) {
            const sequence = activities.slice(i, i + 3).map(a => `${a.type}:${a.details.action}`);
            // Count occurrences of this sequence
            let frequency = 0;
            for (let j = 0; j <= activities.length - 3; j++) {
                const checkSequence = activities.slice(j, j + 3).map(a => `${a.type}:${a.details.action}`);
                if (JSON.stringify(sequence) === JSON.stringify(checkSequence)) {
                    frequency++;
                }
            }
            if (frequency > 1) {
                patterns.push({
                    sequence,
                    frequency,
                    confidence: Math.min(frequency / 10, 0.9) // Cap confidence at 0.9
                });
            }
        }
        return patterns;
    }
    async createWorkflowPatternAtoms(pattern) {
        const atoms = [];
        const patternAtom = {
            type: 'WorkflowPatternAtom',
            name: `pattern-${pattern.sequence.join('-')}`,
            metadata: {
                sequence: pattern.sequence,
                frequency: pattern.frequency,
                discoveredAt: Date.now()
            },
            truthValue: {
                strength: pattern.confidence,
                confidence: 0.8
            }
        };
        atoms.push(patternAtom);
        await this.addAtomsToOpenCog(atoms);
    }
    async addAtomsToOpenCog(atoms) {
        try {
            for (const atom of atoms) {
                await this.opencog.addAtom(atom);
            }
        }
        catch (error) {
            console.error('Error adding activity atoms to OpenCog:', error);
        }
    }
    /**
     * Get recent activity history
     */
    getActivityHistory(limit) {
        return limit ? this.activityHistory.slice(-limit) : [...this.activityHistory];
    }
    /**
     * Get activity statistics
     */
    getActivityStats() {
        const typeCount = {};
        const actionCount = {};
        for (const activity of this.activityHistory) {
            typeCount[activity.type] = (typeCount[activity.type] || 0) + 1;
            const action = `${activity.type}:${activity.details.action}`;
            actionCount[action] = (actionCount[action] || 0) + 1;
        }
        return {
            totalActivities: this.activityHistory.length,
            typeDistribution: typeCount,
            actionDistribution: actionCount,
            timespan: this.activityHistory.length > 0
                ? this.activityHistory[this.activityHistory.length - 1].timestamp - this.activityHistory[0].timestamp
                : 0
        };
    }
};
exports.ActivitySensor = ActivitySensor;
exports.ActivitySensor = ActivitySensor = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(editor_manager_1.EditorManager)),
    tslib_1.__param(1, (0, inversify_1.inject)(navigator_contribution_1.NavigatorContribution)),
    tslib_1.__param(2, (0, inversify_1.inject)(terminal_service_1.TerminalService)),
    tslib_1.__param(3, (0, inversify_1.inject)(task_service_1.TaskService)),
    tslib_1.__param(4, (0, inversify_1.inject)(debug_service_1.DebugService)),
    tslib_1.__param(5, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof editor_manager_1.EditorManager !== "undefined" && editor_manager_1.EditorManager) === "function" ? _a : Object, typeof (_b = typeof navigator_contribution_1.NavigatorContribution !== "undefined" && navigator_contribution_1.NavigatorContribution) === "function" ? _b : Object, typeof (_c = typeof terminal_service_1.TerminalService !== "undefined" && terminal_service_1.TerminalService) === "function" ? _c : Object, typeof (_d = typeof task_service_1.TaskService !== "undefined" && task_service_1.TaskService) === "function" ? _d : Object, typeof (_e = typeof debug_service_1.DebugService !== "undefined" && debug_service_1.DebugService) === "function" ? _e : Object, Object])
], ActivitySensor);
//# sourceMappingURL=activity-sensor.js.map