# Use Case: Delete Person

## Overview

**Use Case ID:** UC-003
**Use Case Name:** Delete Person
**Primary Actor:** User
**Goal:** Remove a person from the system who is no longer needed
**Status:** Draft

## Preconditions

- User has access to the application
- At least one person exists in the system

## Main Success Scenario

1. User views the list of people (UC-001).
2. User clicks the delete button for a person.
3. System displays a ConfirmDialog asking user to confirm deletion.
4. User confirms the deletion.
5. System deletes the person record from the database.
6. System displays a success notification.
7. System refreshes the people list.

## Alternative Flows

### A1: Cancel Deletion

**Trigger:** User cancels at the ConfirmDialog (step 4)
**Flow:**

1. User clicks the cancel button in the ConfirmDialog.
2. System closes the dialog.
3. No changes are made.
4. Use case ends.

### A2: Person Not Found

**Trigger:** Person no longer exists in the database (step 5)
**Flow:**

1. System displays an error message indicating the person was not found.
2. System refreshes the people list.
3. Use case ends.

### A3: System Error

**Trigger:** Database operation fails (step 5)
**Flow:**

1. System displays an error message.
2. No data is modified.
3. Use case ends.

## Postconditions

### Success Postconditions

- Person record is permanently removed from the database
- People list is refreshed to reflect the deletion

### Failure Postconditions

- No data is modified in the database
- User sees an appropriate error message

## Business Rules

### BR-001: Confirmation Required

Deletion requires explicit user confirmation via ConfirmDialog before proceeding.

### BR-002: Hard Delete

Person is permanently removed from the database (no soft delete or archiving).
