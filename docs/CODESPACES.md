# Developing NEXUS RP in GitHub Codespaces

This Codespaces configuration prepares a Node.js development environment for the repository's shared API starter.

## Open the Codespace

1. Open the repository in GitHub.
2. Select the `setup/codespaces-dev-environment` branch.
3. Open the **Code** menu, choose **Codespaces**, then create a Codespace on this branch.
4. Wait for the container setup to finish.

## Check the API starter

In the Codespaces terminal:

```bash
node --version
npm --prefix backend install
npm --prefix backend start
```

If the API starts successfully, use the forwarded port shown by Codespaces (the current starter may not expose a complete production API yet).

## What this environment does and does not do

- Provides Node.js 22 for backend development.
- Installs the backend's npm dependencies.
- Forwards port 3000 for local API development.
- Does **not** install or run FXServer, GTA V, FiveM, Qbox, MariaDB, or a Windows gaming session.
- Does **not** turn Codespaces into a permanent public game server. Codespaces can stop when idle and has usage limits.

## Next implementation stages

1. Inspect and test the existing backend before adding database or authentication code.
2. Add automated tests and CI.
3. Develop NEXUS-specific Qbox resources separately from upstream Qbox.
4. Deploy FXServer/Qbox to a suitable game-server host with the required networking and capacity.
5. Build and test mobile remote-play only after a Windows gaming session and secure streaming/input architecture exist.

Never commit Cfx.re keys, database passwords, txAdmin credentials, access tokens, or other secrets. Use GitHub Codespaces Secrets or the deployment provider's secret manager when a real integration is implemented.
