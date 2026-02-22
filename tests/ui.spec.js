import { test, expect } from '@playwright/test';

test.describe('Home OS UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for UI to load
    await page.waitForSelector('#menu-list');
    await page.waitForSelector('#dashboard');
  });

  test('should load with menu items', async ({ page }) => {
    const menuButtons = await page.locator('.menu-btn');
    const count = await menuButtons.count();
    expect(count).toBe(4); // Living Room, Bedroom, Kitchen, Garage
  });

  test('should load Living Room as active by default', async ({ page }) => {
    const activeBtn = await page.locator('.menu-btn.active');
    const text = await activeBtn.locator('span').textContent();
    expect(text).toBe('Living Room');
  });

  test('should switch rooms when menu button clicked', async ({ page }) => {
    // Click Bedroom
    const bedroomBtn = await page.locator('.menu-btn').nth(1);
    await bedroomBtn.click();

    // Check if Bedroom is now active
    const activeBtn = await page.locator('.menu-btn.active');
    const text = await activeBtn.locator('span').textContent();
    expect(text).toBe('Bedroom');

    // Verify dashboard widgets changed
    const widgets = await page.locator('.widget-card').count();
    expect(widgets).toBeGreaterThan(0);
  });

  test('should load dashboard with widgets', async ({ page }) => {
    const widgets = await page.locator('.widget-card');
    const count = await widgets.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should open climate modal when climate card clicked', async ({ page }) => {
    // Find and click climate card
    const climateCard = await page.locator('.hvac-card');
    await climateCard.click();

    // Modal should become visible
    const modal = await page.locator('#climate-modal');
    await expect(modal).toHaveClass(/active/);

    // Check modal content is visible
    await expect(page.locator('.modal-header h2')).toBeVisible();
  });

  test('should change temperature in climate modal', async ({ page }) => {
    // Open climate modal
    const climateCard = await page.locator('.hvac-card');
    await climateCard.click();
    await page.waitForSelector('#climate-modal.active');

    // Get initial temp
    let tempDisplay = await page.locator('#modal-temp').textContent();
    const initialTemp = parseInt(tempDisplay);

    // Click + button
    await page.locator('.temp-btn').nth(1).click();

    // Temp should increase
    tempDisplay = await page.locator('#modal-temp').textContent();
    const newTemp = parseInt(tempDisplay);
    expect(newTemp).toBe(initialTemp + 1);
  });

  test('should switch climate mode', async ({ page }) => {
    // Open climate modal
    const climateCard = await page.locator('.hvac-card');
    await climateCard.click();
    await page.waitForSelector('#climate-modal.active');

    // Click Heat mode
    await page.locator('#mode-heat').click();

    // Check if Heat button has active styling (check for the RGB values)
    const heatBtn = await page.locator('#mode-heat');
    const style = await heatBtn.getAttribute('style');
    expect(style).toContain('rgb(255, 51, 51)');
  });

  test('should close climate modal when X clicked', async ({ page }) => {
    // Open climate modal
    const climateCard = await page.locator('.hvac-card');
    await climateCard.click();
    await page.waitForSelector('#climate-modal.active');

    // Close modal
    await page.locator('.close-btn').click();

    // Modal should not have active class
    const modal = await page.locator('#climate-modal');
    await expect(modal).not.toHaveClass(/active/);
  });

  test('should activate scene on click', async ({ page }) => {
    // Find scene buttons
    const sceneButtons = await page.locator('.scene-btn');
    const count = await sceneButtons.count();
    expect(count).toBeGreaterThan(0);

    // Click the first scene button
    await sceneButtons.first().click();

    // Wait for animation to apply active class
    await page.waitForTimeout(100);

    // Check if it has active class
    const firstBtn = sceneButtons.first();
    await expect(firstBtn).toHaveClass(/active/);
  });

  test('should show LIVE indicator in security widget', async ({ page }) => {
    // Find Living Room security widget
    const securityWidget = await page.locator('.camera-card');
    const text = await securityWidget.locator('.feed-overlay').textContent();
    expect(text).toContain('LIVE');
  });

  test('should toggle widget switch', async ({ page }) => {
    // Find a toggle switch and ensure it starts with 'active' class
    const toggle = await page.locator('.toggle-switch').first();
    const initialState = await toggle.evaluate(el => el.classList.contains('active'));
    
    // Click it to toggle
    await toggle.click();
    await page.waitForTimeout(100);
    
    // Check if active class was toggled
    const newState = await toggle.evaluate(el => el.classList.contains('active'));
    expect(newState).not.toBe(initialState);
  });

  test('should load all rooms without errors', async ({ page }) => {
    const rooms = ['Living Room', 'Bedroom', 'Kitchen', 'Garage'];

    for (const roomName of rooms) {
      // Find and click the room button
      const menuButtons = await page.locator('.menu-btn');
      let found = false;
      
      for (let i = 0; i < (await menuButtons.count()); i++) {
        const text = await menuButtons.nth(i).locator('span').textContent();
        if (text === roomName) {
          await menuButtons.nth(i).click();
          await page.waitForTimeout(200);
          found = true;
          break;
        }
      }

      expect(found).toBe(true);
      
      // Verify dashboard loaded
      const widgets = await page.locator('.widget-card').count();
      expect(widgets).toBeGreaterThan(0);
    }
  });
});
