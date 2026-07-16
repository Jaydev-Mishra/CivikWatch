import dynamic from "next/dynamic";
import type { Dispatch, SetStateAction } from "react";

export type LocationPickerProps = {
  value: { lat: number; lng: number };
  setValue: Dispatch<SetStateAction<{ lat: number; lng: number }>>;
};

export const LocationPicker = dynamic<LocationPickerProps>(
  () => import("./location-picker.client").then((m) => m.LocationPickerClient),
  { ssr: false },
);

