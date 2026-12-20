import { convertMedia } from "../../lib/helpers.js";

export default {
    name: "topdf",
    category: "converter",
    run: async ({
        client,
        m,
        prefix,
        command
    }) => {
        const resultUrl = await convertMedia(client, m, "pdf", {
            prefix,
            command
        });
        if (!resultUrl) return;

        await client.sendMedia(m.chat, resultUrl, "", m, {
            document: true,
            mimetype: "application/pdf",
            fileName: "result.pdf"
        });
    }
};