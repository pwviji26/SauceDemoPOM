import { test, expect } from '@playwright/test';
import testData from '../data/testData.json';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { OverviewPage } from '../pages/OverviewPage';
import { CompletePage } from '../pages/CompletePage';

const { baseUrl, users, products, checkout } = testData;

test.describe('Sauce Demo POM workflow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(baseUrl);
  });

  test('standard_user can login and see inventory page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(users.standard.username, users.standard.password);

    await expect(page).toHaveURL(`${baseUrl}/inventory.html`);
    await expect(page.locator('.inventory_list')).toBeVisible();
  });

  test('locked_out_user sees locked out error message', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.login(users.locked.username, users.locked.password);

    await expect(page).toHaveURL(`${baseUrl}/`);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(users.locked.errorMessage);
  });

  test('adds products from JSON to cart and verifies item count', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.login(users.standard.username, users.standard.password);
    await expect(page).toHaveURL(`${baseUrl}/inventory.html`);

    await inventoryPage.addProducts(products);
    await expect(inventoryPage.cartBadge).toHaveText(String(products.length));

    await inventoryPage.goToCart();
    await expect(page).toHaveURL(`${baseUrl}/cart.html`);
    await expect(page.locator('.cart_item')).toHaveCount(products.length);

    for (let index = 0; index < products.length; index++) {
      await expect(page.locator('.cart_item .inventory_item_name').nth(index)).toHaveText(products[index].name);
    }
  });

  test('completes checkout using customer details from JSON', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutInfoPage = new CheckoutInfoPage(page);
    const overviewPage = new OverviewPage(page);
    const completePage = new CompletePage(page);

    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.addProducts(products);
    await inventoryPage.goToCart();

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(`${baseUrl}/checkout-step-one.html`);

    await checkoutInfoPage.fillCustomerDetails(checkout.firstName, checkout.lastName, checkout.postalCode);
    await checkoutInfoPage.continue();
    await expect(page).toHaveURL(`${baseUrl}/checkout-step-two.html`);

    await expect(overviewPage.itemNames).toHaveCount(products.length);
    for (let index = 0; index < products.length; index++) {
      await expect(overviewPage.itemNames.nth(index)).toHaveText(products[index].name);
    }

    await overviewPage.finishOrder();
    await expect(page).toHaveURL(`${baseUrl}/checkout-complete.html`);
    await expect(completePage.completeHeader).toHaveText('Thank you for your order!');
  });
});
