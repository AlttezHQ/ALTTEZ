import { notFound } from "next/navigation";
import { isDemoMode } from "../../../shared/lib/demoMode.js";
import { UiKitGallery } from "./UiKitGallery";

export const metadata = { title: "UI kit · ALTTEZ Torneos" };

export default function UiKitPage() {
  if (!isDemoMode && process.env.NODE_ENV === "production") notFound();
  return <UiKitGallery />;
}
