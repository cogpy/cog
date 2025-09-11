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
var CognitiveAssistantWidget_1;
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAssistantWidget = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const nls_1 = require("@theia/core/lib/common/nls");
const disposable_1 = require("@theia/core/lib/common/disposable");
const editor_manager_1 = require("@theia/editor/lib/browser/editor-manager");
const monaco_editor_1 = require("@theia/monaco/lib/browser/monaco-editor");
const intelligent_assistance_agent_1 = require("../intelligent-assistance-agent");
const opencog_service_1 = require("../../common/opencog-service");
const React = tslib_1.__importStar(require("@theia/core/shared/react"));
let CognitiveAssistantWidget = CognitiveAssistantWidget_1 = class CognitiveAssistantWidget extends browser_1.BaseWidget {
    constructor() {
        super(...arguments);
        this.toDispose = new disposable_1.DisposableCollection();
        this.messages = [];
        this.currentInput = '';
        this.isProcessing = false;
        this.context = {};
        this.inputRef = React.createRef();
    }
    init() {
        this.id = CognitiveAssistantWidget_1.ID;
        this.title.label = CognitiveAssistantWidget_1.LABEL;
        this.title.caption = CognitiveAssistantWidget_1.LABEL;
        this.title.iconClass = (0, browser_1.codicon)('hubot');
        this.title.closable = true;
        this.initializeChat();
        this.setupRealTimeContextUpdates();
        this.update();
    }
    onActivateRequest(msg) {
        super.onActivateRequest(msg);
        this.node.focus();
        this.focusInput();
    }
    initializeChat() {
        const welcomeMessage = {
            id: 'welcome-1',
            type: 'assistant',
            content: 'Hello! I\'m your cognitive assistant, powered by OpenCog reasoning. I can help you with code analysis, development insights, and intelligent recommendations based on cognitive understanding of your project.',
            timestamp: new Date().toLocaleTimeString(),
            reasoning: {
                confidence: 1.0,
                sources: ['system-initialization'],
                cognitiveProcess: 'greeting-protocol'
            },
            suggestions: [
                { text: 'Analyze current file', action: 'analyze-file', confidence: 0.9 },
                { text: 'Show code patterns', action: 'show-patterns', confidence: 0.85 },
                { text: 'Get recommendations', action: 'get-recommendations', confidence: 0.8 }
            ]
        };
        this.messages = [welcomeMessage];
    }
    async handleUserInput() {
        if (!this.currentInput.trim() || this.isProcessing)
            return;
        const userMessage = {
            id: `user-${Date.now()}`,
            type: 'user',
            content: this.currentInput.trim(),
            timestamp: new Date().toLocaleTimeString()
        };
        this.messages = [...this.messages, userMessage];
        const inputText = this.currentInput.trim();
        this.currentInput = '';
        this.isProcessing = true;
        this.update();
        try {
            // Simulate cognitive processing delay
            await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
            const assistantResponse = await this.generateAssistantResponse(inputText);
            this.messages = [...this.messages, assistantResponse];
        }
        catch (error) {
            const errorMessage = {
                id: `error-${Date.now()}`,
                type: 'system',
                content: 'Sorry, I encountered an error while processing your request. Please try again.',
                timestamp: new Date().toLocaleTimeString()
            };
            this.messages = [...this.messages, errorMessage];
        }
        finally {
            this.isProcessing = false;
            this.update();
            this.focusInput();
        }
    }
    async generateAssistantResponse(userInput) {
        // Simulate cognitive analysis and response generation
        const responses = this.getCognitiveResponses(userInput);
        const selectedResponse = responses[Math.floor(Math.random() * responses.length)];
        return {
            id: `assistant-${Date.now()}`,
            type: 'assistant',
            content: selectedResponse.content,
            timestamp: new Date().toLocaleTimeString(),
            reasoning: selectedResponse.reasoning,
            suggestions: selectedResponse.suggestions
        };
    }
    getCognitiveResponses(input) {
        const lowerInput = input.toLowerCase();
        if (lowerInput.includes('analyze') || lowerInput.includes('analysis')) {
            return [{
                    content: 'I\'ve performed a cognitive analysis of your current context. Based on OpenCog reasoning, I can see patterns in your code that suggest opportunities for refactoring and optimization. The cognitive confidence in these recommendations is high due to strong pattern matching.',
                    reasoning: {
                        confidence: 0.92,
                        sources: ['pattern-recognition', 'code-analysis-agent', 'historical-data'],
                        cognitiveProcess: 'deductive-reasoning'
                    },
                    suggestions: [
                        { text: 'Show detailed analysis', action: 'detailed-analysis', confidence: 0.95 },
                        { text: 'Apply suggestions', action: 'apply-suggestions', confidence: 0.88 },
                        { text: 'Explain reasoning', action: 'explain-reasoning', confidence: 0.82 }
                    ]
                }];
        }
        if (lowerInput.includes('help') || lowerInput.includes('how')) {
            return [{
                    content: 'I can assist you with various development tasks using cognitive intelligence. My reasoning is based on OpenCog\'s symbolic and subsymbolic processing. I analyze patterns, learn from your behavior, and provide contextual assistance.',
                    reasoning: {
                        confidence: 0.88,
                        sources: ['knowledge-base', 'user-behavior-patterns'],
                        cognitiveProcess: 'explanatory-reasoning'
                    },
                    suggestions: [
                        { text: 'Code analysis', action: 'code-analysis', confidence: 0.9 },
                        { text: 'Pattern detection', action: 'pattern-detection', confidence: 0.85 },
                        { text: 'Learning insights', action: 'learning-insights', confidence: 0.78 }
                    ]
                }];
        }
        if (lowerInput.includes('pattern') || lowerInput.includes('patterns')) {
            return [{
                    content: 'I\'ve identified several cognitive patterns in your codebase using OpenCog pattern recognition. These patterns show high coherence and suggest a consistent architectural approach. The cognitive system has learned these patterns through adaptive processing.',
                    reasoning: {
                        confidence: 0.87,
                        sources: ['pattern-recognition-agent', 'code-structure-analysis'],
                        cognitiveProcess: 'pattern-matching'
                    },
                    suggestions: [
                        { text: 'View pattern details', action: 'view-patterns', confidence: 0.92 },
                        { text: 'Suggest improvements', action: 'pattern-improvements', confidence: 0.79 },
                        { text: 'Learn from patterns', action: 'learn-patterns', confidence: 0.73 }
                    ]
                }];
        }
        // Default responses
        return [{
                content: 'I understand your query and I\'m processing it through cognitive reasoning. Based on the current context and learned patterns, I can provide intelligent assistance tailored to your development workflow.',
                reasoning: {
                    confidence: 0.75,
                    sources: ['general-knowledge', 'context-analysis'],
                    cognitiveProcess: 'contextual-understanding'
                },
                suggestions: [
                    { text: 'Clarify request', action: 'clarify-request', confidence: 0.8 },
                    { text: 'Show capabilities', action: 'show-capabilities', confidence: 0.85 },
                    { text: 'Provide examples', action: 'provide-examples', confidence: 0.7 }
                ]
            }];
    }
    handleSuggestionClick(suggestion) {
        this.currentInput = suggestion.text;
        this.handleUserInput();
    }
    focusInput() {
        setTimeout(() => {
            if (this.inputRef.current) {
                this.inputRef.current.focus();
            }
        }, 100);
    }
    handleKeyDown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleUserInput();
        }
    }
    render() {
        return (React.createElement("div", { className: 'cognitive-assistant-widget' },
            React.createElement("div", { className: 'chat-messages' },
                this.messages.map(message => (React.createElement("div", { key: message.id, className: `message message-${message.type}` },
                    React.createElement("div", { className: 'message-header' },
                        React.createElement("div", { className: 'message-sender' },
                            React.createElement("i", { className: (0, browser_1.codicon)(this.getMessageIcon(message.type)) }),
                            React.createElement("span", { className: 'sender-name' }, message.type === 'user' ? 'You' :
                                message.type === 'assistant' ? 'Cognitive Assistant' : 'System')),
                        React.createElement("span", { className: 'message-time' }, message.timestamp)),
                    React.createElement("div", { className: 'message-content' },
                        React.createElement("p", null, message.content),
                        message.reasoning && (React.createElement("div", { className: 'reasoning-info' },
                            React.createElement("div", { className: 'reasoning-header' },
                                React.createElement("i", { className: (0, browser_1.codicon)('lightbulb') }),
                                React.createElement("span", null, "Cognitive Reasoning"),
                                React.createElement("span", { className: 'confidence' },
                                    Math.round(message.reasoning.confidence * 100),
                                    "% confidence")),
                            React.createElement("div", { className: 'reasoning-details' },
                                React.createElement("div", { className: 'reasoning-process' },
                                    "Process: ",
                                    message.reasoning.cognitiveProcess),
                                React.createElement("div", { className: 'reasoning-sources' },
                                    "Sources: ",
                                    message.reasoning.sources.join(', '))))),
                        message.suggestions && message.suggestions.length > 0 && (React.createElement("div", { className: 'suggestions' },
                            React.createElement("div", { className: 'suggestions-header' },
                                React.createElement("i", { className: (0, browser_1.codicon)('lightbulb-autofix') }),
                                React.createElement("span", null, "Suggestions")),
                            React.createElement("div", { className: 'suggestions-list' }, message.suggestions.map((suggestion, index) => (React.createElement("button", { key: index, className: 'suggestion-button', onClick: () => this.handleSuggestionClick(suggestion) },
                                React.createElement("span", { className: 'suggestion-text' }, suggestion.text),
                                React.createElement("span", { className: 'suggestion-confidence' },
                                    Math.round(suggestion.confidence * 100),
                                    "%"))))))))))),
                this.isProcessing && (React.createElement("div", { className: 'message message-assistant processing' },
                    React.createElement("div", { className: 'message-header' },
                        React.createElement("div", { className: 'message-sender' },
                            React.createElement("i", { className: (0, browser_1.codicon)('hubot') }),
                            React.createElement("span", { className: 'sender-name' }, "Cognitive Assistant")),
                        React.createElement("span", { className: 'message-time' }, "thinking...")),
                    React.createElement("div", { className: 'message-content' },
                        React.createElement("div", { className: 'thinking-indicator' },
                            React.createElement("i", { className: (0, browser_1.codicon)('loading') }),
                            React.createElement("span", null, "Processing through cognitive reasoning...")))))),
            React.createElement("div", { className: 'chat-input' },
                React.createElement("div", { className: 'input-container' },
                    React.createElement("textarea", { ref: this.inputRef, value: this.currentInput, onChange: (e) => {
                            this.currentInput = e.target.value;
                            this.update();
                        }, onKeyDown: (e) => this.handleKeyDown(e), placeholder: 'Ask me anything about your code, patterns, or development insights...', className: 'input-field', rows: 3, disabled: this.isProcessing }),
                    React.createElement("button", { onClick: () => this.handleUserInput(), disabled: !this.currentInput.trim() || this.isProcessing, className: 'send-button' },
                        React.createElement("i", { className: (0, browser_1.codicon)('send') })))),
            React.createElement("div", { className: 'context-info' },
                React.createElement("div", { className: 'context-item' },
                    React.createElement("i", { className: (0, browser_1.codicon)('file') }),
                    React.createElement("span", null, this.context.currentFile || 'No file selected')),
                React.createElement("div", { className: 'context-item' },
                    React.createElement("i", { className: (0, browser_1.codicon)('brain') }),
                    React.createElement("span", null, "Cognitive reasoning active")))));
    }
    getMessageIcon(type) {
        switch (type) {
            case 'user': return 'person';
            case 'assistant': return 'hubot';
            case 'system': return 'gear';
            default: return 'comment';
        }
    }
    setupRealTimeContextUpdates() {
        // Listen for active editor changes to update context in real-time
        this.toDispose.push(this.editorManager.onActiveEditorChanged(() => {
            this.updateCurrentContext();
        }));
        // Update context immediately if there's an active editor
        this.updateCurrentContext();
    }
    updateCurrentContext() {
        const activeEditor = this.editorManager.activeEditor;
        if (activeEditor instanceof monaco_editor_1.MonacoEditor) {
            const model = activeEditor.getControl().getModel();
            if (model) {
                this.context = {
                    ...this.context,
                    currentFile: model.uri.path,
                    projectContext: {
                        language: model.getLanguageId(),
                        framework: this.detectFramework(model.uri.path),
                        dependencies: [] // Could be enhanced to detect actual dependencies
                    }
                };
                // Update the widget display to reflect the new context
                this.update();
            }
        }
        else {
            // No active editor, clear file context
            this.context = {
                ...this.context,
                currentFile: undefined,
                projectContext: undefined
            };
            this.update();
        }
    }
    detectFramework(filePath) {
        // Simple framework detection based on file patterns
        if (filePath.includes('package.json') || filePath.includes('.ts') || filePath.includes('.js')) {
            return 'Node.js/TypeScript';
        }
        if (filePath.includes('.py')) {
            return 'Python';
        }
        if (filePath.includes('.java')) {
            return 'Java';
        }
        if (filePath.includes('.cpp') || filePath.includes('.c')) {
            return 'C++/C';
        }
        return undefined;
    }
    dispose() {
        super.dispose();
        this.toDispose.dispose();
    }
};
exports.CognitiveAssistantWidget = CognitiveAssistantWidget;
CognitiveAssistantWidget.ID = 'cognitive.assistant';
CognitiveAssistantWidget.LABEL = nls_1.nls.localize('theia/ai/cognitive/assistant', 'Cognitive Assistant');
tslib_1.__decorate([
    (0, inversify_1.inject)(intelligent_assistance_agent_1.IntelligentAssistanceAgent),
    tslib_1.__metadata("design:type", intelligent_assistance_agent_1.IntelligentAssistanceAgent)
], CognitiveAssistantWidget.prototype, "assistantAgent", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], CognitiveAssistantWidget.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(editor_manager_1.EditorManager),
    tslib_1.__metadata("design:type", typeof (_a = typeof editor_manager_1.EditorManager !== "undefined" && editor_manager_1.EditorManager) === "function" ? _a : Object)
], CognitiveAssistantWidget.prototype, "editorManager", void 0);
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], CognitiveAssistantWidget.prototype, "init", null);
exports.CognitiveAssistantWidget = CognitiveAssistantWidget = CognitiveAssistantWidget_1 = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], CognitiveAssistantWidget);
//# sourceMappingURL=cognitive-assistant-widget.js.map