"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { launchCampaign, pauseCampaign, deleteCampaign } from "@/features/campaigns/actions"
import { Button } from "@/shared/components/ui/button"
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/shared/components/ui/alert-dialog"
import { IconPlayerPlay, IconPlayerPause, IconTrash } from "@tabler/icons-react"

type Props = {
  campaignId: string
  userId: string
  status: string
}

export function CampaignActions({ campaignId, userId, status }: Props) {
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  function handleLaunch() {
    startTransition(async () => {
      try {
        await launchCampaign(campaignId, userId)
        toast.success("Campaign launched")
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to launch")
      }
    })
  }

  function handlePause() {
    startTransition(async () => {
      try {
        await pauseCampaign(campaignId, userId)
        toast.success("Campaign paused")
        router.refresh()
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to pause")
      }
    })
  }

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteCampaign(campaignId, userId)
        toast.success("Campaign deleted")
        router.push("/campaigns")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete")
      }
    })
  }

  return (
    <div className="flex items-center gap-2">
      {(status === "draft" || status === "paused") && (
        <Button size="sm" onClick={handleLaunch} disabled={pending}>
          <IconPlayerPlay className="size-4 mr-1" />
          Launch
        </Button>
      )}
      {status === "active" && (
        <Button size="sm" variant="outline" onClick={handlePause} disabled={pending}>
          <IconPlayerPause className="size-4 mr-1" />
          Pause
        </Button>
      )}
      <AlertDialog>
        <AlertDialogTrigger
          render={<Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" />}
          disabled={pending}
        >
          <IconTrash className="size-4" />
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the campaign and all its prospects. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
