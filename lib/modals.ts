import {
  ComponentType,
  TextInputStyle,
  type ModalComponentData,
} from 'discord.js';
import { getResourceByCountryAndType } from './db/resources';

export async function getUpdateModel(
  messageID: string,
  type: string,
  country: string,
) {
  const doc = await getResourceByCountryAndType(
    country,
    type as 'Hotline' | 'Organisation',
  );
  const modal = {
    customId: `::resources/update-resource:${messageID}:${type}:${country}`,
    title: 'Update Resource',
    components: [
      {
        type: ComponentType.ActionRow,
        components: [
          {
            type: ComponentType.TextInput,
            customId: 'country',
            label: 'Country',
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
            customId: 'title',
            label: 'Webhook title',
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
            customId: 'content',
            label: 'Content',
            style: TextInputStyle.Paragraph,
            maxLength: 2048,
            required: true,
            value: doc?.data,
          },
        ],
      },
      {
        type: ComponentType.Label,
        label: 'Type',
        component: {
          type: ComponentType.StringSelect,
          customId: 'type',
          options: [
            {
              label: 'Hotline',
              value: 'Hotline',
              default: doc?.type === 'Hotline',
            },
            {
              label: 'Organisation',
              value: 'Organisation',
              default: doc?.type === 'Organisation',
            },
          ],
          required: true,
          minValues: 1,
          maxValues: 1,
        },
      },
    ],
  };
  return modal as ModalComponentData;
}

export async function SetModal() {
  const modal = {
    customId: `::resources/set-resource`,
    title: 'Create Resource',
    components: [
      {
        type: ComponentType.Label,
        label: 'Continent',
        component: {
          type: ComponentType.StringSelect,
          customId: 'continent',
          options: [
            {
              label: 'Africa',
              value: 'Africa',
            },
            {
              label: 'Asia',
              value: 'Asia',
            },
            {
              label: 'Europe',
              value: 'Europe',
            },
            {
              label: 'Oceania',
              value: 'Oceania',
            },
            {
              label: 'North America',
              value: 'North America',
            },
            {
              label: 'South America',
              value: 'South America',
            },
          ],
          required: true,
          minValues: 1,
          maxValues: 1,
        },
      },
      {
        type: ComponentType.ActionRow,
        components: [
          {
            type: ComponentType.TextInput,
            customId: 'country',
            label: 'Country',
            style: TextInputStyle.Short,
            maxLength: 32,
            required: true,
          },
        ],
      },
      {
        type: ComponentType.ActionRow,
        components: [
          {
            type: ComponentType.TextInput,
            customId: 'title',
            label: 'Webhook title',
            style: TextInputStyle.Short,
            maxLength: 50,
            required: true,
          },
        ],
      },
      {
        type: ComponentType.ActionRow,
        components: [
          {
            type: ComponentType.TextInput,
            customId: 'content',
            label: 'Content',
            style: TextInputStyle.Paragraph,
            maxLength: 2048,
            required: true,
          },
        ],
      },
      {
        type: ComponentType.Label,
        label: 'Type',
        component: {
          type: ComponentType.StringSelect,
          customId: 'type',
          options: [
            {
              label: 'Hotline',
              value: 'Hotline',
            },
            {
              label: 'Organisation',
              value: 'Organisation',
            },
          ],
          required: true,
          minValues: 1,
          maxValues: 1,
        },
      },
    ],
  };
  return modal as ModalComponentData;
}
