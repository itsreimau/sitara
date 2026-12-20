import { nexray, zellrayy } from "../../lib/request.js";
import { parseFlag, replyMedia, requireUrl } from "../../lib/helpers.js";

const apiMap = {
    nexray,
    zellrayy
};

function createYoutubeCommand({
    name,
    aliases,
    apiName,
    endpoint,
    urlField,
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

            const apiFn = apiMap[apiName];
            if (typeof apiFn !== "function") return await m.reply(`API "${apiName}" tidak ditemukan.`);

            const res = await apiFn(endpoint, {
                url
            });
            const result = res?.result;
            const mediaUrl = result?.[urlField];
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
    apiName: "nexray",
    endpoint: "/downloader/ytmp3",
    urlField: "url",
    audio: true
}), createYoutubeCommand({
    name: "youtubevideo",
    aliases: ["ytmp4", "ytv", "ytvideo"],
    apiName: "zellrayy",
    endpoint: "/download/youtube",
    urlField: "download",
    audio: false
})];