# Auth Map for Intelligent Cloud Application Catalog System

This document defines the access-control model for the Intelligent Cloud Application Catalog System. It covers both authentication state and authorization scope so permission decisions are consistent and easy to implement.

## Access Levels

The model is additive:

- An `Application Owner` is also an `Authenticated User`.
- An `Administrator` has all permissions granted to every other access level.
- Ownership is scoped per application. Owning one application does not grant owner permissions for every application.

| Access Level | Description |
| :--- | :--- |
| **Anonymous User** | A visitor who is not signed in. |
| **Authenticated User** | A signed-in user with the default permissions for registered users. |
| **Application Owner** | An authenticated user who owns or maintains one or more specific applications. |
| **Administrator** | A system-level user with full access to all applications, users, and administrative settings. |

## Authorization Rules

- Deny by default. Any action not explicitly allowed in this document should be rejected.
- Check ownership at the resource level. Owner permissions apply only to the applications the user owns or maintains.
- Treat administrator access as global override access unless a stricter business rule is defined elsewhere.
- When an authenticated user creates a new application, they become its initial owner unless the workflow explicitly assigns ownership differently.

## Permission Matrix

| Action | Anonymous User | Authenticated User | Application Owner | Administrator |
| :--- | :---: | :---: | :---: | :---: |
| **Application Catalog** | | | | |
| View application list | ✅ | ✅ | ✅ | ✅ |
| Search and filter applications | ✅ | ✅ | ✅ | ✅ |
| View application details | ✅ | ✅ | ✅ | ✅ |
| Add new application | ❌ | ✅ | ✅ | ✅ |
| Update owned application | ❌ | ❌ | ✅ | ✅ |
| Delete owned application | ❌ | ❌ | ✅ | ✅ |
| Update any application | ❌ | ❌ | ❌ | ✅ |
| Delete any application | ❌ | ❌ | ❌ | ✅ |
| Assign or transfer application ownership | ❌ | ❌ | ❌ | ✅ |
| **Recommendations** | | | | |
| View generic recommendations | ✅ | ✅ | ✅ | ✅ |
| View personalized recommendations | ❌ | ✅ | ✅ | ✅ |
| **Analytics** | | | | |
| View public analytics dashboard | ✅ | ✅ | ✅ | ✅ |
| View detailed analytics for owned applications | ❌ | ❌ | ✅ | ✅ |
| View system-wide detailed analytics | ❌ | ❌ | ❌ | ✅ |
| **User Management** | | | | |
| Manage own profile | ❌ | ✅ | ✅ | ✅ |
| Manage all users and roles | ❌ | ❌ | ❌ | ✅ |

## Permission Notes

- **Public catalog access**: Anyone can browse, search, and view application details.
- **Application creation**: Any signed-in user can submit a new application and becomes its initial owner by default.
- **Owner-scoped management**: Application owners can update or delete only the applications they own or maintain.
- **Owner-scoped analytics**: Application owners can view detailed analytics for their own applications, but not for the entire platform.
- **Personalized recommendations**: Personalized results require a signed-in user context because they depend on user-specific data such as role, preferences, or usage history.
- **Administrative control**: Administrators can manage all applications, assign ownership, manage users and roles, and access system-wide analytics.

## Implementation Guidance

- Keep authentication and authorization checks separate. Signing in should identify the user; authorization should decide what that user may do.
- Model ownership as a relationship between `user` and `application`, not as a global standalone role.
- Prefer server-side authorization checks for every mutating action, even if the UI also hides unauthorized controls.
- Log authorization failures for administrative and destructive actions to support auditing and troubleshooting.
