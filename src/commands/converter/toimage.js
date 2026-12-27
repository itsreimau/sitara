import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "toimage",
    aliases: ["toimg", "topng"],
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const result = await convertMedia(client, m, "png", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m);
    }
};