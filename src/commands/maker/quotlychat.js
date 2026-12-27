import { luna } from "../../lib/request.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "quotlychat",
    aliases: ["qc", "quotly"],
    category: "maker",
    run: async ({
        client,
        m,
        text,
        prefix,
        command,
        config
    }) => {
        const input = await requireText(m, text, "get in the fucking robot, shinji!", {
            prefix,
            command
        });
        if (!input) return;

        if (input.length > 1000) return await m.reply("Maksimal 1000 karakter.");

        const useQuoted = !text?.trim() && Boolean(m.quoted);
        const sourceJid = useQuoted ? m.quoted.senderLid || m.quoted.sender : m.senderLid || m.sender;
        const sourceName = useQuoted ? m.quoted.pushName || "Unknown" : m.pushName || "Unknown";

        const pp = await client.profile.getProfilePicture(sourceJid, "image").catch(() => null);
        const avatar = pp?.url || "https://placehold.net/avatar.png";

        const result = await luna("/api/maker/quote", {
            text: input,
            name: sourceName,
            avatar
        }).catch(() => null);
        if (!result) return await m.reply("Gagal membuat stiker.");

        await client.sendSticker(m.chat, result, m, {
            name: config.stickerPack,
            publisher: config.stickerAuthor
        });
    }
};