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
exports.CodeAnalysisReasoningEngine = exports.PatternMatchingEngine = exports.PLNReasoningEngine = void 0;
var pln_reasoning_engine_1 = require("./pln-reasoning-engine");
Object.defineProperty(exports, "PLNReasoningEngine", { enumerable: true, get: function () { return pln_reasoning_engine_1.PLNReasoningEngine; } });
var pattern_matching_engine_1 = require("./pattern-matching-engine");
Object.defineProperty(exports, "PatternMatchingEngine", { enumerable: true, get: function () { return pattern_matching_engine_1.PatternMatchingEngine; } });
var code_analysis_reasoning_engine_1 = require("./code-analysis-reasoning-engine");
Object.defineProperty(exports, "CodeAnalysisReasoningEngine", { enumerable: true, get: function () { return code_analysis_reasoning_engine_1.CodeAnalysisReasoningEngine; } });
//# sourceMappingURL=index.js.map