import { luna } from "../../lib/request.js";
import { inlineCode } from "../../lib/format.js";
import { requireText } from "../../lib/helpers.js";

export default {
    name: "chatgpt",
    aliases: ["ai", "gpt"],
    category: "ai",
    run: async ({
        client,
        m,
        text,
        prefix,
        command,
        db
    }) => {
        const input = await requireText(m, text, "apa itu evangelion?", {
            prefix,
            command,
            notes: [
                `Ketik ${inlineCode(`${prefix + command} reset`)} untuk reset riwayat`
            ]
        });
        if (!input) return;

        const senderKey = m.senderLid || m.sender;
        const user = db.getUser(senderKey, m.pushName);
        user.aiSession ||= {};

        if (input.toLowerCase() === "reset") {
            user.aiSession.chatgpt = [];
            db.save();
            return await m.reply("Riwayat chat direset.");
        }

        const existing = Array.isArray(user.aiSession.chatgpt) ? user.aiSession.chatgpt : [];
        const result = await luna("/api/ai/chatgpt", {
            message: input,
            chatId: existing[0] || "",
            sessionId: existing[1] || ""
        }).catch(() => null);
        if (!result?.reply) return await m.reply("Tidak ditemukan.");

        if (!existing.length && result.chatId && result.sessionId) {
            user.aiSession.chatgpt = [result.chatId, result.sessionId];
            db.save();
        }

        await client.sendRich(m.chat, result.reply, m);
    }
};