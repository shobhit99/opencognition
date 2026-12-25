import { face } from "@/lib/faces";

export const Face = ({ id, size }: { id: number; size?: number }) => <span className="fc" dangerouslySetInnerHTML={{ __html: face(id, size) }} />;
