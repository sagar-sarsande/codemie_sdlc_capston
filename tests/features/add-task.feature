Feature: Add a new task to the TODO list

  Background:
    Given the TODO app is open with an empty list

  @smoke @AC1.1
  Scenario: Add Task appends to list via button
    Given the list contains "Task A"
    When the user types "Task B" and clicks "Add Task"
    Then the list shows "Task A", "Task B" in that order

  @AC1.2
  Scenario: Add Task appends to list via Enter key
    Given the list contains "Task A"
    When the user types "Task B" and presses Enter
    Then the list shows "Task A", "Task B" in that order
    And the input box is empty

  @AC1.3
  Scenario: Input box clears after successful add task
    When the user types "Task A" and clicks "Add Task"
    Then the list shows "Task A"
    And the input box is empty

  @AC1.4
  Scenario Outline: Cannot add blank or whitespace task
    Given the list contains "Task A"
    When the user enters <input> and <action>
    Then the list shows "Task A"
    And the input box value is unchanged
    And no message is shown

    Examples:
      | input        | action            |
      | nothing      | clicks "Add Task" |
      | nothing      | presses Enter     |
      | three spaces | clicks "Add Task" |
      | three spaces | presses Enter     |

  @AC1.5
  Scenario: Task name is trimmed before it is added
    When the user types "   Task A   " and clicks "Add Task"
    Then the list shows "Task A" with no surrounding spaces

  @AC1.6
  Scenario: Duplicate task names are added as separate tasks
    Given the list contains "Task A"
    When the user types "Task A" and clicks "Add Task"
    Then the list shows "Task A", "Task A" in that order

  Scenario: Markup in a task name is shown as plain text
    When the user types "<b>Task A</b>" and clicks "Add Task"
    Then the list shows "<b>Task A</b>"
    And the list contains no bold element

  Scenario: Tasks are cleared on page refresh
    Given the list contains "Task A"
    When the user refreshes the page
    Then the list is empty
