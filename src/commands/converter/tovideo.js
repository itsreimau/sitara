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
        const result = await convertMedia(client, m, "mp4", {
            prefix,
            command
        });
        if (!result) return;

        await client.sendMedia(m.chat, result, "", m);
    }
};