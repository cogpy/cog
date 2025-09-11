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
exports.CognitiveEditorIntegration = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const disposable_1 = require("@theia/core/lib/common/disposable");
const editor_manager_1 = require("@theia/editor/lib/browser/editor-manager");
const monaco_editor_1 = require("@theia/monaco/lib/browser/monaco-editor");
const pattern_recognition_agent_1 = require("./pattern-recognition-agent");
const enhanced_learning_agent_1 = require("./enhanced-learning-agent");
const semantic_completion_1 = require("./semantic-completion");
const intelligent_refactoring_1 = require("./intelligent-refactoring");
const real_time_analyzer_1 = require("./real-time-analyzer");
const code_analysis_agent_1 = require("./code-analysis-agent");
const monaco = tslib_1.__importStar(require("@theia/monaco-editor-core"));
/**
 * Phase 2 Editor Integration Service
 * Integrates all cognitive capabilities into the code editing experience
 */
let CognitiveEditorIntegration = class CognitiveEditorIntegration {
    constructor(editorManager, patternAgent, learningAgent, semanticCompletion, refactoringProvider, realTimeAnalyzer, codeAnalysisAgent) {
        this.editorManager = editorManager;
        this.patternAgent = patternAgent;
        this.learningAgent = learningAgent;
        this.semanticCompletion = semanticCompletion;
        this.refactoringProvider = refactoringProvider;
        this.realTimeAnalyzer = realTimeAnalyzer;
        this.codeAnalysisAgent = codeAnalysisAgent;
        this.disposables = new disposable_1.DisposableCollection();
        this.editorAnalyzers = new Map();
    }
    init() {
        this.setupEditorIntegration();
        this.registerCompletionProvider();
        this.setupRealTimeAnalysis();
    }
    setupEditorIntegration() {
        // Listen for editor creation
        this.disposables.push(this.editorManager.onCreated(editor => {
            if (editor instanceof monaco_editor_1.MonacoEditor) {
                this.integrateWithEditor(editor);
            }
        }));
        // Integrate with existing editors
        this.editorManager.all.forEach(editor => {
            if (editor instanceof monaco_editor_1.MonacoEditor) {
                this.integrateWithEditor(editor);
            }
        });
    }
    integrateWithEditor(editor) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        const uri = model.uri.toString();
        const editorDisposables = new disposable_1.DisposableCollection();
        // Start real-time analysis
        this.realTimeAnalyzer.startMonitoring(model);
        // Set up editor-specific integrations
        this.setupCodeActionProvider(editor, editorDisposables);
        this.setupHoverProvider(editor, editorDisposables);
        this.setupDiagnosticsProvider(editor, editorDisposables);
        this.setupLearningIntegration(editor, editorDisposables);
        this.editorAnalyzers.set(uri, editorDisposables);
        // Clean up when editor is closed
        editor.onDispose(() => {
            this.realTimeAnalyzer.stopMonitoring(uri);
            const disposables = this.editorAnalyzers.get(uri);
            if (disposables) {
                disposables.dispose();
                this.editorAnalyzers.delete(uri);
            }
        });
    }
    registerCompletionProvider() {
        // Register semantic completion provider with Monaco
        this.disposables.push(monaco.languages.registerCompletionItemProvider('javascript', this.semanticCompletion));
        this.disposables.push(monaco.languages.registerCompletionItemProvider('typescript', this.semanticCompletion));
    }
    setupCodeActionProvider(editor, disposables) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        // Register code action provider for refactoring suggestions
        const provider = monaco.languages.registerCodeActionProvider(['javascript', 'typescript'], {
            provideCodeActions: async (model, range, context) => {
                const refactoringSuggestions = await this.refactoringProvider.detectRefactoringOpportunities(model);
                const actions = [];
                for (const suggestion of refactoringSuggestions.slice(0, 5)) { // Limit to top 5
                    actions.push({
                        title: suggestion.title,
                        kind: 'refactor',
                        edit: {
                            edits: suggestion.changes.map(change => ({
                                resource: model.uri,
                                edit: {
                                    range: change.range,
                                    text: change.newText
                                }
                            }))
                        },
                        command: {
                            id: 'opencog.applyRefactoring',
                            title: 'Apply Refactoring',
                            arguments: [suggestion.id]
                        }
                    });
                }
                return {
                    actions,
                    dispose: () => { }
                };
            }
        });
        disposables.push(provider);
    }
    setupHoverProvider(editor, disposables) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        // Register hover provider for cognitive insights
        const provider = monaco.languages.registerHoverProvider(['javascript', 'typescript'], {
            provideHover: async (model, position) => {
                const analysisResult = this.realTimeAnalyzer.getAnalysisResult(model.uri.toString());
                if (analysisResult) {
                    const qualityScore = Math.round(analysisResult.qualityMetrics.score * 100);
                    const recommendations = analysisResult.recommendations.slice(0, 3);
                    const contents = [
                        { value: `**Code Quality Score:** ${qualityScore}%` },
                        { value: `**Complexity:** ${Math.round(analysisResult.qualityMetrics.complexity * 100)}%` },
                        { value: `**Maintainability:** ${Math.round(analysisResult.qualityMetrics.maintainability * 100)}%` }
                    ];
                    if (recommendations.length > 0) {
                        contents.push({ value: '**Recommendations:**' });
                        recommendations.forEach(rec => {
                            contents.push({ value: `• ${rec}` });
                        });
                    }
                    return {
                        range: new monaco.Range(position.lineNumber, 1, position.lineNumber, 1),
                        contents
                    };
                }
                return null;
            }
        });
        disposables.push(provider);
    }
    setupDiagnosticsProvider(editor, disposables) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        // Listen for real-time analysis results
        disposables.push(this.realTimeAnalyzer.onIssuesDetected(({ fileUri, issues }) => {
            if (fileUri === model.uri.toString()) {
                const markers = issues.map(issue => ({
                    severity: this.severityToMarkerSeverity(issue.severity),
                    startLineNumber: issue.range.startLineNumber,
                    startColumn: issue.range.startColumn,
                    endLineNumber: issue.range.endLineNumber,
                    endColumn: issue.range.endColumn,
                    message: issue.message,
                    source: 'OpenCog Cognitive Analysis'
                }));
                monaco.editor.setModelMarkers(model, 'opencog-cognitive', markers);
            }
        }));
    }
    setupLearningIntegration(editor, disposables) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        const editorControl = editor.getControl();
        // Learn from user interactions
        disposables.push(editorControl.onDidChangeCursorPosition(() => {
            this.learningAgent.learnDeveloperBehavior('default-user', 'cursor-move', {
                fileUri: model.uri.toString(),
                timestamp: Date.now()
            });
        }));
        disposables.push(model.onDidChangeContent((event) => {
            // Learn from code changes
            this.learningAgent.learnDeveloperBehavior('default-user', 'code-change', {
                fileUri: model.uri.toString(),
                changeType: event.changes.length > 0 ? 'edit' : 'unknown',
                changesCount: event.changes.length,
                timestamp: Date.now()
            });
            // Analyze patterns in the changes
            if (event.changes.length > 0) {
                const change = event.changes[0];
                this.patternAgent.detectCodePatterns(change.text, model.uri.toString())
                    .then(patterns => {
                    if (patterns.length > 0) {
                        // Learn from detected patterns
                        this.learningAgent.learnCodeQualityPatterns('default-user', {
                            patterns,
                            fileUri: model.uri.toString(),
                            improvementDetected: patterns.some(p => p.pattern.type === 'design-pattern')
                        });
                    }
                })
                    .catch(error => console.warn('Pattern detection failed:', error));
            }
        }));
    }
    setupRealTimeAnalysis() {
        // Global setup for real-time analysis
        this.disposables.push(this.realTimeAnalyzer.onAnalysisCompleted(result => {
            // Provide feedback to learning system
            this.learningAgent.provideLearningFeedback('default-user', 'code-analysis', result.qualityMetrics.score > 0.7, {
                explanation: `Analysis completed with quality score: ${result.qualityMetrics.score}`,
                fileUri: result.fileUri
            });
        }));
    }
    severityToMarkerSeverity(severity) {
        switch (severity) {
            case 'error': return monaco.MarkerSeverity.Error;
            case 'warning': return monaco.MarkerSeverity.Warning;
            case 'info': return monaco.MarkerSeverity.Info;
            default: return monaco.MarkerSeverity.Info;
        }
    }
    /**
     * Get cognitive insights for a specific file
     */
    async getCognitiveInsights(fileUri) {
        const analysisResult = this.realTimeAnalyzer.getAnalysisResult(fileUri);
        const personalizedRecommendations = await this.learningAgent.getPersonalizedRecommendations('default-user');
        const learningInsights = await this.learningAgent.getLearningInsights('default-user');
        return {
            realTimeAnalysis: analysisResult,
            personalizedRecommendations,
            learningInsights,
            timestamp: Date.now()
        };
    }
    /**
     * Apply cognitive refactoring suggestion
     */
    async applyCognitiveRefactoring(suggestionId, fileUri) {
        // Find the editor for the file
        const editor = this.editorManager.all.find(e => {
            var _a;
            return e instanceof monaco_editor_1.MonacoEditor &&
                ((_a = e.getControl().getModel()) === null || _a === void 0 ? void 0 : _a.uri.toString()) === fileUri;
        });
        if (!editor) {
            return false;
        }
        const model = editor.getControl().getModel();
        const suggestions = await this.refactoringProvider.detectRefactoringOpportunities(model);
        const suggestion = suggestions.find(s => s.id === suggestionId);
        if (suggestion) {
            const success = await this.refactoringProvider.executeRefactoring(suggestion, model);
            if (success) {
                // Learn from successful refactoring
                await this.learningAgent.learnCodeQualityPatterns('default-user', {
                    refactoringType: suggestion.category,
                    improvementDetected: true,
                    suggestionId,
                    fileUri
                });
            }
            return success;
        }
        return false;
    }
    dispose() {
        // Stop all real-time analyzers
        for (const [uri, disposables] of this.editorAnalyzers) {
            this.realTimeAnalyzer.stopMonitoring(uri);
            disposables.dispose();
        }
        this.editorAnalyzers.clear();
        this.disposables.dispose();
    }
};
exports.CognitiveEditorIntegration = CognitiveEditorIntegration;
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], CognitiveEditorIntegration.prototype, "init", null);
exports.CognitiveEditorIntegration = CognitiveEditorIntegration = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(editor_manager_1.EditorManager)),
    tslib_1.__param(1, (0, inversify_1.inject)(pattern_recognition_agent_1.PatternRecognitionAgent)),
    tslib_1.__param(2, (0, inversify_1.inject)(enhanced_learning_agent_1.LearningAgent)),
    tslib_1.__param(3, (0, inversify_1.inject)(semantic_completion_1.SemanticCompletionProvider)),
    tslib_1.__param(4, (0, inversify_1.inject)(intelligent_refactoring_1.IntelligentRefactoringProvider)),
    tslib_1.__param(5, (0, inversify_1.inject)(real_time_analyzer_1.RealTimeCodeAnalyzer)),
    tslib_1.__param(6, (0, inversify_1.inject)(code_analysis_agent_1.CodeAnalysisAgent)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof editor_manager_1.EditorManager !== "undefined" && editor_manager_1.EditorManager) === "function" ? _a : Object, pattern_recognition_agent_1.PatternRecognitionAgent,
        enhanced_learning_agent_1.LearningAgent,
        semantic_completion_1.SemanticCompletionProvider,
        intelligent_refactoring_1.IntelligentRefactoringProvider,
        real_time_analyzer_1.RealTimeCodeAnalyzer,
        code_analysis_agent_1.CodeAnalysisAgent])
], CognitiveEditorIntegration);
//# sourceMappingURL=cognitive-editor-integration.js.map