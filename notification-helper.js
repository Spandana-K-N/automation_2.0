"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationHelper = void 0;
exports.getAllNotifications = getAllNotifications;
exports.getNotificationDetails = getNotificationDetails;
exports.handleAuthNotificationMultiStrategy = handleAuthNotificationMultiStrategy;
const vscode_extension_tester_1 = require("vscode-extension-tester");
/**
 * Helper class for managing VS Code notifications
 */
class NotificationHelper {
    constructor(driver) {
        this.workbench = new vscode_extension_tester_1.Workbench();
        this.driver = driver;
    }
    /**
     * Gets all current notifications displayed in VS Code
     * @param maxRetries - Number of times to retry if no notifications found (default: 5)
     * @param retryDelay - Delay in milliseconds between retries (default: 2000)
     * @returns Array of Notification objects
     */
    getNotifications() {
        return __awaiter(this, arguments, void 0, function* (maxRetries = 5, retryDelay = 2000) {
            let notifications = [];
            for (let i = 0; i < maxRetries; i++) {
                try {
                    notifications = yield this.workbench.getNotifications();
                    if (notifications.length > 0) {
                        console.log(`Found ${notifications.length} notification(s) on attempt ${i + 1}`);
                        break;
                    }
                }
                catch (error) {
                    console.log(`Error getting notifications on attempt ${i + 1}:`, error);
                }
                if (i < maxRetries - 1) {
                    yield this.driver.sleep(retryDelay);
                }
            }
            return notifications;
        });
    }
    /**
     * Gets detailed information about all current notifications
     * @param maxRetries - Number of times to retry if no notifications found
     * @param retryDelay - Delay in milliseconds between retries
     * @returns Array of NotificationInfo objects with detailed information
     */
    getNotificationDetails() {
        return __awaiter(this, arguments, void 0, function* (maxRetries = 5, retryDelay = 2000) {
            const notifications = yield this.getNotifications(maxRetries, retryDelay);
            const notificationDetails = [];
            for (const notification of notifications) {
                try {
                    const message = yield notification.getMessage();
                    const type = yield notification.getType();
                    const hasProgress = yield notification.hasProgress();
                    const actionButtons = yield notification.getActions();
                    // Convert action buttons to string array
                    const actions = [];
                    for (const button of actionButtons) {
                        try {
                            const label = yield button.getTitle();
                            actions.push(label);
                        }
                        catch (error) {
                            console.log('Error getting action button title:', error);
                        }
                    }
                    let source;
                    try {
                        source = yield notification.getSource();
                    }
                    catch (error) {
                        // Source might not be available for all notifications
                        source = undefined;
                    }
                    notificationDetails.push({
                        message,
                        type,
                        source,
                        hasProgress,
                        actions
                    });
                    console.log(`Notification: ${message} [Type: ${type}]`);
                }
                catch (error) {
                    console.log('Error reading notification details:', error);
                }
            }
            return notificationDetails;
        });
    }
    /**
     * Finds a notification by message content (supports partial matching)
     * @param searchText - Text to search for in notification messages
     * @param maxRetries - Number of times to retry
     * @param retryDelay - Delay between retries
     * @returns The first matching Notification or null if not found
     */
    findNotificationByMessage(searchText_1) {
        return __awaiter(this, arguments, void 0, function* (searchText, maxRetries = 5, retryDelay = 2000) {
            const notifications = yield this.getNotifications(maxRetries, retryDelay);
            for (const notification of notifications) {
                try {
                    const message = yield notification.getMessage();
                    if (message.includes(searchText)) {
                        console.log(`Found notification matching "${searchText}": ${message}`);
                        return notification;
                    }
                }
                catch (error) {
                    console.log('Error checking notification message:', error);
                }
            }
            console.log(`No notification found matching "${searchText}"`);
            return null;
        });
    }
    /**
     * Finds all notifications matching a specific type
     * @param type - The notification type to filter by
     * @param maxRetries - Number of times to retry
     * @param retryDelay - Delay between retries
     * @returns Array of matching Notification objects
     */
    findNotificationsByType(type_1) {
        return __awaiter(this, arguments, void 0, function* (type, maxRetries = 5, retryDelay = 2000) {
            const notifications = yield this.getNotifications(maxRetries, retryDelay);
            const matchingNotifications = [];
            for (const notification of notifications) {
                try {
                    const notificationType = yield notification.getType();
                    if (notificationType === type) {
                        matchingNotifications.push(notification);
                    }
                }
                catch (error) {
                    console.log('Error checking notification type:', error);
                }
            }
            console.log(`Found ${matchingNotifications.length} notification(s) of type ${type}`);
            return matchingNotifications;
        });
    }
    /**
     * Takes an action on a notification by action name
     * @param notification - The notification to act on
     * @param actionName - The name of the action to take (e.g., "Yes", "No", "Cancel")
     * @returns True if action was taken successfully
     */
    takeNotificationAction(notification, actionName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const actionButtons = yield notification.getActions();
                // Convert action buttons to string array for checking
                const actionLabels = [];
                for (const button of actionButtons) {
                    try {
                        const label = yield button.getTitle();
                        actionLabels.push(label);
                    }
                    catch (error) {
                        console.log('Error getting action button title:', error);
                    }
                }
                if (actionLabels.includes(actionName)) {
                    yield notification.takeAction(actionName);
                    console.log(`Took action "${actionName}" on notification`);
                    return true;
                }
                else {
                    console.log(`Action "${actionName}" not available. Available actions: ${actionLabels.join(', ')}`);
                    return false;
                }
            }
            catch (error) {
                console.log(`Error taking action "${actionName}":`, error);
                return false;
            }
        });
    }
    /**
     * Dismisses a notification
     * @param notification - The notification to dismiss
     * @returns True if dismissed successfully
     */
    dismissNotification(notification) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield notification.dismiss();
                console.log('Notification dismissed');
                return true;
            }
            catch (error) {
                console.log('Error dismissing notification:', error);
                return false;
            }
        });
    }
    /**
     * Dismisses all current notifications
     * @returns Number of notifications dismissed
     */
    dismissAllNotifications() {
        return __awaiter(this, void 0, void 0, function* () {
            const notifications = yield this.getNotifications(1, 0);
            let dismissedCount = 0;
            for (const notification of notifications) {
                const dismissed = yield this.dismissNotification(notification);
                if (dismissed) {
                    dismissedCount++;
                }
            }
            console.log(`Dismissed ${dismissedCount} notification(s)`);
            return dismissedCount;
        });
    }
    /**
     * Waits for a specific notification to appear
     * @param searchText - Text to search for in notification message
     * @param timeout - Maximum time to wait in milliseconds (default: 30000)
     * @param checkInterval - How often to check in milliseconds (default: 2000)
     * @returns The notification if found, null if timeout
     */
    waitForNotification(searchText_1) {
        return __awaiter(this, arguments, void 0, function* (searchText, timeout = 30000, checkInterval = 2000) {
            const startTime = Date.now();
            while (Date.now() - startTime < timeout) {
                const notification = yield this.findNotificationByMessage(searchText, 1, 0);
                if (notification) {
                    return notification;
                }
                yield this.driver.sleep(checkInterval);
            }
            console.log(`Timeout waiting for notification matching "${searchText}"`);
            return null;
        });
    }
    /**
     * Logs all current notifications with their details
     */
    logAllNotifications() {
        return __awaiter(this, void 0, void 0, function* () {
            console.log('\n=== Current VS Code Notifications ===');
            const details = yield this.getNotificationDetails(1, 0);
            if (details.length === 0) {
                console.log('No notifications found');
                return;
            }
            details.forEach((detail, index) => {
                console.log(`\nNotification ${index + 1}:`);
                console.log(`  Message: ${detail.message}`);
                console.log(`  Type: ${detail.type}`);
                console.log(`  Source: ${detail.source || 'N/A'}`);
                console.log(`  Has Progress: ${detail.hasProgress}`);
                console.log(`  Actions: ${detail.actions.length > 0 ? detail.actions.join(', ') : 'None'}`);
            });
            console.log('\n=====================================\n');
        });
    }
}
exports.NotificationHelper = NotificationHelper;
/**
 * Standalone function to get all notifications
 * @param driver - WebDriver instance
 * @param maxRetries - Number of times to retry if no notifications found
 * @param retryDelay - Delay in milliseconds between retries
 * @returns Array of Notification objects
 */
function getAllNotifications(driver_1) {
    return __awaiter(this, arguments, void 0, function* (driver, maxRetries = 5, retryDelay = 2000) {
        const helper = new NotificationHelper(driver);
        return yield helper.getNotifications(maxRetries, retryDelay);
    });
}
/**
 * Standalone function to get notification details
 * @param driver - WebDriver instance
 * @param maxRetries - Number of times to retry
 * @param retryDelay - Delay between retries
 * @returns Array of NotificationInfo objects
 */
function getNotificationDetails(driver_1) {
    return __awaiter(this, arguments, void 0, function* (driver, maxRetries = 5, retryDelay = 2000) {
        const helper = new NotificationHelper(driver);
        return yield helper.getNotificationDetails(maxRetries, retryDelay);
    });
}
/**
 * Multi-strategy notification handler for authentication prompts
 * Uses multiple approaches to find and click the "Yes" button
 * @param driver - WebDriver instance
 * @param workbench - Workbench instance
 * @returns True if notification was handled successfully
 */
function handleAuthNotificationMultiStrategy(driver, workbench) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Strategy 1: Using Workbench API...');
        // Strategy 1: Try workbench API
        let notifications = [];
        let maxRetries = 10;
        for (let i = 0; i < maxRetries; i++) {
            try {
                notifications = yield workbench.getNotifications();
                if (notifications.length > 0) {
                    console.log(`Found ${notifications.length} notification(s) via Workbench API`);
                    for (const notification of notifications) {
                        try {
                            const message = yield notification.getMessage();
                            console.log(`Notification message: "${message}"`);
                            if (message.includes("Authentication") || message.includes("Session")) {
                                console.log('Attempting to click Yes button...');
                                yield notification.takeAction("Yes");
                                console.log('✓ Successfully clicked Yes via Workbench API');
                                return true;
                            }
                        }
                        catch (error) {
                            console.log("Error reading notification:", error);
                        }
                    }
                }
            }
            catch (error) {
                console.log(`Attempt ${i + 1} failed:`, error);
            }
            yield driver.sleep(2000);
        }
        console.log('Strategy 2: Using direct DOM selectors...');
        // Strategy 2: Try direct DOM manipulation
        const { By, until } = yield Promise.resolve().then(() => __importStar(require('vscode-extension-tester')));
        const yesButtonSelectors = [
            "//a[contains(@class, 'monaco-button') and contains(text(), 'Yes')]",
            "//a[@role='button' and contains(text(), 'Yes')]",
            "//button[contains(text(), 'Yes')]",
            "//a[contains(@class, 'action-label') and text()='Yes']",
            ".notification-toast .monaco-button.monaco-text-button",
            ".notifications-toasts a.monaco-button"
        ];
        for (let attempt = 1; attempt <= 5; attempt++) {
            for (const selector of yesButtonSelectors) {
                try {
                    console.log(`Attempt ${attempt}: Trying selector: ${selector}`);
                    let button;
                    if (selector.startsWith('//')) {
                        button = yield driver.wait(until.elementLocated(By.xpath(selector)), 3000);
                    }
                    else {
                        button = yield driver.wait(until.elementLocated(By.css(selector)), 3000);
                    }
                    if ((yield button.isDisplayed()) && (yield button.isEnabled())) {
                        yield driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", button);
                        yield driver.sleep(500);
                        yield driver.executeScript("arguments[0].click();", button);
                        console.log('✓ Successfully clicked Yes via DOM selector');
                        return true;
                    }
                }
                catch (error) {
                    // Continue to next selector
                }
            }
            yield driver.sleep(2000);
        }
        console.log('Strategy 3: Searching for notification container...');
        // Strategy 3: Find notification container and click any Yes button
        try {
            const notificationContainers = [
                ".notifications-toasts",
                ".notification-toast-container",
                ".monaco-workbench .notifications-center",
                "[id='workbench.parts.notifications']"
            ];
            for (const containerSelector of notificationContainers) {
                try {
                    const container = yield driver.findElement(By.css(containerSelector));
                    if (yield container.isDisplayed()) {
                        console.log(`Found notification container: ${containerSelector}`);
                        // Try to find Yes button within container
                        const yesButtons = yield container.findElements(By.xpath(".//a[contains(text(), 'Yes')] | .//button[contains(text(), 'Yes')]"));
                        if (yesButtons.length > 0) {
                            console.log(`Found ${yesButtons.length} Yes button(s) in container`);
                            for (const btn of yesButtons) {
                                try {
                                    if ((yield btn.isDisplayed()) && (yield btn.isEnabled())) {
                                        yield driver.executeScript("arguments[0].click();", btn);
                                        console.log('✓ Successfully clicked Yes via container search');
                                        return true;
                                    }
                                }
                                catch (e) {
                                    // Try next button
                                }
                            }
                        }
                    }
                }
                catch (e) {
                    // Try next container
                }
            }
        }
        catch (error) {
            console.log('Container search failed:', error);
        }
        console.log('Strategy 4: Using JavaScript to find and click...');
        // Strategy 4: Use JavaScript to find and click
        try {
            const jsClickScript = `
            const buttons = Array.from(document.querySelectorAll('a, button'));
            const yesButton = buttons.find(btn => 
                btn.textContent.trim() === 'Yes' && 
                btn.offsetParent !== null
            );
            if (yesButton) {
                yesButton.click();
                return true;
            }
            return false;
        `;
            const clicked = yield driver.executeScript(jsClickScript);
            if (clicked) {
                console.log('✓ Successfully clicked Yes via JavaScript');
                return true;
            }
        }
        catch (error) {
            console.log('JavaScript click failed:', error);
        }
        console.log('⚠ All strategies failed - notification may not be present or already handled');
        return false;
    });
}
// Made with Bob
