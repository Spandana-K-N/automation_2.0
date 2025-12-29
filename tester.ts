import { 
    VSBrowser, 
    WebDriver, 
    Workbench, 
    QuickOpenBox, 
    InputBox, 
    SettingsEditor, 
    Notification, 
    StatusBar, 
    NotificationType, 
    ModalDialog, 
    By, 
    until,
    WebElement,
    Key
} from "vscode-extension-tester";
import { ActivityBarHelper } from './vscode-ui-helper';
import { handleAuthNotificationMultiStrategy } from './notification-helper';
import { expect } from 'chai';
import * as fs from 'fs';
import * as path from 'path';
import { error as seleniumError } from 'selenium-webdriver';

describe('WCA4Z Tests with Extension Activation', function() {
    let helper: ActivityBarHelper;
    let driver: WebDriver;
    
    before(async function() {
        this.timeout(180000); // 3 minutes for setup
        const browser = VSBrowser.instance;
        driver = browser.driver;
        helper = new ActivityBarHelper();
        
        console.log('=== Initializing VS Code ===');
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Wait for extensions to be ready
        console.log('Waiting for extensions to load...');
        await waitForExtensionsToActivate(driver);
    });

    it('should test IBM watsonx Code Assistant functionality', async function() {
        this.timeout(5000000);
        
        const workbench = new Workbench();
        
        // Verify extensions are activated
        console.log('=== Verifying Extension Activation ===');
        const commandsAvailable = await verifyWCA4ZCommands(workbench, driver);
        
        if (!commandsAvailable) {
            console.error('WCA4Z commands not available. Attempting to activate extensions...');
            await triggerExtensionActivation(workbench, driver, helper);
            
            // Verify again
            const retryCheck = await verifyWCA4ZCommands(workbench, driver);
            if (!retryCheck) {
                throw new Error('Failed to activate WCA4Z extensions. Commands not available.');
            }
        }
        
        console.log('✓ Extensions activated successfully');
        
        // Step 1: Open command prompt and set credentials
        console.log('=== Setting WCA4Z Credentials ===');
        const inputBox = await workbench.openCommandPrompt();
        await inputBox.setText('> IBM watsonx Code Assistant for Z: Set Z Code assistant credentials');
        await driver.sleep(1000);
        await inputBox.confirm();

        // Wait for notification and handle it with multi-strategy approach
        console.log('Waiting 20 seconds for authentication notification...');
        await driver.sleep(1000);
        console.log('=== Handling Authentication Notification ===');
        const notificationHandled = await handleAuthNotificationMultiStrategy(driver, workbench);
        if (notificationHandled) {
            console.log('✓ Successfully handled authentication notification');
        } else {
            console.log('⚠ No authentication notification found - may already be authenticated');
        }
        await driver.sleep(3000);
        
        // Step 2: Enter API key
        console.log('=== Entering API Key ===');
        const apiKeyInput = await InputBox.create();
        await apiKeyInput.setText("5BW_bOrAllQyo4h1gs3t31l2KgMwzEVaOFBf_E0Gvxkw");
        await driver.sleep(2000);
        await apiKeyInput.confirm();
        await driver.sleep(2000); 
        
        // Step 3: Open resource
        console.log('=== Opening Project Folder ===');
        await helper.openResource('/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD');
        await driver.sleep(5000);
        
        // Step 4: Prepare COBOL for transformation
        console.log('=== Preparing COBOL for Transformation ===');
        const inputBox2 = await workbench.openCommandPrompt();
        await inputBox2.setText('> IBM watsonx code assistant for Z: Prepare COBOL for transformation');
        await inputBox2.confirm();
        await driver.sleep(2000);
        
        const fileInput = await InputBox.create();
        await fileInput.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Cobol Programs/LGACDB01.cbl");
        await driver.sleep(1000);
        await fileInput.confirm();
        await driver.sleep(5000);

        // Click Continue button if it appears
        await clickContinueButton();
        
        // Wait for processing
        await driver.sleep(35000);
        
        // Check for final notifications
        let notifications2: Notification[] = [];
        for (let i = 0; i < 5; i++) {
            notifications2 = await workbench.getNotifications();
            if (notifications2.length > 0) break;
            await driver.sleep(2000);
        }
        
        console.log("Number of final notifications found:", notifications2.length);

        for (const notification2 of notifications2) {
            try {
                const message2 = await notification2.getMessage();
                console.log("Final notification message:", message2);
            } catch (error) {
                console.log("Error reading final notification:", error);
            }
        }

        // Step 5: Select COBOL for transformation
        console.log('=== Selecting COBOL for Transformation ===');
        const inputBox3 = await workbench.openCommandPrompt();
        await inputBox3.setText('> IBM watsonx code assistant for Z: Select COBOL for transformation');
        await driver.sleep(10000);
        await inputBox3.confirm();
        await driver.sleep(2000);
        
        const fileInput1 = await InputBox.create();
        await fileInput1.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Cobol Programs/LGACDB01.cbl");
        await driver.sleep(2000);
        await fileInput1.confirm();
        await driver.sleep(20000);

        // Transform to java
        console.log('=== Transforming to Java ===');
        await clickTransformToJavaButton();
        await driver.sleep(5000);

        const fileInput2 = await InputBox.create();
        await fileInput2.selectQuickPick('Input absolute path');
        await driver.sleep(2000);
        await fileInput2.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Java_out");
        await driver.sleep(2000);
        await fileInput2.confirm();
        await driver.sleep(10000);

        await clickGenerateJavaButton();
        await driver.sleep(20000);
        
        console.log('=== Test Complete ===');
    });
});

// Helper function to wait for extensions to activate
async function waitForExtensionsToActivate(driver: WebDriver): Promise<void> {
    console.log('Waiting 45 seconds for extensions to fully activate...');
    await driver.sleep(15000);
}

// Helper function to verify WCA4Z commands are available
async function verifyWCA4ZCommands(workbench: Workbench, driver: WebDriver): Promise<boolean> {
    try {
        const inputBox = await workbench.openCommandPrompt();
        await inputBox.setText('> IBM watsonx');
        await driver.sleep(3000);
        
        const quickPicks = await inputBox.getQuickPicks();
        await inputBox.cancel();
        
        console.log(`Found ${quickPicks.length} WCA4Z commands`);
        return quickPicks.length > 0;
    } catch (error) {
        console.error('Error checking commands:', error);
        return false;
    }
}

// Helper function to trigger extension activation
async function triggerExtensionActivation(workbench: Workbench, driver: WebDriver, helper: ActivityBarHelper): Promise<void> {
    console.log('Attempting to trigger extension activation...');
    
    try {
        // Open Extensions view
        await helper.openView('Extensions');
        await driver.sleep(5000);
        
        // Go back to Explorer
        await helper.openView('Explorer');
        await driver.sleep(5000);
        
        // Try opening a folder (this often triggers activation)
        const inputBox = await workbench.openCommandPrompt();
        await inputBox.setText('> File: Open Folder');
        await driver.sleep(2000);
        await inputBox.cancel();
        
        console.log('Waiting 30 seconds for activation events...');
        await driver.sleep(30000);
    } catch (error) {
        console.error('Error during activation trigger:', error);
    }
}

async function clickContinueButton() {
    const driver = VSBrowser.instance.driver;
    
    const selectors = [
        "//a[contains(@class, 'monaco-button') and contains(text(), 'Continue')]",
        "//a[@role='button' and contains(text(), 'Continue')]",
        "//a[contains(@class, 'secondary') and contains(text(), 'Continue')]",
        "//a[@custom-hover='true' and contains(text(), 'Continue')]"
    ];
    
    for (let attempt = 1; attempt <= 5; attempt++) {
        for (const selector of selectors) {
            try {
                console.log(`Attempt ${attempt}: Trying selector: ${selector}`);
                
                const button = await driver.wait(
                    until.elementLocated(By.xpath(selector)),
                    5000
                );
                
                await driver.wait(until.elementIsVisible(button), 5000);
                await driver.wait(until.elementIsEnabled(button), 5000);
                
                await driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", button);
                await driver.sleep(500);
                
                await driver.executeScript("arguments[0].click();", button);
                
                console.log('Successfully clicked Continue button');
                return true;
                
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                if (errorMessage.includes('stale element') || errorMessage.includes('StaleElementReferenceError')) {
                    console.log('Stale element, retrying...');
                    await driver.sleep(1000);
                    continue;
                }
                console.log(`Selector failed: ${errorMessage}`);
            }
        }
        
        await driver.sleep(2000);
    }
    
    console.log('Continue button not found - this might be expected if no button appears');
    return false;
}

async function clickTransformToJavaButton() {
    try {
        const driver = VSBrowser.instance.driver;

        const transformButton: WebElement = await driver.wait(
            until.elementLocated(By.css('a.action-label.icon[aria-label="Transform to Java"]')),
            15000
        );
        
        await driver.wait(until.elementIsVisible(transformButton), 5000);
        
        await driver.executeScript('arguments[0].scrollIntoView(true);', transformButton);
        
        await transformButton.click();
        console.log('Successfully clicked "Transform to Java" button');
        
        return true;
    } catch (error) {
        console.error('Failed to click Transform to Java button:', error);
        return false;
    }
}

async function clickGenerateJavaButton() {
    const maxAttempts = 3;
    const driver = VSBrowser.instance.driver;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            console.log(`Attempt ${attempt}: Looking for Generate Java classes button...`);
            
            const selectors = [
                'button[title*="Generate Java"]',
                'button[aria-label*="Generate Java"]',
                '.cds--btn--primary:not(.cds--btn--disabled)',
                'button:not([disabled])',
                'button:not(.cds--btn--disabled)',
                '//button[contains(@class, "cds--btn") and not(contains(@class, "cds--btn--disabled"))]',
                '//button[contains(text(), "Generate") and contains(text(), "Java")]',
                '//*[contains(text(), "Generate Java classes") and not(ancestor-or-self::*[contains(@style, "display: none")])]'
            ];

            for (const selector of selectors) {
                try {
                    let element;
                    if (selector.startsWith('//')) {
                        element = await driver.wait(until.elementLocated(By.xpath(selector)), 5000);
                    } else {
                        element = await driver.wait(until.elementLocated(By.css(selector)), 5000);
                    }

                    if (await element.isDisplayed() && await element.isEnabled()) {
                        await driver.executeScript('arguments[0].scrollIntoView({block: "center"})', element);
                        await driver.sleep(500);
                        
                        await element.click();
                        console.log('✅ Successfully clicked Generate Java button');
                        return true;
                    }
                } catch (e) {
                    // Continue to next selector
                }
            }

            console.log(`⏳ Button not found yet, waiting... (${attempt}/${maxAttempts})`);
            await driver.sleep(3000);
            
        } catch (error) {
            if (attempt === maxAttempts) throw error;
            await driver.sleep(2000);
        }
    }
    
    throw new Error('Generate Java classes button not found after all attempts');
}

// Made with Bob
