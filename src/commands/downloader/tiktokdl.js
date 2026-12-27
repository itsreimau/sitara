import { luna, pickItems } from "../../lib/request.js";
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
        const media = Array.isArray(result?.media) ? result.media.filter(entry => entry?.url) : [];
        if (!media.length) return await m.reply("Media tidak ditemukan.");

        const caption = `${bold("URL")}: ${url}`;
        const images = media.filter(entry => entry.type === "image");
        if (images.length) {
            if (images.length === 1) return await client.sendMedia(m.chat, images[0].url, caption, m);
            return await client.sendAlbum(m.chat, images.map((image, index) => ({
                media: image.url,
                caption: index === 0 ? caption : ""
            })), m);
        }

        const videos = media.filter(entry => entry.type === "video");
        const picked = videos.find(entry => /normal/i.test(entry.quality || "")) || videos[0];
        if (!picked?.url) return await m.reply("Media tidak ditemukan.");

        await client.sendMedia(m.chat, picked.url, caption, m);
    }
};