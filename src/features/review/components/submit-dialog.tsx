"use client";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useSubmitDialog } from "../hooks";

export function SubmitDialog() {
  const { open, cancel, confirm } = useSubmitDialog();
  return (
    <Dialog
      open={open}
      title="Submit this module?"
      onClose={cancel}
      actions={
        <>
          <Button onClick={cancel}>Cancel</Button>
          <Button variant="primary" onClick={confirm}>
            Confirm
          </Button>
        </>
      }
    >
      You&apos;re about to submit this module. Please confirm you reviewed your
      answers — you can still edit until you submit.
    </Dialog>
  );
}
