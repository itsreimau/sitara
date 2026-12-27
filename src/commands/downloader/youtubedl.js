import { luna, pickUrl } from "../../lib/request.js";
import { parseFlag, replyMedia, requireUrl } from "../../lib/helpers.js";

function createYoutubeCommand({
    name,
    aliases,
    endpoint,
    audio
}) {
    return {
        name,
        aliases,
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

            const url = await requireUrl(m, flag.input, "https://www.youtube.com/watch?v=0Uhh62MUEic -d", {
                prefix,
                command,
                flags: {
                    "-d": "Kirim sebagai dokumen"
                }
            });
            if (!url) return;

            const result = await luna(endpoint, {
                url
            }).catch(() => null);
            const mediaUrl = pickUrl(result, {
                type: audio ? "audio" : "video"
            });
            if (!mediaUrl) return await m.reply("Media tidak ditemukan.");

            await replyMedia(client, m, {
                url,
                mediaUrl,
                title: result.title,
                document: flag.document,
                audio
            });
        }
    };
}

export default [createYoutubeCommand({
    name: "youtubeaudio",
    aliases: ["yta", "ytaudio", "ytmp3"],
    endpoint: "/api/downloader/ytmp3",
    audio: true
}), createYoutubeCommand({
    name: "youtubevideo",
    aliases: ["ytmp4", "ytv", "ytvideo"],
    endpoint: "/api/downloader/ytmp4",
    audio: false
})];