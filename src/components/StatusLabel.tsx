import { SessionState } from "../session/LiveSession";

interface StatusLabelProps {
  state: SessionState;
  error: string | null;
}

export function StatusLabel({ state, error }: StatusLabelProps) {
  const getLabel = () => {
    if (error) return error;
    switch (state) {
      case 'disconnected': return "Tap to wake NIRJA";
      case 'connecting': return "Starting up...";
      case 'listening': return "Listening...";
      case 'speaking': return "NIRJA is speaking...";
      case 'error': return "Something went wrong";
      default: return "";
    }
  };

  return (
    <div className="text-center space-y-4">
      <p className={`text-sm font-medium tracking-wide uppercase transition-colors duration-300 ${error ? 'text-red-500' : 'text-muted'}`}>
        {getLabel()}
      </p>
      
      {(state === 'disconnected' || state === 'error') && (
        <div className="pt-4">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-[10px] text-muted/40 hover:text-muted transition-colors underline underline-offset-4"
          >
            Gemini API Billing Info
          </a>
        </div>
      )}
    </div>
  );
}
