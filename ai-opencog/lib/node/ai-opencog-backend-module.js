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
const messaging_1 = require("@theia/core/lib/common/messaging");
const common_1 = require("../common");
const advanced_learning_service_1 = require("../common/advanced-learning-service");
const atomspace_service_1 = require("./atomspace-service");
const knowledge_management_service_impl_1 = require("./knowledge-management-service-impl");
// Phase 2 backend components
const code_analysis_agent_1 = require("./code-analysis-agent");
// Phase 3 reasoning engines
const reasoning_engines_1 = require("./reasoning-engines");
// Phase 3 reasoning services
const deductive_reasoning_service_1 = require("./deductive-reasoning-service");
const inductive_reasoning_service_1 = require("./inductive-reasoning-service");
const abductive_reasoning_service_1 = require("./abductive-reasoning-service");
// Phase 3 learning services
const supervised_learning_service_1 = require("./supervised-learning-service");
const unsupervised_learning_service_1 = require("./unsupervised-learning-service");
const reinforcement_learning_service_1 = require("./reinforcement-learning-service");
const advanced_learning_service_2 = require("./advanced-learning-service");
// Phase 5 distributed reasoning
const distributed_reasoning_service_impl_1 = require("./distributed-reasoning-service-impl");
// Phase 5 production optimization
const production_optimization_service_impl_1 = require("./production-optimization-service-impl");
exports.default = new inversify_1.ContainerModule(bind => {
    bind(common_1.OpenCogService).to(atomspace_service_1.AtomSpaceService).inSingletonScope();
    bind(common_1.KnowledgeManagementService).to(knowledge_management_service_impl_1.KnowledgeManagementServiceImpl).inSingletonScope();
    // Phase 2: Bind node-based code analysis agent
    bind(code_analysis_agent_1.CodeAnalysisAgent).toSelf().inSingletonScope();
    bind(Symbol.for('Agent')).to(code_analysis_agent_1.CodeAnalysisAgent).inSingletonScope();
    // Phase 3: Bind reasoning engines
    bind(reasoning_engines_1.PLNReasoningEngine).toSelf().inSingletonScope();
    bind(reasoning_engines_1.PatternMatchingEngine).toSelf().inSingletonScope();
    bind(reasoning_engines_1.CodeAnalysisReasoningEngine).toSelf().inSingletonScope();
    // Phase 3: Bind reasoning services
    bind(common_1.DeductiveReasoningService).to(deductive_reasoning_service_1.DeductiveReasoningServiceImpl).inSingletonScope();
    bind(common_1.InductiveReasoningService).to(inductive_reasoning_service_1.InductiveReasoningServiceImpl).inSingletonScope();
    bind(common_1.AbductiveReasoningService).to(abductive_reasoning_service_1.AbductiveReasoningServiceImpl).inSingletonScope();
    // Phase 3: Bind learning services
    bind(common_1.SupervisedLearningService).to(supervised_learning_service_1.SupervisedLearningServiceImpl).inSingletonScope();
    bind(common_1.UnsupervisedLearningService).to(unsupervised_learning_service_1.UnsupervisedLearningServiceImpl).inSingletonScope();
    bind(common_1.ReinforcementLearningService).to(reinforcement_learning_service_1.ReinforcementLearningServiceImpl).inSingletonScope();
    // Phase 5: Bind advanced learning service
    bind(advanced_learning_service_1.AdvancedLearningService).to(advanced_learning_service_2.AdvancedLearningServiceImpl).inSingletonScope();
    // Phase 5: Bind distributed reasoning service
    bind(common_1.DistributedReasoningService).to(distributed_reasoning_service_impl_1.DistributedReasoningServiceImpl).inSingletonScope();
    // Phase 5: Bind production optimization service
    bind(common_1.ProductionOptimizationService).to(production_optimization_service_impl_1.ProductionOptimizationServiceImpl).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.OPENCOG_SERVICE_PATH, () => ctx.container.get(common_1.OpenCogService))).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.KNOWLEDGE_MANAGEMENT_SERVICE_PATH, () => ctx.container.get(common_1.KnowledgeManagementService))).inSingletonScope();
    // Phase 3: Bind reasoning service connection handlers
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.DEDUCTIVE_REASONING_SERVICE_PATH, () => ctx.container.get(common_1.DeductiveReasoningService))).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.INDUCTIVE_REASONING_SERVICE_PATH, () => ctx.container.get(common_1.InductiveReasoningService))).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.ABDUCTIVE_REASONING_SERVICE_PATH, () => ctx.container.get(common_1.AbductiveReasoningService))).inSingletonScope();
    // Phase 3: Bind learning service connection handlers
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.SUPERVISED_LEARNING_SERVICE_PATH, () => ctx.container.get(common_1.SupervisedLearningService))).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.UNSUPERVISED_LEARNING_SERVICE_PATH, () => ctx.container.get(common_1.UnsupervisedLearningService))).inSingletonScope();
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.REINFORCEMENT_LEARNING_SERVICE_PATH, () => ctx.container.get(common_1.ReinforcementLearningService))).inSingletonScope();
    // Phase 5: Bind advanced learning service connection handler
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(advanced_learning_service_1.ADVANCED_LEARNING_SERVICE_PATH, () => ctx.container.get(advanced_learning_service_1.AdvancedLearningService))).inSingletonScope();
    // Phase 5: Bind distributed reasoning service connection handler
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.DISTRIBUTED_REASONING_SERVICE_PATH, () => ctx.container.get(common_1.DistributedReasoningService))).inSingletonScope();
    // Phase 5: Bind production optimization service connection handler
    bind(messaging_1.ConnectionHandler).toDynamicValue(ctx => new messaging_1.RpcConnectionHandler(common_1.PRODUCTION_OPTIMIZATION_SERVICE_PATH, () => ctx.container.get(common_1.ProductionOptimizationService))).inSingletonScope();
});
//# sourceMappingURL=ai-opencog-backend-module.js.map