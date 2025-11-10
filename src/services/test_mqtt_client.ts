import { createMqttConnection } from "./mqtt";

async function init() {
    
    const client = await createMqttConnection("wss://tie.digitraffic.fi:443/mqtt", "weather-v2/status", (msg) => {

        console.log(msg)
    })


    console.log("Client created, waiting for messages.")

}

init()