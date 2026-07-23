import { ThreadChannel, type GuildTextBasedChannel } from "discord.js";

export async function ensureAndFetchWebhook(channel: GuildTextBasedChannel) {
  const channelWithWebhook =
    channel instanceof ThreadChannel ? channel.parent : channel;
  if (!channelWithWebhook) return null;

  const webhook = await channelWithWebhook
    .fetchWebhooks()
    .then((webhooks) =>
      webhooks.find((webhook) => webhook.owner?.id === channel.client.user.id),
    )
    .catch<false>(() => false);

  if (webhook === false) return null; // permission denied
  if (webhook) return webhook;

  return await channelWithWebhook
    .createWebhook({ name: "Resource Webhook" })
    .catch(() => null);
}
