"use strict";
/*
 * Copyright (C) 2024 Theia contributors.
 *
 * Licensed under the Eclipse Public License 2.0 (EPL-2.0);
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at http://www.eclipse.org/legal/epl-2.0
 */
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrontendProductionConfigurationService = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const production_configuration_1 = require("../common/production-configuration");
const browser_1 = require("@theia/core/lib/browser");
/**
 * Frontend implementation of ProductionConfigurationService
 */
let FrontendProductionConfigurationService = class FrontendProductionConfigurationService extends production_configuration_1.ProductionConfigurationService {
    constructor() {
        super();
    }
    /**
     * Get configuration with frontend-specific optimizations
     */
    async getConfiguration() {
        const config = await super.getConfiguration();
        // Frontend-specific adjustments
        if (typeof window !== 'undefined') {
            // Browser environment
            config.deployment.containerized = false; // Frontend always runs in browser
            config.monitoring.logLevel = 'info'; // Reduce log verbosity in browser
        }
        return config;
    }
    /**
     * Apply configuration changes with UI feedback
     */
    async applyConfigurationWithFeedback(updates) {
        try {
            await this.updateConfiguration(updates);
            // Show success message
            if (typeof window !== 'undefined' && window.theiaNotificationService) {
                window.theiaNotificationService.info('Production configuration updated successfully');
            }
        }
        catch (error) {
            console.error('Failed to apply configuration:', error);
            // Show error message
            if (typeof window !== 'undefined' && window.theiaNotificationService) {
                window.theiaNotificationService.error(`Failed to update configuration: ${error}`);
            }
            throw error;
        }
    }
    /**
     * Get browser-specific environment settings
     */
    async getBrowserEnvironmentSettings() {
        const baseSettings = await this.getEnvironmentSettings();
        return {
            ...baseSettings,
            browser: true,
            userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'unknown'
        };
    }
};
exports.FrontendProductionConfigurationService = FrontendProductionConfigurationService;
tslib_1.__decorate([
    (0, inversify_1.inject)(browser_1.PreferenceService),
    tslib_1.__metadata("design:type", typeof (_a = typeof browser_1.PreferenceService !== "undefined" && browser_1.PreferenceService) === "function" ? _a : Object)
], FrontendProductionConfigurationService.prototype, "preferenceService", void 0);
exports.FrontendProductionConfigurationService = FrontendProductionConfigurationService = tslib_1.__decorate([
    (0, inversify_1.injectable)(),
    tslib_1.__metadata("design:paramtypes", [])
], FrontendProductionConfigurationService);
//# sourceMappingURL=frontend-production-configuration.js.map