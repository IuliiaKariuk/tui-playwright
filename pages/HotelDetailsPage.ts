import { Locator, Page, expect } from '@playwright/test';

export class HotelDetailsPage {
  readonly page: Page;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.continueButton = page
      .locator('button.buttons__button.buttons__primary.buttons__fill', { hasText: /Verder|Boek Nu/ })
      .first();
  }

  async clickContinue() {
    await expect(this.continueButton).toBeVisible();
    await this.continueButton.click();
  }
}
