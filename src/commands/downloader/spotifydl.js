import { luna } from "../../lib/request.js";
import { parseFlag, replyMedia, requireUrl } from "../../lib/helpers.js";

export default {
    name: "spotifydl",
    aliases: ["spotidl"],
    category: "downloader",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const flag = parseFlag(text, {
            document: {
                type: "boolean",
                short: "d",
                default: false
            }
        });

        const url = await requireUrl(m, flag.input, "https://open.spotify.com/track/5RhWszHMSKzb7KiXk4Ae0M", {
            prefix,
            command,
            flags: {
                "-d": "Kirim sebagai dokumen"
            }
        });
        if (!url) return;

        const result = await luna("/api/downloader/spotify", {
            url
        }).catch(() => null);
        const mediaUrl = result?.downloads?.find(d => d.type === "audio")?.url || result?.url;
        if (!mediaUrl) return await m.reply("Tidak ditemukan.");

        await replyMedia(client, m, {
            url,
            mediaUrl,
            title: result.title,
            document: flag.document,
            audio: true
        });
    }
};