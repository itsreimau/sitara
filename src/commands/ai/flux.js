import { luna } from "../../lib/request.js";
import { bold } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "flux",
    category: "ai",
    run: async ({
        client,
        m,
        text,
        prefix,
        command
    }) => {
        const input = await requireText(m, text, "anime girl with short blue hair", {
            prefix,
            command
        });
        if (!input) return;

        const result = await luna("/api/ai/flux", {
            prompt: input
        }).catch(() => null);
        if (!result) return await m.reply("Gagal membuat gambar.");

        const caption = `${bold("Prompt")}: ${input}`;
        await client.sendInteractive(m.chat, [{
            text: "Ambil Lagi",
            id: `${prefix + command} ${input}`
        }], m, {
            media: result,
            text: caption
        }).catch(async () => await client.sendMedia(m.chat, result, caption, m));
    }
};