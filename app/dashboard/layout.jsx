import { Suspense } from "react";
import Image from "next/image";
import logo from "@/public/logo.png";
import Sidebar from "../../components/dashboard/shared/Sidebar";
import Topbar from "../../components/dashboard/shared/Topbar";

export default function layout({ children }) {
  return (
    <section className="flex h-screen overflow-hidden bg-background">
      <div className="hidden lg:flex flex-col w-72 h-screen flex-shrink-0 border-r border-gray-100 bg-white">
        <div className="h-20 px-6 flex justify-center items-center border-b border-gray-100">
          <Image
            src={logo}
            alt="Logo"
            width={130}
            height={40}
            priority
            style={{ height: "auto" }}
            className="w-[130px] object-contain"
          />
        </div>
        <div className="flex-1 overflow-y-auto">
          <Suspense fallback={<div className="w-full h-full bg-white" />}>
            <Sidebar />
          </Suspense>
        </div>
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <Suspense fallback={<div className="h-20 bg-white border-b border-gray-100" />}>
          <Topbar />
        </Suspense>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </section>
  );
}
