import {
  ApplicationCommandOptionType,
  ComponentType,
  MessageFlags,
  TextInputStyle,
  type ApplicationCommandOption,
  type ChatInputApplicationCommandData,
  type ChatInputCommandInteraction,
} from "discord.js";
import { getAllResources, getResourceByCountry } from "../lib/db/resources.ts";
import { ensureAndFetchWebhook } from "../lib/webhook.ts";
import { populateMasterList } from "../lib/db/master-resource.ts";
import { AvatarURL } from "../lib/utils.ts";

const countryOption: ApplicationCommandOption = {
  type: ApplicationCommandOptionType.String,
  name: "country",
  description: "The country you're trying to access",
  required: true,
};

export const data: ChatInputApplicationCommandData = {
  name: "resource",
  defaultMemberPermissions: "ManageGuild",
  description: "Create new resource",
  options: [
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: "create",
      description: "Create a new resource document",
      options: [],
    },
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: "get",
      description: "Get resource by country",
      options: [countryOption],
    },
    {
      type: ApplicationCommandOptionType.SubcommandGroup,
      name: "update",
      description: "Update either an existing resource or the master list",
      options: [
        {
          type: ApplicationCommandOptionType.Subcommand,
          name: "resource",
          description: "Update an individual resource",
          options: [
            {
              type: ApplicationCommandOptionType.String,
              name: "id",
              description: "The message ID of the resource to update.",
              required: true,
            },
            countryOption,
          ],
        },
        {
          type: ApplicationCommandOptionType.Subcommand,
          name: "masterlist",
          description: "Update the master list of resources",
        },
      ],
    },
  ],
};

export async function execute(cmd: ChatInputCommandInteraction) {
  if (!cmd.channel?.isTextBased()) return;
  if (cmd.channel.isDMBased()) return;

  if (cmd.options.getSubcommand() === "create") {
    await cmd.showModal({
      customId: `::resources/set-resource`,
      title: "Create Resource",
      components: [
        {
          type: ComponentType.ActionRow,
          components: [
            {
              type: ComponentType.TextInput,
              customId: "continent",
              label: "Continent",
              style: TextInputStyle.Short,
              maxLength: 32,
              required: true,
              value: "",
            },
          ],
        },
        {
          type: ComponentType.ActionRow,
          components: [
            {
              type: ComponentType.TextInput,
              customId: "country",
              label: "Country",
              style: TextInputStyle.Short,
              maxLength: 32,
              required: true,
              value: "",
            },
          ],
        },
        {
          type: ComponentType.ActionRow,
          components: [
            {
              type: ComponentType.TextInput,
              customId: "title",
              label: "Webhook title",
              style: TextInputStyle.Short,
              maxLength: 50,
              required: true,
              value: "",
            },
          ],
        },
        {
          type: ComponentType.ActionRow,
          components: [
            {
              type: ComponentType.TextInput,
              customId: "content",
              label: "Content",
              style: TextInputStyle.Paragraph,
              maxLength: 2048,
              required: true,
              value: "",
            },
          ],
        },
      ],
    });
  }

  if (cmd.options.getSubcommand() === "get") {
    await cmd.deferReply({ flags: MessageFlags.Ephemeral });

    const country = cmd.options.getString("country", true);
    const doc = await getResourceByCountry(country);

    const webhook = await ensureAndFetchWebhook(cmd.channel);

    if (webhook) {
      await webhook.send({
        content: doc?.data,
        username: doc?.title,
        avatarURL: AvatarURL,
      });

      await cmd.editReply({ content: "Message sent!" });
    }
  }

  if (cmd.options.getSubcommandGroup() === "update") {
    if (cmd.options.getSubcommand() === "resource") {
      const messageID = cmd.options.getString("id", true);
      const country = cmd.options.getString("country", true);
      const doc = await getResourceByCountry(country);

      await cmd.showModal({
        customId: `::resources/update-resource:${messageID}`,
        title: "Update Resource",
        components: [
          {
            type: ComponentType.ActionRow,
            components: [
              {
                type: ComponentType.TextInput,
                customId: "continent",
                label: "Continent",
                style: TextInputStyle.Short,
                maxLength: 32,
                required: true,
                value: doc?.continent,
              },
            ],
          },
          {
            type: ComponentType.ActionRow,
            components: [
              {
                type: ComponentType.TextInput,
                customId: "country",
                label: "Country",
                style: TextInputStyle.Short,
                maxLength: 32,
                required: true,
                value: doc?.country,
              },
            ],
          },
          {
            type: ComponentType.ActionRow,
            components: [
              {
                type: ComponentType.TextInput,
                customId: "title",
                label: "Webhook title",
                style: TextInputStyle.Short,
                maxLength: 50,
                required: true,
                value: doc?.title,
              },
            ],
          },
          {
            type: ComponentType.ActionRow,
            components: [
              {
                type: ComponentType.TextInput,
                customId: "content",
                label: "Content",
                style: TextInputStyle.Paragraph,
                maxLength: 2048,
                required: true,
                value: doc?.data,
              },
            ],
          },
        ],
      });
    }
  }

  if (cmd.options.getSubcommand() === "masterlist") {
    await cmd.deferReply({ flags: MessageFlags.Ephemeral });
    const resources = await getAllResources();
    await populateMasterList(resources);

    await cmd.editReply({
      content: "The master list of resources has been updated. ",
    });
  }
}
