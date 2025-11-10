import mqtt from 'mqtt'

type MqttCallback = (msg: [any, string]) => void

export async function createMqttConnection(url: string, topic: string, callback: MqttCallback) {

    try {

        const client = await mqtt.connectAsync(url)

        await client.subscribeAsync(topic)

        client.on('message', (topic, data) => {
            const text = data.toString()
            const parsedData = JSON.parse(text)
            callback([parsedData, topic])
        })

        return client

    } catch (error) {
        console.log(error)
        throw new Error("Could not connect to mqtt")
    }

}