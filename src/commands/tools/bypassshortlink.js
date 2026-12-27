import { luna } from "../../lib/request.js";
import { requireUrl } from "../../lib/helpers.js";

export default {
    name: "bypassshortlink",
    aliases: ["bypasslink"],
    category: "tools",
    permissions: {
        premium: true
    },
    run: async ({
        m,
        args,
        prefix,
        command
    }) => {
        const url = await requireUrl(m, args[0], "https://bit.ly/example", {
            prefix,
            command
        });
        if (!url) return;

        const result = await luna("/api/tools/bypass", {
            url
        }).catch(() => null);
        const finalUrl = result?.final_url || result?.resolved || result?.url;
        await m.reply(finalUrl || "Link tidak dapat dibypass.");
    }
};