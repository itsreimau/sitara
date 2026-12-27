import { luna } from "../../lib/request.js";
import { requireText } from "../../lib/helpers.js";

function createBratCommand({
    name,
    aliases,
    animated
}) {
    return {
        name,
        aliases,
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

            const result = await luna("/api/maker/brat", {
                text: input,
                animated
            }).catch(() => null);
            if (!result) return await m.reply("Gagal membuat stiker.");

            await client.sendSticker(m.chat, result, m, {
                name: config.stickerPack,
                publisher: config.stickerAuthor
            });
        }
    };
}

export default [createBratCommand({
    name: "brat",
    aliases: ["br"],
    animated: false
}), createBratCommand({
    name: "bratgif",
    aliases: ["brv", "bratvid", "bratvideo"],
    animated: true
})];