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
exports.AbductiveReasoningServiceImpl = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const reasoning_engines_1 = require("./reasoning-engines");
/**
 * Implementation of AbductiveReasoningService using OpenCog PLN reasoning
 */
let AbductiveReasoningServiceImpl = class AbductiveReasoningServiceImpl {
    constructor(reasoningEngine) {
        this.reasoningEngine = reasoningEngine;
    }
    async generateBugHypotheses(symptoms) {
        try {
            // Convert symptoms to atoms for abductive reasoning
            const symptomAtoms = symptoms.map(symptom => this.convertSymptomToAtom(symptom));
            const query = {
                type: 'abductive',
                atoms: symptomAtoms,
                parameters: {
                    domain: 'debugging',
                    maxHypotheses: 10,
                    includeCommonBugs: true
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Convert reasoning results to bug hypotheses
            return this.extractBugHypotheses(result.conclusion || [], symptoms);
        }
        catch (error) {
            return [{
                    hypothesis: `Failed to generate bug hypotheses: ${error.message}`,
                    plausibility: 0,
                    evidence: [],
                    testableConditions: []
                }];
        }
    }
    async suggestCreativeSolutions(problem, constraints) {
        try {
            // Create problem atom and constraint atoms
            const problemAtom = this.createProblemAtom(problem);
            const constraintAtoms = (constraints || []).map(c => this.createConstraintAtom(c));
            const query = {
                type: 'abductive',
                atoms: [problemAtom, ...constraintAtoms],
                parameters: {
                    creativityMode: true,
                    diversitySeeking: true,
                    analogicalReasoning: true
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Extract creative solutions from hypotheses
            const solutions = this.extractCreativeSolutions(result.conclusion || [], problem);
            const creativity = this.calculateCreativityScore(solutions, problem);
            return { solutions, creativity };
        }
        catch (error) {
            return {
                solutions: [`Consider breaking down the problem: ${problem}`],
                creativity: 0.1
            };
        }
    }
    async proposeArchitectureOptimizations(architecture) {
        try {
            // Convert architecture to atoms
            const archAtoms = this.convertArchitectureToAtoms(architecture);
            const query = {
                type: 'abductive',
                atoms: archAtoms,
                parameters: {
                    domain: 'architecture',
                    optimizationFocus: ['performance', 'maintainability', 'scalability'],
                    considerPatterns: true
                }
            };
            const result = await this.reasoningEngine.reason(query);
            // Extract optimization proposals
            const optimizations = this.extractArchitectureOptimizations(result.conclusion || [], architecture);
            const impact = this.calculateOptimizationImpact(optimizations);
            return { optimizations, impact };
        }
        catch (error) {
            return {
                optimizations: [],
                impact: 0
            };
        }
    }
    /**
     * Convert symptom to atom for reasoning
     */
    convertSymptomToAtom(symptom) {
        const symptomDescription = typeof symptom === 'string' ? symptom : JSON.stringify(symptom);
        return {
            type: 'EvaluationLink',
            name: `symptom_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            truthValue: { strength: 0.9, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'exhibits_symptom' },
                { type: 'ConceptNode', name: symptomDescription }
            ],
            metadata: { symptom }
        };
    }
    /**
     * Extract bug hypotheses from reasoning conclusions
     */
    extractBugHypotheses(conclusions, symptoms) {
        const hypotheses = [];
        for (const conclusion of conclusions) {
            const hypothesis = this.conclusionToBugHypothesis(conclusion, symptoms);
            if (hypothesis) {
                hypotheses.push(hypothesis);
            }
        }
        // Add common bug pattern hypotheses if few were generated
        if (hypotheses.length < 3) {
            hypotheses.push(...this.generateCommonBugHypotheses(symptoms));
        }
        // Sort by plausibility
        return hypotheses.sort((a, b) => b.plausibility - a.plausibility);
    }
    /**
     * Convert reasoning conclusion to bug hypothesis
     */
    conclusionToBugHypothesis(conclusion, symptoms) {
        var _a;
        const plausibility = ((_a = conclusion.truthValue) === null || _a === void 0 ? void 0 : _a.strength) || 0.5;
        // Generate hypothesis based on conclusion type and content
        let hypothesis;
        let evidence = [];
        let testableConditions = [];
        switch (conclusion.type) {
            case 'ImplicationLink':
                hypothesis = this.extractImplicationHypothesis(conclusion);
                evidence = this.extractImplicationEvidence(conclusion, symptoms);
                testableConditions = this.generateTestConditionsForImplication(conclusion);
                break;
            case 'EvaluationLink':
                hypothesis = this.extractEvaluationHypothesis(conclusion);
                evidence = symptoms.map(s => typeof s === 'string' ? s : JSON.stringify(s));
                testableConditions = this.generateTestConditionsForEvaluation(conclusion);
                break;
            default:
                hypothesis = `Potential issue related to ${conclusion.name || conclusion.type}`;
                evidence = [`Pattern detected in ${conclusion.type} structure`];
                testableConditions = [`Check ${conclusion.name} configuration`];
        }
        return {
            hypothesis,
            plausibility,
            evidence,
            testableConditions
        };
    }
    /**
     * Extract hypothesis from ImplicationLink
     */
    extractImplicationHypothesis(conclusion) {
        var _a, _b, _c, _d;
        const antecedent = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'condition';
        const consequent = ((_d = (_c = conclusion.outgoing) === null || _c === void 0 ? void 0 : _c[1]) === null || _d === void 0 ? void 0 : _d.name) || 'result';
        return `Bug likely caused by ${antecedent}, leading to ${consequent}`;
    }
    /**
     * Extract evidence from ImplicationLink
     */
    extractImplicationEvidence(conclusion, symptoms) {
        var _a, _b;
        const evidence = [];
        const antecedent = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || '';
        // Look for related symptoms
        for (const symptom of symptoms) {
            const symptomStr = typeof symptom === 'string' ? symptom : JSON.stringify(symptom);
            if (symptomStr.toLowerCase().includes(antecedent.toLowerCase())) {
                evidence.push(`Symptom matches pattern: ${symptomStr}`);
            }
        }
        if (evidence.length === 0) {
            evidence.push(`Logical pattern suggests ${antecedent} as root cause`);
        }
        return evidence;
    }
    /**
     * Generate test conditions for ImplicationLink
     */
    generateTestConditionsForImplication(conclusion) {
        var _a, _b;
        const antecedent = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'condition';
        return [
            `Verify ${antecedent} behavior`,
            `Test edge cases related to ${antecedent}`,
            `Check logs for ${antecedent} related errors`,
            `Validate input/output for ${antecedent}`
        ];
    }
    /**
     * Extract hypothesis from EvaluationLink
     */
    extractEvaluationHypothesis(conclusion) {
        var _a, _b, _c, _d;
        const predicate = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'predicate';
        const subject = ((_d = (_c = conclusion.outgoing) === null || _c === void 0 ? void 0 : _c[1]) === null || _d === void 0 ? void 0 : _d.name) || 'subject';
        return `Issue likely in ${predicate} affecting ${subject}`;
    }
    /**
     * Generate test conditions for EvaluationLink
     */
    generateTestConditionsForEvaluation(conclusion) {
        var _a, _b;
        const predicate = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.name) || 'predicate';
        return [
            `Test ${predicate} functionality`,
            `Check ${predicate} configuration`,
            `Validate ${predicate} dependencies`,
            `Review ${predicate} recent changes`
        ];
    }
    /**
     * Generate common bug pattern hypotheses
     */
    generateCommonBugHypotheses(symptoms) {
        return [
            {
                hypothesis: 'Null pointer or undefined variable access',
                plausibility: 0.7,
                evidence: ['Common cause of runtime errors'],
                testableConditions: ['Check for null/undefined values', 'Add null checks', 'Review variable initialization']
            },
            {
                hypothesis: 'Race condition or timing issue',
                plausibility: 0.6,
                evidence: ['Intermittent behavior suggests timing issues'],
                testableConditions: ['Add synchronization', 'Test with delays', 'Check async/await usage']
            },
            {
                hypothesis: 'Memory leak or resource exhaustion',
                plausibility: 0.5,
                evidence: ['Performance degradation over time'],
                testableConditions: ['Monitor memory usage', 'Check for resource cleanup', 'Profile application']
            }
        ];
    }
    /**
     * Create problem atom
     */
    createProblemAtom(problem) {
        return {
            type: 'EvaluationLink',
            name: 'problem_definition',
            truthValue: { strength: 1.0, confidence: 0.9 },
            outgoing: [
                { type: 'PredicateNode', name: 'problem' },
                { type: 'ConceptNode', name: problem }
            ],
            metadata: { problemDescription: problem }
        };
    }
    /**
     * Create constraint atom
     */
    createConstraintAtom(constraint) {
        const constraintStr = typeof constraint === 'string' ? constraint : JSON.stringify(constraint);
        return {
            type: 'EvaluationLink',
            name: 'constraint',
            truthValue: { strength: 0.8, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'constraint' },
                { type: 'ConceptNode', name: constraintStr }
            ],
            metadata: { constraint }
        };
    }
    /**
     * Extract creative solutions from conclusions
     */
    extractCreativeSolutions(conclusions, problem) {
        const solutions = [];
        for (const conclusion of conclusions) {
            const solution = this.conclusionToSolution(conclusion, problem);
            if (solution) {
                solutions.push(solution);
            }
        }
        // Add fallback creative solutions if none generated
        if (solutions.length === 0) {
            solutions.push(...this.generateFallbackSolutions(problem));
        }
        return solutions;
    }
    /**
     * Convert conclusion to solution
     */
    conclusionToSolution(conclusion, problem) {
        var _a, _b, _c, _d;
        switch (conclusion.type) {
            case 'ImplicationLink':
                const action = ((_b = (_a = conclusion.outgoing) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.name) || 'action';
                return `Consider ${action} to address the problem`;
            case 'EvaluationLink':
                const predicate = ((_d = (_c = conclusion.outgoing) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.name) || 'approach';
                return `Try ${predicate} approach for this problem`;
            case 'ConceptNode':
                return `Explore ${conclusion.name} as a potential solution`;
            default:
                return null;
        }
    }
    /**
     * Generate fallback creative solutions
     */
    generateFallbackSolutions(problem) {
        return [
            'Break down the problem into smaller, manageable components',
            'Consider alternative approaches or paradigms',
            'Look for analogous problems in different domains',
            'Combine existing solutions in novel ways',
            'Question fundamental assumptions about the problem'
        ];
    }
    /**
     * Calculate creativity score for solutions
     */
    calculateCreativityScore(solutions, problem) {
        if (solutions.length === 0)
            return 0;
        // Factors: uniqueness, diversity, unconventional thinking
        const uniqueWords = new Set(solutions.join(' ').toLowerCase().split(' ')).size;
        const diversity = solutions.length > 1 ? solutions.length / 10 : 0.1;
        const unconventional = solutions.filter(s => s.includes('alternative') || s.includes('novel') || s.includes('creative')).length / solutions.length;
        return Math.min(1.0, (uniqueWords / 50) * 0.4 + diversity * 0.3 + unconventional * 0.3);
    }
    /**
     * Convert architecture to atoms
     */
    convertArchitectureToAtoms(architecture) {
        const atoms = [];
        if (typeof architecture === 'object' && architecture !== null) {
            // Extract components
            if (architecture.components) {
                for (const component of architecture.components) {
                    atoms.push(this.createComponentAtom(component));
                }
            }
            // Extract connections
            if (architecture.connections) {
                for (const connection of architecture.connections) {
                    atoms.push(this.createConnectionAtom(connection));
                }
            }
            // Extract patterns
            if (architecture.patterns) {
                for (const pattern of architecture.patterns) {
                    atoms.push(this.createPatternAtom(pattern));
                }
            }
        }
        else {
            // Fallback: create generic architecture atom
            atoms.push({
                type: 'ConceptNode',
                name: 'architecture',
                truthValue: { strength: 0.7, confidence: 0.7 },
                metadata: { architecture }
            });
        }
        return atoms;
    }
    /**
     * Create component atom
     */
    createComponentAtom(component) {
        const componentName = component.name || component.type || 'component';
        return {
            type: 'EvaluationLink',
            name: `component_${componentName}`,
            truthValue: { strength: 0.8, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'is_component' },
                { type: 'ConceptNode', name: componentName }
            ],
            metadata: { component }
        };
    }
    /**
     * Create connection atom
     */
    createConnectionAtom(connection) {
        return {
            type: 'ImplicationLink',
            name: 'component_connection',
            truthValue: { strength: 0.7, confidence: 0.7 },
            outgoing: [
                { type: 'ConceptNode', name: connection.from || 'source' },
                { type: 'ConceptNode', name: connection.to || 'target' }
            ],
            metadata: { connection }
        };
    }
    /**
     * Create pattern atom
     */
    createPatternAtom(pattern) {
        const patternName = pattern.name || pattern.type || 'pattern';
        return {
            type: 'EvaluationLink',
            name: `pattern_${patternName}`,
            truthValue: { strength: 0.9, confidence: 0.8 },
            outgoing: [
                { type: 'PredicateNode', name: 'uses_pattern' },
                { type: 'ConceptNode', name: patternName }
            ],
            metadata: { pattern }
        };
    }
    /**
     * Extract architecture optimizations
     */
    extractArchitectureOptimizations(conclusions, architecture) {
        const optimizations = [];
        for (const conclusion of conclusions) {
            const optimization = this.conclusionToOptimization(conclusion);
            if (optimization) {
                optimizations.push(optimization);
            }
        }
        // Add common architectural optimizations if none found
        if (optimizations.length === 0) {
            optimizations.push(...this.generateCommonOptimizations());
        }
        return optimizations;
    }
    /**
     * Convert conclusion to optimization
     */
    conclusionToOptimization(conclusion) {
        var _a, _b, _c, _d, _e, _f, _g;
        const confidence = ((_a = conclusion.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0.5;
        switch (conclusion.type) {
            case 'ImplicationLink':
                return {
                    type: 'structural',
                    description: `Optimize relationship between ${(_c = (_b = conclusion.outgoing) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.name} and ${(_e = (_d = conclusion.outgoing) === null || _d === void 0 ? void 0 : _d[1]) === null || _e === void 0 ? void 0 : _e.name}`,
                    confidence,
                    implementation: 'Review component coupling and dependencies'
                };
            case 'EvaluationLink':
                const predicate = (_g = (_f = conclusion.outgoing) === null || _f === void 0 ? void 0 : _f[0]) === null || _g === void 0 ? void 0 : _g.name;
                return {
                    type: 'component',
                    description: `Optimize ${predicate} implementation`,
                    confidence,
                    implementation: `Review and refactor ${predicate} for better performance`
                };
            default:
                return null;
        }
    }
    /**
     * Generate common architectural optimizations
     */
    generateCommonOptimizations() {
        return [
            {
                type: 'performance',
                description: 'Implement caching strategy',
                confidence: 0.8,
                implementation: 'Add caching layer for frequently accessed data'
            },
            {
                type: 'maintainability',
                description: 'Improve component separation',
                confidence: 0.7,
                implementation: 'Refactor tightly coupled components into separate modules'
            },
            {
                type: 'scalability',
                description: 'Consider microservices architecture',
                confidence: 0.6,
                implementation: 'Break monolithic components into smaller services'
            }
        ];
    }
    /**
     * Calculate optimization impact
     */
    calculateOptimizationImpact(optimizations) {
        if (optimizations.length === 0)
            return 0;
        const avgConfidence = optimizations.reduce((sum, opt) => sum + (opt.confidence || 0.5), 0) / optimizations.length;
        const diversity = new Set(optimizations.map(opt => opt.type)).size / 5; // Normalize by max types
        return Math.min(1.0, avgConfidence * 0.7 + diversity * 0.3);
    }
};
exports.AbductiveReasoningServiceImpl = AbductiveReasoningServiceImpl;
exports.AbductiveReasoningServiceImpl = AbductiveReasoningServiceImpl = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__param(0, (0, inversify_1.inject)(reasoning_engines_1.PLNReasoningEngine)),
    tslib_1.__metadata("design:paramtypes", [reasoning_engines_1.PLNReasoningEngine])
], AbductiveReasoningServiceImpl);
//# sourceMappingURL=abductive-reasoning-service.js.map