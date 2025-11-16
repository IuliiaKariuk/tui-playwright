import { Locator, Page, expect } from '@playwright/test';

export class SearchResultsPage {
  readonly page: Page;
  readonly firstHotelName: Locator;
  readonly firstContinueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstHotelName = page.locator('[data-test-id="hotel-name"]').first();
    this.firstContinueButton = page.locator('[data-test-id="continue-button"]').first();
  }

  async waitForResults() {
    // Wait for the first hotel name to appear within a reasonable time
    await expect(this.firstHotelName).toBeVisible({ timeout: 90000 });
  }

  async pickFirstHotel() {
    // Prefer a concrete hotel from the recorded steps if present
    const specificHotelLink = this.page.locator('a', { hasText: 'Hotel Riu Palace Aruba' }).first();
    if (await specificHotelLink.isVisible().catch(() => false)) {
      const name = (await specificHotelLink.textContent())?.trim() || 'Hotel Riu Palace Aruba';
      await specificHotelLink.click();
      return name;
    }

    // Fallback: first available result from generic selectors
    const name = (await this.firstHotelName.textContent())?.trim() || 'Unknown Hotel';
    await this.firstContinueButton.click();
    return name;
  }
}
