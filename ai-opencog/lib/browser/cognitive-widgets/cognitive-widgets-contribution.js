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
exports.MultiModalCognitiveContribution = exports.CognitiveAssistantContribution = exports.KnowledgeExplorerContribution = exports.LearningProgressContribution = exports.CognitiveWidgetsContribution = exports.COGNITIVE_WIDGETS_COMMANDS = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const command_1 = require("@theia/core/lib/common/command");
const nls_1 = require("@theia/core/lib/common/nls");
const widgets_1 = require("@theia/core/lib/browser/widgets");
const code_intelligence_widget_1 = require("./code-intelligence-widget");
const learning_progress_widget_1 = require("./learning-progress-widget");
const knowledge_explorer_widget_1 = require("./knowledge-explorer-widget");
const cognitive_assistant_widget_1 = require("./cognitive-assistant-widget");
const multi_modal_cognitive_widget_1 = require("./multi-modal-cognitive-widget");
exports.COGNITIVE_WIDGETS_COMMANDS = {
    SHOW_CODE_INTELLIGENCE: command_1.Command.toLocalizedCommand({
        id: 'cognitive.show-code-intelligence',
        label: 'Show Code Intelligence'
    }, 'theia/ai/cognitive/showCodeIntelligence'),
    SHOW_LEARNING_PROGRESS: command_1.Command.toLocalizedCommand({
        id: 'cognitive.show-learning-progress',
        label: 'Show Learning Progress'
    }, 'theia/ai/cognitive/showLearningProgress'),
    SHOW_KNOWLEDGE_EXPLORER: command_1.Command.toLocalizedCommand({
        id: 'cognitive.show-knowledge-explorer',
        label: 'Show Knowledge Explorer'
    }, 'theia/ai/cognitive/showKnowledgeExplorer'),
    SHOW_COGNITIVE_ASSISTANT: command_1.Command.toLocalizedCommand({
        id: 'cognitive.show-cognitive-assistant',
        label: 'Show Cognitive Assistant'
    }, 'theia/ai/cognitive/showCognitiveAssistant'),
    SHOW_MULTI_MODAL_COGNITIVE: command_1.Command.toLocalizedCommand({
        id: 'cognitive.show-multi-modal-cognitive',
        label: 'Show Multi-Modal Cognitive Processing'
    }, 'theia/ai/cognitive/showMultiModalCognitive'),
    TOGGLE_ALL_COGNITIVE_WIDGETS: command_1.Command.toLocalizedCommand({
        id: 'cognitive.toggle-all-widgets',
        label: 'Toggle All Cognitive Widgets'
    }, 'theia/ai/cognitive/toggleAllWidgets')
};
let CognitiveWidgetsContribution = class CognitiveWidgetsContribution extends browser_1.AbstractViewContribution {
    constructor() {
        super({
            widgetId: code_intelligence_widget_1.CodeIntelligenceWidget.ID,
            widgetName: code_intelligence_widget_1.CodeIntelligenceWidget.LABEL,
            defaultWidgetOptions: { area: 'right' },
            toggleCommandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_CODE_INTELLIGENCE.id
        });
    }
    init() {
        this.viewDidChange.fire();
    }
    registerCommands(commands) {
        // Register individual widget commands
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_CODE_INTELLIGENCE, {
            execute: () => this.openView({ activate: true, reveal: true })
        });
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_LEARNING_PROGRESS, {
            execute: () => this.widget.then(async () => {
                const widget = await this.widgetManager.getOrCreateWidget(learning_progress_widget_1.LearningProgressWidget.ID);
                this.shell.addWidget(widget, { area: 'right' });
                this.shell.activateWidget(widget.id);
            })
        });
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_KNOWLEDGE_EXPLORER, {
            execute: () => this.widget.then(async () => {
                const widget = await this.widgetManager.getOrCreateWidget(knowledge_explorer_widget_1.KnowledgeExplorerWidget.ID);
                this.shell.addWidget(widget, { area: 'main', mode: 'tab-after' });
                this.shell.activateWidget(widget.id);
            })
        });
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_COGNITIVE_ASSISTANT, {
            execute: () => this.widget.then(async () => {
                const widget = await this.widgetManager.getOrCreateWidget(cognitive_assistant_widget_1.CognitiveAssistantWidget.ID);
                this.shell.addWidget(widget, { area: 'bottom' });
                this.shell.activateWidget(widget.id);
            })
        });
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_MULTI_MODAL_COGNITIVE, {
            execute: () => this.widget.then(async () => {
                const widget = await this.widgetManager.getOrCreateWidget(multi_modal_cognitive_widget_1.MultiModalCognitiveWidget.ID);
                this.shell.addWidget(widget, { area: 'main', mode: 'tab-after' });
                this.shell.activateWidget(widget.id);
            })
        });
        commands.registerCommand(exports.COGNITIVE_WIDGETS_COMMANDS.TOGGLE_ALL_COGNITIVE_WIDGETS, {
            execute: async () => {
                // Toggle all cognitive widgets
                await Promise.all([
                    commands.executeCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_CODE_INTELLIGENCE.id),
                    commands.executeCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_LEARNING_PROGRESS.id),
                    commands.executeCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_KNOWLEDGE_EXPLORER.id),
                    commands.executeCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_COGNITIVE_ASSISTANT.id),
                    commands.executeCommand(exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_MULTI_MODAL_COGNITIVE.id)
                ]);
            }
        });
    }
    registerMenus(menus) {
        // Register menu items in View menu
        const viewMenu = 'view/view-submenu';
        const cognitiveSubmenu = 'view/cognitive-submenu';
        // Create cognitive submenu
        menus.registerSubmenu(cognitiveSubmenu, nls_1.nls.localize('theia/ai/cognitive/menu', 'Cognitive Views'), {
            order: '9'
        });
        // Add individual widget menu items
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_CODE_INTELLIGENCE.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_CODE_INTELLIGENCE.label,
            icon: (0, widgets_1.codicon)('graph'),
            order: '1'
        });
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_LEARNING_PROGRESS.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_LEARNING_PROGRESS.label,
            icon: (0, widgets_1.codicon)('graph-line'),
            order: '2'
        });
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_KNOWLEDGE_EXPLORER.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_KNOWLEDGE_EXPLORER.label,
            icon: (0, widgets_1.codicon)('graph-scatter'),
            order: '3'
        });
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_COGNITIVE_ASSISTANT.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_COGNITIVE_ASSISTANT.label,
            icon: (0, widgets_1.codicon)('hubot'),
            order: '4'
        });
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_MULTI_MODAL_COGNITIVE.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_MULTI_MODAL_COGNITIVE.label,
            icon: (0, widgets_1.codicon)('brain'),
            order: '5'
        });
        // Separator and toggle all command
        menus.registerMenuAction(cognitiveSubmenu, {
            commandId: exports.COGNITIVE_WIDGETS_COMMANDS.TOGGLE_ALL_COGNITIVE_WIDGETS.id,
            label: exports.COGNITIVE_WIDGETS_COMMANDS.TOGGLE_ALL_COGNITIVE_WIDGETS.label,
            icon: (0, widgets_1.codicon)('layout'),
            order: '6'
        });
    }
    async initializeLayout(app) {
        // Optionally show code intelligence widget on startup
        await this.openView();
    }
};
exports.CognitiveWidgetsContribution = CognitiveWidgetsContribution;
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], CognitiveWidgetsContribution.prototype, "init", null);
exports.CognitiveWidgetsContribution = CognitiveWidgetsContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], CognitiveWidgetsContribution);
let LearningProgressContribution = class LearningProgressContribution extends browser_1.AbstractViewContribution {
    constructor() {
        super({
            widgetId: learning_progress_widget_1.LearningProgressWidget.ID,
            widgetName: learning_progress_widget_1.LearningProgressWidget.LABEL,
            defaultWidgetOptions: { area: 'right' },
            toggleCommandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_LEARNING_PROGRESS.id
        });
    }
};
exports.LearningProgressContribution = LearningProgressContribution;
exports.LearningProgressContribution = LearningProgressContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], LearningProgressContribution);
let KnowledgeExplorerContribution = class KnowledgeExplorerContribution extends browser_1.AbstractViewContribution {
    constructor() {
        super({
            widgetId: knowledge_explorer_widget_1.KnowledgeExplorerWidget.ID,
            widgetName: knowledge_explorer_widget_1.KnowledgeExplorerWidget.LABEL,
            defaultWidgetOptions: { area: 'main', mode: 'tab-after' },
            toggleCommandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_KNOWLEDGE_EXPLORER.id
        });
    }
};
exports.KnowledgeExplorerContribution = KnowledgeExplorerContribution;
exports.KnowledgeExplorerContribution = KnowledgeExplorerContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], KnowledgeExplorerContribution);
let CognitiveAssistantContribution = class CognitiveAssistantContribution extends browser_1.AbstractViewContribution {
    constructor() {
        super({
            widgetId: cognitive_assistant_widget_1.CognitiveAssistantWidget.ID,
            widgetName: cognitive_assistant_widget_1.CognitiveAssistantWidget.LABEL,
            defaultWidgetOptions: { area: 'bottom' },
            toggleCommandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_COGNITIVE_ASSISTANT.id
        });
    }
};
exports.CognitiveAssistantContribution = CognitiveAssistantContribution;
exports.CognitiveAssistantContribution = CognitiveAssistantContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], CognitiveAssistantContribution);
let MultiModalCognitiveContribution = class MultiModalCognitiveContribution extends browser_1.AbstractViewContribution {
    constructor() {
        super({
            widgetId: multi_modal_cognitive_widget_1.MultiModalCognitiveWidget.ID,
            widgetName: multi_modal_cognitive_widget_1.MultiModalCognitiveWidget.LABEL,
            defaultWidgetOptions: { area: 'main', mode: 'tab-after' },
            toggleCommandId: exports.COGNITIVE_WIDGETS_COMMANDS.SHOW_MULTI_MODAL_COGNITIVE.id
        });
    }
};
exports.MultiModalCognitiveContribution = MultiModalCognitiveContribution;
exports.MultiModalCognitiveContribution = MultiModalCognitiveContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], MultiModalCognitiveContribution);
//# sourceMappingURL=cognitive-widgets-contribution.js.map