# WU06 R06 Firebase setup and live acceptance

## Unified localhost preview

Cruxable serves one application at [localhost:5175](http://localhost:5175/). Open the circular adult account control in the header and select **Sign in with Google**. The neighboring learner control opens the chooser, where **Manage account** is also available. Keep development testing to authorized adults and fictional learner data. Use production only after the separate release review.

1. In the Firebase Console, select the `cruxable-dev` project and obtain `apiKey` and `appId` under **Project settings → Your apps → Web app → SDK configuration**. Confirm Google enabled and `localhost` authorized. The owner previously reported a Spark project and password sign-in disabled.
2. Keep the values in the ignored `apps/elementary/.env.local`. If needed, copy the [configuration template](../../../apps/elementary/firebase-config.example) there and fill in its two blank fields. Use the configured project ID and Firebase auth domain from the template. Keep OAuth secrets and service-account keys outside the app and its deliveries.
3. Run `npm run dev` or `npm run build` followed by `npm run preview` from the repository root. Both use localhost port 5175. Stop the current server before switching. Playwright builds the same app with synthetic authentication at `127.0.0.1:5175` and runs its fixtures on port 5176.
4. For an unavailable or cancelled sign-in, verify Web App values, authorized domain, OAuth test account, popup permissions and connectivity. Missing configuration leaves Guest and provisioned learner access available. Browser storage is origin-scoped, so records at `127.0.0.1` remain at that origin. The old demo's local database is retired and its bytes are left alone.

## A03 live-provider walkthrough

1. With adult test account A, open Account Center from the unified learner homepage. Cancel the first popup and check that it leaves management locked. Sign in again and complete the popup. Account Center should show the signed-in state.
2. Create a fictional learner with a PIN using **Set up a learner**. On completion, choose the learner, enter the PIN, and start an activity. Make an edit, wait for the save, then reload the page and unlock with the same PIN. Confirm the progress is intact.
3. Open Account Center again as A. Verify PIN changes and backup export prompt fresh authentication. Cancel once and confirm the change was blocked. Use the wrong Google account for a reauthentication attempt and verify that the old authority is revoked. Sign in as A again and complete the action with A.
4. As A, open the chooser, select **Manage account**, visit **Learner profiles**, then use **Back to learner selection** and reopen management. Repeat after closing with X and **Return to learning**. While playing as Guest, open **Get started** and cancel setup. Each path should preserve the adult session. While signed out, cancel sign-in from each entry and verify it returns to the invoking surface. Plain profile creation uses the current session. Guided setup asks for fresh confirmation because it also grants device access. Explicitly sign out before switching to adult test account B. Confirm that A's learner is absent from B's managed list. Reload the page and verify that adult sign-in is required. Check idle locking and Guest or provisioned PIN access without Google requests during play.
5. Record the browser, outcome, configuration scope, failed and successful reauthentication results, account isolation and sanitized timing. Keep emails, raw UIDs, credentials, browser storage and identifying screenshots out of the evidence. Update A03 only after the manual check is performed.

## Production provider eligibility

The localhost development path uses the development Firebase project. Google addresses primarily child-directed and mixed-audience applications separately. Mixed-audience use must provide access without requiring a Google account. Before any production activation, review the actual release audience, Google-independent access to equivalent features, child privacy and consent, OAuth configuration, and the production model for adult authorization. The development integration neither establishes guardianship nor verifies provider eligibility. [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy) · [Firebase Google Sign-In](https://firebase.google.com/docs/auth/web/google-signin)

See [implementation and verification evidence](R06_GOOGLE_AUTHENTICATION.md).
