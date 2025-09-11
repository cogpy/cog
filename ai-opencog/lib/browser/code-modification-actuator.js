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
var _a, _b, _c;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeModificationActuator = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const editor_manager_1 = require("@theia/editor/lib/browser/editor-manager");
const file_service_1 = require("@theia/filesystem/lib/browser/file-service");
const monaco_editor_1 = require("@theia/monaco/lib/browser/monaco-editor");
const workspace_service_1 = require("@theia/workspace/lib/browser/workspace-service");
const uri_1 = tslib_1.__importDefault(require("@theia/core/lib/common/uri"));
const monaco = tslib_1.__importStar(require("@theia/monaco-editor-core"));
/**
 * Executes code modification operations including refactoring and automated code changes
 */
let CodeModificationActuator = class CodeModificationActuator {
    constructor(editorManager, fileService, workspace) {
        this.editorManager = editorManager;
        this.fileService = fileService;
        this.workspace = workspace;
    }
    async execute(parameters) {
        try {
            switch (parameters.type) {
                case 'rename':
                    return this.performRename(parameters);
                case 'extract-method':
                    return this.performExtractMethod(parameters);
                case 'inline':
                    return this.performInline(parameters);
                case 'move':
                    return this.performMove(parameters);
                case 'change-signature':
                    return this.performChangeSignature(parameters);
                default:
                    return {
                        success: false,
                        message: `Unsupported refactoring type: ${parameters.type}`
                    };
            }
        }
        catch (error) {
            return {
                success: false,
                message: `Error executing refactoring: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async isAvailable() {
        return true; // Code modification is always available
    }
    async performRename(operation) {
        const { target, parameters } = operation;
        const { oldName, newName, fileUri } = parameters;
        if (!oldName || !newName) {
            return {
                success: false,
                message: 'Rename operation requires oldName and newName parameters'
            };
        }
        const changes = [];
        try {
            if (fileUri) {
                // Single file rename
                const result = await this.renameInFile(fileUri, oldName, newName, operation.preview);
                changes.push(...result.changes);
            }
            else {
                // Workspace-wide rename
                const workspaceResult = await this.renameInWorkspace(oldName, newName, operation.scope, operation.preview);
                changes.push(...workspaceResult.changes);
            }
            return {
                success: true,
                message: `Successfully renamed '${oldName}' to '${newName}'`,
                changes,
                metadata: {
                    operation: 'rename',
                    filesModified: changes.length,
                    preview: operation.preview
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Rename operation failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async performExtractMethod(operation) {
        const { parameters } = operation;
        const { fileUri, startLine, endLine, methodName, visibility = 'private' } = parameters;
        if (!fileUri || startLine === undefined || endLine === undefined || !methodName) {
            return {
                success: false,
                message: 'Extract method requires fileUri, startLine, endLine, and methodName parameters'
            };
        }
        try {
            const editor = await this.getOrOpenEditor(fileUri);
            if (!editor) {
                return {
                    success: false,
                    message: 'Could not open file for extraction'
                };
            }
            const model = editor.getControl().getModel();
            if (!model) {
                return {
                    success: false,
                    message: 'Could not access file content'
                };
            }
            // Extract the selected lines
            const selectedCode = model.getValueInRange({
                startLineNumber: startLine,
                startColumn: 1,
                endLineNumber: endLine,
                endColumn: model.getLineMaxColumn(endLine)
            });
            // Detect parameters needed for the extracted method
            const extractedParameters = this.detectMethodParameters(selectedCode, model, startLine, endLine);
            const methodSignature = `${visibility} ${methodName}(${extractedParameters.join(', ')})`;
            // Create the new method
            const extractedMethod = this.generateExtractedMethod(methodSignature, selectedCode, model.getLanguageId());
            if (operation.preview) {
                return {
                    success: true,
                    message: 'Extract method preview generated',
                    changes: [{
                            type: 'extract-method-preview',
                            originalCode: selectedCode,
                            extractedMethod,
                            methodCall: `${methodName}(${extractedParameters.map(p => p.split(' ')[1]).join(', ')});`
                        }],
                    metadata: { preview: true }
                };
            }
            // Apply the extraction
            await this.applyExtractMethod(editor, startLine, endLine, extractedMethod, methodName, extractedParameters);
            return {
                success: true,
                message: `Successfully extracted method '${methodName}'`,
                changes: [{
                        type: 'extract-method',
                        fileUri,
                        methodName,
                        linesExtracted: endLine - startLine + 1
                    }],
                metadata: {
                    operation: 'extract-method',
                    methodName,
                    extractedLines: endLine - startLine + 1
                }
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Extract method operation failed: ${error}`,
                metadata: { error: error instanceof Error ? error.message : String(error) }
            };
        }
    }
    async performInline(operation) {
        const { parameters } = operation;
        const { fileUri, methodName, inline = 'all' } = parameters;
        // This is a simplified inline implementation
        // In a real implementation, you'd need sophisticated analysis to inline method calls
        return {
            success: false,
            message: 'Inline refactoring not yet implemented - requires advanced code analysis',
            metadata: { operation: 'inline', status: 'not-implemented' }
        };
    }
    async performMove(operation) {
        const { parameters } = operation;
        const { sourceFile, targetFile, elementName } = parameters;
        // This is a simplified move implementation
        // In practice, you'd need to handle imports, dependencies, etc.
        return {
            success: false,
            message: 'Move refactoring not yet implemented - requires dependency analysis',
            metadata: { operation: 'move', status: 'not-implemented' }
        };
    }
    async performChangeSignature(operation) {
        const { parameters } = operation;
        const { fileUri, methodName, newSignature } = parameters;
        // This is a simplified signature change implementation
        // In practice, you'd need to update all call sites
        return {
            success: false,
            message: 'Change signature refactoring not yet implemented - requires call site analysis',
            metadata: { operation: 'change-signature', status: 'not-implemented' }
        };
    }
    async renameInFile(fileUri, oldName, newName, preview = false) {
        const changes = [];
        try {
            const uri = new uri_1.default(fileUri);
            const editor = await this.getOrOpenEditor(fileUri);
            if (editor) {
                const model = editor.getControl().getModel();
                if (model) {
                    const content = model.getValue();
                    const regex = new RegExp(`\\b${this.escapeRegExp(oldName)}\\b`, 'g');
                    let match;
                    const replacements = [];
                    while ((match = regex.exec(content)) !== null) {
                        const position = model.getPositionAt(match.index);
                        const endPosition = model.getPositionAt(match.index + match[0].length);
                        replacements.push({
                            range: new monaco.Range(position.lineNumber, position.column, endPosition.lineNumber, endPosition.column),
                            text: newName
                        });
                    }
                    if (!preview && replacements.length > 0) {
                        model.pushEditOperations([], replacements, () => null);
                    }
                    changes.push({
                        type: 'rename',
                        fileUri,
                        replacements: replacements.length,
                        preview
                    });
                }
            }
        }
        catch (error) {
            console.error('Error renaming in file:', error);
        }
        return { changes };
    }
    async renameInWorkspace(oldName, newName, scope = 'workspace', preview = false) {
        const changes = [];
        try {
            const workspaceRoots = this.workspace.tryGetRoots();
            for (const root of workspaceRoots) {
                const files = await this.findFilesInDirectory(root.resource);
                for (const file of files) {
                    const fileResult = await this.renameInFile(file.toString(), oldName, newName, preview);
                    changes.push(...fileResult.changes);
                }
            }
        }
        catch (error) {
            console.error('Error renaming in workspace:', error);
        }
        return { changes };
    }
    async findFilesInDirectory(directory) {
        const files = [];
        try {
            const stat = await this.fileService.resolve(directory);
            if (stat.isDirectory && stat.children) {
                for (const child of stat.children) {
                    if (child.isDirectory) {
                        const subFiles = await this.findFilesInDirectory(child.resource);
                        files.push(...subFiles);
                    }
                    else if (this.isTextFile(child.resource.toString())) {
                        files.push(child.resource);
                    }
                }
            }
        }
        catch (error) {
            console.error('Error finding files:', error);
        }
        return files;
    }
    isTextFile(uri) {
        const textExtensions = ['.ts', '.js', '.java', '.py', '.cpp', '.c', '.cs', '.go', '.rs', '.php', '.rb'];
        return textExtensions.some(ext => uri.toLowerCase().endsWith(ext));
    }
    async getOrOpenEditor(fileUri) {
        const uri = new uri_1.default(fileUri);
        // Try to get existing editor
        const existingEditor = this.editorManager.all.find(editor => editor.editor.uri.toString() === uri.toString());
        if (existingEditor && existingEditor.editor instanceof monaco_editor_1.MonacoEditor) {
            return existingEditor.editor;
        }
        // Open new editor
        try {
            const editorWidget = await this.editorManager.open(uri);
            return editorWidget.editor instanceof monaco_editor_1.MonacoEditor ? editorWidget.editor : undefined;
        }
        catch (error) {
            console.error('Error opening editor:', error);
            return undefined;
        }
    }
    detectMethodParameters(code, model, startLine, endLine) {
        // Simplified parameter detection - would need more sophisticated analysis
        const parameters = [];
        const variableRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g;
        const declaredVariables = new Set();
        const usedVariables = new Set();
        // Get variables declared before the selected code
        for (let line = 1; line < startLine; line++) {
            const lineContent = model.getLineContent(line);
            const declarations = lineContent.match(/(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g);
            if (declarations) {
                declarations.forEach(decl => {
                    const varName = decl.split(/\s+/).pop();
                    if (varName)
                        declaredVariables.add(varName);
                });
            }
        }
        // Find variables used in the selected code
        let match;
        while ((match = variableRegex.exec(code)) !== null) {
            usedVariables.add(match[1]);
        }
        // Parameters are variables used but not declared in the selection
        usedVariables.forEach(varName => {
            if (declaredVariables.has(varName)) {
                parameters.push(`unknown ${varName}`); // Would need type detection
            }
        });
        return parameters;
    }
    generateExtractedMethod(signature, code, languageId) {
        const indent = '    ';
        const lines = code.split('\n').map(line => indent + line);
        switch (languageId) {
            case 'typescript':
            case 'javascript':
                return `\n${indent}${signature} {\n${lines.join('\n')}\n${indent}}\n`;
            case 'java':
                return `\n${indent}${signature} {\n${lines.join('\n')}\n${indent}}\n`;
            case 'python':
                return `\n${indent.substring(0, 4)}def ${signature.split(' ').pop()}:\n${lines.join('\n')}\n`;
            default:
                return `\n${indent}${signature} {\n${lines.join('\n')}\n${indent}}\n`;
        }
    }
    async applyExtractMethod(editor, startLine, endLine, extractedMethod, methodName, parameters) {
        const model = editor.getControl().getModel();
        if (!model)
            return;
        // Replace selected code with method call
        const methodCall = `${methodName}(${parameters.map(p => p.split(' ')[1] || '').join(', ')});`;
        const range = new monaco.Range(startLine, 1, endLine, model.getLineMaxColumn(endLine));
        // Find insertion point for the new method (end of class or file)
        const insertionLine = this.findMethodInsertionPoint(model);
        const insertionRange = new monaco.Range(insertionLine, model.getLineMaxColumn(insertionLine), insertionLine, model.getLineMaxColumn(insertionLine));
        // Apply both changes
        model.pushEditOperations([], [
            { range, text: '    ' + methodCall },
            { range: insertionRange, text: extractedMethod }
        ], () => null);
    }
    findMethodInsertionPoint(model) {
        // Simple heuristic: find last closing brace or end of file
        const content = model.getValue();
        const lines = content.split('\n');
        for (let i = lines.length - 1; i >= 0; i--) {
            if (lines[i].trim() === '}') {
                return i; // Insert before the last closing brace
            }
        }
        return lines.length; // Insert at end of file
    }
    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
};
exports.CodeModificationActuator = CodeModificationActuator;
exports.CodeModificationActuator = CodeModificationActuator = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(editor_manager_1.EditorManager)),
    tslib_1.__param(1, (0, inversify_1.inject)(file_service_1.FileService)),
    tslib_1.__param(2, (0, inversify_1.inject)(workspace_service_1.Workspace)),
    tslib_1.__metadata("design:paramtypes", [typeof (_a = typeof editor_manager_1.EditorManager !== "undefined" && editor_manager_1.EditorManager) === "function" ? _a : Object, typeof (_b = typeof file_service_1.FileService !== "undefined" && file_service_1.FileService) === "function" ? _b : Object, typeof (_c = typeof workspace_service_1.Workspace !== "undefined" && workspace_service_1.Workspace) === "function" ? _c : Object])
], CodeModificationActuator);
//# sourceMappingURL=code-modification-actuator.js.map