import { zellrayy } from "../../lib/request.js";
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

        const result = await zellrayy("/download/facebook", {
            url
        });
        const mediaUrl = result?.result?.sd || result?.result?.hd;

        await client.sendMedia(m.chat, mediaUrl, `${bold("URL")}: ${url}`, m);
    }
};