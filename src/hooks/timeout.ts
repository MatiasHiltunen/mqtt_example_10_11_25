import { useEffect } from "react"

type UseSetTimeoutCallback = () => void


/*
setInterval - return value:
A positive integer (typically within the range of 1 to 2,147,483,647) that uniquely identifies the interval timer created by the call.
This identifier, often referred to as an "interval ID", can be passed to clearInterval() to stop the repeated execution of the specified function.
*/


export function useSetTimeout(callback: UseSetTimeoutCallback, milliseconds: number) {

    useEffect(() => {

        const intervalId = setInterval(callback, milliseconds)

        return () => {
            clearInterval(intervalId)
        }

    }, [])

}