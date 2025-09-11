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
const browser_1 = require("@theia/core/lib/browser");
const common_1 = require("@theia/core/lib/common");
const common_2 = require("../common");
const frontend_opencog_service_1 = require("./frontend-opencog-service");
const frontend_knowledge_management_service_1 = require("./frontend-knowledge-management-service");
const frontend_advanced_learning_service_1 = require("./frontend-advanced-learning-service");
const code_analysis_agent_1 = require("./code-analysis-agent");
const learning_adaptation_agent_1 = require("./learning-adaptation-agent");
// Phase 2 cognitive services
const pattern_recognition_agent_1 = require("./pattern-recognition-agent");
const enhanced_learning_agent_1 = require("./enhanced-learning-agent");
const semantic_completion_1 = require("./semantic-completion");
const intelligent_refactoring_1 = require("./intelligent-refactoring");
const real_time_analyzer_1 = require("./real-time-analyzer");
const cognitive_editor_integration_1 = require("./cognitive-editor-integration");
// Phase 3 AI Agent Enhancement - Cognitive Code Analysis Agents
const comprehensive_code_analysis_agent_1 = require("./comprehensive-code-analysis-agent");
const intelligent_assistance_agent_1 = require("./intelligent-assistance-agent");
const advanced_reasoning_agent_1 = require("./advanced-reasoning-agent");
const advanced_learning_agent_1 = require("./advanced-learning-agent");
const user_behavior_learning_agent_1 = require("./user-behavior-learning-agent");
const user_behavior_monitor_service_1 = require("./user-behavior-monitor-service");
const specialized_problem_solving_agent_1 = require("./specialized-problem-solving-agent");
// Phase 3 frontend services
const frontend_reasoning_services_1 = require("./frontend-reasoning-services");
const frontend_learning_services_1 = require("./frontend-learning-services");
// Phase 4 sensor-motor system
const code_change_sensor_1 = require("./code-change-sensor");
const activity_sensor_1 = require("./activity-sensor");
const environment_sensor_1 = require("./environment-sensor");
const code_modification_actuator_1 = require("./code-modification-actuator");
const tool_control_actuator_1 = require("./tool-control-actuator");
const environment_management_actuator_1 = require("./environment-management-actuator");
const sensor_motor_service_1 = require("./sensor-motor-service");
// Phase 4: Cognitive Visualization Widgets
const code_intelligence_widget_1 = require("./cognitive-widgets/code-intelligence-widget");
const learning_progress_widget_1 = require("./cognitive-widgets/learning-progress-widget");
const knowledge_explorer_widget_1 = require("./cognitive-widgets/knowledge-explorer-widget");
const cognitive_assistant_widget_1 = require("./cognitive-widgets/cognitive-assistant-widget");
const cognitive_widgets_contribution_1 = require("./cognitive-widgets/cognitive-widgets-contribution");
// OpenCog Chat Agent
const opencog_chat_agent_1 = require("./opencog-chat-agent");
const chat_agents_1 = require("@theia/ai-chat/lib/common/chat-agents");
// Phase 5: Multi-Modal Cognitive Processing Widget
const multi_modal_cognitive_widget_1 = require("./cognitive-widgets/multi-modal-cognitive-widget");
// Phase 5: Production Monitoring Widget
const production_monitoring_widget_1 = require("./production-monitoring-widget");
const frontend_production_optimization_service_1 = require("./frontend-production-optimization-service");
const production_monitoring_contribution_1 = require("./production-monitoring-contribution");
// Phase 6: Production Deployment Services
const common_3 = require("../common");
const frontend_production_configuration_1 = require("./frontend-production-configuration");
const frontend_community_enhancement_1 = require("./frontend-community-enhancement");
exports.default = new inversify_1.ContainerModule(bind => {
    // Bind the frontend OpenCog service
    bind(common_2.OpenCogService).to(frontend_opencog_service_1.FrontendOpenCogService).inSingletonScope();
    // Bind the frontend Knowledge Management service
    bind(common_2.KnowledgeManagementService).to(frontend_knowledge_management_service_1.FrontendKnowledgeManagementService).inSingletonScope();
    // Bind the frontend Advanced Learning service
    bind(advanced_learning_service_1.AdvancedLearningService).to(frontend_advanced_learning_service_1.FrontendAdvancedLearningService).inSingletonScope();
    // Phase 5: Bind the frontend Production Optimization service
    bind(common_2.ProductionOptimizationService).to(frontend_production_optimization_service_1.FrontendProductionOptimizationService).inSingletonScope();
    // Phase 6: Bind Production Deployment Services
    bind(common_3.ProductionConfigurationService).to(frontend_production_configuration_1.FrontendProductionConfigurationService).inSingletonScope();
    bind(common_3.ProductionDeploymentService).toSelf().inSingletonScope();
    bind(common_3.ProductionMonitoringService).toSelf().inSingletonScope();
    bind(common_3.CommunityEnhancementService).to(frontend_community_enhancement_1.FrontendCommunityEnhancementService).inSingletonScope();
    // Phase 3: Bind frontend reasoning services
    bind(common_2.DeductiveReasoningService).to(frontend_reasoning_services_1.FrontendDeductiveReasoningService).inSingletonScope();
    bind(common_2.InductiveReasoningService).to(frontend_reasoning_services_1.FrontendInductiveReasoningService).inSingletonScope();
    bind(common_2.AbductiveReasoningService).to(frontend_reasoning_services_1.FrontendAbductiveReasoningService).inSingletonScope();
    // Phase 3: Bind frontend learning services
    bind(common_2.SupervisedLearningService).to(frontend_learning_services_1.FrontendSupervisedLearningService).inSingletonScope();
    bind(common_2.UnsupervisedLearningService).to(frontend_learning_services_1.FrontendUnsupervisedLearningService).inSingletonScope();
    bind(common_2.ReinforcementLearningService).to(frontend_learning_services_1.FrontendReinforcementLearningService).inSingletonScope();
    // Bind the existing agents
    bind(code_analysis_agent_1.CodeAnalysisAgent).toSelf().inSingletonScope();
    bind(learning_adaptation_agent_1.LearningAdaptationAgent).toSelf().inSingletonScope();
    // Bind Phase 2 cognitive services
    bind(pattern_recognition_agent_1.PatternRecognitionAgent).toSelf().inSingletonScope();
    bind(enhanced_learning_agent_1.LearningAgent).toSelf().inSingletonScope();
    bind(semantic_completion_1.SemanticCompletionProvider).toSelf().inSingletonScope();
    bind(intelligent_refactoring_1.IntelligentRefactoringProvider).toSelf().inSingletonScope();
    bind(real_time_analyzer_1.RealTimeCodeAnalyzer).toSelf().inSingletonScope();
    // Bind Phase 3 AI Agent Enhancement - Cognitive Code Analysis Agents
    bind(comprehensive_code_analysis_agent_1.ComprehensiveCodeAnalysisAgent).toSelf().inSingletonScope();
    bind(intelligent_assistance_agent_1.IntelligentAssistanceAgent).toSelf().inSingletonScope();
    bind(advanced_reasoning_agent_1.AdvancedReasoningAgent).toSelf().inSingletonScope();
    bind(advanced_learning_agent_1.AdvancedLearningAgent).toSelf().inSingletonScope();
    bind(user_behavior_learning_agent_1.UserBehaviorLearningAgent).toSelf().inSingletonScope();
    bind(specialized_problem_solving_agent_1.SpecializedProblemSolvingAgent).toSelf().inSingletonScope();
    // Bind user behavior monitoring service
    bind(user_behavior_monitor_service_1.UserBehaviorMonitorService).to(user_behavior_monitor_service_1.UserBehaviorMonitorService).inSingletonScope();
    // Bind editor integration
    bind(cognitive_editor_integration_1.CognitiveEditorIntegration).toSelf().inSingletonScope();
    // Register the agents with the agent service
    bind(Symbol.for('Agent')).to(code_analysis_agent_1.CodeAnalysisAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(learning_adaptation_agent_1.LearningAdaptationAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(pattern_recognition_agent_1.PatternRecognitionAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(enhanced_learning_agent_1.LearningAgent).inSingletonScope();
    // Register Phase 3 agents with the agent service
    bind(Symbol.for('Agent')).to(comprehensive_code_analysis_agent_1.ComprehensiveCodeAnalysisAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(intelligent_assistance_agent_1.IntelligentAssistanceAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(advanced_reasoning_agent_1.AdvancedReasoningAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(advanced_learning_agent_1.AdvancedLearningAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(user_behavior_learning_agent_1.UserBehaviorLearningAgent).inSingletonScope();
    bind(Symbol.for('Agent')).to(specialized_problem_solving_agent_1.SpecializedProblemSolvingAgent).inSingletonScope();
    // Phase 4: Bind sensor-motor system components
    bind(code_change_sensor_1.CodeChangeSensor).toSelf().inSingletonScope();
    bind(activity_sensor_1.ActivitySensor).toSelf().inSingletonScope();
    bind(environment_sensor_1.EnvironmentSensor).toSelf().inSingletonScope();
    bind(code_modification_actuator_1.CodeModificationActuator).toSelf().inSingletonScope();
    bind(tool_control_actuator_1.ToolControlActuator).toSelf().inSingletonScope();
    bind(environment_management_actuator_1.EnvironmentManagementActuator).toSelf().inSingletonScope();
    bind(sensor_motor_service_1.SensorMotorService).toSelf().inSingletonScope();
    // Phase 4: Cognitive Visualization Widgets
    bind(code_intelligence_widget_1.CodeIntelligenceWidget).toSelf();
    bind(learning_progress_widget_1.LearningProgressWidget).toSelf();
    bind(knowledge_explorer_widget_1.KnowledgeExplorerWidget).toSelf();
    bind(cognitive_assistant_widget_1.CognitiveAssistantWidget).toSelf();
    // Phase 5: Multi-Modal Cognitive Processing Widget
    bind(multi_modal_cognitive_widget_1.MultiModalCognitiveWidget).toSelf();
    // Phase 5: Production Monitoring Widget
    bind(production_monitoring_widget_1.ProductionMonitoringWidget).toSelf();
    // Bind widget factories
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: code_intelligence_widget_1.CodeIntelligenceWidget.ID,
        createWidget: () => ctx.container.get(code_intelligence_widget_1.CodeIntelligenceWidget)
    })).inSingletonScope();
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: learning_progress_widget_1.LearningProgressWidget.ID,
        createWidget: () => ctx.container.get(learning_progress_widget_1.LearningProgressWidget)
    })).inSingletonScope();
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: knowledge_explorer_widget_1.KnowledgeExplorerWidget.ID,
        createWidget: () => ctx.container.get(knowledge_explorer_widget_1.KnowledgeExplorerWidget)
    })).inSingletonScope();
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: cognitive_assistant_widget_1.CognitiveAssistantWidget.ID,
        createWidget: () => ctx.container.get(cognitive_assistant_widget_1.CognitiveAssistantWidget)
    })).inSingletonScope();
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: multi_modal_cognitive_widget_1.MultiModalCognitiveWidget.ID,
        createWidget: () => ctx.container.get(multi_modal_cognitive_widget_1.MultiModalCognitiveWidget)
    })).inSingletonScope();
    bind(browser_1.WidgetFactory).toDynamicValue(ctx => ({
        id: production_monitoring_widget_1.ProductionMonitoringWidget.ID,
        createWidget: () => ctx.container.get(production_monitoring_widget_1.ProductionMonitoringWidget)
    })).inSingletonScope();
    // Bind widget contributions
    bind(cognitive_widgets_contribution_1.CognitiveWidgetsContribution).toSelf().inSingletonScope();
    bind(cognitive_widgets_contribution_1.LearningProgressContribution).toSelf().inSingletonScope();
    bind(cognitive_widgets_contribution_1.KnowledgeExplorerContribution).toSelf().inSingletonScope();
    bind(cognitive_widgets_contribution_1.CognitiveAssistantContribution).toSelf().inSingletonScope();
    bind(cognitive_widgets_contribution_1.MultiModalCognitiveContribution).toSelf().inSingletonScope();
    bind(production_monitoring_contribution_1.ProductionMonitoringContribution).toSelf().inSingletonScope();
    // Register contributions
    bind(browser_1.FrontendApplicationContribution).toService(cognitive_widgets_contribution_1.CognitiveWidgetsContribution);
    bind(common_1.CommandContribution).toService(cognitive_widgets_contribution_1.CognitiveWidgetsContribution);
    bind(common_1.MenuContribution).toService(cognitive_widgets_contribution_1.CognitiveWidgetsContribution);
    // Register production monitoring contributions
    bind(common_1.CommandContribution).toService(production_monitoring_contribution_1.ProductionMonitoringContribution);
    bind(common_1.MenuContribution).toService(production_monitoring_contribution_1.ProductionMonitoringContribution);
    // Bind OpenCog Chat Agent
    bind(opencog_chat_agent_1.OpenCogChatAgent).toSelf().inSingletonScope();
    bind(chat_agents_1.ChatAgent).toService(opencog_chat_agent_1.OpenCogChatAgent);
});
//# sourceMappingURL=ai-opencog-frontend-module.js.map