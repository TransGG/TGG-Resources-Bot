import type { APIEmbed, EmbedData, User } from "discord.js";

export function CreateWatchlistEmbed(user: User, reason?: string) {
  const embed = {
    color: 0x00af00,
    author: {
      name: user.username,
      iconURL: user.avatarURL() ?? user.defaultAvatarURL,
    },
    description: reason,
    timestamp: new Date().toISOString(),
  };
  return embed;
}

export function HelpEmbeds(user: User) {
  const embed: APIEmbed = {
    color: 0x00af00,
    description:
      "Note: every command in this bot except for </help:1529984468842971197> and </resource delete:1529980269216530603> is locked behind the permission: **Manage Guild.**",
    title: `How to use ${user.displayName}`,
    fields: [
      {
        name: "</resource create:1529980269216530603>",
        value:
          "- This command opens a modal that lets you create a new resource. Upon creating a new resource the master list will automatically be updated.\n",
      },
      {
        name: "</resource get:1529980269216530603>",
        value: "- Get a singular resource by country and type.",
      },
      {
        name: "</resource update:1529980269216530603>",
        value:
          "- Update a resource by country and ID. Optionally add the message ID of the resource if it's already been sent and it'll edit the sent message to reflect the new updates.",
      },
      {
        name: "</resource delete:1529980269216530603>",
        value:
          "- Delete a resource by it's country and type.\n- This command is limited to specific users only. If you need a resource deleted contact <@380564645255053315> (pat.5621.me) or <@430929498410844160> (we.are.uto).",
      },
      {
        name: "</populate:1529980269216530602>",
        value:
          "- Populate a channel with the Master list of resources, by type: Hotlines or Organisations.",
      },
      {
        name: "</help:1529984468842971197>",
        value: "- Send this help message.",
      },
    ],
    timestamp: new Date().toISOString(),
  };
  return embed;
}
