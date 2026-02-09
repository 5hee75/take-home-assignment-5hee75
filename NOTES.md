---
time-spent:
---

# Notes

> First thing I did after I got my local env set up was to add the supabase MCP to cursor - this lets iteract directly with this project's actual DB and schema.
> Spent some time with Cursor just to explore the existing project, getting a sense of how auth is working and some of schema details.

TASK 1

> Spent longer than I'd like to admit trying to get Jest to work, but it had some nasty issues. It really didn't like the monorepo setup with class-variance-authority. I was able to finally get it working with Vitest instead! I won't add this to my "time spent" as it was a good refresh on testing in Next.js haha.

> I didn't like the way resolving a users "role" was driven my checking two tables - `teachers` and `admins` and then branching business logic in each API. It also didn't lend well to permissions on the frontend. So I'm creating a new API to return the users profile info, including their role, to share via a context on the FE. This will make it much nicer to toggle nav, control some API behavior, and manage other features.
