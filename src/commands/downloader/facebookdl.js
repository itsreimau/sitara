import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireUrl } from "../../lib/helpers.js";

export default {
    name: "facebookdl",
    aliases: ["facebook", "fb", "fbdl"],
    category: "downloader",
    run: async ({
        client,
        m,
        args,
        prefix,
        command
    }) => {
        const url = await requireUrl(m, args[0], "https://www.facebook.com/reel/2796711250580249", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/downloader/facebook", {
            url
        }).catch(() => null);
        const pick = (entry) => entry?.url || entry?.download || entry?.Normal_video || entry?.HD;
        const mediaUrl = Array.isArray(result) ? (pick(result.find(r => /HD|720|1080/i.test(r?.resolution || ""))) || pick(result[0])) : (result?.Normal_video || result?.HD || pick(result?.data?.[0]) || result?.sd || result?.hd || result?.url);
        if (!mediaUrl) return await m.reply("Media tidak ditemukan.");

        await client.sendMedia(m.chat, mediaUrl, `${bold("URL")}: ${url}`, m);
    }
};