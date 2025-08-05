const saleAgent = require("./agents/saleAgent");
const intentClassifier = require("./utils/intentClassifier");
const { writeJsonFile, readJsonFile } = require("./utils/jsonUtils");
const openai = require("./utils/openai");

const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

app.post("/chat", async (req, res) => {
    const oldMessages = await readJsonFile("./messages.json");
    const message = req.body.message;

    oldMessages.push({
        role: "user",
        content: message,
    });

    const userMessages = oldMessages.filter(
        (message) => message.role === "user"
    );
    const agent = await intentClassifier(userMessages);

    switch (agent) {
        case "accountAgent":
            return res.send("Lấy nhân viên hỗ trợ.");
        case "saleProAgent":
            return res.send("Lấy nhân viên bán hàng khóa Pro.");
        case "saleZoomAgent":
            return res.send("Lấy nhân viên bán hàng khóa Zoom.");
        default:
            return res.send("Lấy nhân mặc định.");
    }

    await writeJsonFile("./messages.json", oldMessages);

    const aiMessage = await openai.send({
        input: [
            {
                role: "system",
                content: saleAgent.systemPrompt,
            },
            ...oldMessages,
        ],
    });

    console.log(oldMessages);

    oldMessages.push({
        role: "assistant",
        content: aiMessage,
    });

    await writeJsonFile("./messages.json", oldMessages);

    res.json({
        data: aiMessage,
    });
});

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});

// Hiện tại:
// Khách hàng -> System prompt + Chat history -> LLM.

// Cách mới:
// Khách hàng -> Intent classifier
// - Hỗ trợ tài khoản
// - Tư vấn khóa Pro
// - Tư vấn khóa Offline
// - Tư vấn khóa Zoom
// - Tư vấn viên mặc định
