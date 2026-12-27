import { listApis } from "../../lib/request.js";

export default {
    name: "listapis",
    aliases: ["listapi"],
    category: "info",
    run: async ({
        m
    }) => {
        const apis = listApis();
        const lines = Object.entries(apis).map(([name, info]) => `- ${name}: ${info.baseURL}\n  docs: ${info.docs}`);
        await m.reply(lines.join("\n"));
    }
};