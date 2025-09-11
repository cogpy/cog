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
exports.CodeAnalysisAgent = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const agent_1 = require("@theia/ai-core/lib/common/agent");
const browser_1 = require("@theia/workspace/lib/browser");
const opencog_service_1 = require("../common/opencog-service");
/**
 * Server-side OpenCog-powered code analysis agent as specified in Phase 2 requirements
 */
let CodeAnalysisAgent = class CodeAnalysisAgent extends agent_1.Agent {
    constructor(opencog, workspace) {
        super('opencog-code-analysis', 'OpenCog Code Analysis', 'Cognitive code analysis using OpenCog reasoning');
        this.opencog = opencog;
        this.workspace = workspace;
    }
    async analyzeCode(fileUri) {
        const code = await this.workspace.readFile(fileUri);
        const atoms = this.extractCodeAtoms(code);
        // Add atoms to OpenCog AtomSpace
        for (const atom of atoms) {
            await this.opencog.addAtom(atom);
        }
        // Perform reasoning on the code
        const result = await this.opencog.reason({
            type: 'code-analysis',
            atoms,
            context: { fileUri, timestamp: Date.now() }
        });
        return result;
    }
    extractCodeAtoms(code) {
        const atoms = [];
        // Extract functions
        const functionMatches = code.match(/function\s+(\w+)/g) || [];
        for (const match of functionMatches) {
            const functionName = match.replace('function ', '');
            atoms.push({
                type: 'FunctionNode',
                name: functionName,
                truthValue: { strength: 0.9, confidence: 0.8 },
                outgoing: []
            });
        }
        // Extract classes
        const classMatches = code.match(/class\s+(\w+)/g) || [];
        for (const match of classMatches) {
            const className = match.replace('class ', '');
            atoms.push({
                type: 'ClassNode',
                name: className,
                truthValue: { strength: 0.95, confidence: 0.9 },
                outgoing: []
            });
        }
        return atoms;
    }
};
exports.CodeAnalysisAgent = CodeAnalysisAgent;
exports.CodeAnalysisAgent = CodeAnalysisAgent = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(opencog_service_1.OpenCogService)),
    tslib_1.__param(1, (0, inversify_1.inject)(browser_1.WorkspaceService)),
    tslib_1.__metadata("design:paramtypes", [Object, typeof (_a = typeof browser_1.WorkspaceService !== "undefined" && browser_1.WorkspaceService) === "function" ? _a : Object])
], CodeAnalysisAgent);
//# sourceMappingURL=code-analysis-agent.js.map