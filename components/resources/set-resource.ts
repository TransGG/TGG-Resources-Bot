import { MessageFlags, type ModalSubmitInteraction } from 'discord.js';
import { getAllResourcesByType, insertResource } from '../../lib/db/resources';
import {
  populateMasterListHotlines,
  populateMasterListOrganisations,
} from '../../lib/db/master-resource';

export async function execute(cmd: ModalSubmitInteraction) {
  const continent = cmd.fields.getStringSelectValues('continent');
  const country = cmd.fields.getTextInputValue('country');
  const data = cmd.fields.getTextInputValue('content');
  const title = cmd.fields.getTextInputValue('title');
  const type = cmd.fields.getStringSelectValues('type');

  await insertResource(
    country,
    continent[0] as string,
    title,
    data,
    type[0] as 'Hotline' | 'Organisation',
  );

  console.log(type[0]);
  if (type[0] === 'Hotline') {
    const hotlines = await getAllResourcesByType('Hotline');
    await populateMasterListHotlines(hotlines);
  } else if (type[0] === 'Organisation') {
    const organisations = await getAllResourcesByType('Organisation');
    await populateMasterListOrganisations(organisations);
  }

  await cmd.reply({
    content: `New resource for country **${country}** has been made with title: **${title}**.`,
    flags: MessageFlags.Ephemeral,
  });
}
