# Manual QA — Login & Portfolio Value Exploratory Testing

Manual test cases and exploratory findings for the **Horven** login and portfolio-value flows.

| Field | Detail |
|---|---|
| **Scope** | Login / authentication, session handling, and portfolio value display |
| **Platforms** | Web (`horven.com`, `pro.horven.com`), Android mobile app |
| **Test Type** | Manual + exploratory |
| **Tester** | Adrian Sanabria |
| **Date** | 2026-08-08 |

> **Legend for Actual Result:** `Pass` · `Fail` · `Blocked` · `Pending` (not yet executed)

---

## Test Cases

| TC # | Scenario | Pre-requisites | Steps | Expected Result | Actual Result | Notes |
|---|---|---|---|---|---|---|
| **TC-01** | Login — Validation Flow (Happy Path) | 1. Valid, active account credentials<br>2. Supported desktop browser<br>3. No active session | 1. Navigate to the landing site (`https://www.horven.com`).<br>2. Verify the page load, URL, and connection security.<br>3. Select the **Log in** button.<br>4. Verify the sign-in page fields and controls.<br>5. Toggle the password visibility (eye) control.<br>6. Select **Forgot password**, then return to sign-in.<br>7. Select **Forgot username**, then return to sign-in.<br>8. Enter valid credentials and select **Continue**. | 1. The landing page is displayed correctly, the URL matches the expected value, the connection is secured, and the certificate is valid.<br>2. The **Log in** button is displayed and enabled.<br>3. The sign-in page loads at the expected URL (`https://id.horven.com/sign-in`).<br>4. The **Email or username** field is displayed with the placeholder "Email or username".<br>5. The **Password** field is displayed with the placeholder "Password".<br>6. The password visibility toggle is displayed, enabled, and correctly shows or hides the password value.<br>7. **Forgot password** redirects to `https://id.horven.com/forgot-password`.<br>8. **Forgot username** redirects to `https://id.horven.com/forgot-username`.<br>9. The **Continue** button is displayed and enabled.<br>10. After selecting **Continue**, the default platform loads (`horven.com` or `pro.horven.com`) and the **Home** section is displayed by default. | `Pending` | Run on both the standard and Pro platforms, since the post-login landing view differs between them. |
| **TC-02** | Login — Invalid Credentials Validation Flow | 1. Known valid account credentials (for the partial-mismatch cases)<br>2. Supported desktop browser<br>3. No active session | 1. Navigate to the landing site and select **Log in**.<br>2. Enter an incorrect email/username in a valid email format (e.g. `test@test.com`) with a valid password, then select **Continue**.<br>3. Enter an incorrect email/username in an invalid format (e.g. `test`), then select **Continue**.<br>4. Enter a valid email/username with an incorrect password, then select **Continue**.<br>5. Enter both an incorrect email/username and an incorrect password, then select **Continue**.<br>6. Leave both fields empty and select **Continue**. | 1. **Steps 2, 4, and 5** — the invalid credentials error is displayed:<br>"Unable to sign in" / "Your entered email/username and password may be incorrect. If email sign-in is disabled on your account, please try again with your username instead."<br>2. **Step 3** — the format validation error is displayed:<br>"That doesn't look right. Check your email/username and password and try again."<br>3. **Step 6** — both fields are highlighted in red and an inline error is displayed below each one:<br>• Email or username: "Enter your email or username"<br>• Password: "Enter your password"<br>4. No session is created in any of the above cases and the user remains on the sign-in page. | `Pending` | The error message is intentionally generic and does not reveal which field is incorrect. See [Potential Risks](#potential-risks). |
| **TC-03** | Sign Out & Session Timeout Validation | 1. Logged in to the application<br>2. On a supported platform (`horven.com` or `pro.horven.com`)<br>3. Browser developer tools available for the simulated timeout flow | **Sign-out flow**<br>1. Select the profile menu from the upper-right navigation button.<br>2. Select **Sign out**.<br><br>**Session timeout — simulated**<br>3. Log in again, open developer tools, and go to the **Application** tab.<br>4. Clear storage, session, and cookie data.<br>5. Refresh or navigate within the application.<br><br>**Session timeout — natural**<br>6. Log in again and open **Profile menu → Settings** to review or change the session timeout value.<br>7. Leave the session idle until the configured timeout elapses, then refresh or navigate. | **Sign-out flow**<br>1. The user alias is displayed as the first-name and last-name initials (e.g. "AS" for Adrian Sanabria).<br>2. The profile menu is displayed, with **Sign out** as the last option.<br>3. The session is terminated and the signed-out screen is displayed with the text "You signed out".<br><br>**Session timeout (both flows)**<br>4. The session is terminated.<br>5. The login screen is displayed with the session expired message:<br>"Session expired" / "You have been logged out due to inactivity, you need to sign in again to continue."<br>6. The configured timeout value is respected and no stale authenticated content remains visible. | `Pending` | The default session timeout is 8 hours. The natural-timeout flow requires a long wait; reduce the timeout in settings first where possible. |
| **TC-04** | Portfolio Value Validation Flow | 1. Logged in to the application<br>2. On a supported platform (`horven.com` or `pro.horven.com`)<br>3. Account holds at least one funded position | 1. From the left navigation panel, select **Portfolio**.<br>2. Review the portfolio section and the displayed balance.<br>3. Review the main section header. | 1. The **Portfolio** section is displayed with the correct label and the navigation item is enabled.<br>2. The balance value is displayed when a balance exists. On the Pro platform, a dash (`-`) is shown when no balance exists.<br>3. In the main section header, the **Total value** is displayed and correctly formatted in USD.<br>4. In the main section header, the **Available margin** is displayed and correctly formatted in USD. | `Pending` | Confirm currency formatting and decimal precision against the account's real balance. |
| **TC-05** | Portfolio — Zero Balance Validation Flow | 1. Logged in to the application<br>2. On a supported platform (`horven.com` or `pro.horven.com`)<br>3. Account has a zero balance and no holdings | 1. From the left navigation panel, select **Portfolio → Overview** tab.<br>2. Review the displayed balance value.<br>3. Review the main section header.<br>4. Select the **Main** tab. | 1. The **Portfolio** section is displayed with the correct label and the navigation item is enabled.<br>2. On the **Overview** tab, the balance is displayed as a dash (`-`) when no balance exists.<br>3. In the main section header, the **Total value** is displayed as `0.00 USD`.<br>4. In the main section header, the **Available margin** is displayed as `0.00 USD`.<br>5. On the **Main** tab, the balance is displayed as `0.00 USD`.<br>6. No blank, `null`, or `NaN` values are rendered anywhere in the view. | `Pending` | The zero-balance representation differs between tabs (`-` vs `0.00 USD`). See [Edge Cases Worth Mentioning](#edge-cases-worth-mentioning). |

---

## Exploratory Notes

### Issues Found

| # | Platform | Description |
|---|---|---|
| 1 | Mobile (Android) | After completing onboarding, the app became stuck in a loading state. It recovered only after the app was closed and reopened. |
| 2 | Mobile (Android) | Selecting the "new device added" notification opens Device Manager, but no devices are listed. |
| 3 | Web | After approving a device from the email link, the page intermittently fails to redirect to the authenticated state (dashboard). |

### Potential Risks

- **Long default session timeout.** The default session timeout is 8 hours. Financial platforms typically enforce much shorter idle timeouts to reduce the risk of an unattended or shared device retaining an authenticated session.
- **Generic sign-in error message.** The shared "Unable to sign in" message is good for preventing account enumeration, but it should be verified that no other signal (response time, status code, or field highlighting) distinguishes a valid email from an invalid one.

### Edge Cases Worth Mentioning

- App notifications are displayed while the user is unauthenticated, but the linked content cannot be opened until the user signs in — the notification effectively leads nowhere.
- The zero-balance state is represented as either `0.00 USD` or a dash (`-`) depending on the platform and section. This inconsistency may confuse users about whether the value is zero or simply unavailable.
- No sign-out confirmation prompt is displayed on web, while the mobile app does show one. This may be intentional, but the inconsistency is worth confirming.

### Questions for Product / Engineering

1. Once a 2FA method is selected during onboarding, it cannot be removed to return to a no-2FA state. Is this intentional, and is it documented for users?
2. Why does the mobile app use `/c` as its home path instead of `/home`, which is used on the other platforms?
3. Is there a plan to support device approval through a mobile push notification instead of the current email flow? A push-based approval would remove a step and reduce reliance on email delivery.
4. Is the 8-hour default session timeout a deliberate product decision, and is a shorter default under consideration?
5. Should the zero-balance display be standardized across platforms and tabs, or is the dash intentionally reserved for a distinct "no data" state?

---

## Mobile Exploration Check

| Field | Detail |
|---|---|
| **Device** | Google Pixel 8 Pro |
| **Platform** | Android (native app) |
| **Method** | Manual exploration on a physical device |
| **Areas covered** | Onboarding, ID verification, portfolio view, device management, notifications |

### Findings

| # | Area | Finding | Severity |
|---|---|---|---|
| 1 | Onboarding — ID verification | The flow assumes the barcode is on the back of the ID. This is not always correct; some driver's licenses carry the barcode on the front, which can block or slow down verification. | Medium |
| 2 | Onboarding | After the ID validation step, the app remained in a loading state. It recovered only after the app was closed and reopened. | High |
| 3 | Portfolio | The portfolio balance is displayed as expected on the Pro app, with the **Overview** tab selected by default. | Pass |
| 4 | Portfolio | Tapping the portfolio value hides the number, but there is no visual affordance for this behavior (for example, an eye icon). The interaction is not discoverable. | Low |
| 5 | Device management | The list of connected devices is not always displayed when the screen is opened from a notification alert. | Medium |
