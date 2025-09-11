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
var _a, _b;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionMonitoringContribution = exports.ProductionCommands = void 0;
const tslib_1 = require("tslib");
const inversify_1 = require("@theia/core/shared/inversify");
const browser_1 = require("@theia/core/lib/browser");
const production_monitoring_widget_1 = require("./production-monitoring-widget");
var ProductionCommands;
(function (ProductionCommands) {
    ProductionCommands.OPEN_PRODUCTION_MONITORING = {
        id: 'production.monitoring.open',
        label: 'Open Production Monitoring'
    };
})(ProductionCommands || (exports.ProductionCommands = ProductionCommands = {}));
let ProductionMonitoringContribution = class ProductionMonitoringContribution {
    registerCommands(commands) {
        commands.registerCommand(ProductionCommands.OPEN_PRODUCTION_MONITORING, {
            label: 'Production Monitoring',
            execute: () => this.openProductionMonitoring()
        });
    }
    registerMenus(menus) {
        menus.registerSubmenu(['tools'], 'Tools');
        menus.registerMenuAction(['tools'], {
            commandId: ProductionCommands.OPEN_PRODUCTION_MONITORING.id,
            label: 'Production Monitoring'
        });
    }
    async openProductionMonitoring() {
        const widget = await this.widgetManager.getOrCreateWidget(production_monitoring_widget_1.PRODUCTION_MONITORING_WIDGET_ID);
        this.shell.addWidget(widget, { area: 'main' });
        this.shell.activateWidget(widget);
    }
};
exports.ProductionMonitoringContribution = ProductionMonitoringContribution;
tslib_1.__decorate([
    (0, inversify_1.inject)(browser_1.ApplicationShell),
    tslib_1.__metadata("design:type", typeof (_a = typeof browser_1.ApplicationShell !== "undefined" && browser_1.ApplicationShell) === "function" ? _a : Object)
], ProductionMonitoringContribution.prototype, "shell", void 0);
tslib_1.__decorate([
    (0, inversify_1.inject)(browser_1.WidgetManager),
    tslib_1.__metadata("design:type", typeof (_b = typeof browser_1.WidgetManager !== "undefined" && browser_1.WidgetManager) === "function" ? _b : Object)
], ProductionMonitoringContribution.prototype, "widgetManager", void 0);
exports.ProductionMonitoringContribution = ProductionMonitoringContribution = tslib_1.__decorate([
    (0, inversify_1.injectable)()
], ProductionMonitoringContribution);
//# sourceMappingURL=production-monitoring-contribution.js.map