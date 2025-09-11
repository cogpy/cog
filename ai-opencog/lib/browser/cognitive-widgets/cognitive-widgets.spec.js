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
const inversify_1 = require("@theia/core/shared/inversify");
const chai_1 = require("chai");
const code_intelligence_widget_1 = require("./code-intelligence-widget");
const learning_progress_widget_1 = require("./learning-progress-widget");
const knowledge_explorer_widget_1 = require("./knowledge-explorer-widget");
const cognitive_assistant_widget_1 = require("./cognitive-assistant-widget");
const real_time_analyzer_1 = require("../real-time-analyzer");
const user_behavior_learning_agent_1 = require("../user-behavior-learning-agent");
const enhanced_learning_agent_1 = require("../enhanced-learning-agent");
const intelligent_assistance_agent_1 = require("../intelligent-assistance-agent");
const knowledge_management_service_1 = require("../../common/knowledge-management-service");
const opencog_service_1 = require("../../common/opencog-service");
const editor_manager_1 = require("@theia/editor/lib/browser/editor-manager");
describe('Phase 4: Cognitive Visualization Widgets', () => {
    let container;
    beforeEach(() => {
        container = new inversify_1.Container();
        // Mock services for testing
        container.bind(opencog_service_1.OpenCogService).toConstantValue({
            queryAtoms: async () => [],
            addAtom: async () => ({}),
            learn: async () => ({})
        });
        container.bind(real_time_analyzer_1.RealTimeCodeAnalyzer).toConstantValue({
            onAnalysisCompleted: () => ({ dispose: () => { } }),
            getAnalysisResult: () => null
        });
        container.bind(user_behavior_learning_agent_1.UserBehaviorLearningAgent).toConstantValue({});
        container.bind(enhanced_learning_agent_1.LearningAgent).toConstantValue({});
        container.bind(intelligent_assistance_agent_1.IntelligentAssistanceAgent).toConstantValue({});
        container.bind(knowledge_management_service_1.KnowledgeManagementService).toConstantValue({});
        container.bind(editor_manager_1.EditorManager).toConstantValue({
            onActiveEditorChanged: () => ({ dispose: () => { } }),
            activeEditor: null
        });
    });
    describe('CodeIntelligenceWidget', () => {
        it('should be instantiable', () => {
            container.bind(code_intelligence_widget_1.CodeIntelligenceWidget).toSelf();
            const widget = container.get(code_intelligence_widget_1.CodeIntelligenceWidget);
            (0, chai_1.expect)(widget).to.be.instanceOf(code_intelligence_widget_1.CodeIntelligenceWidget);
            (0, chai_1.expect)(widget.id).to.equal(code_intelligence_widget_1.CodeIntelligenceWidget.ID);
            (0, chai_1.expect)(widget.title.label).to.equal(code_intelligence_widget_1.CodeIntelligenceWidget.LABEL);
        });
        it('should have correct widget properties', () => {
            container.bind(code_intelligence_widget_1.CodeIntelligenceWidget).toSelf();
            const widget = container.get(code_intelligence_widget_1.CodeIntelligenceWidget);
            (0, chai_1.expect)(widget.id).to.equal('cognitive.code-intelligence');
            (0, chai_1.expect)(widget.title.closable).to.be.true;
        });
    });
    describe('LearningProgressWidget', () => {
        it('should be instantiable', () => {
            container.bind(learning_progress_widget_1.LearningProgressWidget).toSelf();
            const widget = container.get(learning_progress_widget_1.LearningProgressWidget);
            (0, chai_1.expect)(widget).to.be.instanceOf(learning_progress_widget_1.LearningProgressWidget);
            (0, chai_1.expect)(widget.id).to.equal(learning_progress_widget_1.LearningProgressWidget.ID);
            (0, chai_1.expect)(widget.title.label).to.equal(learning_progress_widget_1.LearningProgressWidget.LABEL);
        });
        it('should have correct widget properties', () => {
            container.bind(learning_progress_widget_1.LearningProgressWidget).toSelf();
            const widget = container.get(learning_progress_widget_1.LearningProgressWidget);
            (0, chai_1.expect)(widget.id).to.equal('cognitive.learning-progress');
            (0, chai_1.expect)(widget.title.closable).to.be.true;
        });
    });
    describe('KnowledgeExplorerWidget', () => {
        it('should be instantiable', () => {
            container.bind(knowledge_explorer_widget_1.KnowledgeExplorerWidget).toSelf();
            const widget = container.get(knowledge_explorer_widget_1.KnowledgeExplorerWidget);
            (0, chai_1.expect)(widget).to.be.instanceOf(knowledge_explorer_widget_1.KnowledgeExplorerWidget);
            (0, chai_1.expect)(widget.id).to.equal(knowledge_explorer_widget_1.KnowledgeExplorerWidget.ID);
            (0, chai_1.expect)(widget.title.label).to.equal(knowledge_explorer_widget_1.KnowledgeExplorerWidget.LABEL);
        });
        it('should have correct widget properties', () => {
            container.bind(knowledge_explorer_widget_1.KnowledgeExplorerWidget).toSelf();
            const widget = container.get(knowledge_explorer_widget_1.KnowledgeExplorerWidget);
            (0, chai_1.expect)(widget.id).to.equal('cognitive.knowledge-explorer');
            (0, chai_1.expect)(widget.title.closable).to.be.true;
        });
    });
    describe('CognitiveAssistantWidget', () => {
        it('should be instantiable', () => {
            container.bind(cognitive_assistant_widget_1.CognitiveAssistantWidget).toSelf();
            const widget = container.get(cognitive_assistant_widget_1.CognitiveAssistantWidget);
            (0, chai_1.expect)(widget).to.be.instanceOf(cognitive_assistant_widget_1.CognitiveAssistantWidget);
            (0, chai_1.expect)(widget.id).to.equal(cognitive_assistant_widget_1.CognitiveAssistantWidget.ID);
            (0, chai_1.expect)(widget.title.label).to.equal(cognitive_assistant_widget_1.CognitiveAssistantWidget.LABEL);
        });
        it('should have correct widget properties', () => {
            container.bind(cognitive_assistant_widget_1.CognitiveAssistantWidget).toSelf();
            const widget = container.get(cognitive_assistant_widget_1.CognitiveAssistantWidget);
            (0, chai_1.expect)(widget.id).to.equal('cognitive.assistant');
            (0, chai_1.expect)(widget.title.closable).to.be.true;
        });
    });
    describe('Widget Integration', () => {
        it('should have unique widget IDs', () => {
            const ids = [
                code_intelligence_widget_1.CodeIntelligenceWidget.ID,
                learning_progress_widget_1.LearningProgressWidget.ID,
                knowledge_explorer_widget_1.KnowledgeExplorerWidget.ID,
                cognitive_assistant_widget_1.CognitiveAssistantWidget.ID
            ];
            const uniqueIds = new Set(ids);
            (0, chai_1.expect)(uniqueIds.size).to.equal(ids.length);
        });
        it('should have proper widget labels', () => {
            const labels = [
                code_intelligence_widget_1.CodeIntelligenceWidget.LABEL,
                learning_progress_widget_1.LearningProgressWidget.LABEL,
                knowledge_explorer_widget_1.KnowledgeExplorerWidget.LABEL,
                cognitive_assistant_widget_1.CognitiveAssistantWidget.LABEL
            ];
            labels.forEach(label => {
                (0, chai_1.expect)(label).to.be.a('string');
                (0, chai_1.expect)(label.length).to.be.greaterThan(0);
            });
        });
    });
    describe('Real-time Feedback Integration', () => {
        it('should connect CodeIntelligenceWidget to real-time analyzer events', () => {
            let eventListener = null;
            const mockAnalyzer = {
                onAnalysisCompleted: (listener) => {
                    eventListener = listener;
                    return { dispose: () => { } };
                },
                getAnalysisResult: () => null
            };
            container.bind(real_time_analyzer_1.RealTimeCodeAnalyzer).toConstantValue(mockAnalyzer);
            container.bind(code_intelligence_widget_1.CodeIntelligenceWidget).toSelf();
            const widget = container.get(code_intelligence_widget_1.CodeIntelligenceWidget);
            (0, chai_1.expect)(eventListener).to.not.be.null;
            (0, chai_1.expect)(typeof eventListener).to.equal('function');
        });
        it('should connect CognitiveAssistantWidget to editor manager events', () => {
            let editorChangeListener = null;
            const mockEditorManager = {
                onActiveEditorChanged: (listener) => {
                    editorChangeListener = listener;
                    return { dispose: () => { } };
                },
                activeEditor: null
            };
            container.bind(editor_manager_1.EditorManager).toConstantValue(mockEditorManager);
            container.bind(cognitive_assistant_widget_1.CognitiveAssistantWidget).toSelf();
            const widget = container.get(cognitive_assistant_widget_1.CognitiveAssistantWidget);
            (0, chai_1.expect)(editorChangeListener).to.not.be.null;
            (0, chai_1.expect)(typeof editorChangeListener).to.equal('function');
        });
        it('should properly dispose event listeners on widget disposal', () => {
            let disposeCalled = false;
            const mockAnalyzer = {
                onAnalysisCompleted: () => ({
                    dispose: () => { disposeCalled = true; }
                }),
                getAnalysisResult: () => null
            };
            container.bind(real_time_analyzer_1.RealTimeCodeAnalyzer).toConstantValue(mockAnalyzer);
            container.bind(code_intelligence_widget_1.CodeIntelligenceWidget).toSelf();
            const widget = container.get(code_intelligence_widget_1.CodeIntelligenceWidget);
            widget.dispose();
            (0, chai_1.expect)(disposeCalled).to.be.true;
        });
    });
});
//# sourceMappingURL=cognitive-widgets.spec.js.map