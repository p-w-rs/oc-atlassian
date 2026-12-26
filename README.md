# oc-atlassian

Jira and Confluence for OpenCode agents. Sign in once (browser with single
sign-on, an API token, or a Data Center personal access token); agents can then
do anything your account can do in Jira and Confluence, with a permission table
per site and built-in know-how (an `atlassian` skill). macOS and Linux;
the current OpenCode (2.6.7) and Pixi.

## Sign-in methods

| `auth` | For | How agents work |
|---|---|---|
| `browser` (default for `*.atlassian.net`) | Atlassian Cloud, including SSO (Microsoft, Okta, …) | Atlassian's agent interface (Rovo MCP): ~120 Jira and Confluence actions. No app to register, no secret; the sign-in refreshes itself. Your org must allow the Rovo MCP server (most do). |
| `token` | Atlassian Cloud, email + API token | The REST APIs (`atlassian_rest`), plus the agent actions if your org allows tokens there |
| `pat` | Data Center / Server | The REST APIs with a personal access token |

Any number of accounts (sites). The agent picks the only one, the default, or
the one it names; when it is unclear it asks.

## What agents get

| Tool | |
|---|---|
| `atlassian_list` | Accounts, who you are, products, what the agent may do; also in the tool description |
| `atlassian_find_actions` | Search actions by keyword; `names=[...]` returns exact parameters |
| `atlassian_run` | Run an action (`cloudId` filled in) |
| `atlassian_rest` | Any REST endpoint (token/PAT accounts) |
| `atlassian_account_upsert` / `_remove`, `atlassian_signin`, `atlassian_refresh`, `atlassian_request_token` | Setup |

The `atlassian` skill teaches JQL, CQL, fields and transitions, agile, content
formats (Markdown, ADF, storage, wiki markup), Confluence page editing, REST
endpoints and good habits (read before write, discover don't guess, confirm
bulk or irreversible changes).

## Permissions

Per account, for Jira, Confluence and other actions: read, create & edit,
delete, admin; plus edit/remove account. Defaults allow reading and writing;
deletes, admin changes, unknown writes and removing an account ask. Every cell
is editable in the Atlassian tab of **Settings › Accounts**
in the Desktop app, or with `/atlassian` in the terminal;
**Allow always** on a prompt writes allow.
Atlassian's own permissions still apply.

## In the terminal

The OpenCode TUI has the same view: type `/atlassian` (or pick it in the command palette,
Ctrl-P). It shows your Jira and Confluence accounts, browser sign-in or an API token, the default account, permissions, what agents are waiting for, and export and import. Secrets are typed into a masked field and go straight to the plugin,
as in the desktop app; the agent only learns that they are set.

## Install

Requires the current [OpenCode](https://opencode.ai) (2.6.7; CLI or Desktop) and [Pixi](https://pixi.sh); macOS or Linux.

```sh
pixi exec git clone https://github.com/p-w-rs/oc-atlassian.git && cd oc-atlassian   # git from conda-forge
pixi run --locked install          # runs the tests, sets up its own tools, then installs a verified snapshot
```

OpenCode picks up the change by itself (or use `/reload`).
Then open **Settings › Accounts › Atlassian** (or
`/atlassian` in a session) and add an account, or from a terminal: `pixi run signin work --site acme.atlassian.net`.
Agents can also set things up for you when you ask.

```sh
pixi run --locked install-status   # what is installed, and whether its files are intact
pixi run --locked rollback         # back to the previous snapshot
pixi run --locked uninstall        # removes only this plugin's entry; your data stays
```

Updating: `pixi exec git pull && pixi run --locked install`. Accounts, sign-ins and permissions live in
`~/.local/share/oc-atlassian` and survive updates; move them between computers with **Export** / **Import** in the view.

Its own tools: Atlassian's attachment actions return a `curl` command for the agent to run. The plugin brings its own
`curl` (conda-forge, installed with Pixi into `~/.local/share/oc-atlassian/tools`, about 80 MB, once per version) and
puts its absolute path into those commands, so attachments work on computers without curl. The installer sets it up,
and the plugin repairs it when OpenCode loads it; older versions are removed automatically. Nothing is installed
system-wide.

## Development

```sh
pixi run --locked test            # fake Atlassian: OAuth (DCR, PKCE, refresh), agent interface, REST
pixi run --locked smoke-host      # real OpenCode CLI (pinned in the script), scripted model, fake Atlassian
```
