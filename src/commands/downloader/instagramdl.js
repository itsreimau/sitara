import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireUrl } from "../../lib/helpers.js";

export default {
    name: "instagramdl",
    aliases: ["ig", "igdl", "instagram"],
    category: "downloader",
    run: async ({
        client,
        m,
        args,
        prefix,
        command
    }) => {
        const url = await requireUrl(m, args[0], "https://www.instagram.com/p/DVKVfnVjyep", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/downloader/instagram", {
            url
        }).catch(() => null);
        const media = Array.isArray(result?.media) ? result.media.filter(entry => entry?.url && entry.type !== "thumbnail") : [];
        if (!media.length) return await m.reply("Media tidak ditemukan.");

        const caption = `${bold("URL")}: ${url}`;
        if (media.length === 1) return await client.sendMedia(m.chat, media[0].url, caption, m);

        await client.sendAlbum(m.chat, media.map((entry, index) => ({
            media: entry.url,
            caption: index === 0 ? caption : ""
        })), m);
    }
};