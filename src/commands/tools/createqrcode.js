import { luna } from "../../lib/request.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "createqrcode",
    aliases: ["createqr"],
    category: "tools",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "rei ayanami", {
            prefix,
            command,
            allowQuoted: false
        });
        if (!input) return;

        const result = await luna("/api/tools/qrcode", {
            text: input
        }).catch(() => null);
        if (!result) return await m.reply("Gagal membuat QR Code.");

        await client.sendMedia(m.chat, result, "", m);
    }
};