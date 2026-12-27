import { luna } from "../../lib/request.js";
import { requireUrl } from "../../lib/helpers.js";

const chunk = (items, size) => Array.from({
    length: Math.ceil(items.length / size)
}, (_, index) => items.slice(index * size, index * size + size));

export default {
    name: "telegramstickerdl",
    aliases: ["telegramsticker", "telesticker", "telestickerdl"],
    category: "downloader",
    permissions: {
        premium: true
    },
    run: async ({
        client,
        m,
        args,
        prefix,
        command,
        config
    }) => {
        const url = await requireUrl(m, args[0], "https://t.me/addstickers/reigalaxybllue", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/tools/telegram-sticker", {
            url
        }).catch(() => null);
        const stickers = Array.isArray(result?.stickers) ? result.stickers : [];
        if (!stickers.length) return await m.reply("Stiker tidak ditemukan.");

        const staticStickers = stickers.filter(sticker => !sticker.isAnimated && !sticker.isVideo && sticker.url);
        if (!staticStickers.length) return await m.reply("Tidak ada stiker statis yang tersedia.");

        const groups = chunk(staticStickers, 60);
        for (let index = 0; index < groups.length; index++) {
            const group = groups[index];
            await client.sendStickerPack(m.chat, group.map(sticker => sticker.url), m, {
                name: result.title || "Telegram Stickers",
                publisher: config.botName,
                description: (result.name || "Sticker Pack") + (groups.length > 1 ? ` (${index + 1}/${groups.length})` : ""),
                cover: group[0].url
            });
        }
    }
};