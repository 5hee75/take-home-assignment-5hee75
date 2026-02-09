---
time-spent: 3hr (plus test wrestling!)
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

Here is my prompt for an implemenation plan. I specifically like to work in a sequence with fullstack changes. I complete schema changes first, then I implement APIs (or server actions), then I build UI for them. I have a map of this in advance to know how it will tie in, but doing it stages let's me approach it more systematically and sometimes think outside of the scope of my single feature as to how the API can be more robust.

```
Now let's work on some new server actions that will let admins manage grade levels.

I want to create an new tools/actions.ts to let admins set one or more grade levels for a single tool.  The action should accept a list of grade id's and a tool_id and create/replace any nonexisting rows and delete any other rows that weren't provided.  Make sure this is in a single transaction.

Next, create a new admin/actions.ts which will let the admin set one or more grade level for a teacher.  The same logic should apply as with the tools.

Don't do any UI updates at this time - just do the server actions and write tests to make sure the join tables are being managed properly.
```

> The "replace teacher/tool grade level assignments" is done in a DB function. This is to ensure the delete and insert is done in a single transaction and will be applied atomically, so that we don't have partial delete or insert and inconsistent data. The Supabase client doesn't expose transaction behavior directly, but RPC works great for this.

> After getting a couple steps further into the process, I would prefer to use the grade level "codes" (eg. "k", "1", "2") in my APIs instead of raw UUIDs. This will make the APIs IMMENSELY more comprehensible and debuggable. Future clients and devs will be very grateful. However, it does add an extra query in the DB functions to resolve codes for UUIDs when inserting the join tables. It also adds a new edge case where one or more of the codes may be incorrect and so selecting all grades where `code <> provided_codes` could lead to "missing" grades. Some extra error handling and checks could catch this, but I'm not going to worry about that for this exercise.

> Hanlding deep relational filtering across tables seems to be a bit awkward for the Supabase client. Requires `!inner` in the select statement, which makes building the primary query statement dependent on desired filters, which makes it a bit more difficult to chain effectively. Just a quirk of the client SDK I've noticed.

> I'm intentionally being sparse in UX refactor for sake of time - I think the bones are the most important part of this exercise, but I do wish I could spend more time refining the UX elements.

> Was hoping to add better editing UX, as well, and add other data for the teacher editing specifically (since that was a task of another eng level). Unfortunately time got away from me so I wasn't able to tackle that, or really refine the edit UX code the way I'd like to.
