import { useEffect, useRef, useState } from 'react'
import './App.css'
import type { MqttClient } from 'mqtt'
import { createMqttConnection } from './services/mqtt'

type WeatherMsg = { value: number, time: number }


function App() {

  const client = useRef<MqttClient>(null)
  const clientInitiated = useRef(false)

  const [messages, setMessages] = useState<WeatherMsg[]>([])


  useEffect(() => {
    if (!clientInitiated.current && !client.current) {

      clientInitiated.current = true

      createMqttConnection("wss://tie.digitraffic.fi:443/mqtt", "weather-v2/#", (msg) => {

        const [data, topic] = msg

        if (topic.endsWith("/1") && topic.startsWith("weather-v2/")) {
          console.log(data, topic)
          setMessages((currentMessages) => [...currentMessages, data])
        }

      }).then((connectedClient) => {

        client.current = connectedClient

      })

    }

  }, [])

  return <>

    {messages.map((msg, i) => <p key={i + "_temp"}> {msg.value}C </p>)}

  </>
}

export default App
