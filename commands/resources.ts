import {
  ApplicationCommandOptionType,
  AutocompleteInteraction,
  MessageFlags,
  type ApplicationCommandOption,
  type ChatInputApplicationCommandData,
  type ChatInputCommandInteraction,
} from 'discord.js';
import {
  populateMasterListHotlines,
  populateMasterListOrganisations,
} from '../lib/db/master-resource.ts';
import {
  DeleteResourceByCountryAndType,
  getAllResources,
  getAllResourcesByType,
  getResourceByCountryAndType,
} from '../lib/db/resources.ts';
import { getUpdateModel, SetModal } from '../lib/modals.ts';
import { AvatarURL, fuzzyMatch } from '../lib/utils.ts';
import { ensureAndFetchWebhook } from '../lib/webhook.ts';

const countryOption: ApplicationCommandOption = {
  type: ApplicationCommandOptionType.String,
  name: 'country',
  description: "The country you're trying to access",
  required: true,
  autocomplete: true,
};

const typeOption: ApplicationCommandOption = {
  type: ApplicationCommandOptionType.String,
  name: 'type',
  description: 'What resource to update',
  required: true,
  choices: [
    {
      name: 'Hotline',
      value: 'Hotline',
    },
    {
      name: 'Organisation',
      value: 'Organisation',
    },
  ],
};

export const data: ChatInputApplicationCommandData = {
  name: 'resource',
  defaultMemberPermissions: 'ManageGuild',
  description: 'Create new resource',
  options: [
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: 'delete',
      description: 'Delete an existing resource',
      options: [countryOption, typeOption],
    },
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: 'create',
      description: 'Create a new resource',
      options: [],
    },
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: 'get',
      description: 'Get resource by country',
      options: [countryOption, typeOption],
    },
    {
      type: ApplicationCommandOptionType.Subcommand,
      name: 'update',
      description: 'Update either an existing resource or the master list',
      options: [
        countryOption,
        typeOption,
        {
          type: ApplicationCommandOptionType.String,
          name: 'message-id',
          description: 'The message ID of the resource to update.',
        },
      ],
    },
  ],
};

export async function execute(cmd: ChatInputCommandInteraction) {
  if (!cmd.channel?.isTextBased()) return;
  if (cmd.channel.isDMBased()) return;

  if (cmd.options.getSubcommand() === 'create') {
    await cmd.showModal(await SetModal());
  }

  if (cmd.options.getSubcommand() === 'delete') {
    if (
      cmd.user.id !== '380564645255053315' &&
      cmd.user.id !== '430929498410844160'
    ) {
      return cmd.reply({
        content: `You aren't allowed to delete any resources. If you need a resource deleted contact <@380564645255053315> (pat.5621.me) or <@430929498410844160> (we.are.uto).`,
        flags: MessageFlags.Ephemeral,
      });
    }

    await cmd.deferReply({ flags: MessageFlags.Ephemeral });
    const country = cmd.options.getString('country', true);
    const type = cmd.options.getString('type', true);
    await DeleteResourceByCountryAndType(country, type as any);

    if (type === 'Hotline') {
      const hotlines = await getAllResourcesByType('Hotline');
      await populateMasterListHotlines(hotlines);
    } else if (type === 'Organisation') {
      const organisations = await getAllResourcesByType('Organisation');
      await populateMasterListOrganisations(organisations);
    }

    await cmd.editReply({
      content: `resource of type: **${type}** for country: **${country}** has been deleted.`,
    });
  }

  if (cmd.options.getSubcommand() === 'get') {
    await cmd.deferReply({ flags: MessageFlags.Ephemeral });

    const country = cmd.options.getString('country', true);
    const type = cmd.options.getString('type', true);
    const doc = await getResourceByCountryAndType(country, type as any);

    const webhook = await ensureAndFetchWebhook(cmd.channel);

    if (webhook) {
      await webhook.send({
        content: doc?.data,
        username: doc?.title,
        avatarURL: AvatarURL,
      });

      await cmd.editReply({ content: 'Message sent!' });
    }
  }

  if (cmd.options.getSubcommand() === 'update') {
    const messageID = cmd.options.getString('message-id') ?? '';
    const country = cmd.options.getString('country', true);
    const type = cmd.options.getString('type', true);

    try {
      const message = await cmd.channel.messages.fetch(messageID);
    } catch {
      return cmd.reply({
        content:
          "The MessageID you entered wasn't recognised. Please try again.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const countries = (await getAllResources())
      .filter((x) => x.type == 'Hotline')
      .map((resource) => resource.country);

    if (!countries.find((x) => x === country)) {
      return cmd.reply({
        content:
          "A resource for this country doesn't yet exist. Try creating it with </resource create:1529980269216530603> first.",
        flags: MessageFlags.Ephemeral,
      });
    }

    await cmd.showModal(await getUpdateModel(messageID, type, country));
    try {
      await cmd.awaitModalSubmit({
        filter: (i) =>
          i.customId ===
          `::resources/update-resource:${messageID}:${type}:${country}`,
        time: 100000,
      });
    } catch (e) {}
  }
}

export async function autocomplete(cmd: AutocompleteInteraction) {
  const countries = await getAllResources();
  const query = cmd.options.getFocused(false);

  await cmd.respond(
    countries
      .filter((x) => x.type == 'Hotline')
      .map((country) => ({
        name: country.country,
        value: country.country,
        compare: fuzzyMatch(country.country, query),
      }))
      .filter((x) => x.compare.diff !== -1)
      .sort((x, y) => x.name.localeCompare(y.name))
      .sort(
        (x, y) =>
          x.compare.diff - y.compare.diff ||
          x.compare.offset - y.compare.offset,
      )
      .slice(0, 25),
  );
}
