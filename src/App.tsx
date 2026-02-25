import { useEffect, useRef, useState } from 'react'
import './App.css'
import type { MqttClient } from 'mqtt'
import { createMqttConnection } from './services/mqtt'
import { useSetTimeout } from './hooks/timeout'

type WeatherMsg = { value: number, time: number, topic?: string, id?: number }

function useWeatherMqtt<T>(url: string, topic: string) {
  const client = useRef<MqttClient>(null)
  const clientInitiated = useRef(false)

  // Hookia käyttävän komponentin tila päivittyy joka kerta, kun uusi viesti tulee 
  // MQTT-brokerilta, jos viestit "varastoidaan" useState-hookilla esiteltyyn muuttujaan
  const [messages, setMessages] = useState<T[]>([])

  const tempStore = useRef<T[]>([])

  useSetTimeout(() => {
    const newMessages = structuredClone(tempStore.current)

    setMessages((currentMessages) => {
      tempStore.current = [] as T[]
      return [...currentMessages, ...newMessages]
    })

  }, 1000)

  useEffect(() => {
    if (!clientInitiated.current && !client.current) {

      clientInitiated.current = true
      createMqttConnection(url, topic, (msg) => {

        const [data, topic] = msg
        if (topic.endsWith("/1") && topic.startsWith("weather-v2/")) {

          const dataWithTopic = {
            ...data,
            topic,
            id: Number(topic.split("/").at(1))
          }
          tempStore.current.push(dataWithTopic)
          console.log(tempStore.current)
          /*   console.log(data, topic) */
          /* setMessages((currentMessages) => [...currentMessages, dataWithTopic]) */
        }
      }).then((connectedClient) => {
        console.log("Connected Client", connectedClient)
        client.current = connectedClient
      })
    }

    return () => {

      client.current?.unsubscribeAsync(topic)
        .then(() => {
          console.log("Unsubscribed topic: ", topic)
        })
        .catch(() => {
          console.log("Error unsubscribing topic: ", topic)
        })
        .finally(() => {
          client.current?.removeAllListeners()
          console.log("Removed all listeners of MQTT-client")
        })

    }


  }, [])

  return [messages]

}


function App() {

  const [messages] = useWeatherMqtt<WeatherMsg>("wss://tie.digitraffic.fi:443/mqtt", "weather-v2/#")

  return <>
    <ol>

      {messages.map((msg, i) => {

        return <li key={i + "_temp"}>
          Id: {msg.id}, Air temperature: {msg.value}°C, measured at: {new Date(msg.time * 1000).toLocaleString("fi")}
        </li>

      })}
    </ol>

  </>
}

export default App
