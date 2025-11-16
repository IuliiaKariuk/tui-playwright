import { Page, test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { HotelDetailsPage } from '../pages/HotelDetailsPage';
import { FlightSelectionPage } from '../pages/FlightSelectionPage';
import { PassengerDetailsPage } from '../pages/PassengerDetailsPage';

function log(label: string, value: string) {
  console.log(`${label}: ${value}`);
}

test.describe.serial('TUI booking journey', () => {
  test('End-to-end booking path with validations', async ({
    page
  }: {
    page: Page;
  }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const details = new HotelDetailsPage(page);
    const flights = new FlightSelectionPage(page);
    const passengers = new PassengerDetailsPage(page);

    await home.goto();
    await home.acceptCookiesIfVisible();

    const departure = await home.selectDepartureAmsterdamRecorded();
    log('Departure airport', departure);

    const destination = await home.selectDestinationArubaRecorded();
    log('Destination airport', destination);

    const date = await home.selectDepartureDateRecorded();
    log('Departure date', date);

    const childAge = await home.setRoomsGuestsRecorded();
    log('Rooms & Guests', '2 adults, 1 child');
    log('Child age', childAge);

    await results.waitForResults();
    const hotel = await results.pickFirstHotel();
    log('Hotel', hotel);

    await details.clickContinue();

    await flights.selectAvailableFlights();
  });

  test('Passenger details validation errors for empty fields', async ({
    page
  }: {
    page: Page;
  }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const details = new HotelDetailsPage(page);
    const flights = new FlightSelectionPage(page);
    const passengers = new PassengerDetailsPage(page);

    await home.goto();
    await home.acceptCookiesIfVisible();

    await home.selectDepartureAmsterdamRecorded();
    await home.selectDestinationArubaRecorded();
    await home.selectDepartureDateRecorded();
    await home.setRoomsGuestsRecorded();

    await results.waitForResults();
    await results.pickFirstHotel();

    await details.clickContinue();

    await flights.selectAvailableFlights();

    await passengers.validateErrors();
  });

  test('Passenger details validation errors for invalid input', async ({
    page
  }: {
    page: Page;
  }) => {
    const home = new HomePage(page);
    const results = new SearchResultsPage(page);
    const details = new HotelDetailsPage(page);
    const flights = new FlightSelectionPage(page);
    const passengers = new PassengerDetailsPage(page);

    await home.goto();
    await home.acceptCookiesIfVisible();

    await home.selectDepartureAmsterdamRecorded();
    await home.selectDestinationArubaRecorded();
    await home.selectDepartureDateRecorded();
    await home.setRoomsGuestsRecorded();

    await results.waitForResults();
    await results.pickFirstHotel();

    await details.clickContinue();

    await flights.selectAvailableFlights();

    await passengers.validateInvalidInputs();
  });
});