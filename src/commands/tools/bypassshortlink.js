import { omegatech } from "../../lib/request.js";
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

        const res = await omegatech("/api/tools/all-bypass", {
            url
        });
        const result = res?.result;
        await m.reply(result || "Link tidak dapat dibypass.");
    }
};