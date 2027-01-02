import { test, expect, type Page } from '@playwright/test';

// Adds tasks through the UI and confirms they are listed in the order given.
async function givenListContains(page: Page, names: string[]): Promise<void> {
  for (const name of names) {
    await page.getByTestId('task-input').fill(name);
    await page.getByTestId('add-task-button').click();
  }
  await expect(page.getByTestId('task-name')).toHaveText(names);
}

// Clicks "Delete" on the item at the given zero-based position.
async function clickDelete(page: Page, position: number): Promise<void> {
  await page.getByTestId('task-item').nth(position).getByTestId('delete-task-button').click();
}

test.describe('Delete an existing task from the TODO list', () => {
  test.beforeEach(async ({ page }) => {
    await test.step('Given the TODO app is open with an empty list', async () => {
      await page.goto('/');
      await expect(page.getByTestId('task-input')).toBeVisible();
      await expect(page.getByTestId('task-item')).toHaveCount(0);
    });
  });

  test('Clicking Delete removes correct task', { tag: ['@smoke', '@AC2.1'] }, async ({ page }) => {
    await test.step('Given the list contains "Task A", "Task B", "Task C"', async () => {
      await givenListContains(page, ['Task A', 'Task B', 'Task C']);
    });

    await test.step('And the Delete button of the second task is named "Delete Task B"', async () => {
      await expect(
        page.getByTestId('task-item').nth(1).getByTestId('delete-task-button'),
      ).toHaveAccessibleName('Delete Task B');
    });

    await test.step('When the user clicks "Delete" next to the second task', async () => {
      await clickDelete(page, 1);
    });

    await test.step('Then the list shows "Task A", "Task C" in that order', async () => {
      await expect(page.getByTestId('task-name')).toHaveText(['Task A', 'Task C']);
    });
  });

  test('Deleting twice in a row removes the chosen items', { tag: '@AC2.1' }, async ({ page }) => {
    await test.step('Given the list contains "Task A", "Task B", "Task C"', async () => {
      await givenListContains(page, ['Task A', 'Task B', 'Task C']);
    });

    await test.step('When the user clicks "Delete" next to the first task', async () => {
      await clickDelete(page, 0);
      await expect(page.getByTestId('task-name')).toHaveText(['Task B', 'Task C']);
    });

    await test.step('And the user clicks "Delete" next to the second task', async () => {
      await clickDelete(page, 1);
    });

    await test.step('Then the list shows "Task B"', async () => {
      await expect(page.getByTestId('task-name')).toHaveText(['Task B']);
    });
  });

  test('Deleting a duplicate removes only the chosen item', { tag: '@AC2.1' }, async ({ page }) => {
    await test.step('Given the list contains "Task A", "Task B", "Task A"', async () => {
      await givenListContains(page, ['Task A', 'Task B', 'Task A']);
    });

    await test.step('When the user clicks "Delete" next to the third task', async () => {
      await clickDelete(page, 2);
    });

    await test.step('Then the list shows "Task A", "Task B" in that order', async () => {
      // Removing the first "Task A" instead would leave "Task B", "Task A".
      await expect(page.getByTestId('task-name')).toHaveText(['Task A', 'Task B']);
    });
  });

  test('Deleting the only task leaves a usable empty list', { tag: '@AC2.1' }, async ({ page }) => {
    await test.step('Given the list contains "Task A"', async () => {
      await givenListContains(page, ['Task A']);
    });

    await test.step('When the user clicks "Delete" next to the first task', async () => {
      await clickDelete(page, 0);
    });

    await test.step('Then the list is empty', async () => {
      await expect(page.getByTestId('task-item')).toHaveCount(0);
    });

    await test.step('And the user can add "Task B" to the list', async () => {
      await page.getByTestId('task-input').fill('Task B');
      await page.getByTestId('add-task-button').click();
      await expect(page.getByTestId('task-name')).toHaveText(['Task B']);
    });
  });
});
