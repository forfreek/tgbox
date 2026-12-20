---
title: "Telegram Group Moderation Bots: Rose, Shieldy and Join Verification"
seoTitle: "Telegram Group Moderation Bots: Permissions, Rose and Shieldy"
description: "Choosing a Telegram moderation bot? Compare Rose and Shieldy's documented scope, understand administrator permissions, and check join verification settings before using them in a group."
keywords:
  - Telegram group moderation bots
  - Telegram join verification
  - Rose bot
  - Shieldy bot
  - Telegram bot permissions
publishedAt: 2026-12-20
updatedAt: 2026-12-20
locale: en
slug: "telegram-group-admin-bots"
faq:
  - q: "Why doesn't Rose show a verification prompt after joining?"
    a: "Check administrator permissions and whether welcome messages and CAPTCHA are enabled. Rose's documentation also says an account normally verifies only once per group, so leaving and rejoining with a previously verified account is not a reliable check."
  - q: "What should I check before removing a moderation bot?"
    a: "Save the current settings and rules, stop the relevant automated actions, then revoke administrator access or remove the bot. Review members who are still restricted and arrange for someone to handle new arrivals and unwanted messages."
---

Choose a Telegram group moderation bot around a specific job. If you mainly need new members to complete a verification step, start by looking at [Shieldy](/en/detail/shieldy_bot/). If you also want message restrictions, blocklists and welcome content, explore [Rose](/en/detail/missrose_bot/). That recommendation reflects their documented scope, rather than a ranking of spam detection performance.

The more useful questions are what access you are granting and whether ordinary members can still join and participate. This guide draws on official documentation; it does not report live group tests.

## Start with the work your group needs

[Rose's getting-started guide](https://missrose.org/docs/getting-started/) covers locks, blocklists, welcomes and CAPTCHA. It is worth investigating when you want to manage several established group rules through one bot.

[Shieldy's project help text](https://github.com/1inch/shieldy/blob/master/src/helpers/localizations.ts) lists controls for verification type, response time and viewing the current configuration. If the immediate problem is the joining process, those are useful settings to examine first.

CAPTCHA is a verification step for newcomers. A feature list cannot tell you whether the instructions will be clear to your members, whether they will have enough time, or who will help when something goes wrong.

## Read the permissions before granting access

A bot answering commands is different from having authority to delete messages or restrict members. Telegram grants these powers separately, as described in its [administrator rights reference](https://core.telegram.org/bots/api#chatadministratorrights).

| Intended task | Permission to examine |
| --- | --- |
| Delete other members' messages | Delete messages |
| Restrict, ban or unban members | Restrict members |
| Pin group rules | Pin messages |
| Appoint administrators | Promote members, a separate permission |

These are capability mappings, not a tested minimum permission set for either bot. **Rose's setup guide recommends granting all available administrator rights.** If that scope is unacceptable, establish whether your intended features work with narrower access in a group you control before applying that setup to your main group.

There is also a privacy decision. Telegram's [privacy mode documentation](https://core.telegram.org/bots/features#privacy-mode) explains that administrator bots can receive ordinary group messages. Consider whether you are comfortable giving the service that access.

## Adding the bot and enabling verification are separate steps

[Rose's CAPTCHA documentation](https://missrose.org/docs/anti-spam/captchas/) uses `/captcha on` and `/captcha off` to enable and disable verification, and requires welcome messages to be enabled. Check the welcome prompt and verification flow together so newcomers know what to do.

The same documentation explains a testing trap: an account normally verifies only once per group. Leaving and rejoining with an account that has already passed may not trigger another challenge. That alone does not show the feature is broken.

For Shieldy, the documented commands include `/help`, `/captcha`, `/timeLimit` and `/viewConfig`. Start with help, inspect the verification type and time allowance, and review the current configuration. Also check the administrator-only command restriction controlled by `/lock`. Follow the bot's current instructions for arguments; identical command names across bots do not guarantee identical behavior.

Get one joining flow working before adding more restrictions. Changing several rules together makes problems harder to trace.

## Check the experience as an ordinary member

In a test group you manage, ask informed participants to join as ordinary members and check:

- Whether completing verification lets them send messages normally.
- What happens when verification is left unfinished or times out.
- Whether your rules accidentally block text, links or images the group allows.
- Whether an administrator can identify the relevant setting and restore an incorrectly restricted member's access.

These are suggested checks, not completed test results. Record the enabled rules alongside the prompts and outcomes. A successful small-group trial does not establish long-term spam detection performance.

## Plan how to stop using it

If legitimate members keep running into problems, pause the rule you just enabled and investigate. For Rose, `/captcha off` turns off CAPTCHA; it is not a command to stop every moderation feature.

Before retiring a bot, save its settings and your group rules, stop the relevant automated actions, then revoke administrator access or remove it. Review restricted members and make sure someone can handle newcomers and unwanted messages.

For more options, browse the [group moderation bots category](/en/bot/group-admin/). Start with one concrete task and expand only when the process works for your group.

Documentation checked on December 20, 2026. Commands, permission requirements and interfaces can change; consult the current help when configuring a bot.
