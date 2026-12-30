"use client";

import { Plus, Settings, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button, ConfirmModal, DeleteConfirmModal, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger, Modal, Popover, PopoverContent, PopoverTrigger, RegenerateConfirmModal, Sheet, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, toast } from "yunui";
import { Demo, Own, Section } from "./parts";

function ConfirmModalsDemo() {
  const t = useTranslations("showcase.demos.confirmModals");
  const [confirm, setConfirm] = useState(false);
  const [del, setDel] = useState(false);
  const [regen, setRegen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setConfirm(true)}>{t("confirmAction")}</Button>
      <Button variant="red" onClick={() => setDel(true)}>{t("delete")}</Button>
      <Button variant="amber" onClick={() => setRegen(true)}>{t("regenerate")}</Button>
      <ConfirmModal
        isOpen={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          toast.success(t("confirmedToast"));
        }}
        title={t("publishTitle")}
        subtitle={t("publishSubtitle")}
        message={t("publishMessage")}
        variant="info"
        confirmText={t("publishConfirm")}
        cancelText={t("cancel")}
      />
      <DeleteConfirmModal
        isOpen={del}
        onClose={() => setDel(false)}
        onConfirm={() => {
          setDel(false);
          toast.error(t("deletedToast"));
        }}
        itemName={t("deleteItem")}
      />
      <RegenerateConfirmModal
        isOpen={regen}
        onClose={() => setRegen(false)}
        onConfirm={() => {
          setRegen(false);
          toast.warning(t("regeneratedToast"));
        }}
        itemName={t("regenItem")}
      />
    </>
  );
}

function DropdownChoicesDemo() {
  const t = useTranslations("showcase.demos.dropdownChoices");
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [density, setDensity] = useState("comfortable");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">{t("viewOptions")}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuLabel>{t("display")}</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          {t("showGrid")}
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showLabels} onCheckedChange={setShowLabels}>
          {t("showLabels")}
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t("density")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="compact">{t("compact")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="comfortable">{t("comfortable")}</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="spacious">{t("spacious")}</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function OverlaysSection() {
  const t = useTranslations("showcase");
  return (
      <Section id="overlays" title={t("overlays.title")}>
        <Demo id="dialog-radix"
          title={t("demos.dialog.title")}
          code={`import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, Button } from "@yuhuanowo/yunui";

<Dialog>
  <DialogTrigger asChild>
    <Button variant="primary">Open dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm change</DialogTitle>
      <DialogDescription>Radix-backed, styled by YunUI.</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="ghost">Cancel</Button>
      <Button variant="primary">Confirm</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>`}
        >
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="primary">{t("demos.dialog.open")}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t("demos.dialog.confirmTitle")}</DialogTitle>
                <DialogDescription>{t("demos.dialog.confirmDescription")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary">{t("demos.dialog.cancel")}</Button>
                <Button variant="primary">{t("demos.dialog.confirm")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </Demo>
        <Demo id="modal-sheet-custom" title={t("demos.modalSheet.title")}>
          <Own initial={false}>{([modalOpen, setModalOpen]) => <Own initial={false}>{([sheetOpen, setSheetOpen]) => <>
          <Button variant="secondary" onClick={() => setModalOpen(true)}>{t("demos.modalSheet.openModal")}</Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>{t("demos.modalSheet.openSheet")}</Button>
          <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={t("demos.modalSheet.modalTitle")} subtitle={t("demos.modalSheet.modalSubtitle")}>
            <p className="text-body">{t("demos.modalSheet.modalBody")}</p>
          </Modal>
          <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={t("demos.modalSheet.sheetTitle")}>
            <p className="text-body">{t("demos.modalSheet.sheetBody")}</p>
          </Sheet>
          </>}</Own>}</Own>
        </Demo>
        <Demo id="popover-tooltip-dropdown" title={t("demos.popoverTooltipDropdown.title")}>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">{t("demos.popoverTooltipDropdown.popover")}</Button>
            </PopoverTrigger>
            <PopoverContent className="p-4 w-56">
              <p className="text-caption">{t("demos.popoverTooltipDropdown.popoverContent")}</p>
            </PopoverContent>
          </Popover>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost">{t("demos.popoverTooltipDropdown.hoverMe")}</Button>
              </TooltipTrigger>
              <TooltipContent>{t("demos.popoverTooltipDropdown.hint")}</TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">{t("demos.popoverTooltipDropdown.menu")}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>{t("demos.popoverTooltipDropdown.actions")}</DropdownMenuLabel>
              <DropdownMenuItem><Plus className="size-3.5" />{t("demos.popoverTooltipDropdown.new")}</DropdownMenuItem>
              <DropdownMenuItem><Settings className="size-3.5" />{t("demos.popoverTooltipDropdown.settings")}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem><Trash2 className="size-3.5" />{t("demos.popoverTooltipDropdown.delete")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Demo>
        <Demo id="dropdown-checkbox-radio-items" title={t("demos.dropdownChoices.title")} description={t("demos.dropdownChoices.description")}>
          <DropdownChoicesDemo />
        </Demo>
        <Demo id="confirm-modals" title={t("demos.confirmModals.title")} description={t("demos.confirmModals.description")}>
          <ConfirmModalsDemo />
        </Demo>
      </Section>
  );
}
