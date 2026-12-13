import { Dispatch } from "@/components/Dispatch";
import { dispatchCopy } from "@/data/dispatch";

export const metadata = {
  title: dispatchCopy.title,
  description: dispatchCopy.description,
  robots: { index: false, follow: false },
};

export default function DispatchPage() {
  return <Dispatch />;
}
