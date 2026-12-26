// oc-atlassian in OpenCode Desktop: the Atlassian tab of Settings › Accounts (the page itself is shared; see accounts.ts).
import plugin from "@opencode/plugin"
import { setupAccounts } from "./accounts"

export default plugin.defineWindow(ctx => {
  setupAccounts(ctx, { service: "atlassian", rpcId: "oc-atlassian.admin", title: "Atlassian", icon: "globe" })
})
