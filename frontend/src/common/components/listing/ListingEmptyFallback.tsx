import { LuInbox } from "react-icons/lu";

interface ListingEmptyFallbackProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const ListingEmptyFallback = ({
  title,
  description,
  action,
}: ListingEmptyFallbackProps) => (
  <div className="border-border flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed py-16 text-center">
    <div className="bg-muted text-muted-foreground rounded-full p-4">
      <LuInbox className="size-6" />
    </div>
    <div className="space-y-1">
      <p className="font-medium">{title}</p>
      {description ? (
        <p className="text-muted-foreground text-sm">{description}</p>
      ) : null}
    </div>
    {action}
  </div>
);

export default ListingEmptyFallback;
