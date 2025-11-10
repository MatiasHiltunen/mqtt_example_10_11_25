import { useEffect, useRef, useState } from 'react'
import './App.css'
import type { MqttClient } from 'mqtt'
import { createMqttConnection } from './services/mqtt'

type WeatherMsg = { value: number, time: number, topic?: string, id?: number }


function useWeatherMqtt<T>(url: string, topic: string) {
  const client = useRef<MqttClient>(null)
  const clientInitiated = useRef(false)

  const [messages, setMessages] = useState<T[]>([])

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

          /*   console.log(data, topic) */
          setMessages((currentMessages) => [...currentMessages, dataWithTopic])
        }

      }).then((connectedClient) => {

        client.current = connectedClient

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
