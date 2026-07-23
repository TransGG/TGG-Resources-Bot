import {
  ApplicationCommandOptionType,
  MessageFlags,
  type ChatInputApplicationCommandData,
  type ChatInputCommandInteraction,
} from "discord.js";
import { retrieveMasterList } from "../lib/db/master-resource";
import { ensureAndFetchWebhook } from "../lib/webhook";
import { AvatarURL } from "../lib/utils";

export const data: ChatInputApplicationCommandData = {
  defaultMemberPermissions: "ManageGuild",
  name: "populate",
  description:
    "Populate the resource list into the channel this command was ran in.",
  options: [
    {
      type: ApplicationCommandOptionType.String,
      name: "type",
      description: "What resource to update",
      required: true,
      choices: [
        {
          name: "Hotlines",
          value: "Hotline",
        },
        {
          name: "Organisations",
          value: "Organisation",
        },
      ],
    },
  ],
};

export async function execute(cmd: ChatInputCommandInteraction) {
  if (cmd.options.getString("type") === "Hotline") {
    if (!cmd.channel?.isTextBased()) return;
    if (cmd.channel.isDMBased()) return;

    await cmd.deferReply({ flags: MessageFlags.Ephemeral });
    const masterResourceList = await retrieveMasterList();
    const webhook = await ensureAndFetchWebhook(cmd.channel);

    masterResourceList!.hotlines.sort((a, b) => {
      if (a.continent === b.continent) {
        return a.country.localeCompare(b.country);
      } else {
        return a.continent.localeCompare(b.continent);
      }
    });

    const messageLinks: string[] = [];
    for (let resource of masterResourceList!.hotlines) {
      let i = 0;
      let message = await webhook?.send({
        content: resource.data,
        username: resource.title,
        avatarURL: AvatarURL,
      });
      messageLinks.push(message!.url);
    }

    const groupedByContinent: Record<string, string[]> = {};

    masterResourceList?.hotlines.forEach((resource, index) => {
      if (!resource || resource.country.endsWith("-2")) return;
      if (resource.continent === "1Global") {
        resource.continent = "Global";
      }

      const continentName = resource.continent.toUpperCase();
      const urlLink = messageLinks[index];
      const markdownLink = `[${resource.country}](${urlLink})`;

      if (!groupedByContinent[continentName]) {
        groupedByContinent[continentName] = [];
      }

      groupedByContinent[continentName].push(markdownLink);
    });

    let finalMessageContent =
      "# Directory // Directorio // Annuaire // Verzeichnis // Whaiaronga // ディレクトリ // निर्देशिका // Diretório // Servicelijst\n\n";

    for (const [continent, links] of Object.entries(groupedByContinent)) {
      finalMessageContent += `**${continent}**\n`;
      finalMessageContent += links.join("\n") + "\n\n";
    }

    await webhook?.send({
      content: finalMessageContent,
      username: "[TransPlace Directory]",
      avatarURL: AvatarURL,
    });

    await cmd.editReply({ content: "Done" });
    // Start Organisations
  } else if (cmd.options.getString("type") === "Organisation") {
    if (!cmd.channel?.isTextBased()) return;
    if (cmd.channel.isDMBased()) return;

    await cmd.deferReply({ flags: MessageFlags.Ephemeral });
    const masterResourceList = await retrieveMasterList();
    const webhook = await ensureAndFetchWebhook(cmd.channel);

    masterResourceList!.Organisations.sort((a, b) => {
      if (a.continent === b.continent) {
        return a.country.localeCompare(b.country);
      } else {
        return a.continent.localeCompare(b.continent);
      }
    });

    const messageLinks: string[] = [];
    for (let resource of masterResourceList!.Organisations) {
      let i = 0;
      let message = await webhook?.send({
        content: resource.data,
        username: resource.title,
        avatarURL: AvatarURL,
      });
      messageLinks.push(message!.url);
    }

    const groupedByContinent: Record<string, string[]> = {};

    masterResourceList?.Organisations.forEach((resource, index) => {
      if (!resource || resource.country.endsWith("-2")) return;
      if (resource.continent === "1Global") {
        resource.continent = "Global";
      }

      const continentName = resource.continent.toUpperCase();
      const urlLink = messageLinks[index];
      const markdownLink = `[${resource.country}](${urlLink})`;

      if (!groupedByContinent[continentName]) {
        groupedByContinent[continentName] = [];
      }

      groupedByContinent[continentName].push(markdownLink);
    });

    let finalMessageContent =
      "# Directory // Directorio // Annuaire // Verzeichnis // Whaiaronga // ディレクトリ // निर्देशिका // Diretório // Servicelijst\n\n";

    for (const [continent, links] of Object.entries(groupedByContinent)) {
      finalMessageContent += `**${continent}**\n`;
      finalMessageContent += links.join("\n") + "\n\n";
    }

    await webhook?.send({
      content: finalMessageContent,
      username: "[TransPlace Directory]",
      avatarURL: AvatarURL,
    });

    await cmd.editReply({ content: "Done" });
  }
}
