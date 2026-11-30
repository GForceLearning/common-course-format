# Contributing to the Common Course Format

Thanks for helping. CCF is only useful if it describes real courses well, so reports from people who build importers, players, converters and analysis tools are the most valuable thing you can send.

## How decisions are made

CCF is an open format with a small set of maintainers at GForce Learning. Anyone can propose a change; the maintainers decide what goes into the schema and when. That keeps the format coherent and keeps a release from breaking the files people already have.

- **Questions and ideas:** open a discussion or an issue.
- **A change to the schema:** open an issue with the *Schema change proposal* template first, before any pull request. Say which tool or course needs it, show a small example document, and say whether existing files stay valid.
- **Fixes to the guide, examples or validator:** a pull request is fine straight away.

The maintainers review every pull request. Approval of a schema change means it fits the format's rules:

1. One concept, one representation. If two tools have the same idea, they share one field.
2. Closed objects. New fields are named and described in the schema, never free-form.
3. Absent means unknown. No default values that nobody chose.
4. Additive first. During 0.x, a change that makes existing files invalid needs a strong reason and raises the minor version.

## Sign your commits (DCO)

We use the [Developer Certificate of Origin](https://developercertificate.org/) instead of a contributor licence agreement. By signing off a commit you certify that you wrote it, or otherwise have the right to submit it, under this project's licences.

Add a sign-off line to every commit:

```
git commit -s -m "Describe the change"
```

That appends:

```
Signed-off-by: Your Name <you@example.com>
```

A check on each pull request fails when a commit has no sign-off. To fix older commits, run `git rebase --signoff main` and force-push your branch.

## Licences of contributions

- Changes to the schema, validator and examples are contributed under the [MIT License](LICENSE).
- Changes to the documentation are contributed under [CC BY 4.0](LICENSE-docs.md).

## Running the checks

```
npm install
npm test
```

`npm test` validates every file in `examples/` and checks that every file in `examples/invalid/` fails. Add an example when you add a construct, and an invalid example when you add a rule.

## Course content

Never contribute content from a real client or employer course. Examples must be synthetic or openly licensed, with the licence stated.
