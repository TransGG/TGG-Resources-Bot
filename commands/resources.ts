import {
  ApplicationCommandOptionType,
  ComponentType,
  MessageFlags,
  TextInputStyle,
  type ApplicationCommandOption,
  type ChatInputApplicationCommandData,
  type ChatInputCommandInteraction,
} from "discord.js";
import {
  getAllResourcesByType,
  getResourceByCountryAndType,
} from "../lib/db/resources.ts";
import { ensureAndFetchWebhook } from "../lib/webhook.ts";
import {
  populateMasterListHotlines,
  populateMasterListOrganisations,
} from "../lib/db/master-resource.ts";
import { AvatarURL } from "../lib/utils.ts";

const countryOption: ApplicationCommandOption = {
  type: ApplicationCommandOptionType.String,
  name: "country",
  description: "The country you're trying to access",
  required: true,
};

const typeOption: ApplicationCommandOption = {
  type: ApplicationCommandOptionType.String,
  name: "type",
  description: "What resource to update",
  required: true,
  choices: [
    {
      name: "Hotline",
      value: "Hotline",
    },
    {
      name: "Organisation",
      value: "Organisation",
    },
  ],
};

export const data: ChatInputApplicationCommandData = {
  name: "resource",
  defaultMemberPermissions: "ManageGuild",
  description: "Create new resource",
  options: [
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: "create",
      description: "Create a new resource",
      options: [],
    },
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: "get",
      description: "Get resource by country",
      options: [countryOption, typeOption],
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
            typeOption,
          ],
        },
        {
          type: ApplicationCommandOptionType.Subcommand,
          name: "masterlist",
          description: "Update the master list of resources",
          options: [typeOption],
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
        {
          type: ComponentType.Label,
          label: "Type",
          component: {
            type: ComponentType.StringSelect,
            customId: "type",
            options: [
              {
                label: "Organisation",
                value: "Organisation",
                description: "Organisation",
              },
              {
                label: "Hotline",
                value: "Hotline",
                description: "Hotline",
              },
            ],
            required: true,
            minValues: 1,
            maxValues: 1,
          },
        },
      ],
    });
  }

  if (cmd.options.getSubcommand() === "get") {
    await cmd.deferReply({ flags: MessageFlags.Ephemeral });

    const country = cmd.options.getString("country", true);
    const type = cmd.options.getString("type", true);
    const doc = await getResourceByCountryAndType(country, type as any);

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
      const type = cmd.options.getString("type");
      const doc = await getResourceByCountryAndType(country, type as any);

      await cmd.showModal({
        customId: `::resources/update-resource:${messageID}:${type}`,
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
          {
            type: ComponentType.Label,
            label: "Type",
            component: {
              type: ComponentType.StringSelect,
              customId: "type",
              options: [
                {
                  label: "Organisation",
                  value: "organisation",
                  description: "Organisation",
                  default: doc?.type === "Organisation",
                },
                {
                  label: "Hotline",
                  value: "hotline",
                  description: "Hotline",
                  default: doc?.type === "Hotline",
                },
              ],
              required: true,
              minValues: 1,
              maxValues: 1,
            },
          },
        ],
      });
    }
  }

  if (cmd.options.getSubcommand() === "masterlist") {
    await cmd.deferReply({ flags: MessageFlags.Ephemeral });
    const hotlines = await getAllResourcesByType("Hotline");
    const organisations = await getAllResourcesByType("Organisation");

    const type = cmd.options.getString("type", true);

    if (type === "Hotline") {
      await populateMasterListHotlines(hotlines);
    } else if (type === "Organisation") {
      await populateMasterListOrganisations(organisations);
    }

    await cmd.editReply({
      content: "The master list of resources has been updated. ",
    });
  }
}
