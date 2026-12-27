import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireUrl } from "../../lib/helpers.js";

export default {
    name: "screenshot",
    aliases: ["ss"],
    category: "tools",
    run: async ({
        client,
        m,
        args,
        prefix,
        command
    }) => {
        const url = await requireUrl(m, args[0], "https://example.com", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/tools/screenshot", {
            url
        }).catch(() => null);
        const screenshotUrl = result?.screenshotUrl || result?.screenshot_url;
        if (!screenshotUrl) return await m.reply("Gagal mengambil screenshot.");

        await client.sendMedia(m.chat, screenshotUrl, `${bold("URL")}: ${url}`, m);
    }
};