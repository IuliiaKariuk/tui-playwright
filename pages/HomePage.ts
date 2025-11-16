import { Locator, Page, expect } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly acceptCookiesButton: Locator;
  readonly departureInput: Locator;
  readonly destinationInput: Locator;
  readonly dateInput: Locator;
  readonly roomsGuestsButton: Locator;
  readonly adultsIncreaseButton: Locator;
  readonly childrenIncreaseButton: Locator;
  readonly childAgeSelect: Locator;
  readonly applyRoomsGuestsButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptCookiesButton = page
      .locator('#cmCloseBanner.button.primary, #cmCloseBanner', { hasText: /Accepteer cookies/ })
      .first();
    this.departureInput = page.locator('[data-testid="airport-departure"], [id*="vertrekluchthaven"], [name*="vertrek"], [aria-label*="Vertrek"]').first();
    this.destinationInput = page.locator('[data-testid="airport-destination"], [id*="bestemming"], [name*="bestemming"], [aria-label*="Bestemming"]').first();
    this.dateInput = page.locator('[data-testid="date-picker"], input[placeholder*="dd"], input[placeholder*="datum"]').first();
    this.roomsGuestsButton = page
      .locator('[data-test-id="rooms-and-guest-input"], [data-testid*="rooms-and-guest"]')
      .first();
    this.adultsIncreaseButton = page
      .locator('[data-testid="adults-increase"], button[aria-label*="volwassenen"][aria-label*="toenemen"]')
      .first();
    this.childrenIncreaseButton = page
      .locator('[data-testid="children-increase"], button[aria-label*="kinderen"][aria-label*="toenemen"]')
      .first();
    this.childAgeSelect = page.locator('[data-testid="child-age"], select[name*="leeftijd"], select[aria-label*="leeftijd"]').first();
    this.applyRoomsGuestsButton = page.getByRole('button', { name: /toepassen/ }).first();
  }

  async goto() {
    await this.page.goto('/h/nl');
  }

  async acceptCookiesIfVisible() {
    const btn = this.acceptCookiesButton;
    if (await btn.isVisible()) {
      await btn.click();
    }
  }

  async selectRandomDeparture() {
    await this.departureInput.click({ trial: true }).catch(() => {});
    await this.departureInput.focus();
    await this.departureInput.click();
    const list = this.page.locator('[role="listbox"], [data-testid*="airport-list"]');
    const options = list.locator('[role="option"], li, button');
    const count = await options.count();
    const idx = Math.floor(Math.random() * Math.max(count, 1));
    const option = options.nth(idx);
    const text = (await option.textContent())?.trim() || 'Unknown';
    await option.click();
    return text;
  }

  async selectRandomDestination() {
    await this.destinationInput.focus();
    await this.destinationInput.click();
    const list = this.page.locator('[role="listbox"], [data-testid*="destination-list"], [data-testid*="airport-list"]');
    const options = list.locator('[role="option"], li, button');
    const count = await options.count();
    const idx = Math.floor(Math.random() * Math.max(count, 1));
    const option = options.nth(idx);
    const text = (await option.textContent())?.trim() || 'Unknown';
    await option.click();
    return text;
  }

  async selectFirstAvailableDepartureDate() {
    await this.dateInput.click();
    const calendar = this.page.locator('[role="dialog"], [data-testid*="calendar"], .react-datepicker, .calendar');
    const enabledDates = calendar.locator('button:not([disabled]), [role="gridcell"]:not([aria-disabled="true"]) button');
    await expect(enabledDates.first()).toBeVisible();
    const text = await enabledDates.first().textContent();
    await enabledDates.first().click();
    return text?.trim() || '';
  }

  // Deterministic variants based on recorded steps

  async selectDepartureAmsterdamRecorded(): Promise<string> {
    await this.page.locator('[data-test-id="airport-input"]').click();
    await this.page.locator('label').filter({ hasText: 'Amsterdam' }).click();
    return 'Amsterdam';
  }

  async selectDestinationArubaRecorded(): Promise<string> {
    await this.page.getByRole('region', { name: 'airports' }).getByLabel('button').click();
    await this.page.getByText('Lijst').click();
    await this.page.getByRole('listitem').filter({ hasText: 'Aruba' }).click();
    await this.page.getByRole('link', { name: 'Aruba' }).click();
    await this.page.getByRole('checkbox', { name: 'checkbox' }).click();
    await this.page.getByRole('region', { name: 'destinations' }).getByLabel('button').click();
    return 'Aruba';
  }

  async selectDepartureDateRecorded(): Promise<string> {
    await this.page.locator('[data-test-id="departure-date-input"]').click();
    const region = this.page.getByRole('region', { name: 'Departure date' });
    await region.getByRole('combobox').selectOption('2026-10');
    await region.getByRole('cell', { name: '23' }).click();
    await region.getByLabel('button').click();
    return '2026-10-23';
  }

  async setRoomsGuestsTwoAdultsOneChild(childAge?: string): Promise<string | undefined> {
    await this.roomsGuestsButton.click();
    const modal = this.page.locator('[role="dialog"], [data-testid*="guests"], [data-testid*="passengers"]');
    await expect(modal).toBeVisible();

    await this.adultsIncreaseButton.click();
    await this.childrenIncreaseButton.click();

    let selectedChildAge: string | undefined;
    const selects = this.page.locator('[data-testid="child-age"], select[name*="age" i]');
    const count = await selects.count();
    if (count > 0) {
      const sel = selects.first();
      if (childAge) {
        await sel.selectOption({ label: childAge });
        selectedChildAge = childAge;
      } else {
        const options = sel.locator('option');
        const oc = await options.count();
        const rnd = Math.max(1, Math.floor(Math.random() * oc));
        const option = options.nth(rnd);
        selectedChildAge = (await option.textContent())?.trim();
        await sel.selectOption({ index: rnd });
      }
    }

    if (await this.applyRoomsGuestsButton.isVisible()) {
      await this.applyRoomsGuestsButton.click();
    } else {
      await modal.getByRole('button', { name: /apply|done|toepassen|klaar/i }).click({ timeout: 5000 }).catch(() => {});
    }

    await this.page.locator('[data-test-id="search-button"]').click();
    return selectedChildAge;
  }

  async setRoomsGuestsRecorded(): Promise<string> {
    await this.page.locator('[data-test-id="rooms-and-guest-input"]').click();
    await this.page.getByLabel('child select').getByRole('combobox').selectOption('1');
    await this.page
      .getByRole('listitem', { name: 'age select' })
      .getByRole('combobox')
      .selectOption('5');
    await this.page.getByRole('region', { name: 'room and guest' }).getByLabel('button').click();

    await this.page.locator('[data-test-id="search-button"]').click();
    return '5';
  }
}
