// oc-atlassian in the OpenCode TUI: /atlassian opens what Settings > Atlassian shows in OpenCode
// Desktop: Jira and Confluence accounts, browser sign-in or an API token in a masked field,
// permissions, what agents are waiting for, export and import.
import { accountItems, accountSummary, define, newAccountItem, submenu, type Admin } from "./tui-admin.js"
import { AtlassianRpc, inherited, type StateView } from "./rpc.js"

const LABELS: Record<string, string> = { read: "read", write: "create & edit", delete: "delete", admin: "admin", manage: "edit account", remove: "remove account" }
const GROUPS: Record<string, readonly string[]> = {
  Jira: ["jira-read", "jira-write", "jira-delete", "jira-admin"],
  Confluence: ["confluence-read", "confluence-write", "confluence-delete", "confluence-admin"],
  "Other actions": ["other-read", "other-write", "other-delete", "other-admin"],
  Account: ["manage", "remove"],
}
const labels = Object.fromEntries(Object.values(GROUPS).flat().map(capability => [capability, LABELS[capability.replace(/^(jira|confluence|other)-/, "")] ?? capability]))

export default define<StateView>({
  id: "oc-atlassian.tui",
  title: "Atlassian",
  slash: "atlassian",
  aliases: ["jira", "confluence"],
  description: "Jira and Confluence accounts: sign-in, tokens, permissions",
  rpc: AtlassianRpc,
  bundle: true,
  requests: state => state.requests.map(request => ({
    id: request.id,
    title: `Agent asks for: ${request.label}`,
    ...(request.purpose && { description: request.purpose }),
    run: async (a: Admin) => {
      const token = await a.secret(`Token for ${request.entity}`, "An Atlassian API token (Cloud) or personal access token (Data Center)")
      if (token) await a.try("setToken", { id: request.entity, token }, "Token saved")
      else if (await a.confirm("Dismiss", `Dismiss the agent's request for ${request.label}?`, "Dismiss")) await a.try("dismissRequest", { id: request.id })
    },
  })),
  menu: state => [
    ...state.accounts.map(account => submenu(account.id, accountSummary(account, account.site), "Accounts", () => accountItems(account, {
      signIn: account.auth === "browser", complete: true,
      ...(account.auth !== "browser" && { credential: { method: "setToken", field: "token", title: account.auth === "pat" ? "the personal access token" : "the API token" } }),
      setDefault: true, permissions: { groups: GROUPS, labels }, inherited,
    }))),
    newAccountItem({ site: "site (https://acme.atlassian.net)", auth: "sign-in (browser, token or pat)", email: "email (for API tokens)" }),
  ],
})
