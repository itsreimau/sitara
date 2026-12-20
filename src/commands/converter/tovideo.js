import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "tovideo",
    aliases: ["tomp4", "tovid"],
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const resultUrl = await convertMedia(client, m, "mp4", {
            prefix,
            command
        });
        if (!resultUrl) return;

        await client.sendMedia(m.chat, resultUrl, "", m);
    }
};