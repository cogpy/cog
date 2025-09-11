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
exports.PLNReasoningEngine = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
/**
 * Probabilistic Logic Networks (PLN) reasoning engine
 * Implements probabilistic inference using OpenCog's PLN framework
 */
let PLNReasoningEngine = class PLNReasoningEngine {
    /**
     * Perform PLN-based reasoning on the given query
     */
    async reason(query) {
        switch (query.type) {
            case 'deductive':
                return this.performDeductiveInference(query);
            case 'inductive':
                return this.performInductiveInference(query);
            case 'abductive':
                return this.performAbductiveInference(query);
            default:
                return this.performGeneralInference(query);
        }
    }
    /**
     * Deductive inference using PLN rules
     */
    async performDeductiveInference(query) {
        var _a;
        const atoms = query.atoms || [];
        const conclusions = [];
        // Apply modus ponens and other deductive rules
        for (const atom of atoms) {
            if (atom.type === 'ImplicationLink' && ((_a = atom.outgoing) === null || _a === void 0 ? void 0 : _a.length) === 2) {
                const antecedent = atom.outgoing[0];
                const consequent = atom.outgoing[1];
                // Check if antecedent is true with sufficient confidence
                if (this.isAtomTrue(antecedent)) {
                    const inferredConsequent = this.applyModusPonens(antecedent, consequent, atom.truthValue);
                    if (inferredConsequent) {
                        conclusions.push(inferredConsequent);
                    }
                }
            }
        }
        // Calculate overall confidence based on inference strength
        const confidence = this.calculateInferenceConfidence(conclusions);
        return {
            conclusion: conclusions,
            confidence,
            explanation: `PLN deductive reasoning applied using ${conclusions.length} inference rules`,
            metadata: {
                reasoningType: 'pln-deductive',
                rulesApplied: this.extractAppliedRules(conclusions),
                inferenceSteps: conclusions.length
            }
        };
    }
    /**
     * Apply modus ponens rule
     */
    applyModusPonens(antecedent, consequent, implicationTruth) {
        if (!antecedent.truthValue || !implicationTruth) {
            return null;
        }
        // Calculate truth value for consequent using PLN formula
        const strength = antecedent.truthValue.strength * implicationTruth.strength;
        const confidence = Math.min(antecedent.truthValue.confidence, implicationTruth.confidence) * 0.9;
        return {
            ...consequent,
            truthValue: { strength, confidence },
            id: `inferred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
    }
    /**
     * Check if an atom is considered true with sufficient confidence
     */
    isAtomTrue(atom, threshold = 0.7) {
        return atom.truthValue ?
            atom.truthValue.strength > threshold && atom.truthValue.confidence > 0.5 :
            false;
    }
    /**
     * Inductive inference using PLN
     */
    async performInductiveInference(query) {
        const atoms = query.atoms || [];
        const patterns = [];
        // Find patterns in the data using PLN inductive reasoning
        const observations = atoms.filter(atom => atom.type === 'EvaluationLink');
        const generalizations = this.findInductivePatterns(observations);
        patterns.push(...generalizations);
        const confidence = this.calculatePatternConfidence(patterns, observations);
        return {
            conclusion: patterns,
            confidence,
            explanation: `PLN inductive reasoning found ${patterns.length} generalizations from ${observations.length} observations`,
            metadata: {
                reasoningType: 'pln-inductive',
                observationCount: observations.length,
                patternCount: patterns.length,
                generalizationStrength: confidence
            }
        };
    }
    /**
     * Find inductive patterns in observations
     */
    findInductivePatterns(observations) {
        const patterns = [];
        // Group observations by predicate
        const predicateGroups = this.groupObservationsByPredicate(observations);
        for (const [predicate, obs] of predicateGroups.entries()) {
            if (obs.length >= 3) { // Need at least 3 observations for induction
                const pattern = this.extractInductivePattern(predicate, obs);
                if (pattern) {
                    patterns.push(pattern);
                }
            }
        }
        return patterns;
    }
    /**
     * Group observations by their predicate
     */
    groupObservationsByPredicate(observations) {
        const groups = new Map();
        for (const obs of observations) {
            if (obs.outgoing && obs.outgoing.length > 0) {
                const predicate = obs.outgoing[0].name || obs.outgoing[0].type;
                if (!groups.has(predicate)) {
                    groups.set(predicate, []);
                }
                groups.get(predicate).push(obs);
            }
        }
        return groups;
    }
    /**
     * Extract inductive pattern from grouped observations
     */
    extractInductivePattern(predicate, observations) {
        // Calculate pattern strength based on consistency
        const totalObservations = observations.length;
        const positiveObservations = observations.filter(obs => obs.truthValue && obs.truthValue.strength > 0.5).length;
        const strength = positiveObservations / totalObservations;
        const confidence = Math.min(0.9, totalObservations / 10); // Higher confidence with more observations
        return {
            type: 'ImplicationLink',
            name: `pattern_${predicate}`,
            truthValue: { strength, confidence },
            outgoing: [
                { type: 'VariableNode', name: '$X' },
                { type: 'EvaluationLink', name: predicate, outgoing: [{ type: 'VariableNode', name: '$X' }] }
            ]
        };
    }
    /**
     * Abductive inference using PLN
     */
    async performAbductiveInference(query) {
        const atoms = query.atoms || [];
        const hypotheses = [];
        // Find the best explanations for observed facts
        const observations = atoms.filter(atom => atom.type === 'EvaluationLink');
        const possibleExplanations = this.generateAbductiveHypotheses(observations);
        // Rank hypotheses by plausibility using PLN
        const rankedHypotheses = this.rankHypothesesByPlausibility(possibleExplanations, observations);
        hypotheses.push(...rankedHypotheses.slice(0, 5)); // Take top 5 hypotheses
        const confidence = this.calculateAbductiveConfidence(hypotheses);
        return {
            conclusion: hypotheses,
            confidence,
            explanation: `PLN abductive reasoning generated ${hypotheses.length} plausible explanations`,
            metadata: {
                reasoningType: 'pln-abductive',
                hypothesesGenerated: possibleExplanations.length,
                topHypotheses: hypotheses.length,
                explanatoryPower: confidence
            }
        };
    }
    /**
     * General PLN inference for other reasoning types
     */
    async performGeneralInference(query) {
        const atoms = query.atoms || [];
        const results = [];
        // Apply general PLN inference rules
        for (const atom of atoms) {
            const inferences = this.applyGeneralPLNRules(atom);
            results.push(...inferences);
        }
        const confidence = this.calculateGeneralConfidence(results);
        return {
            conclusion: results,
            confidence,
            explanation: `General PLN reasoning applied to ${atoms.length} atoms`,
            metadata: {
                reasoningType: 'pln-general',
                inputAtoms: atoms.length,
                outputAtoms: results.length
            }
        };
    }
    /**
     * Generate abductive hypotheses
     */
    generateAbductiveHypotheses(observations) {
        const hypotheses = [];
        // Generate hypotheses based on common patterns and known rules
        for (const obs of observations) {
            const possibleCauses = this.generatePossibleCauses(obs);
            hypotheses.push(...possibleCauses);
        }
        return hypotheses;
    }
    /**
     * Generate possible causes for an observation
     */
    generatePossibleCauses(observation) {
        const causes = [];
        // Create simple causal hypotheses
        if (observation.outgoing && observation.outgoing.length > 0) {
            const predicate = observation.outgoing[0];
            // Generate hypothesis: "If X then observation"
            causes.push({
                type: 'ImplicationLink',
                name: `hypothesis_${predicate.name}_${Date.now()}`,
                truthValue: { strength: 0.5, confidence: 0.3 }, // Initial low confidence
                outgoing: [
                    { type: 'VariableNode', name: '$Cause' },
                    observation
                ]
            });
        }
        return causes;
    }
    /**
     * Rank hypotheses by plausibility
     */
    rankHypothesesByPlausibility(hypotheses, observations) {
        return hypotheses.sort((a, b) => {
            const scoreA = this.calculateHypothesisScore(a, observations);
            const scoreB = this.calculateHypothesisScore(b, observations);
            return scoreB - scoreA; // Descending order
        });
    }
    /**
     * Calculate hypothesis plausibility score
     */
    calculateHypothesisScore(hypothesis, observations) {
        let score = 0;
        // Base score from truth value
        if (hypothesis.truthValue) {
            score += hypothesis.truthValue.strength * hypothesis.truthValue.confidence;
        }
        // Bonus for explaining multiple observations
        const explainedObservations = observations.filter(obs => this.hypothesisExplainsObservation(hypothesis, obs)).length;
        score += explainedObservations * 0.1;
        return score;
    }
    /**
     * Check if hypothesis explains observation
     */
    hypothesisExplainsObservation(hypothesis, observation) {
        var _a;
        // Simple check - in real implementation would be more sophisticated
        return ((_a = hypothesis.outgoing) === null || _a === void 0 ? void 0 : _a.some(atom => this.atomsAreRelated(atom, observation))) || false;
    }
    /**
     * Check if two atoms are related
     */
    atomsAreRelated(atom1, atom2) {
        return (atom1.name === atom2.name) ||
            (atom1.type === atom2.type) ||
            (atom1.outgoing && atom2.outgoing &&
                atom1.outgoing.some(a1 => { var _a; return (_a = atom2.outgoing) === null || _a === void 0 ? void 0 : _a.some(a2 => a1.name === a2.name); })) || false;
    }
    /**
     * Apply general PLN rules
     */
    applyGeneralPLNRules(atom) {
        const results = [];
        // Apply basic PLN rules based on atom type
        switch (atom.type) {
            case 'AndLink':
                results.push(...this.applyAndLinkRules(atom));
                break;
            case 'OrLink':
                results.push(...this.applyOrLinkRules(atom));
                break;
            case 'NotLink':
                results.push(...this.applyNotLinkRules(atom));
                break;
            case 'SimilarityLink':
                results.push(...this.applySimilarityRules(atom));
                break;
        }
        return results;
    }
    /**
     * Apply AndLink-specific PLN rules
     */
    applyAndLinkRules(atom) {
        const results = [];
        if (atom.outgoing && atom.outgoing.length >= 2) {
            // Calculate conjunction truth value
            const strength = atom.outgoing.reduce((acc, child) => { var _a; return acc * (((_a = child.truthValue) === null || _a === void 0 ? void 0 : _a.strength) || 0.5); }, 1);
            const confidence = Math.min(...atom.outgoing.map(child => { var _a; return ((_a = child.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0.5; }));
            results.push({
                ...atom,
                truthValue: { strength, confidence },
                name: `and_result_${Date.now()}`
            });
        }
        return results;
    }
    /**
     * Apply OrLink-specific PLN rules
     */
    applyOrLinkRules(atom) {
        const results = [];
        if (atom.outgoing && atom.outgoing.length >= 2) {
            // Calculate disjunction truth value
            const strength = 1 - atom.outgoing.reduce((acc, child) => { var _a; return acc * (1 - (((_a = child.truthValue) === null || _a === void 0 ? void 0 : _a.strength) || 0.5)); }, 1);
            const confidence = Math.max(...atom.outgoing.map(child => { var _a; return ((_a = child.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0.5; }));
            results.push({
                ...atom,
                truthValue: { strength, confidence },
                name: `or_result_${Date.now()}`
            });
        }
        return results;
    }
    /**
     * Apply NotLink-specific PLN rules
     */
    applyNotLinkRules(atom) {
        const results = [];
        if (atom.outgoing && atom.outgoing.length === 1) {
            const child = atom.outgoing[0];
            if (child.truthValue) {
                results.push({
                    ...atom,
                    truthValue: {
                        strength: 1 - child.truthValue.strength,
                        confidence: child.truthValue.confidence
                    },
                    name: `not_result_${Date.now()}`
                });
            }
        }
        return results;
    }
    /**
     * Apply SimilarityLink-specific PLN rules
     */
    applySimilarityRules(atom) {
        const results = [];
        if (atom.outgoing && atom.outgoing.length === 2) {
            const [a, b] = atom.outgoing;
            // Symmetric property: Similarity(A,B) = Similarity(B,A)
            results.push({
                type: 'SimilarityLink',
                name: `similarity_symmetric_${Date.now()}`,
                truthValue: atom.truthValue,
                outgoing: [b, a]
            });
        }
        return results;
    }
    /**
     * Calculate confidence for inference results
     */
    calculateInferenceConfidence(conclusions) {
        if (conclusions.length === 0)
            return 0;
        const avgConfidence = conclusions.reduce((sum, atom) => { var _a; return sum + (((_a = atom.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0); }, 0) / conclusions.length;
        return Math.min(0.95, avgConfidence * 0.9); // Slight reduction for inference uncertainty
    }
    /**
     * Calculate confidence for pattern recognition
     */
    calculatePatternConfidence(patterns, observations) {
        if (patterns.length === 0 || observations.length === 0)
            return 0;
        // Higher confidence with more observations supporting patterns
        const supportRatio = patterns.length / Math.max(observations.length, 1);
        return Math.min(0.9, supportRatio * 0.7 + 0.2);
    }
    /**
     * Calculate confidence for abductive reasoning
     */
    calculateAbductiveConfidence(hypotheses) {
        if (hypotheses.length === 0)
            return 0;
        // Abductive reasoning has inherent uncertainty
        const avgStrength = hypotheses.reduce((sum, h) => { var _a; return sum + (((_a = h.truthValue) === null || _a === void 0 ? void 0 : _a.strength) || 0); }, 0) / hypotheses.length;
        return Math.min(0.8, avgStrength * 0.6 + 0.1);
    }
    /**
     * Calculate general confidence
     */
    calculateGeneralConfidence(results) {
        if (results.length === 0)
            return 0;
        const avgConfidence = results.reduce((sum, atom) => { var _a; return sum + (((_a = atom.truthValue) === null || _a === void 0 ? void 0 : _a.confidence) || 0.5); }, 0) / results.length;
        return Math.min(0.85, avgConfidence * 0.8);
    }
    /**
     * Extract applied rules for metadata
     */
    extractAppliedRules(conclusions) {
        return conclusions.map(atom => atom.type).filter((type, index, self) => self.indexOf(type) === index);
    }
};
exports.PLNReasoningEngine = PLNReasoningEngine;
exports.PLNReasoningEngine = PLNReasoningEngine = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], PLNReasoningEngine);
//# sourceMappingURL=pln-reasoning-engine.js.map