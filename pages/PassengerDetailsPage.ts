import { Locator, Page, expect } from '@playwright/test';

export class PassengerDetailsPage {
  readonly page: Page;
  readonly continueButton: Locator;
  readonly proceedToPaymentButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.continueButton = page
      .locator('button.buttons__button.buttons__secondary.buttons__fill', { hasText: /Toepassen/i })
      .first();
    this.proceedToPaymentButton = page
      .locator('button.buttons__button.buttons__primary.buttons__fill.buttons__large', {
        hasText: /Verder naar betalen/
      })
      .first();
  }

  async validateErrors() {
    await expect(this.continueButton).toBeVisible();
    await this.continueButton.click();

    // Discount code error
    const discountError = this.page.getByText(/Kortingscode niet geldig/).first();

    await expect(discountError).toBeVisible();

    // Scroll down and click "Verder naar betalen" to trigger passenger field validation
    await this.proceedToPaymentButton.click();

    // First name error for lead adult (#FIRSTNAMEADULT1__errorMessage)
    const firstNameError = this.page
      .locator('#FIRSTNAMEADULT1__errorMessage')
      .getByText(/Vul de voornaam in \(volgens paspoort\)/);

    // Ensure the first name error area is scrolled into view (slightly below the top)
    await firstNameError.scrollIntoViewIfNeeded();

    // Surname error for lead adult (#SURNAMEADULT1__errorMessage)
    const surnameError = this.page
      .locator('#SURNAMEADULT1__errorMessage')
      .getByText(/Vul de achternaam in \(volgens paspoort\)/);

    // Date of birth error for lead adult ("Voer de geboortedatum als volgt in: DD/MM/JJJJ")
    const dobError = this.page.getByText(/Voer de geboortedatum als volgt in: DD\/MM\/JJJJ/).first();

    // Second adult: first name error (#FIRSTNAMEADULT2__errorMessage)
    const secondFirstNameError = this.page
      .locator('#FIRSTNAMEADULT2__errorMessage')
      .getByText(/Vul de voornaam in \(volgens paspoort\)/);

    // Second adult: surname error (#SURNAMEADULT2__errorMessage)
    const secondSurnameError = this.page
      .locator('#SURNAMEADULT2__errorMessage')
      .getByText(/Vul de achternaam in \(volgens paspoort\)/);

    // Second adult: date of birth error (same text)
    const secondDobError = this.page.getByText(/Voer de geboortedatum als volgt in: DD\/MM\/JJJJ/).nth(1);

    // Child: first name error (#FIRSTNAMECHILD3__errorMessage)
    const childFirstNameError = this.page
      .locator('#FIRSTNAMECHILD3__errorMessage')
      .getByText(/Vul de voornaam in \(volgens paspoort\)/);

    // Child: surname error (#SURNAMECHILD3__errorMessage)
    const childSurnameError = this.page
      .locator('#SURNAMECHILD3__errorMessage')
      .getByText(/Vul de achternaam in \(volgens paspoort\)/);

    // Child: date of birth error (same text)
    const childDobError = this.page.getByText(/Voer de geboortedatum als volgt in: DD\/MM\/JJJJ/).nth(2);

    // Emergency contact: surname error (#SURNAMEnull1__errorMessage)
    const emergencySurnameError = this.page
      .locator('#SURNAMEnull1__errorMessage')
      .getByText(/Vul de achternaam in \(volgens paspoort\)/);

    // Emergency contact: mobile phone error (#MOBILENUMBERnull1__errorMessage)
    const emergencyPhoneError = this.page
      .locator('#MOBILENUMBERnull1__errorMessage')
      .getByText(/Vul het telefoonnummer in/);

    await expect(firstNameError).toBeVisible();
    await expect(surnameError).toBeVisible();
    await expect(dobError).toBeVisible();
    await expect(secondFirstNameError).toBeVisible();
    await expect(secondSurnameError).toBeVisible();
    await expect(secondDobError).toBeVisible();
    await expect(childFirstNameError).toBeVisible();
    await expect(childSurnameError).toBeVisible();
    await expect(childDobError).toBeVisible();
    await expect(emergencySurnameError).toBeVisible();
    await expect(emergencyPhoneError).toBeVisible();
  }

  async validateInvalidInputs() {
    // Fill some fields with valid data so that only invalid inputs trigger errors
    const firstAdultFirstName = this.page.locator('#FIRSTNAMEADULT1');
    const firstAdultSurname = this.page.locator('#SURNAMEADULT1');
    await firstAdultFirstName.fill('T');
    await firstAdultSurname.fill('U');

     // Second adult: enter invalid characters in first and last name (e.g. 'we@')
    const secondAdultFirstName = this.page.locator('#FIRSTNAMEADULT2');
    const secondAdultSurname = this.page.locator('#SURNAMEADULT2');
    await secondAdultFirstName.fill('we@');
    await secondAdultSurname.fill('we@');

    // Child: enter invalid characters in first and last name (e.g. '1')
    const childFirstName = this.page.locator('#FIRSTNAMECHILD3');
    const childSurname = this.page.locator('#SURNAMECHILD3');
    await childFirstName.fill('1');
    await childSurname.fill('1');

    // Emergency contact: enter invalid surname and phone
    const emergencySurnameInput = this.page.locator('#SURNAMEnull1');
    await emergencySurnameInput.fill('we@');
    const emergencyPhoneInput = this.page.locator('#MOBILENUMBERnull1');
    await emergencyPhoneInput.fill('abcxyz');

    // Enter an invalid discount code
    const discountInput = this.page.locator('input[placeholder*="PROMO100"]').first();
    await discountInput.fill('Sd@');

    // Intentionally enter an impossible date of birth for lead adult (first DOB fields)
    const dobDay = this.page.getByRole('textbox', { name: 'day' }).first();
    const dobMonth = this.page.getByRole('textbox', { name: 'month' }).first();
    const dobYear = this.page.getByRole('textbox', { name: 'year' }).first();
    await dobDay.fill('32');
    await dobMonth.fill('13');
    await dobYear.fill('0000');

    // Enter invalid phone number for lead adult (non-numeric)
    const invalidAdultPhoneInput = this.page.locator('#MOBILENUMBERADULT1');
    await invalidAdultPhoneInput.fill('abcxyz');

    // Trigger validation: apply discount code section and proceed to payment
    await this.continueButton.click();
    await this.proceedToPaymentButton.click();

    // Date of birth error for lead adult
    const dobError = this.page.getByText(/Voer de geboortedatum als volgt in: DD\/MM\/JJJJ/).first();

    // Invalid discount code error
    const discountError = this.page.getByText(/Kortingscode niet geldig/).first();

    // Second adult: invalid first/last name errors
    const secondAdultFirstNameError = this.page
      .locator('#FIRSTNAMEADULT2__errorMessage')
      .getByText(/Gebruik tussen de 2 en 32 letters\. Geen cijfers of speciale tekens\./);

    const secondAdultSurnameError = this.page
      .locator('#SURNAMEADULT2__errorMessage')
      .getByText(/Gebruik tussen de 2 en 32 letters\. Geen cijfers of speciale tekens\./);

    // Child: invalid first/last name errors
    const childFirstNameError = this.page
      .locator('#FIRSTNAMECHILD3__errorMessage')
      .getByText(/Gebruik tussen de 2 en 32 letters\. Geen cijfers of speciale tekens\./);

    const childSurnameError = this.page
      .locator('#SURNAMECHILD3__errorMessage')
      .getByText(/Gebruik tussen de 2 en 32 letters\. Geen cijfers of speciale tekens\./);

    // Emergency contact: invalid surname and phone errors
    const emergencySurnameError = this.page
      .locator('#SURNAMEnull1__errorMessage')
      .getByText(/Gebruik tussen de 2 en 32 letters\. Geen cijfers of speciale tekens\./);

    const emergencyPhoneError = this.page
      .locator('#MOBILENUMBERnull1__errorMessage')
      .getByText(/Vul het juiste telefoonnummer in/);

    // Lead adult phone error
    const adultPhoneError = this.page
      .locator('#MOBILENUMBERADULT1__errorMessage')
      .getByText(/Vul het juiste telefoonnummer in/);

    await expect(dobError).toBeVisible();
    await expect(adultPhoneError).toBeVisible();
    await expect(discountError).toBeVisible();
    await expect(secondAdultFirstNameError).toBeVisible();
    await expect(secondAdultSurnameError).toBeVisible();
    await expect(childFirstNameError).toBeVisible();
    await expect(childSurnameError).toBeVisible();
    await expect(emergencySurnameError).toBeVisible();
    await expect(emergencyPhoneError).toBeVisible();
  }
}
