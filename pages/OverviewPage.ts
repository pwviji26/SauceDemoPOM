import { type Page, type Locator } from '@playwright/test';

export class OverviewPage {
  readonly page: Page;
  readonly itemNames: Locator;
  readonly finishButton: Locator;
  readonly summaryInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.itemNames = page.locator('.cart_item .inventory_item_name');
    this.finishButton = page.locator('[data-test="finish"]');
    this.summaryInfo = page.locator('.summary_info');
  }

  async finishOrder() {
    await this.finishButton.click();
  }
}
