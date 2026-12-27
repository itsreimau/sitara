import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireUrl } from "../../lib/helpers.js";

export default {
    name: "tiktokdl",
    aliases: ["tiktok", "tt", "ttdl"],
    category: "downloader",
    run: async ({
        client,
        m,
        args,
        prefix,
        command
    }) => {
        const url = await requireUrl(m, args[0], "https://www.tiktok.com/@netflixanime/video/7596931111805078805", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/downloader/tiktok", {
            url
        }).catch(() => null);
        if (!result?.media?.length) return await m.reply("Media tidak ditemukan.");

        const caption = `${bold("URL")}: ${url}`;
        const videos = result.media.filter(m => m.type === "video");
        const images = result.media.filter(m => m.type === "image");

        if (images.length) {
            if (images.length === 1) return await client.sendMedia(m.chat, images[0].url, caption, m);
            return await client.sendAlbum(m.chat, images.map((img, idx) => ({
                media: img.url,
                caption: idx === 0 ? caption : ""
            })), m);
        }

        const picked = videos.find(v => v.quality === "Normal") || videos[0];
        if (picked?.url) return await client.sendMedia(m.chat, picked.url, caption, m);

        await m.reply("Media tidak ditemukan.");
    }
};