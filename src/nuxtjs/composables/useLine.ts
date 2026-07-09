import liff from '@line/liff'

/**
 * Thin wrappers over the LIFF messaging APIs with graceful fallbacks:
 * - `share`      → liff.shareTargetPicker (share to any LINE chat)
 * - `sendToChat` → liff.sendMessages (only works inside the LINE app)
 * In demo mode / when an API is unavailable, we just show a toast.
 */
export const useLine = () => {
  const { demo } = useAuth()
  const toast = useToast()

  const share = async (text: string) => {
    try {
      if (!demo.value && liff.isApiAvailable('shareTargetPicker')) {
        const res = await liff.shareTargetPicker([{ type: 'text', text }])
        toast.show(res ? 'Shared to LINE 🟢' : 'Share cancelled')
      } else {
        toast.show('Shared to LINE 🟢 (demo)')
      }
    } catch (e) {
      console.error('[LIFF] share failed', e)
      toast.show('Could not share')
    }
  }

  const sendToChat = async (text: string) => {
    try {
      if (!demo.value && liff.isInClient()) {
        await liff.sendMessages([{ type: 'text', text }])
        toast.show('Sent to LINE chat 🟢')
      } else {
        toast.show('Sent to LINE 🟢 (demo)')
      }
    } catch (e) {
      console.error('[LIFF] sendMessages failed', e)
      toast.show('Could not send')
    }
  }

  return { share, sendToChat }
}
