import { type Page, type Locator } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
  }

  async addProductByName(name: string) {
    const productCard = this.page.locator('.inventory_item', { hasText: name });
    await productCard.locator('button').click();
  }

  async addProducts(names: Array<{ name: string }>) {
    for (const product of names) {
      await this.addProductByName(product.name);
    }
  }

  async goToCart() {
    await this.cartLink.click();
  }
}
