---
time-spent:
---

# Notes

> First thing I did after I got my local env set up was to add the supabase MCP to cursor - this lets iteract directly with this project's actual DB and schema.
> Spent some time with Cursor just to explore the existing project, getting a sense of how auth is working and some of schema details.

## TASK 1

> Spent longer than I'd like to admit trying to get Jest to work, but it had some nasty issues. It really didn't like the monorepo setup with class-variance-authority. I was able to finally get it working with Vitest instead! I won't add this to my "time spent" as it was a good refresh on testing in Next.js haha.

> I didn't like the way resolving a users "role" was driven my checking two tables - `teachers` and `admins` and then branching business logic in each API. It also didn't lend well to permissions on the frontend. So I'm creating a new API to return the users profile info, including their role, to share via a context on the FE. This will make it much nicer to toggle nav, control some API behavior, and manage other features.

Here is the prompt I used to create the plan that I started with for Cursor to make the changes for the user endpoint and role methodology. There were a few tweaks and cleanup, but overall this covered the changes.

```
Ok, let's put together the plan to implement your suggestions.

* define a shared util that my backend can use to check for user role via the teachers and admins tables.

* create a new "user" route that returns the currently logged in user's profile information, including teacher or admin role via the new util

* Load the user information from the new route in my root layout and share via a react context

* Move the AppHeader component to the root layout, not each page, and use the user's role from context to determine the nav items to show (eg. hide "admin" if only a teacher)

* Replace any existing checks for teachers or admins table for the user with the new util
```

## TASK 2

> For adding grade level support, I chose to use join tables instead of simply adding a columnn to the teachers and tools tables (which would have been sufficient to meet the task as written). This allows extensible "multiple grades" options for tools, as well as teachers, and let's us define more interesting data for the grade levels themselves. For now that may just be a display name and "order", but this could be expanded to certain campuses or buildings, specific administrators or head faculty, course work, students, etc.
