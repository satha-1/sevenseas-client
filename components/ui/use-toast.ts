"use client"

import type React from "react"

// Adapted from: https://github.com/shadcn-ui/ui/blob/main/apps/www/registry/default/ui/use-toast.ts
import { useState, useEffect, useCallback } from "react"

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 1000000

type ToastProps = {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
  variant?: "default" | "destructive"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type Toast = ToastProps & {
  id: string
  title?: string
  description?: string
  action?: React.ReactNode
}

type ToasterToast = ToastProps

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

const listeners: ((state: Toast[]) => void)[] = []

let memoryState: Toast[] = []

function dispatch(action: Action) {
  console.log("Dispatching action:", action)
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    console.log("Notifying listener with state:", memoryState)
    listener(memoryState)
  })
}

interface Action {
  type: keyof typeof actionTypes
  toast?: ToasterToast
  toastId?: string
}

function reducer(state: Toast[], action: Action): Toast[] {
  console.log("Reducer called with action:", action)
  switch (action.type) {
    case "ADD_TOAST":
      console.log("Adding toast:", action.toast)
      console.log([
        ...state,
        {
          id: action.toast?.id || genId(),
          title: action.toast?.title,
          description: action.toast?.description,
          action: action.toast?.action,
          variant: action.toast?.variant || "default",
        },
      ].slice(-TOAST_LIMIT))
      return [
        ...state,
        {
          id: action.toast?.id || genId(),
          title: action.toast?.title,
          description: action.toast?.description,
          action: action.toast?.action,
          variant: action.toast?.variant || "default",
        },
      ].slice(-TOAST_LIMIT)

    case "UPDATE_TOAST":
      return state.map((t) =>
        t.id === action.toastId
          ? {
              ...t,
              title: action.toast?.title || t.title,
              description: action.toast?.description || t.description,
              action: action.toast?.action || t.action,
              variant: action.toast?.variant || t.variant,
            }
          : t,
      )

    case "DISMISS_TOAST": {
      const toastId = action.toastId

      if (toastId) {
        return state.map((t) =>
          t.id === toastId
            ? {
                ...t,
              }
            : t,
        )
      }
      return state
    }

    case "REMOVE_TOAST": {
      if (action.toastId === undefined) {
        return []
      }
      return state.filter((t) => t.id !== action.toastId)
    }

    default:
      return state
  }
}

function useToast() {
  const [state, setState] = useState<Toast[]>(memoryState)

  useEffect(() => {
    console.log("Toast state updated:", state)
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  const toast = useCallback(({ ...props }: ToasterToast) => {
    const id = genId()
    console.log("Creating toast with id:", id, "props:", props)

    const update = (props: ToasterToast) => {
      console.log("Updating toast with id:", id, "props:", props)
      dispatch({
        type: "UPDATE_TOAST",
        toast: { ...props },
        toastId: id,
      })
    }

    const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

    console.log("Dispatching ADD_TOAST for id:", id)
    dispatch({
      type: "ADD_TOAST",
      toast: {
        ...props,
        id,
      },
    })

    return {
      id,
      dismiss,
      update,
    }
  }, [])

  return {
    toast,
    toasts: state,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

export { useToast, type Toast }
