import { Locator, Page, expect } from '@playwright/test';

export class FlightSelectionPage {
  readonly page: Page;
  readonly bookNowButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bookNowButton = page
      .locator('button.buttons__button.buttons__primary.buttons__fill', {
        hasText: /Boek Nu|Verder/i
      })
      .first();
  }

  async selectAvailableFlights() {
    await expect(this.bookNowButton).toBeVisible();
    await this.bookNowButton.click();
  }
}
