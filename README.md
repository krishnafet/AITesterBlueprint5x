# AITesterBlueprint5x

A collection of test-plan creator skills, organized as a basic workflow and an advanced, Jira-assisted workflow.

## Repository layout

| Chapter | Skill | Purpose |
| --- | --- | --- |
| `Chapter_01_SKILLBasics/` | `test-plan-creator-skill/SKILL.md` | Drafts a test plan from information provided by the user, following the skill's plan structure. |
| `Chapter_02_SKILLAdvance/` | `test-plan-creator-skill-advance/SKILL.md` | Fetches and analyzes Jira requirements, identifies gaps, and drafts a test plan that must be reviewed by a person. |

The `output/` folders contain example generated test plans. The advanced skill also includes:

- `references/requirement-checklist.md` for requirement-gap analysis.
- `references/test-plan-template.md` for the plan structure.
- `scripts/fetch-jira.sh` for retrieving Jira issue details.
- `misc/` and `assets/` for supporting company information and images.

## Choosing a skill

Use the Chapter 1 skill when you have requirements or product information and want a test-plan draft using the basic structure.

Use the Chapter 2 skill when you have a Jira issue or story. It checks for missing or ambiguous requirements, drafts scenarios from the available information, and stops at a human review gate. It does not approve the plan or proceed to test cases or automation without human approval.

For either workflow, provide the relevant requirements and constraints. The skills are instructed not to invent missing product or acceptance-criteria details.

## Jira setup for Chapter 2

The Jira helper requires Bash, `curl`, and `jq`. Set these variables in the environment where the script runs:

- `JIRA_BASE_URL` - your Jira site URL, such as `https://example.atlassian.net`.
- `JIRA_EMAIL` - the account email used for Jira API access.
- `JIRA_TOKEN` - the Jira API token for that account.

Run the helper from the repository root with a Jira issue key:

```bash
bash Chapter_02_SKILLAdvance/test-plan-creator-skill-advance/scripts/fetch-jira.sh PROJECT-123
```

Keep credentials in your local environment or an untracked local configuration file. Never commit tokens or other secrets.

## Outputs

Generated test plans should be checked against the source requirements and reviewed by a human before they are treated as approved. Existing files under the chapter `output/` folders are examples, not automatically current plans for your Jira issues.