
const WebSocket = require("ws");

const ws = new WebSocket("ws://localhost:8080/ws");

let lastSeq = 0;
let messageCount = 0;

ws.on("open", () => {
    console.log("WebSocket connected");

    ws.send(
        "CONNECT\n" +
        "accept-version:1.2\n" +
        "host:localhost\n\n" +
        "\0"
    );
});

ws.on("message", (data) => {
    const message = data.toString();

    console.log("\nReceived:", message);

    if (message.startsWith("CONNECTED")) {
        console.log("STOMP connected. Subscribing...");

        ws.send(
            "SUBSCRIBE\n" +
"id:sub-0\n" +
"destination:/topic/matches/demo/balls\n" +
"since:2330\n" +
"ack:auto\n\n" +
"\0"
        );
    }

    if (message.startsWith("MESSAGE")) {
        const separator = message.indexOf("\n\n");

        if (separator !== -1) {
            const body = message.substring(separator + 2).replace(/\0$/, "");

            try {
                const ball = JSON.parse(body);
                messageCount++;

                console.log("LIVE BALL:", ball);
                console.log("Previous seq:", lastSeq);
                console.log("Current seq:", ball.seq);

                if (lastSeq && ball.seq <= lastSeq) {
                    console.log("WARNING: Sequence is not increasing!");
                }

                lastSeq = ball.seq;
            } catch (error) {
                console.log("JSON parsing error:", error.message);
            }
        }
    }

    if (message.startsWith("ERROR")) {
        console.log("STOMP ERROR:", message);
    }
});

ws.on("error", (error) => {
    console.log("WebSocket error:", error.message);
});

ws.on("close", (code, reason) => {
    console.log("Connection closed:", code, reason.toString());
});

setTimeout(() => {
    console.log("\n========== TEST RESULT ==========");
    console.log("Messages received:", messageCount);
    console.log("Last sequence:", lastSeq);
    ws.close();
}, 20000);
