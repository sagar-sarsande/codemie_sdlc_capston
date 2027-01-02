import { test, expect, type Page } from '@playwright/test';

// Feature: Add a new task to the TODO list (tests/features/add-task.feature)

type Action = 'clicks "Add Task"' | 'presses Enter';

async function submitTask(page: Page, text: string, action: Action): Promise<void> {
  const input = page.getByTestId('task-input');
  await input.fill(text);
  if (action === 'presses Enter') {
    await input.press('Enter');
  } else {
    await page.getByTestId('add-task-button').click();
  }
}

async function givenListContains(page: Page, name: string): Promise<void> {
  await submitTask(page, name, 'clicks "Add Task"');
  await expect(page.getByTestId('task-name')).toHaveText([name]);
}

test.describe('Add a new task to the TODO list', () => {
  test.beforeEach(async ({ page }) => {
    // Given the TODO app is open with an empty list
    await page.goto('/');
    await expect(page.getByTestId('task-input')).toBeVisible();
    await expect(page.getByTestId('task-item')).toHaveCount(0);
  });

  test('Add Task appends to list via button', { tag: ['@smoke', '@AC1.1'] }, async ({ page }) => {
    // Given the list contains "Task A"
    await givenListContains(page, 'Task A');

    // When the user types "Task B" and clicks "Add Task"
    await submitTask(page, 'Task B', 'clicks "Add Task"');

    // Then the list shows "Task A", "Task B" in that order
    await expect(page.getByTestId('task-name')).toHaveText(['Task A', 'Task B']);
  });

  test('Add Task appends to list via Enter key', { tag: '@AC1.2' }, async ({ page }) => {
    // Given the list contains "Task A"
    await givenListContains(page, 'Task A');

    // When the user types "Task B" and presses Enter
    await submitTask(page, 'Task B', 'presses Enter');

    // Then the list shows "Task A", "Task B" in that order
    await expect(page.getByTestId('task-name')).toHaveText(['Task A', 'Task B']);

    // And the input box is empty
    await expect(page.getByTestId('task-input')).toHaveValue('');
  });

  test('Input box clears after successful add task', { tag: '@AC1.3' }, async ({ page }) => {
    // When the user types "Task A" and clicks "Add Task"
    await submitTask(page, 'Task A', 'clicks "Add Task"');

    // Then the list shows "Task A"
    await expect(page.getByTestId('task-name')).toHaveText(['Task A']);

    // And the input box is empty
    await expect(page.getByTestId('task-input')).toHaveValue('');
  });

  // Scenario Outline: Cannot add blank or whitespace task
  const examples: { input: string; value: string; action: Action }[] = [
    { input: 'nothing', value: '', action: 'clicks "Add Task"' },
    { input: 'nothing', value: '', action: 'presses Enter' },
    { input: 'three spaces', value: '   ', action: 'clicks "Add Task"' },
    { input: 'three spaces', value: '   ', action: 'presses Enter' },
  ];

  for (const { input, value, action } of examples) {
    test(
      `Cannot add blank or whitespace task (input: ${input}, action: ${action})`,
      { tag: '@AC1.4' },
      async ({ page }) => {
        // Given the list contains "Task A"
        await givenListContains(page, 'Task A');

        // A message could be a browser dialog or new text on the page.
        const dialogs: string[] = [];
        page.on('dialog', async (dialog) => {
          dialogs.push(dialog.type());
          await dialog.dismiss();
        });
        const textBefore = await page.locator('body').innerText();

        // When the user enters <input> and <action>
        await submitTask(page, value, action);

        // Then the list shows "Task A"
        await expect(page.getByTestId('task-name')).toHaveText(['Task A']);

        // And the input box value is unchanged
        await expect(page.getByTestId('task-input')).toHaveValue(value);

        // And no message is shown
        // A native validation bubble is not visible to the checks below.
        await expect(page.getByTestId('task-input')).not.toHaveAttribute('required');
        expect(dialogs).toEqual([]);
        await expect(page.getByRole('alert')).toHaveCount(0);
        await expect(page.getByRole('dialog')).toHaveCount(0);
        expect(await page.locator('body').innerText()).toBe(textBefore);
      },
    );
  }

  test('Task name is trimmed before it is added', { tag: '@AC1.5' }, async ({ page }) => {
    // When the user types "   Task A   " and clicks "Add Task"
    await submitTask(page, '   Task A   ', 'clicks "Add Task"');

    // Then the list shows "Task A" with no surrounding spaces
    // toHaveText normalises whitespace, so compare the raw textContent.
    await expect(page.getByTestId('task-name')).toHaveCount(1);
    await expect(page.getByTestId('task-name')).toHaveJSProperty('textContent', 'Task A');
  });

  test('Duplicate task names are added as separate tasks', { tag: '@AC1.6' }, async ({ page }) => {
    // Given the list contains "Task A"
    await givenListContains(page, 'Task A');

    // When the user types "Task A" and clicks "Add Task"
    await submitTask(page, 'Task A', 'clicks "Add Task"');

    // Then the list shows "Task A", "Task A" in that order
    await expect(page.getByTestId('task-name')).toHaveText(['Task A', 'Task A']);
  });

  test('Markup in a task name is shown as plain text', async ({ page }) => {
    // When the user types "<b>Task A</b>" and clicks "Add Task"
    await submitTask(page, '<b>Task A</b>', 'clicks "Add Task"');

    // Then the list shows "<b>Task A</b>"
    await expect(page.getByTestId('task-name')).toHaveText(['<b>Task A</b>']);

    // And the list contains no bold element
    await expect(page.getByTestId('task-list').locator('b, strong')).toHaveCount(0);
  });

  test('Tasks are cleared on page refresh', async ({ page }) => {
    // Given the list contains "Task A"
    await givenListContains(page, 'Task A');

    // When the user refreshes the page
    await page.reload();

    // Then the list is empty
    await expect(page.getByTestId('task-input')).toBeVisible();
    await expect(page.getByTestId('task-item')).toHaveCount(0);
  });
});
