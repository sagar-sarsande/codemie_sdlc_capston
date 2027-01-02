Feature: Delete an existing task from the TODO list

  Background:
    Given the TODO app is open with an empty list

  @smoke @AC2.1
  Scenario: Clicking Delete removes correct task
    Given the list contains "Task A", "Task B", "Task C"
    And the Delete button of the second task is named "Delete Task B"
    When the user clicks "Delete" next to the second task
    Then the list shows "Task A", "Task C" in that order

  @AC2.1
  Scenario: Deleting twice in a row removes the chosen items
    Given the list contains "Task A", "Task B", "Task C"
    When the user clicks "Delete" next to the first task
    And the user clicks "Delete" next to the second task
    Then the list shows "Task B"

  @AC2.1
  Scenario: Deleting a duplicate removes only the chosen item
    Given the list contains "Task A", "Task B", "Task A"
    When the user clicks "Delete" next to the third task
    Then the list shows "Task A", "Task B" in that order

  @AC2.1
  Scenario: Deleting the only task leaves a usable empty list
    Given the list contains "Task A"
    When the user clicks "Delete" next to the first task
    Then the list is empty
    And the user can add "Task B" to the list
