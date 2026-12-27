import { MessageCircle } from "lucide-react";

export default function MessagesIndexPage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-6 h-full">
      <div className="w-14 h-14 rounded-2xl bg-north-border/5 flex items-center justify-center mb-4">
        <MessageCircle className="w-7 h-7 text-north-text-3" />
      </div>
      <h3 className="font-display font-semibold text-north-text">Select a conversation</h3>
      <p className="text-sm text-north-text-2 mt-1 max-w-xs">
        Pick a thread from the list, or message a seller from any product page to start a new one.
      </p>
    </div>
  );
}
