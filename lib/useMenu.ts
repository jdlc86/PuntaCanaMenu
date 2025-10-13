"use client"

import { useEffect, useRef, useState } from "react"
import type { RealtimeChannel } from "@supabase/supabase-js"
import type { MenuDish } from "@/types/menu"
import { createClient } from "@/lib/supabase/client"

type Lang = "es" | "en" | "de" | "fr" | "zh"

interface MenuPayload {
  dishes: MenuDish[]
  lastUpdated: string
}

const POLL_MS = 20_000

export function useMenu(lang?: Lang) {
  const [data, setData] = useState<MenuPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState<boolean>(false)
  const pollTimer = useRef<number | null>(null)

  const supabase = createClient()

  const clearPoll = () => {
    if (pollTimer.current) {
      window.clearInterval(pollTimer.current)
      pollTimer.current = null
    }
  }

  const startPoll = () => {
    if (pollTimer.current) return
    pollTimer.current = window.setInterval(() => {
      void refetch()
    }, POLL_MS) as unknown as number
  }

  async function refetch() {
    try {
      const res = await fetch("/api/menu", {
        headers: { "Cache-Control": "no-store" },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = (await res.json()) as MenuPayload
      setData(json)
    } catch (error) {
      const isNetworkError = error instanceof TypeError && error.message.includes("fetch")
      if (isNetworkError) {
        console.warn("[v0] useMenu: Network unavailable, keeping cached data")
      } else {
        console.error("[v0] useMenu: Refetch error:", error)
      }
      if (!data) {
        setData({ dishes: [], lastUpdated: new Date().toISOString() })
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let channel: RealtimeChannel | null = null

    // Initial load
    void refetch()

    channel = supabase
      .channel("menu-items-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "menu_items",
        },
        (payload) => {
          console.log("[v0] useMenu: Realtime change detected:", payload.eventType)
          void refetch()
        },
      )
      .subscribe((status, err) => {
        console.log("[v0] useMenu: Subscription status:", status)

        if (err) {
          console.error("[v0] useMenu: Subscription error:", err)
        }

        if (status === "SUBSCRIBED") {
          setConnected(true)
          clearPoll()
          console.log("[v0] useMenu: Realtime connected successfully")
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setConnected(false)
          console.warn("[v0] useMenu: Realtime connection failed, using polling fallback")
          startPoll()
        }
      })

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refetch()
      }
    }
    window.addEventListener("visibilitychange", onVisibility)

    return () => {
      window.removeEventListener("visibilitychange", onVisibility)
      clearPoll()
      if (channel) {
        supabase.removeChannel(channel)
      }
    }
  }, [])

  const dishes = data?.dishes || []

  return { data, dishes, loading, connected, refetch }
}
