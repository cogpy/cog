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
var KnowledgeExplorerWidget_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeExplorerWidget = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const nls_1 = require("@theia/core/lib/common/nls");
const disposable_1 = require("@theia/core/lib/common/disposable");
const knowledge_management_service_1 = require("../../common/knowledge-management-service");
const opencog_service_1 = require("../../common/opencog-service");
const React = tslib_1.__importStar(require("@theia/core/shared/react"));
let KnowledgeExplorerWidget = KnowledgeExplorerWidget_1 = class KnowledgeExplorerWidget extends browser_1.BaseWidget {
    constructor() {
        super(...arguments);
        this.toDispose = new disposable_1.DisposableCollection();
        this.searchQuery = '';
        this.queryResults = [];
        this.viewMode = 'graph';
    }
    init() {
        this.id = KnowledgeExplorerWidget_1.ID;
        this.title.label = KnowledgeExplorerWidget_1.LABEL;
        this.title.caption = KnowledgeExplorerWidget_1.LABEL;
        this.title.iconClass = (0, browser_1.codicon)('graph-scatter');
        this.title.closable = true;
        this.loadKnowledgeGraph();
        this.update();
    }
    onActivateRequest(msg) {
        super.onActivateRequest(msg);
        this.node.focus();
    }
    async loadKnowledgeGraph() {
        try {
            // Simulate loading knowledge graph from OpenCog AtomSpace
            this.knowledgeGraph = {
                nodes: [
                    {
                        id: 'node-1',
                        name: 'React Component',
                        type: 'concept',
                        strength: 0.9,
                        confidence: 0.85,
                        connections: ['node-2', 'node-3'],
                        properties: { language: 'typescript', framework: 'react' },
                        description: 'Reusable UI component in React framework'
                    },
                    {
                        id: 'node-2',
                        name: 'State Management',
                        type: 'pattern',
                        strength: 0.8,
                        confidence: 0.92,
                        connections: ['node-1', 'node-4'],
                        properties: { complexity: 'medium', usage: 'frequent' },
                        description: 'Pattern for managing component state'
                    },
                    {
                        id: 'node-3',
                        name: 'BaseWidget',
                        type: 'class',
                        strength: 0.95,
                        confidence: 0.98,
                        connections: ['node-1'],
                        properties: { package: '@theia/core', inheritance: 'Widget' },
                        description: 'Base class for Theia widgets'
                    },
                    {
                        id: 'node-4',
                        name: 'Event Handling',
                        type: 'concept',
                        strength: 0.7,
                        confidence: 0.78,
                        connections: ['node-2', 'node-5'],
                        properties: { complexity: 'low', frequency: 'high' },
                        description: 'Pattern for handling user interactions'
                    },
                    {
                        id: 'node-5',
                        name: 'Disposable Pattern',
                        type: 'pattern',
                        strength: 0.85,
                        confidence: 0.88,
                        connections: ['node-4'],
                        properties: { purpose: 'resource-management' },
                        description: 'Pattern for proper resource cleanup'
                    }
                ],
                relationships: [
                    { from: 'node-1', to: 'node-2', type: 'uses', strength: 0.8 },
                    { from: 'node-1', to: 'node-3', type: 'extends', strength: 0.9 },
                    { from: 'node-2', to: 'node-4', type: 'implements', strength: 0.7 },
                    { from: 'node-4', to: 'node-5', type: 'requires', strength: 0.6 }
                ]
            };
            this.update();
        }
        catch (error) {
            console.error('Failed to load knowledge graph:', error);
        }
    }
    async searchKnowledge(query) {
        var _a;
        if (!query.trim())
            return;
        try {
            // Simulate knowledge search
            const results = ((_a = this.knowledgeGraph) === null || _a === void 0 ? void 0 : _a.nodes.filter(node => {
                var _a;
                return node.name.toLowerCase().includes(query.toLowerCase()) ||
                    ((_a = node.description) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(query.toLowerCase())) ||
                    Object.values(node.properties).some(prop => String(prop).toLowerCase().includes(query.toLowerCase()));
            })) || [];
            const queryResult = {
                query,
                results,
                relevanceScore: results.length > 0 ? 0.85 : 0,
                timestamp: new Date().toLocaleTimeString()
            };
            this.queryResults = [queryResult, ...this.queryResults.slice(0, 4)]; // Keep last 5 searches
            this.update();
        }
        catch (error) {
            console.error('Failed to search knowledge:', error);
        }
    }
    selectNode(node) {
        this.selectedNode = node;
        this.update();
    }
    getNodeIcon(type) {
        switch (type) {
            case 'concept': return 'lightbulb';
            case 'relationship': return 'arrow-both';
            case 'pattern': return 'symbol-pattern';
            case 'file': return 'file';
            case 'function': return 'symbol-function';
            case 'class': return 'symbol-class';
            default: return 'circle-outline';
        }
    }
    getStrengthColor(strength) {
        if (strength >= 0.8)
            return 'strong';
        if (strength >= 0.6)
            return 'medium';
        return 'weak';
    }
    render() {
        return (React.createElement("div", { className: 'knowledge-explorer-widget' },
            React.createElement("div", { className: 'explorer-toolbar' },
                React.createElement("div", { className: 'view-controls' },
                    React.createElement("button", { className: `view-button ${this.viewMode === 'graph' ? 'active' : ''}`, onClick: () => { this.viewMode = 'graph'; this.update(); } },
                        React.createElement("i", { className: (0, browser_1.codicon)('graph-scatter') }),
                        "Graph"),
                    React.createElement("button", { className: `view-button ${this.viewMode === 'list' ? 'active' : ''}`, onClick: () => { this.viewMode = 'list'; this.update(); } },
                        React.createElement("i", { className: (0, browser_1.codicon)('list-tree') }),
                        "List"),
                    React.createElement("button", { className: `view-button ${this.viewMode === 'search' ? 'active' : ''}`, onClick: () => { this.viewMode = 'search'; this.update(); } },
                        React.createElement("i", { className: (0, browser_1.codicon)('search') }),
                        "Search")),
                React.createElement("div", { className: 'search-controls' },
                    React.createElement("input", { type: 'text', placeholder: 'Search knowledge...', value: this.searchQuery, onChange: (e) => {
                            this.searchQuery = e.target.value;
                            if (e.target.value) {
                                this.searchKnowledge(e.target.value);
                            }
                            this.update();
                        }, className: 'search-input' }),
                    React.createElement("button", { onClick: () => this.searchKnowledge(this.searchQuery), className: 'search-button' },
                        React.createElement("i", { className: (0, browser_1.codicon)('search') })))),
            React.createElement("div", { className: 'explorer-content' },
                this.viewMode === 'graph' && this.renderGraphView(),
                this.viewMode === 'list' && this.renderListView(),
                this.viewMode === 'search' && this.renderSearchView()),
            this.selectedNode && this.renderNodeDetails()));
    }
    renderGraphView() {
        if (!this.knowledgeGraph) {
            return (React.createElement("div", { className: 'loading-message' },
                React.createElement("i", { className: (0, browser_1.codicon)('loading') }),
                React.createElement("span", null, "Loading knowledge graph...")));
        }
        return (React.createElement("div", { className: 'graph-view' },
            React.createElement("div", { className: 'graph-canvas' },
                React.createElement("div", { className: 'graph-nodes' }, this.knowledgeGraph.nodes.map(node => {
                    var _a;
                    return (React.createElement("div", { key: node.id, className: `graph-node ${this.getStrengthColor(node.strength)} ${((_a = this.selectedNode) === null || _a === void 0 ? void 0 : _a.id) === node.id ? 'selected' : ''}`, onClick: () => this.selectNode(node), style: {
                            left: `${Math.random() * 60 + 20}%`,
                            top: `${Math.random() * 60 + 20}%`
                        } },
                        React.createElement("i", { className: (0, browser_1.codicon)(this.getNodeIcon(node.type)) }),
                        React.createElement("span", { className: 'node-label' }, node.name),
                        React.createElement("div", { className: 'node-strength' },
                            Math.round(node.strength * 100),
                            "%")));
                })))));
    }
    renderListView() {
        if (!this.knowledgeGraph)
            return null;
        return (React.createElement("div", { className: 'list-view' },
            React.createElement("div", { className: 'nodes-list' }, this.knowledgeGraph.nodes.map(node => {
                var _a;
                return (React.createElement("div", { key: node.id, className: `node-item ${((_a = this.selectedNode) === null || _a === void 0 ? void 0 : _a.id) === node.id ? 'selected' : ''}`, onClick: () => this.selectNode(node) },
                    React.createElement("div", { className: 'node-header' },
                        React.createElement("div", { className: 'node-info' },
                            React.createElement("i", { className: (0, browser_1.codicon)(this.getNodeIcon(node.type)) }),
                            React.createElement("span", { className: 'node-name' }, node.name),
                            React.createElement("span", { className: 'node-type' }, node.type)),
                        React.createElement("div", { className: 'node-metrics' },
                            React.createElement("span", { className: `strength ${this.getStrengthColor(node.strength)}` },
                                Math.round(node.strength * 100),
                                "%"),
                            React.createElement("span", { className: 'confidence' },
                                Math.round(node.confidence * 100),
                                "%"))),
                    node.description && (React.createElement("p", { className: 'node-description' }, node.description)),
                    React.createElement("div", { className: 'node-connections' },
                        React.createElement("i", { className: (0, browser_1.codicon)('references') }),
                        node.connections.length,
                        " connections")));
            }))));
    }
    renderSearchView() {
        return (React.createElement("div", { className: 'search-view' }, this.queryResults.length === 0 ? (React.createElement("div", { className: 'no-results' },
            React.createElement("i", { className: (0, browser_1.codicon)('search') }),
            React.createElement("span", null, "Enter a search query to explore knowledge"))) : (React.createElement("div", { className: 'search-results' }, this.queryResults.map((result, index) => (React.createElement("div", { key: index, className: 'query-result' },
            React.createElement("div", { className: 'result-header' },
                React.createElement("span", { className: 'query-text' },
                    "\"",
                    result.query,
                    "\""),
                React.createElement("span", { className: 'result-meta' },
                    result.results.length,
                    " results \u2022 ",
                    result.timestamp)),
            React.createElement("div", { className: 'result-nodes' }, result.results.map(node => (React.createElement("div", { key: node.id, className: 'result-node', onClick: () => this.selectNode(node) },
                React.createElement("i", { className: (0, browser_1.codicon)(this.getNodeIcon(node.type)) }),
                React.createElement("span", { className: 'node-name' }, node.name),
                React.createElement("span", { className: 'node-type' }, node.type))))))))))));
    }
    renderNodeDetails() {
        var _a;
        const node = this.selectedNode;
        const connectedNodes = ((_a = this.knowledgeGraph) === null || _a === void 0 ? void 0 : _a.nodes.filter(n => node.connections.includes(n.id))) || [];
        return (React.createElement("div", { className: 'node-details-panel' },
            React.createElement("div", { className: 'details-header' },
                React.createElement("h3", null,
                    React.createElement("i", { className: (0, browser_1.codicon)(this.getNodeIcon(node.type)) }),
                    node.name),
                React.createElement("button", { className: 'close-button', onClick: () => { this.selectedNode = undefined; this.update(); } },
                    React.createElement("i", { className: (0, browser_1.codicon)('close') }))),
            React.createElement("div", { className: 'details-content' },
                React.createElement("div", { className: 'node-metrics' },
                    React.createElement("div", { className: 'metric' },
                        React.createElement("span", { className: 'label' }, "Strength:"),
                        React.createElement("span", { className: `value ${this.getStrengthColor(node.strength)}` },
                            Math.round(node.strength * 100),
                            "%")),
                    React.createElement("div", { className: 'metric' },
                        React.createElement("span", { className: 'label' }, "Confidence:"),
                        React.createElement("span", { className: 'value' },
                            Math.round(node.confidence * 100),
                            "%")),
                    React.createElement("div", { className: 'metric' },
                        React.createElement("span", { className: 'label' }, "Type:"),
                        React.createElement("span", { className: 'value' }, node.type))),
                node.description && (React.createElement("div", { className: 'node-description' },
                    React.createElement("h4", null, "Description"),
                    React.createElement("p", null, node.description))),
                React.createElement("div", { className: 'node-properties' },
                    React.createElement("h4", null, "Properties"),
                    React.createElement("div", { className: 'properties-list' }, Object.entries(node.properties).map(([key, value]) => (React.createElement("div", { key: key, className: 'property-item' },
                        React.createElement("span", { className: 'property-key' },
                            key,
                            ":"),
                        React.createElement("span", { className: 'property-value' }, String(value))))))),
                connectedNodes.length > 0 && (React.createElement("div", { className: 'connected-nodes' },
                    React.createElement("h4", null, "Connected Nodes"),
                    React.createElement("div", { className: 'connections-list' }, connectedNodes.map(connectedNode => (React.createElement("div", { key: connectedNode.id, className: 'connection-item', onClick: () => this.selectNode(connectedNode) },
                        React.createElement("i", { className: (0, browser_1.codicon)(this.getNodeIcon(connectedNode.type)) }),
                        React.createElement("span", { className: 'connection-name' }, connectedNode.name),
                        React.createElement("span", { className: 'connection-type' }, connectedNode.type))))))))));
    }
    dispose() {
        super.dispose();
        this.toDispose.dispose();
    }
};
exports.KnowledgeExplorerWidget = KnowledgeExplorerWidget;
KnowledgeExplorerWidget.ID = 'cognitive.knowledge-explorer';
KnowledgeExplorerWidget.LABEL = nls_1.nls.localize('theia/ai/cognitive/knowledgeExplorer', 'Knowledge Explorer');
tslib_1.__decorate([
    (0, inversify_1.inject)(knowledge_management_service_1.KnowledgeManagementService),
    tslib_1.__metadata("design:type", Object)
], KnowledgeExplorerWidget.prototype, "knowledgeService", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(opencog_service_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], KnowledgeExplorerWidget.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], KnowledgeExplorerWidget.prototype, "init", null);
exports.KnowledgeExplorerWidget = KnowledgeExplorerWidget = KnowledgeExplorerWidget_1 = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], KnowledgeExplorerWidget);
//# sourceMappingURL=knowledge-explorer-widget.js.map