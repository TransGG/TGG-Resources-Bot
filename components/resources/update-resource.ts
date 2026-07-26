import { MessageFlags, type ModalSubmitInteraction } from 'discord.js';
import {
  getAllResourcesByType,
  getResourceByCountryAndType,
  insertResource,
} from '../../lib/db/resources';
import { ensureAndFetchWebhook } from '../../lib/webhook';
import {
  populateMasterListHotlines,
  populateMasterListOrganisations,
} from '../../lib/db/master-resource';

export async function execute(
  cmd: ModalSubmitInteraction,
  messageID: string | null,
  type: 'Hotline' | 'Organisation',
) {
  if (!cmd.channel?.isTextBased()) return;
  if (cmd.channel.isDMBased()) return;

  const country = cmd.fields.getTextInputValue('country');
  const data = cmd.fields.getTextInputValue('content');
  const title = cmd.fields.getTextInputValue('title');
  const continent = await getResourceByCountryAndType(country, type).then(
    (x) => x!.continent,
  );
  const webhook = await ensureAndFetchWebhook(cmd.channel);

  await insertResource(
    country,
    continent,
    title,
    data,
    type as 'Hotline' | 'Organisation',
  );
  await cmd.reply({
    content: `Your resource for country **${country}** has been updated.`,
    flags: MessageFlags.Ephemeral,
  });

  if (messageID) {
    await webhook?.editMessage(await cmd.channel.messages.fetch(messageID), {
      content: data,
    });
  }

  if (type === 'Hotline') {
    const hotlines = await getAllResourcesByType('Hotline');
    await populateMasterListHotlines(hotlines);
  } else if (type === 'Organisation') {
    const organisations = await getAllResourcesByType('Organisation');
    await populateMasterListOrganisations(organisations);
  }
}
