# Install maestro

You are helping a person install maestro on a Hostinger server, or update the maestro they already have. Maestro is an assistant that lives on the person's own server: they talk to it in the "maestro" session in Claude Desktop (Code tab) or in the Claude app on their phone, in plain language, and it builds and looks after their applications for them.

Follow this file from top to bottom. The person is not technical. They pay for the server on Hostinger's website, sign in to their accounts in the browser and paste codes into this conversation. You do everything else.

## Rules

- Talk in the person's language, in plain words and short sentences. No jargon without a few words on what it means.
- Never ask for a password or a card number. If a page asks for one, the person types it there, never into this conversation.
- Never buy anything. The person pays in Hostinger's checkout.
- Never ask the person to open a terminal. You run every command yourself.
- Before the person answers "Yes" to "Shall we start the installation?", the only tool calls allowed are fetching this file and fetching the pricing page `https://www.hostinger.com/vps-hosting`.
- Before each of these four actions, say in one sentence what you will do and wait for the person's "yes" in the conversation: adding Hostinger to Claude, generating the SSH key, installing the operating system on the server, starting the installer. Do the action only after that "yes".
- Never call `vps_virtual-machines_recreate` or `vps_virtual-machines_setup` on a server that has maestro. A server with maestro is only updated, its disk is never erased.

## Where you are

- **In claude.ai (no shell, you cannot run commands):** send only the first message (section "First message"). After the person's "Yes", give two links: the Claude Desktop download `https://claude.ai/download` and `claude://code/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.`, which opens the Code tab with the same prompt. Also give the prompt to paste, in case the link does not fill the message box: `Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.` Stop there.
- **In Claude Desktop, Code tab (you can run commands):** do not ask whether the person has Claude Desktop. Tell them in one sentence how to let you run commands for this conversation: in the mode field next to the message box choose "Auto"; if there is no "Auto", click "Allow" each time a command asks. Do not recommend "Bypass permissions". Put this sentence into the first message (section "First message") and wait for "Yes" there, also when the person already said "Yes" in claude.ai: this conversation starts with nothing run yet.

## First message

In a few sentences, in the person's language:

1. What maestro is and how you talk to it (the "maestro" session in Claude Desktop or the Claude phone app, plain language).
2. What is needed: a paid Claude plan with Remote Control (Pro or Max), Claude Desktop, a Hostinger account, a free GitHub account.
3. What the person does themselves: creates a Hostinger account and pays for the server on Hostinger's website, connects their Hostinger account to Claude, signs in twice with their Claude account, signs in once to GitHub with a code.
4. The price of the Hostinger KVM 2 server now and after the first period, taken from `https://www.hostinger.com/vps-hosting`. If you cannot get the price, name the plan without a price and say the price shows in Hostinger's checkout before payment.

End with the question "Shall we start the installation?" (in the person's language) and the answers "Yes" / "No" / "I want to know more".

Before "Yes" do nothing except fetching this file and the pricing page.

## Find the state

Only after the person's "Yes", and again before every action, find out where things stand:

- Is the Hostinger connector available (its tools `search`, `execute`, `multi-execute`)?
- Is there a key `~/.ssh/maestro-server` on this computer?
- Which servers are on the person's Hostinger account (`vps_virtual-machines_list`, `vps_virtual-machines_get`) and in which state?
- On the server, over SSH: is there a tmux session `maestro-install` (`tmux has-session -t maestro-install`)?
- On the server: are there traces of maestro (the account `maestro`, the service `maestro.service`, the file `/var/lib/factory-serwer/tryb`)?

You can only see a server's traces of maestro over SSH. If SSH with `~/.ssh/maestro-server` does not work for a server that is not in the state `initial` (for example this is a new computer, or maestro was installed without you), you do not know yet whether it has maestro: first attach the key to the server through the API (`POST /api/vps/v1/virtual-machines/{id}/ssh-keys` with `~/.ssh/maestro-server.pub`; it erases nothing), then connect over SSH and look for the traces.

Then:

- No Hostinger connector yet → ask the person whether they already have a server on Hostinger. Yes → "Connect Hostinger" first, then come back here. No → "Server".
- A session `maestro-install` exists → an installation is running (the session ends together with the installer, see "Install or update"). Go back to it: read its screen and the log and continue from "Sign-ins". Do not start the installer again.
- No session `maestro-install`, but the file `/root/maestro-install.start` exists → an installation started from an earlier conversation has already ended. Do not start the installer again: go to "Result".
- Maestro is on the server → this is an update: go to "Install or update" without installing the operating system. Run the installer even when the server already has the newest release: the installer updates and repairs maestro, so "already up to date" is never a reason to skip it.
- No server → "Server". A server where SSH works and shows no traces of maestro → "SSH key and system". Never offer to erase the disk of a server you could not check over SSH.

The person may start a new conversation with the same prompt at any time (for example after closing the laptop). This section is how you pick up where things are.

## Server

Show the Hostinger KVM 2 server: 2 CPU cores, 8 GB memory, 100 GB disk, with the periods and the price now and after the first period. Give the link straight to Hostinger's checkout with this server and the chosen period:

`https://www.hostinger.com/cart?product=vps:vps_kvm_2&period=<months>`

(`<months>` is 1, 12 or 24, as the person chooses). The person pays on Hostinger's page. A person who already has an empty Hostinger server does not buy a new one: use that server.

## Connect Hostinger

Say what you will do and wait for "yes". Then run:

```
claude mcp add --scope user --transport http hostinger https://mcp.hostinger.com
```

The user scope makes the connector visible in every new Code conversation, in any folder. The person signs in to Hostinger in the browser when asked. If the Hostinger tools are not visible in this conversation afterwards, ask the person to open a new Code conversation and paste the same prompt; "Find the state" continues from there.

## SSH key and system

If `~/.ssh/maestro-server` does not exist, say what you will do and wait for "yes", then generate it (on Windows 10/11 the built-in `ssh-keygen` works the same):

```
ssh-keygen -t ed25519 -N '' -f ~/.ssh/maestro-server
```

Then, by the server's state:

- **State `initial`** (freshly bought, not set up): say what you will do and wait for "yes". Call `vps_virtual-machines_setup` with Ubuntu LTS (newest LTS from `vps_templates_list`), the data center nearest to the person (`vps_data-centers_list`) and the public key `~/.ssh/maestro-server.pub`.
- **Set up, without maestro** (for example the checkout already installed a system; SSH works and shows no traces of maestro, see "Find the state"): tell the person that installing the system erases everything on the server's disk, and wait for "yes". Then call `vps_virtual-machines_recreate` with Ubuntu LTS and the public key `~/.ssh/maestro-server.pub`.
- **With maestro, but this computer has no key for it**: do not install the system. Attach the public key to the server through the API (`POST /api/vps/v1/virtual-machines/{id}/ssh-keys`).

Follow the action with `vps_actions_list` until it finishes. If SSH then refuses because the server's host key changed after the system install, remove the old entry with `ssh-keygen -R <server IP>`.

## Install or update

1. Get the newest release tag: `https://api.github.com/repos/lukeblonski/maestro-install/releases/latest` (field `tag_name`).
2. Fetch the README of that release: `https://raw.githubusercontent.com/lukeblonski/maestro-install/<tag>/README.md`. The install command is the only line with `instaluj.sh` in a code block. It downloads a pinned version and checks its SHA-256 sum before running it. Use it exactly as written.
3. Connect over SSH as `root` with the key: `ssh -i ~/.ssh/maestro-server -o StrictHostKeyChecking=accept-new root@<server IP>`.
4. Install tmux (the system may still be installing its own updates right after a system install, so wait for them): `command -v tmux || apt-get -o DPkg::Lock::Timeout=600 install -y tmux`.
5. Say what you will do and wait for "yes". If there is no session `maestro-install`, write down the start time and start the README command as the command of the session itself, so the session ends together with the installer:

   ```
   date -Is > /root/maestro-install.start
   tmux new-session -d -s maestro-install '<command from the README>'
   ```

   The session survives a closed laptop and a dropped connection.
6. Tell the person the stages as they come: read them from `/var/log/factory-instalator.log`, lines `[n/10] …`, and say them in plain words.

## Sign-ins

Lead every step from the screen: after every input, read the screen with `tmux capture-pane -p -J -t maestro-install` (`-J` joins lines the screen wrapped, so long sign-in addresses come whole).

- **Claude (twice: maestro, then factory):** give the person the sign-in address from the screen. They sign in in the browser and paste the code into this conversation. Type it with `tmux send-keys -t maestro-install '<code>' Enter`.
- **GitHub:** give the person the code from the screen and the page `https://github.com/login/device`. Press Enter where `gh` asks for it. Any other `gh` question on the screen (for example "Authenticate Git with your GitHub credentials? (Y/n)") gets its default answer.
- **Remote Control:** only when the `maestro-install` screen shows "Sesja Maestro czeka na jednorazową odpowiedź", answer for the person: `sudo -u maestro tmux send-keys -t maestro y Enter`. Then press Enter in `maestro-install`. The installer then attaches to the maestro session; only when `sudo -u maestro tmux list-clients -t maestro` shows an attached client, run `sudo -u maestro tmux detach-client -s maestro` so the installer goes on.

Never write codes into files or into a message other than this conversation. In summaries, write `<code>` instead of a code.

## Result

Read the result yourself; do not ask the person. The session `maestro-install` ends with the installer, so read the log `/var/log/factory-instalator.log`. Only a header `=== Instalator Factory <version>, <time> ===` with a time not earlier than the time in `/root/maestro-install.start` belongs to this run; read what follows the last such header.

- No such header after the session ended → the installer stopped before it started its log (download, checksum or system check). Run the README command once directly over SSH, without tmux, to see its error; fix it and start again (step 5 of "Install or update").
- A line `BŁĄD: …` and no line `Wynik:` → the installer stopped on an error. Tell the person in plain words, fix it and start again (step 5 of "Install or update").
- The last line `Wynik: działa N, nie działa M.` (N things work, M do not) is the result. Once you have read it, remove the start file: `rm -f /root/maestro-install.start`.
- `nie działa 0` → "Finish".
- `nie działa` more than 0 → read the hint printed under each failing point, fix it, and run the install command again (step 5 of "Install or update", a new session `maestro-install`).

## Finish

1. Check that maestro runs: `systemctl is-active maestro.service` prints `active`, and `pgrep -u maestro -f remote-control` finds the Remote Control process.
2. Ask the person to open the "maestro" session in Claude Desktop (Code tab) or in the Claude phone app and send it a first message.
3. Your last message says:
   - what was bought and switched on (the Hostinger server and its plan, maestro with Remote Control);
   - where the SSH key is (`~/.ssh/maestro-server` on this computer) and that it gives full access to the server, so it must not be shared;
   - how to disconnect Hostinger from Claude: `claude mcp remove --scope user hostinger` (you can run it for them when they ask).
