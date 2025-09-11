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
var MultiModalCognitiveWidget_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MultiModalCognitiveWidget = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const react_widget_1 = require("@theia/core/lib/browser/widgets/react-widget");
const core_1 = require("@theia/core");
const common_1 = require("../../common");
const React = tslib_1.__importStar(require("@theia/core/shared/react"));
const { useState, useEffect, useCallback } = React;
/**
 * Multi-Modal Cognitive Processing Widget for Phase 5 advanced features.
 * Provides interface for processing text, image, audio, and tensor data with 4 DoF.
 */
let MultiModalCognitiveWidget = MultiModalCognitiveWidget_1 = class MultiModalCognitiveWidget extends react_widget_1.ReactWidget {
    constructor() {
        super(...arguments);
        this.toDispose = new core_1.DisposableCollection();
    }
    init() {
        this.id = MultiModalCognitiveWidget_1.ID;
        this.title.label = MultiModalCognitiveWidget_1.LABEL;
        this.title.caption = 'Multi-modal cognitive processing and pattern recognition';
        this.title.closable = true;
        this.title.iconClass = 'fa fa-brain'; // Brain icon for cognitive processing
        this.update();
    }
    onCloseRequest() {
        this.toDispose.dispose();
        super.onCloseRequest();
    }
    render() {
        return React.createElement(MultiModalCognitiveComponent, { openCogService: this.openCogService });
    }
};
exports.MultiModalCognitiveWidget = MultiModalCognitiveWidget;
MultiModalCognitiveWidget.ID = 'multi-modal-cognitive-widget';
MultiModalCognitiveWidget.LABEL = 'Multi-Modal Cognitive Processing';
tslib_1.__decorate([
    (0, inversify_1.inject)(common_1.OpenCogService),
    tslib_1.__metadata("design:type", Object)
], MultiModalCognitiveWidget.prototype, "openCogService", void 0);
tslib_1.__decorate([
    (0, inversify_1.postConstruct)(),
    tslib_1.__metadata("design:type", Function),
    tslib_1.__metadata("design:paramtypes", []),
    tslib_1.__metadata("design:returntype", void 0)
], MultiModalCognitiveWidget.prototype, "init", null);
exports.MultiModalCognitiveWidget = MultiModalCognitiveWidget = MultiModalCognitiveWidget_1 = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], MultiModalCognitiveWidget);
const MultiModalCognitiveComponent = ({ openCogService }) => {
    const [selectedModality, setSelectedModality] = useState('text');
    const [processingData, setProcessingData] = useState([]);
    const [processingResults, setProcessingResults] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [stats, setStats] = useState(null);
    const [tensorShape, setTensorShape] = useState([1, 28, 28, 1]);
    const [attentionType, setAttentionType] = useState('cognitive');
    // Load statistics on component mount
    useEffect(() => {
        loadStats();
    }, []);
    const loadStats = useCallback(async () => {
        try {
            const stats = await openCogService.getMultiModalLearningStats();
            setStats(stats);
        }
        catch (error) {
            console.error('Error loading multi-modal stats:', error);
        }
    }, [openCogService]);
    const handleAddModalData = useCallback(async () => {
        const modalData = {
            id: `modal_${Date.now()}`,
            type: selectedModality,
            content: createModalContent(selectedModality, tensorShape),
            timestamp: Date.now()
        };
        setProcessingData(prev => [...prev, modalData]);
    }, [selectedModality, tensorShape]);
    const handleProcessBatch = useCallback(async () => {
        if (processingData.length === 0)
            return;
        setIsProcessing(true);
        try {
            // Process the multi-modal data
            const processed = await openCogService.processMultiModalBatch(processingData);
            // Recognize patterns
            const patterns = await openCogService.recognizeMultiModalPatterns({
                data: processed,
                options: {
                    crossModal: processed.length > 1,
                    fusionStrategy: 'attention',
                    maxResults: 10
                }
            });
            // Analyze context
            const context = await openCogService.analyzeMultiModalContext(processed);
            // Apply attention mechanism
            const attention = await openCogService.applyAttentionMechanism(processed, attentionType);
            setProcessingResults([
                { type: 'Processed Data', data: processed },
                { type: 'Pattern Recognition', data: patterns },
                { type: 'Context Analysis', data: context },
                { type: 'Attention Analysis', data: attention }
            ]);
            // Update stats
            await loadStats();
        }
        catch (error) {
            console.error('Error processing multi-modal data:', error);
        }
        finally {
            setIsProcessing(false);
        }
    }, [processingData, openCogService, attentionType, loadStats]);
    const handleClearData = useCallback(() => {
        setProcessingData([]);
        setProcessingResults([]);
    }, []);
    const handleTensorOperation = useCallback(async () => {
        if (processingData.length === 0)
            return;
        const tensorData = processingData.find(d => d.type === 'tensor');
        if (!tensorData)
            return;
        setIsProcessing(true);
        try {
            const processed = await openCogService.performTensorOperation(tensorData.content, 'attention', { attention: 'softmax' });
            setProcessingResults(prev => [...prev, {
                    type: 'Tensor Operation Result',
                    data: processed
                }]);
        }
        catch (error) {
            console.error('Error performing tensor operation:', error);
        }
        finally {
            setIsProcessing(false);
        }
    }, [processingData, openCogService]);
    return (React.createElement("div", { className: "multi-modal-cognitive-container", style: { padding: '16px', height: '100%', overflow: 'auto' } },
        React.createElement("div", { className: "header-section", style: { marginBottom: '20px' } },
            React.createElement("h3", { style: { color: '#007ACC', marginBottom: '8px' } }, "\uD83E\uDDE0 Multi-Modal Cognitive Processing"),
            React.createElement("p", { style: { fontSize: '14px', color: '#6A6A6A', marginBottom: '16px' } }, "Process and analyze text, image, audio, and tensor data with 4 degrees of freedom. Supports cross-modal pattern recognition and attention mechanisms."),
            stats && (React.createElement("div", { className: "stats-section", style: {
                    background: '#F8F9FA',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '16px'
                } },
                React.createElement("h4", { style: { margin: '0 0 8px 0', fontSize: '14px' } }, "Processing Statistics"),
                React.createElement("div", { style: { display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '12px' } },
                    React.createElement("span", null,
                        "\uD83D\uDCCA Total Records: ",
                        stats.totalMultiModalRecords),
                    React.createElement("span", null,
                        "\uD83D\uDD04 Cross-Modal Patterns: ",
                        stats.crossModalPatterns),
                    React.createElement("span", null,
                        "\uD83D\uDCC8 Text Accuracy: ",
                        (stats.processingAccuracy.text * 100).toFixed(1),
                        "%"),
                    React.createElement("span", null,
                        "\uD83D\uDDBC\uFE0F Image Accuracy: ",
                        (stats.processingAccuracy.image * 100).toFixed(1),
                        "%"))))),
        React.createElement("div", { className: "input-section", style: { marginBottom: '20px' } },
            React.createElement("h4", { style: { marginBottom: '12px', fontSize: '16px' } }, "Add Multi-Modal Data"),
            React.createElement("div", { style: { display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' } },
                React.createElement("label", null, "Modality:"),
                React.createElement("select", { value: selectedModality, onChange: (e) => setSelectedModality(e.target.value), style: { padding: '6px 8px', borderRadius: '4px', border: '1px solid #CCC' } },
                    React.createElement("option", { value: "text" }, "\uD83D\uDCDD Text"),
                    React.createElement("option", { value: "image" }, "\uD83D\uDDBC\uFE0F Image"),
                    React.createElement("option", { value: "audio" }, "\uD83D\uDD0A Audio"),
                    React.createElement("option", { value: "tensor" }, "\uD83E\uDDEE Tensor (4 DoF)"),
                    React.createElement("option", { value: "mixed" }, "\uD83D\uDD00 Mixed")),
                selectedModality === 'tensor' && (React.createElement("div", { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
                    React.createElement("label", null, "Shape:"),
                    React.createElement("input", { type: "text", value: tensorShape.join(','), onChange: (e) => {
                            const values = e.target.value.split(',').map(v => parseInt(v.trim()) || 1);
                            if (values.length === 4) {
                                setTensorShape(values);
                            }
                        }, placeholder: "batch,height,width,channels", style: { padding: '6px 8px', borderRadius: '4px', border: '1px solid #CCC', width: '150px' } }))),
                React.createElement("button", { onClick: handleAddModalData, style: {
                        padding: '6px 12px',
                        backgroundColor: '#007ACC',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    } }, "Add Data")),
            React.createElement("div", { style: { display: 'flex', gap: '12px', alignItems: 'center' } },
                React.createElement("label", null, "Attention Type:"),
                React.createElement("select", { value: attentionType, onChange: (e) => setAttentionType(e.target.value), style: { padding: '6px 8px', borderRadius: '4px', border: '1px solid #CCC' } },
                    React.createElement("option", { value: "spatial" }, "\uD83D\uDDFA\uFE0F Spatial"),
                    React.createElement("option", { value: "temporal" }, "\u23F0 Temporal"),
                    React.createElement("option", { value: "cross-modal" }, "\uD83D\uDD04 Cross-Modal"),
                    React.createElement("option", { value: "cognitive" }, "\uD83E\uDDE0 Cognitive")))),
        React.createElement("div", { className: "data-section", style: { marginBottom: '20px' } },
            React.createElement("h4", { style: { marginBottom: '12px', fontSize: '16px' } },
                "Current Data (",
                processingData.length,
                " items)"),
            processingData.length > 0 ? (React.createElement("div", { style: {
                    background: '#F8F9FA',
                    padding: '12px',
                    borderRadius: '6px',
                    maxHeight: '150px',
                    overflow: 'auto'
                } }, processingData.map((data, index) => (React.createElement("div", { key: index, style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px',
                    borderBottom: index < processingData.length - 1 ? '1px solid #DDD' : 'none'
                } },
                React.createElement("span", null,
                    getModalityIcon(data.type),
                    " ",
                    data.type,
                    " - ",
                    data.id),
                React.createElement("span", { style: { fontSize: '12px', color: '#666' } }, new Date(data.timestamp || 0).toLocaleTimeString())))))) : (React.createElement("p", { style: { color: '#999', fontStyle: 'italic' } }, "No data added yet"))),
        React.createElement("div", { className: "actions-section", style: { marginBottom: '20px' } },
            React.createElement("div", { style: { display: 'flex', gap: '12px' } },
                React.createElement("button", { onClick: handleProcessBatch, disabled: processingData.length === 0 || isProcessing, style: {
                        padding: '8px 16px',
                        backgroundColor: processingData.length > 0 && !isProcessing ? '#28A745' : '#6C757D',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: processingData.length > 0 && !isProcessing ? 'pointer' : 'not-allowed'
                    } }, isProcessing ? '⏳ Processing...' : '🚀 Process Multi-Modal Data'),
                React.createElement("button", { onClick: handleTensorOperation, disabled: !processingData.some(d => d.type === 'tensor') || isProcessing, style: {
                        padding: '8px 16px',
                        backgroundColor: processingData.some(d => d.type === 'tensor') && !isProcessing ? '#FD7E14' : '#6C757D',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: processingData.some(d => d.type === 'tensor') && !isProcessing ? 'pointer' : 'not-allowed'
                    } }, "\uD83E\uDDEE Tensor Operation"),
                React.createElement("button", { onClick: handleClearData, style: {
                        padding: '8px 16px',
                        backgroundColor: '#DC3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    } }, "\uD83D\uDDD1\uFE0F Clear Data"))),
        React.createElement("div", { className: "results-section" },
            React.createElement("h4", { style: { marginBottom: '12px', fontSize: '16px' } },
                "Processing Results (",
                processingResults.length,
                ")"),
            processingResults.length > 0 ? (React.createElement("div", { style: { maxHeight: '400px', overflow: 'auto' } }, processingResults.map((result, index) => (React.createElement("div", { key: index, style: {
                    marginBottom: '16px',
                    background: '#FFFFFF',
                    border: '1px solid #DDD',
                    borderRadius: '6px',
                    padding: '12px'
                } },
                React.createElement("h5", { style: {
                        margin: '0 0 8px 0',
                        fontSize: '14px',
                        color: '#495057',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    } },
                    getResultIcon(result.type),
                    " ",
                    result.type),
                React.createElement("pre", { style: {
                        background: '#F8F9FA',
                        padding: '8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        overflow: 'auto',
                        maxHeight: '200px',
                        whiteSpace: 'pre-wrap'
                    } }, JSON.stringify(result.data, null, 2))))))) : (React.createElement("p", { style: { color: '#999', fontStyle: 'italic' } }, "No processing results yet")))));
};
// Helper functions
function createModalContent(modality, tensorShape) {
    switch (modality) {
        case 'text':
            return {
                text: `Sample text data for cognitive processing. Timestamp: ${Date.now()}`,
                language: 'en',
                format: 'plain'
            };
        case 'image':
            return {
                data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
                format: 'png',
                width: 1,
                height: 1,
                channels: 3,
                description: 'Sample image data'
            };
        case 'audio':
            return {
                data: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmgYOsbs2vPX',
                format: 'wav',
                duration: 1.0,
                sampleRate: 44100,
                channels: 1,
                transcript: 'Sample audio data'
            };
        case 'tensor':
            const totalSize = tensorShape.reduce((product, dim) => product * dim, 1);
            return {
                data: new Float32Array(totalSize).map(() => Math.random()),
                shape: tensorShape,
                dtype: 'float32',
                description: `Sample tensor data with shape ${tensorShape.join('x')}`
            };
        case 'mixed':
            return {
                components: [
                    {
                        id: `text_${Date.now()}`,
                        type: 'text',
                        content: createModalContent('text', tensorShape),
                        timestamp: Date.now()
                    },
                    {
                        id: `image_${Date.now()}`,
                        type: 'image',
                        content: createModalContent('image', tensorShape),
                        timestamp: Date.now()
                    }
                ],
                fusionStrategy: 'attention'
            };
        default:
            return {};
    }
}
function getModalityIcon(modality) {
    switch (modality) {
        case 'text': return '📝';
        case 'image': return '🖼️';
        case 'audio': return '🔊';
        case 'tensor': return '🧮';
        case 'mixed': return '🔀';
        default: return '❓';
    }
}
function getResultIcon(resultType) {
    switch (resultType) {
        case 'Processed Data': return '⚙️';
        case 'Pattern Recognition': return '🔍';
        case 'Context Analysis': return '🎯';
        case 'Attention Analysis': return '👁️';
        case 'Tensor Operation Result': return '🧮';
        default: return '📊';
    }
}
//# sourceMappingURL=multi-modal-cognitive-widget.js.map