import { 
    Workbench, 
    Notification, 
    NotificationType,
    WebDriver
} from "vscode-extension-tester";

/**
 * Interface representing a notification with its details
 */
export interface NotificationInfo {
    message: string;
    type: NotificationType;
    source?: string;
    hasProgress: boolean;
    actions: string[];
}

/**
 * Helper class for managing VS Code notifications
 */
export class NotificationHelper {
    private workbench: Workbench;
    private driver: WebDriver;

    constructor(driver: WebDriver) {
        this.workbench = new Workbench();
        this.driver = driver;
    }

    /**
     * Gets all current notifications displayed in VS Code
     * @param maxRetries - Number of times to retry if no notifications found (default: 5)
     * @param retryDelay - Delay in milliseconds between retries (default: 2000)
     * @returns Array of Notification objects
     */
    async getNotifications(maxRetries: number = 5, retryDelay: number = 2000): Promise<Notification[]> {
        let notifications: Notification[] = [];
        
        for (let i = 0; i < maxRetries; i++) {
            try {
                notifications = await this.workbench.getNotifications();
                if (notifications.length > 0) {
                    console.log(`Found ${notifications.length} notification(s) on attempt ${i + 1}`);
                    break;
                }
            } catch (error) {
                console.log(`Error getting notifications on attempt ${i + 1}:`, error);
            }
            
            if (i < maxRetries - 1) {
                await this.driver.sleep(retryDelay);
            }
        }
        
        return notifications;
    }

    /**
     * Gets detailed information about all current notifications
     * @param maxRetries - Number of times to retry if no notifications found
     * @param retryDelay - Delay in milliseconds between retries
     * @returns Array of NotificationInfo objects with detailed information
     */
    async getNotificationDetails(maxRetries: number = 5, retryDelay: number = 2000): Promise<NotificationInfo[]> {
        const notifications = await this.getNotifications(maxRetries, retryDelay);
        const notificationDetails: NotificationInfo[] = [];

        for (const notification of notifications) {
            try {
                const message = await notification.getMessage();
                const type = await notification.getType();
                const hasProgress = await notification.hasProgress();
                const actionButtons = await notification.getActions();
                
                // Convert action buttons to string array
                const actions: string[] = [];
                for (const button of actionButtons) {
                    try {
                        const label = await button.getTitle();
                        actions.push(label);
                    } catch (error) {
                        console.log('Error getting action button title:', error);
                    }
                }
                
                let source: string | undefined;
                try {
                    source = await notification.getSource();
                } catch (error) {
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
            } catch (error) {
                console.log('Error reading notification details:', error);
            }
        }

        return notificationDetails;
    }

    /**
     * Finds a notification by message content (supports partial matching)
     * @param searchText - Text to search for in notification messages
     * @param maxRetries - Number of times to retry
     * @param retryDelay - Delay between retries
     * @returns The first matching Notification or null if not found
     */
    async findNotificationByMessage(
        searchText: string, 
        maxRetries: number = 5, 
        retryDelay: number = 2000
    ): Promise<Notification | null> {
        const notifications = await this.getNotifications(maxRetries, retryDelay);

        for (const notification of notifications) {
            try {
                const message = await notification.getMessage();
                if (message.includes(searchText)) {
                    console.log(`Found notification matching "${searchText}": ${message}`);
                    return notification;
                }
            } catch (error) {
                console.log('Error checking notification message:', error);
            }
        }

        console.log(`No notification found matching "${searchText}"`);
        return null;
    }

    /**
     * Finds all notifications matching a specific type
     * @param type - The notification type to filter by
     * @param maxRetries - Number of times to retry
     * @param retryDelay - Delay between retries
     * @returns Array of matching Notification objects
     */
    async findNotificationsByType(
        type: NotificationType,
        maxRetries: number = 5,
        retryDelay: number = 2000
    ): Promise<Notification[]> {
        const notifications = await this.getNotifications(maxRetries, retryDelay);
        const matchingNotifications: Notification[] = [];

        for (const notification of notifications) {
            try {
                const notificationType = await notification.getType();
                if (notificationType === type) {
                    matchingNotifications.push(notification);
                }
            } catch (error) {
                console.log('Error checking notification type:', error);
            }
        }

        console.log(`Found ${matchingNotifications.length} notification(s) of type ${type}`);
        return matchingNotifications;
    }

    /**
     * Takes an action on a notification by action name
     * @param notification - The notification to act on
     * @param actionName - The name of the action to take (e.g., "Yes", "No", "Cancel")
     * @returns True if action was taken successfully
     */
    async takeNotificationAction(notification: Notification, actionName: string): Promise<boolean> {
        try {
            const actionButtons = await notification.getActions();
            
            // Convert action buttons to string array for checking
            const actionLabels: string[] = [];
            for (const button of actionButtons) {
                try {
                    const label = await button.getTitle();
                    actionLabels.push(label);
                } catch (error) {
                    console.log('Error getting action button title:', error);
                }
            }
            
            if (actionLabels.includes(actionName)) {
                await notification.takeAction(actionName);
                console.log(`Took action "${actionName}" on notification`);
                return true;
            } else {
                console.log(`Action "${actionName}" not available. Available actions: ${actionLabels.join(', ')}`);
                return false;
            }
        } catch (error) {
            console.log(`Error taking action "${actionName}":`, error);
            return false;
        }
    }

    /**
     * Dismisses a notification
     * @param notification - The notification to dismiss
     * @returns True if dismissed successfully
     */
    async dismissNotification(notification: Notification): Promise<boolean> {
        try {
            await notification.dismiss();
            console.log('Notification dismissed');
            return true;
        } catch (error) {
            console.log('Error dismissing notification:', error);
            return false;
        }
    }

    /**
     * Dismisses all current notifications
     * @returns Number of notifications dismissed
     */
    async dismissAllNotifications(): Promise<number> {
        const notifications = await this.getNotifications(1, 0);
        let dismissedCount = 0;

        for (const notification of notifications) {
            const dismissed = await this.dismissNotification(notification);
            if (dismissed) {
                dismissedCount++;
            }
        }

        console.log(`Dismissed ${dismissedCount} notification(s)`);
        return dismissedCount;
    }

    /**
     * Waits for a specific notification to appear
     * @param searchText - Text to search for in notification message
     * @param timeout - Maximum time to wait in milliseconds (default: 30000)
     * @param checkInterval - How often to check in milliseconds (default: 2000)
     * @returns The notification if found, null if timeout
     */
    async waitForNotification(
        searchText: string,
        timeout: number = 30000,
        checkInterval: number = 2000
    ): Promise<Notification | null> {
        const startTime = Date.now();
        
        while (Date.now() - startTime < timeout) {
            const notification = await this.findNotificationByMessage(searchText, 1, 0);
            if (notification) {
                return notification;
            }
            await this.driver.sleep(checkInterval);
        }

        console.log(`Timeout waiting for notification matching "${searchText}"`);
        return null;
    }

    /**
     * Logs all current notifications with their details
     */
    async logAllNotifications(): Promise<void> {
        console.log('\n=== Current VS Code Notifications ===');
        const details = await this.getNotificationDetails(1, 0);
        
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
    }
}

/**
 * Standalone function to get all notifications
 * @param driver - WebDriver instance
 * @param maxRetries - Number of times to retry if no notifications found
 * @param retryDelay - Delay in milliseconds between retries
 * @returns Array of Notification objects
 */
export async function getAllNotifications(
    driver: WebDriver,
    maxRetries: number = 5,
    retryDelay: number = 2000
): Promise<Notification[]> {
    const helper = new NotificationHelper(driver);
    return await helper.getNotifications(maxRetries, retryDelay);
}

/**
 * Standalone function to get notification details
 * @param driver - WebDriver instance
 * @param maxRetries - Number of times to retry
 * @param retryDelay - Delay between retries
 * @returns Array of NotificationInfo objects
 */
export async function getNotificationDetails(
    driver: WebDriver,
    maxRetries: number = 5,
    retryDelay: number = 2000
): Promise<NotificationInfo[]> {
    const helper = new NotificationHelper(driver);
    return await helper.getNotificationDetails(maxRetries, retryDelay);
}
/**
 * Multi-strategy notification handler for authentication prompts
 * Uses multiple approaches to find and click the "Yes" button
 * @param driver - WebDriver instance
 * @param workbench - Workbench instance
 * @returns True if notification was handled successfully
 */
export async function handleAuthNotificationMultiStrategy(
    driver: WebDriver,
    workbench: Workbench
): Promise<boolean> {
    console.log('Strategy 1: Using Workbench API...');
    
    // Strategy 1: Try workbench API
    let notifications: any[] = [];
    let maxRetries = 10;
    
    for (let i = 0; i < maxRetries; i++) {
        try {
            notifications = await workbench.getNotifications();
            if (notifications.length > 0) {
                console.log(`Found ${notifications.length} notification(s) via Workbench API`);
                
                for (const notification of notifications) {
                    try {
                        const message = await notification.getMessage();
                        console.log(`Notification message: "${message}"`);
                        
                        if (message.includes("Authentication") || message.includes("Session")) {
                            console.log('Attempting to click Yes button...');
                            await notification.takeAction("Yes");
                            console.log('✓ Successfully clicked Yes via Workbench API');
                            return true;
                        }
                    } catch (error) {
                        console.log("Error reading notification:", error);
                    }
                }
            }
        } catch (error) {
            console.log(`Attempt ${i + 1} failed:`, error);
        }
        await driver.sleep(2000);
    }

    console.log('Strategy 2: Using direct DOM selectors...');
    
    // Strategy 2: Try direct DOM manipulation
    const { By, until } = await import('vscode-extension-tester');
    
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
                    button = await driver.wait(until.elementLocated(By.xpath(selector)), 3000);
                } else {
                    button = await driver.wait(until.elementLocated(By.css(selector)), 3000);
                }
                
                if (await button.isDisplayed() && await button.isEnabled()) {
                    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", button);
                    await driver.sleep(500);
                    await driver.executeScript("arguments[0].click();", button);
                    console.log('✓ Successfully clicked Yes via DOM selector');
                    return true;
                }
            } catch (error) {
                // Continue to next selector
            }
        }
        await driver.sleep(2000);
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
                const container = await driver.findElement(By.css(containerSelector));
                if (await container.isDisplayed()) {
                    console.log(`Found notification container: ${containerSelector}`);
                    
                    // Try to find Yes button within container
                    const yesButtons = await container.findElements(
                        By.xpath(".//a[contains(text(), 'Yes')] | .//button[contains(text(), 'Yes')]")
                    );
                    
                    if (yesButtons.length > 0) {
                        console.log(`Found ${yesButtons.length} Yes button(s) in container`);
                        for (const btn of yesButtons) {
                            try {
                                if (await btn.isDisplayed() && await btn.isEnabled()) {
                                    await driver.executeScript("arguments[0].click();", btn);
                                    console.log('✓ Successfully clicked Yes via container search');
                                    return true;
                                }
                            } catch (e) {
                                // Try next button
                            }
                        }
                    }
                }
            } catch (e) {
                // Try next container
            }
        }
    } catch (error) {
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
        
        const clicked = await driver.executeScript(jsClickScript);
        if (clicked) {
            console.log('✓ Successfully clicked Yes via JavaScript');
            return true;
        }
    } catch (error) {
        console.log('JavaScript click failed:', error);
    }

    console.log('⚠ All strategies failed - notification may not be present or already handled');
    return false;
}


// Made with Bob
