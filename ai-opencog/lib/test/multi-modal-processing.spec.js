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
const multi_modal_processing_service_1 = require("../node/multi-modal-processing-service");
describe('Multi-Modal Cognitive Processing - Phase 5', () => {
    let multiModalService;
    beforeEach(() => {
        multiModalService = new multi_modal_processing_service_1.MultiModalProcessingService();
    });
    describe('Multi-Modal Data Processing', () => {
        it('should process text data', async () => {
            var _a;
            const textData = {
                id: 'test-text-1',
                type: 'text',
                content: {
                    text: 'This is a test text for cognitive processing.',
                    language: 'en',
                    format: 'plain'
                },
                timestamp: Date.now()
            };
            const result = await multiModalService.processMultiModalData(textData);
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('text');
            (0, chai_1.expect)((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.cognitiveAnnotations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.content.semanticAnnotations).to.be.an('array');
        });
        it('should process image data', async () => {
            var _a;
            const imageData = {
                id: 'test-image-1',
                type: 'image',
                content: {
                    data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
                    format: 'png',
                    width: 1,
                    height: 1,
                    channels: 3,
                    description: 'Test image'
                },
                timestamp: Date.now()
            };
            const result = await multiModalService.processMultiModalData(imageData);
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('image');
            (0, chai_1.expect)((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.cognitiveAnnotations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.content.features).to.be.an('array');
        });
        it('should process audio data', async () => {
            var _a;
            const audioData = {
                id: 'test-audio-1',
                type: 'audio',
                content: {
                    data: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmgYOsbs2vPX',
                    format: 'wav',
                    duration: 1.0,
                    sampleRate: 44100,
                    channels: 1,
                    transcript: 'Test audio'
                },
                timestamp: Date.now()
            };
            const result = await multiModalService.processMultiModalData(audioData);
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('audio');
            (0, chai_1.expect)((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.cognitiveAnnotations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.content.features).to.be.an('array');
        });
        it('should process tensor data with 4 degrees of freedom', async () => {
            var _a;
            const tensorShape = [2, 28, 28, 3];
            const totalSize = tensorShape.reduce((product, dim) => product * dim, 1);
            const tensorData = {
                id: 'test-tensor-1',
                type: 'tensor',
                content: {
                    data: new Float32Array(totalSize).map(() => Math.random()),
                    shape: tensorShape,
                    dtype: 'float32',
                    description: 'Test tensor with 4 DoF'
                },
                timestamp: Date.now()
            };
            const result = await multiModalService.processMultiModalData(tensorData);
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.type).to.equal('tensor');
            (0, chai_1.expect)((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.cognitiveAnnotations).to.have.length.greaterThan(0);
            const processedTensor = result.content;
            (0, chai_1.expect)(processedTensor.shape).to.deep.equal(tensorShape);
            (0, chai_1.expect)(processedTensor.operations).to.have.length.greaterThan(0);
        });
    });
    describe('Tensor Operations', () => {
        it('should perform convolution operation', async () => {
            const tensorData = {
                data: new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9]),
                shape: [1, 3, 3, 1],
                dtype: 'float32',
                description: 'Test tensor for convolution'
            };
            const result = await multiModalService.performTensorOperation(tensorData, 'convolution', { kernelSize: 3, stride: 1 });
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.operations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.operations[0].type).to.equal('convolution');
        });
        it('should perform attention operation', async () => {
            const tensorData = {
                data: new Float32Array([0.1, 0.5, 0.3, 0.8, 0.2]),
                shape: [1, 1, 1, 5],
                dtype: 'float32',
                description: 'Test tensor for attention'
            };
            const result = await multiModalService.performTensorOperation(tensorData, 'attention', { attention: 'softmax' });
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.operations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.operations[0].type).to.equal('attention');
            // Check that attention weights sum approximately to 1
            const attentionData = Array.from(result.data);
            const sum = attentionData.reduce((acc, val) => acc + val, 0);
            (0, chai_1.expect)(sum).to.be.closeTo(1.0, 0.1);
        });
        it('should fuse multiple tensors', async () => {
            const tensor1 = {
                data: new Float32Array([1, 2, 3, 4]),
                shape: [1, 2, 2, 1],
                dtype: 'float32',
                description: 'First tensor'
            };
            const tensor2 = {
                data: new Float32Array([5, 6, 7, 8]),
                shape: [1, 2, 2, 1],
                dtype: 'float32',
                description: 'Second tensor'
            };
            const result = await multiModalService.fuseTensorData([tensor1, tensor2], 'addition');
            (0, chai_1.expect)(result).to.not.be.undefined;
            (0, chai_1.expect)(result.shape).to.deep.equal([1, 2, 2, 1]);
            (0, chai_1.expect)(result.operations).to.have.length.greaterThan(0);
            (0, chai_1.expect)(result.operations[0].type).to.equal('fusion');
            // Check that the result is element-wise addition
            const resultData = Array.from(result.data);
            (0, chai_1.expect)(resultData).to.deep.equal([6, 8, 10, 12]);
        });
    });
    describe('Multi-Modal Pattern Recognition', () => {
        it('should recognize patterns in single modality', async () => {
            const testData = [
                {
                    id: 'pattern-test-1',
                    type: 'text',
                    content: {
                        text: 'function analyze() { return pattern; }',
                        language: 'javascript',
                        format: 'code'
                    },
                    timestamp: Date.now()
                }
            ];
            const input = {
                data: testData,
                options: {
                    maxResults: 5,
                    minConfidence: 0.5
                }
            };
            const results = await multiModalService.recognizeMultiModalPatterns(input);
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results).to.have.length.greaterThan(0);
            (0, chai_1.expect)(results[0].pattern).to.not.be.undefined;
            (0, chai_1.expect)(results[0].confidence).to.be.a('number');
            (0, chai_1.expect)(results[0].modalities).to.include('text');
        });
        it('should recognize cross-modal patterns', async () => {
            var _a;
            const testData = [
                {
                    id: 'cross-modal-1',
                    type: 'text',
                    content: {
                        text: 'Image analysis code',
                        language: 'en',
                        format: 'plain'
                    },
                    timestamp: Date.now()
                },
                {
                    id: 'cross-modal-2',
                    type: 'image',
                    content: {
                        data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
                        format: 'png',
                        width: 1,
                        height: 1,
                        description: 'Analysis result'
                    },
                    timestamp: Date.now()
                }
            ];
            const input = {
                data: testData,
                options: {
                    crossModal: true,
                    fusionStrategy: 'attention'
                }
            };
            const results = await multiModalService.recognizeMultiModalPatterns(input);
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results).to.have.length.greaterThan(0);
            // Should have at least one cross-modal pattern
            const crossModalPattern = results.find(r => r.modalities.length > 1);
            (0, chai_1.expect)(crossModalPattern).to.not.be.undefined;
            (0, chai_1.expect)((_a = crossModalPattern.metadata) === null || _a === void 0 ? void 0 : _a.crossModalCorrelation).to.be.a('number');
        });
    });
    describe('Multi-Modal Batch Processing', () => {
        it('should process batch of multi-modal data', async () => {
            const batchData = [
                {
                    id: 'batch-1',
                    type: 'text',
                    content: {
                        text: 'First text item',
                        language: 'en',
                        format: 'plain'
                    },
                    timestamp: Date.now()
                },
                {
                    id: 'batch-2',
                    type: 'tensor',
                    content: {
                        data: new Float32Array([1, 2, 3, 4]),
                        shape: [1, 2, 2, 1],
                        dtype: 'float32',
                        description: 'Batch tensor'
                    },
                    timestamp: Date.now()
                }
            ];
            const results = await multiModalService.processMultiModalBatch(batchData);
            (0, chai_1.expect)(results).to.be.an('array');
            (0, chai_1.expect)(results).to.have.length(2);
            (0, chai_1.expect)(results[0].type).to.equal('text');
            (0, chai_1.expect)(results[1].type).to.equal('tensor');
            // All items should be processed
            results.forEach(result => {
                var _a;
                (0, chai_1.expect)((_a = result.metadata) === null || _a === void 0 ? void 0 : _a.cognitiveAnnotations).to.have.length.greaterThan(0);
            });
        });
    });
    describe('Learning Statistics', () => {
        it('should return multi-modal learning statistics', async () => {
            // Process some data first to generate stats
            const testData = {
                id: 'stats-test',
                type: 'text',
                content: {
                    text: 'Stats test data',
                    language: 'en',
                    format: 'plain'
                },
                timestamp: Date.now()
            };
            await multiModalService.processMultiModalData(testData);
            const stats = multiModalService.getMultiModalLearningStats();
            (0, chai_1.expect)(stats).to.not.be.undefined;
            (0, chai_1.expect)(stats.totalMultiModalRecords).to.be.a('number');
            (0, chai_1.expect)(stats.modalityDistribution).to.be.an('object');
            (0, chai_1.expect)(stats.crossModalPatterns).to.be.a('number');
            (0, chai_1.expect)(stats.processingAccuracy).to.be.an('object');
            // Check that text modality was processed
            (0, chai_1.expect)(stats.modalityDistribution.text).to.be.greaterThan(0);
            (0, chai_1.expect)(stats.processingAccuracy.text).to.be.a('number');
        });
    });
    describe('Tensor Shape Validation', () => {
        it('should enforce 4 degrees of freedom for tensors', async () => {
            const invalidTensor = {
                data: new Float32Array([1, 2, 3]),
                shape: [3], // Invalid: only 1 dimension
                dtype: 'float32',
                description: 'Invalid tensor'
            };
            try {
                await multiModalService.processTensorData(invalidTensor);
                chai_1.expect.fail('Should have thrown error for invalid tensor shape');
            }
            catch (error) {
                (0, chai_1.expect)(error.message).to.include('4 degrees of freedom');
            }
        });
        it('should accept valid 4D tensor shapes', async () => {
            const validShapes = [
                [1, 28, 28, 1], // Single image, grayscale
                [32, 224, 224, 3], // Batch of RGB images
                [8, 10, 10, 64], // Feature maps
                [2, 1, 1, 512] // Batch of feature vectors
            ];
            for (const shape of validShapes) {
                const tensorData = {
                    data: new Float32Array(shape.reduce((product, dim) => product * dim, 1)),
                    shape,
                    dtype: 'float32',
                    description: `Valid tensor ${shape.join('x')}`
                };
                const result = await multiModalService.processTensorData(tensorData);
                (0, chai_1.expect)(result).to.not.be.undefined;
                (0, chai_1.expect)(result.shape).to.deep.equal(shape);
            }
        });
    });
});
//# sourceMappingURL=multi-modal-processing.spec.js.map