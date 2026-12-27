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
        const downloads = Array.isArray(result?.downloads) ? result.downloads : [];
        const mediaItems = downloads.filter(item => item?.url && item.type !== "thumbnail");
        if (!mediaItems.length) return await m.reply("Media tidak ditemukan.");

        const caption = `${bold("URL")}: ${url}`;
        if (mediaItems.length === 1) return await client.sendMedia(m.chat, mediaItems[0].url, caption, m);
        await client.sendAlbum(m.chat, mediaItems.map((item, index) => ({
            media: item.url,
            caption: index === 0 ? caption : ""
        })), m);
    }
};