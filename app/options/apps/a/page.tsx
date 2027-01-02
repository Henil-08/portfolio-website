"use client";

import { useEffect } from "react";
import { rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Dock, { dock } from "../Dock";

export default function Page() {
  useEffect(
    () =>
      rig((M) => {
        const run = dock(M);
        return (dt, t) => void run(dt, t);
      }),
    [],
  );
  return (
    <>
      <Spare />
      <Dock />
    </>
  );
}
