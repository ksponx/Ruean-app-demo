let timer: ReturnType<typeof setTimeout> | undefined

export const useToast = () => {
  const message = useState<string>('toast.message', () => '')
  const visible = useState<boolean>('toast.visible', () => false)

  const show = (msg: string, ms = 2000) => {
    message.value = msg
    visible.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => { visible.value = false }, ms)
  }

  return { message, visible, show }
}
