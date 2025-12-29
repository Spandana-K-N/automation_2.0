"use strict";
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
const vscode_extension_tester_1 = require("vscode-extension-tester");
const vscode_ui_helper_1 = require("./vscode-ui-helper");
const notification_helper_1 = require("./notification-helper");
describe('WCA4Z Tests with Extension Activation', function () {
    let helper;
    let driver;
    before(function () {
        return __awaiter(this, void 0, void 0, function* () {
            this.timeout(180000); // 3 minutes for setup
            const browser = vscode_extension_tester_1.VSBrowser.instance;
            driver = browser.driver;
            helper = new vscode_ui_helper_1.ActivityBarHelper();
            console.log('=== Initializing VS Code ===');
            yield new Promise(resolve => setTimeout(resolve, 1500));
            // Wait for extensions to be ready
            console.log('Waiting for extensions to load...');
            yield waitForExtensionsToActivate(driver);
        });
    });
    it('should test IBM watsonx Code Assistant functionality', function () {
        return __awaiter(this, void 0, void 0, function* () {
            this.timeout(5000000);
            const workbench = new vscode_extension_tester_1.Workbench();
            // Verify extensions are activated
            console.log('=== Verifying Extension Activation ===');
            const commandsAvailable = yield verifyWCA4ZCommands(workbench, driver);
            if (!commandsAvailable) {
                console.error('WCA4Z commands not available. Attempting to activate extensions...');
                yield triggerExtensionActivation(workbench, driver, helper);
                // Verify again
                const retryCheck = yield verifyWCA4ZCommands(workbench, driver);
                if (!retryCheck) {
                    throw new Error('Failed to activate WCA4Z extensions. Commands not available.');
                }
            }
            console.log('✓ Extensions activated successfully');
            // Step 1: Open command prompt and set credentials
            console.log('=== Setting WCA4Z Credentials ===');
            const inputBox = yield workbench.openCommandPrompt();
            yield inputBox.setText('> IBM watsonx Code Assistant for Z: Set Z Code assistant credentials');
            yield driver.sleep(1000);
            yield inputBox.confirm();
            // Wait for notification and handle it with multi-strategy approach
            console.log('Waiting 20 seconds for authentication notification...');
            yield driver.sleep(1000);
            console.log('=== Handling Authentication Notification ===');
            const notificationHandled = yield (0, notification_helper_1.handleAuthNotificationMultiStrategy)(driver, workbench);
            if (notificationHandled) {
                console.log('✓ Successfully handled authentication notification');
            }
            else {
                console.log('⚠ No authentication notification found - may already be authenticated');
            }
            yield driver.sleep(3000);
            // Step 2: Enter API key
            console.log('=== Entering API Key ===');
            const apiKeyInput = yield vscode_extension_tester_1.InputBox.create();
            yield apiKeyInput.setText("5BW_bOrAllQyo4h1gs3t31l2KgMwzEVaOFBf_E0Gvxkw");
            yield driver.sleep(2000);
            yield apiKeyInput.confirm();
            yield driver.sleep(2000);
            // Step 3: Open resource
            console.log('=== Opening Project Folder ===');
            yield helper.openResource('/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD');
            yield driver.sleep(5000);
            // Step 4: Prepare COBOL for transformation
            console.log('=== Preparing COBOL for Transformation ===');
            const inputBox2 = yield workbench.openCommandPrompt();
            yield inputBox2.setText('> IBM watsonx code assistant for Z: Prepare COBOL for transformation');
            yield inputBox2.confirm();
            yield driver.sleep(2000);
            const fileInput = yield vscode_extension_tester_1.InputBox.create();
            yield fileInput.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Cobol Programs/LGACDB01.cbl");
            yield driver.sleep(1000);
            yield fileInput.confirm();
            yield driver.sleep(5000);
            // Click Continue button if it appears
            yield clickContinueButton();
            // Wait for processing
            yield driver.sleep(35000);
            // Check for final notifications
            let notifications2 = [];
            for (let i = 0; i < 5; i++) {
                notifications2 = yield workbench.getNotifications();
                if (notifications2.length > 0)
                    break;
                yield driver.sleep(2000);
            }
            console.log("Number of final notifications found:", notifications2.length);
            for (const notification2 of notifications2) {
                try {
                    const message2 = yield notification2.getMessage();
                    console.log("Final notification message:", message2);
                }
                catch (error) {
                    console.log("Error reading final notification:", error);
                }
            }
            // Step 5: Select COBOL for transformation
            console.log('=== Selecting COBOL for Transformation ===');
            const inputBox3 = yield workbench.openCommandPrompt();
            yield inputBox3.setText('> IBM watsonx code assistant for Z: Select COBOL for transformation');
            yield driver.sleep(10000);
            yield inputBox3.confirm();
            yield driver.sleep(2000);
            const fileInput1 = yield vscode_extension_tester_1.InputBox.create();
            yield fileInput1.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Cobol Programs/LGACDB01.cbl");
            yield driver.sleep(2000);
            yield fileInput1.confirm();
            yield driver.sleep(20000);
            // Transform to java
            console.log('=== Transforming to Java ===');
            yield clickTransformToJavaButton();
            yield driver.sleep(5000);
            const fileInput2 = yield vscode_extension_tester_1.InputBox.create();
            yield fileInput2.selectQuickPick('Input absolute path');
            yield driver.sleep(2000);
            yield fileInput2.setText("/Users/spandanakn/Documents/wca4z-int-testing-c2j/GenAppSD/Java_out");
            yield driver.sleep(2000);
            yield fileInput2.confirm();
            yield driver.sleep(10000);
            yield clickGenerateJavaButton();
            yield driver.sleep(20000);
            console.log('=== Test Complete ===');
        });
    });
});
// Helper function to wait for extensions to activate
function waitForExtensionsToActivate(driver) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Waiting 45 seconds for extensions to fully activate...');
        yield driver.sleep(15000);
    });
}
// Helper function to verify WCA4Z commands are available
function verifyWCA4ZCommands(workbench, driver) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const inputBox = yield workbench.openCommandPrompt();
            yield inputBox.setText('> IBM watsonx');
            yield driver.sleep(3000);
            const quickPicks = yield inputBox.getQuickPicks();
            yield inputBox.cancel();
            console.log(`Found ${quickPicks.length} WCA4Z commands`);
            return quickPicks.length > 0;
        }
        catch (error) {
            console.error('Error checking commands:', error);
            return false;
        }
    });
}
// Helper function to trigger extension activation
function triggerExtensionActivation(workbench, driver, helper) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('Attempting to trigger extension activation...');
        try {
            // Open Extensions view
            yield helper.openView('Extensions');
            yield driver.sleep(5000);
            // Go back to Explorer
            yield helper.openView('Explorer');
            yield driver.sleep(5000);
            // Try opening a folder (this often triggers activation)
            const inputBox = yield workbench.openCommandPrompt();
            yield inputBox.setText('> File: Open Folder');
            yield driver.sleep(2000);
            yield inputBox.cancel();
            console.log('Waiting 30 seconds for activation events...');
            yield driver.sleep(30000);
        }
        catch (error) {
            console.error('Error during activation trigger:', error);
        }
    });
}
function clickContinueButton() {
    return __awaiter(this, void 0, void 0, function* () {
        const driver = vscode_extension_tester_1.VSBrowser.instance.driver;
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
                    const button = yield driver.wait(vscode_extension_tester_1.until.elementLocated(vscode_extension_tester_1.By.xpath(selector)), 5000);
                    yield driver.wait(vscode_extension_tester_1.until.elementIsVisible(button), 5000);
                    yield driver.wait(vscode_extension_tester_1.until.elementIsEnabled(button), 5000);
                    yield driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", button);
                    yield driver.sleep(500);
                    yield driver.executeScript("arguments[0].click();", button);
                    console.log('Successfully clicked Continue button');
                    return true;
                }
                catch (error) {
                    const errorMessage = error instanceof Error ? error.message : String(error);
                    if (errorMessage.includes('stale element') || errorMessage.includes('StaleElementReferenceError')) {
                        console.log('Stale element, retrying...');
                        yield driver.sleep(1000);
                        continue;
                    }
                    console.log(`Selector failed: ${errorMessage}`);
                }
            }
            yield driver.sleep(2000);
        }
        console.log('Continue button not found - this might be expected if no button appears');
        return false;
    });
}
function clickTransformToJavaButton() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const driver = vscode_extension_tester_1.VSBrowser.instance.driver;
            const transformButton = yield driver.wait(vscode_extension_tester_1.until.elementLocated(vscode_extension_tester_1.By.css('a.action-label.icon[aria-label="Transform to Java"]')), 15000);
            yield driver.wait(vscode_extension_tester_1.until.elementIsVisible(transformButton), 5000);
            yield driver.executeScript('arguments[0].scrollIntoView(true);', transformButton);
            yield transformButton.click();
            console.log('Successfully clicked "Transform to Java" button');
            return true;
        }
        catch (error) {
            console.error('Failed to click Transform to Java button:', error);
            return false;
        }
    });
}
function clickGenerateJavaButton() {
    return __awaiter(this, void 0, void 0, function* () {
        const maxAttempts = 3;
        const driver = vscode_extension_tester_1.VSBrowser.instance.driver;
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
                            element = yield driver.wait(vscode_extension_tester_1.until.elementLocated(vscode_extension_tester_1.By.xpath(selector)), 5000);
                        }
                        else {
                            element = yield driver.wait(vscode_extension_tester_1.until.elementLocated(vscode_extension_tester_1.By.css(selector)), 5000);
                        }
                        if ((yield element.isDisplayed()) && (yield element.isEnabled())) {
                            yield driver.executeScript('arguments[0].scrollIntoView({block: "center"})', element);
                            yield driver.sleep(500);
                            yield element.click();
                            console.log('✅ Successfully clicked Generate Java button');
                            return true;
                        }
                    }
                    catch (e) {
                        // Continue to next selector
                    }
                }
                console.log(`⏳ Button not found yet, waiting... (${attempt}/${maxAttempts})`);
                yield driver.sleep(3000);
            }
            catch (error) {
                if (attempt === maxAttempts)
                    throw error;
                yield driver.sleep(2000);
            }
        }
        throw new Error('Generate Java classes button not found after all attempts');
    });
}
// Made with Bob
